const $ = (id) => document.getElementById(id);

const SHADOW_3L =
  "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";

const CAMERA_MOTIONS = [
  "linear",
  "punch-in",
  "zoom-out-reveal",
  "focus-zoom",
  "pan-left",
  "pan-right",
  "pan-up",
  "pan-down",
  "bounce-pop",
  "breathing",
];
const TRANSITIONS = [
  "none",
  "whip-left",
  "whip-right",
  "whip-up",
  "zoom-blur",
  "flash-white",
  "film-burn",
  "wipe-left",
  "cross-dissolve",
];
const CALLOUT_STYLES = ["clean-minimal", "korean-glass", "clean-editorial"];

const state = {
  projects: [],
  projectId: null,
  spec: null,
  clips: [],
  sfxList: [],
  bgmList: [],
  binTab: "clips",
  inspTab: "basic", // basic | advanced
  selection: { type: "scene", index: 0 }, // scene | hook | keyword | sfx | audio
  playhead: 0,
  playing: false,
  pxPerSec: 44,
  dirty: false,
  undoStack: [],
  redoStack: [],
  rafId: null,
  lastTickMs: 0,
  firedSfxIndices: new Set(),
  currentVideoSrc: "",
  renderPollTimer: null,
};

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtTime(sec) {
  const s = Math.max(0, Number(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  return `${String(m).padStart(2, "0")}:${rem.toFixed(2).padStart(5, "0")}`;
}

function baseName(p) {
  return String(p || "").split("/").pop();
}

function mediaUrl(rel) {
  return (
    "/media/" +
    String(rel || "")
      .replace(/^[/\\]+/, "")
      .split("/")
      .map(encodeURIComponent)
      .join("/")
  );
}

let toastTimer = null;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2500);
}

function pushUndo() {
  if (!state.spec) return;
  state.undoStack.push(JSON.stringify(state.spec));
  if (state.undoStack.length > 50) state.undoStack.shift();
  state.redoStack = [];
  state.dirty = true;
  syncDirtyAndUndoUI();
}

function syncDirtyAndUndoUI() {
  $("dirtyBadge").hidden = !state.dirty;
  $("btnUndo").disabled = state.undoStack.length === 0;
  $("btnRedo").disabled = state.redoStack.length === 0;
}

function undo() {
  if (!state.undoStack.length) return;
  state.redoStack.push(JSON.stringify(state.spec));
  state.spec = JSON.parse(state.undoStack.pop());
  state.dirty = state.undoStack.length > 0;
  syncDirtyAndUndoUI();
  renderAll();
}

function redo() {
  if (!state.redoStack.length) return;
  state.undoStack.push(JSON.stringify(state.spec));
  state.spec = JSON.parse(state.redoStack.pop());
  state.dirty = true;
  syncDirtyAndUndoUI();
  renderAll();
}

function repackScenes() {
  const scenes = state.spec?.scenes || [];
  let cursor = 0;
  for (const s of scenes) {
    const len = Math.max(0.5, Number((s.endSec - s.startSec).toFixed(2)));
    s.startSec = Number(cursor.toFixed(2));
    s.endSec = Number((cursor + len).toFixed(2));
    cursor += len;
  }
  if (scenes.length) {
    state.spec.durationSec = Number(scenes[scenes.length - 1].endSec.toFixed(2));
  }
}

async function apiJson(url, opts = {}) {
  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function init() {
  bindEvents();
  resizeOverlayCanvas();
  window.addEventListener("resize", resizeOverlayCanvas);

  const { projects } = await apiJson("/api/projects");
  state.projects = projects;
  const sel = $("projectSelect");
  sel.innerHTML = projects
    .map((p) => `<option value="${esc(p.id)}">${esc(p.id)} (${p.sceneCount} cảnh)</option>`)
    .join("");

  const preferred = projects.find((p) => p.id === "me-bau/dai-bau-pepew") || projects[0];
  if (preferred) {
    sel.value = preferred.id;
    await loadProject(preferred.id);
  }
}

function getStageScale() {
  const rect = $("stage916").getBoundingClientRect();
  return rect.width > 0 ? rect.width / 1080 : 0.3;
}

function resizeOverlayCanvas() {
  $("overlayCanvas").style.transform = `scale(${getStageScale().toFixed(5)})`;
}

async function loadProject(id) {
  pause();
  const data = await apiJson(`/api/project?id=${encodeURIComponent(id)}`);
  state.projectId = id;
  state.spec = data.spec;
  state.clips = data.clips || [];
  state.sfxList = data.sfxList || [];
  state.bgmList = data.bgmList || [];
  state.playhead = 0;
  state.dirty = false;
  state.undoStack = [];
  state.redoStack = [];
  state.selection = { type: "scene", index: 0 };
  state.currentVideoSrc = "";
  state.firedSfxIndices.clear();

  const vo = $("voiceAudio");
  if (state.spec.voiceover?.src) {
    vo.src = mediaUrl(state.spec.voiceover.src);
    vo.volume = Math.min(1, Math.max(0, state.spec.voiceover.volume ?? 1));
  } else {
    vo.removeAttribute("src");
  }

  const bgm = $("bgmAudio");
  if (state.spec.bgm?.src) {
    bgm.src = mediaUrl(state.spec.bgm.src);
    bgm.volume = Math.min(1, Math.max(0, state.spec.bgm.volume ?? 0.14));
  } else {
    bgm.removeAttribute("src");
  }

  syncDirtyAndUndoUI();
  renderAll();
  resizeOverlayCanvas();
}

function renderAll() {
  renderBin();
  renderTimeline();
  renderInspector();
  updatePreview(true);
}

/* ---------- Left Media Bin (HTML5 Drag Source!) ---------- */
function renderBin() {
  document.querySelectorAll("[data-bin-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.binTab === state.binTab);
  });
  const el = $("binContent");
  if (state.binTab === "clips") {
    el.innerHTML =
      state.clips
        .map(
          (c) => `
      <div class="bin-item" draggable="true" data-drag-kind="clip" data-drag-src="${esc(c)}" title="Kéo thả vào 1 cảnh hoặc khoảng trống timeline">
        <span class="bin-item-name">🎬 ${esc(baseName(c))}</span>
        <span style="color:var(--muted);font-size:10px;">Kéo</span>
      </div>`
        )
        .join("") || `<p class="empty-hint">Không có clip trong clips/</p>`;
    el.querySelectorAll('[data-drag-kind="clip"]').forEach((item) => {
      item.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("text/plain", JSON.stringify({ kind: "clip", src: item.dataset.dragSrc }));
        ev.dataTransfer.effectAllowed = "copy";
      });
    });
  } else if (state.binTab === "sfx") {
    el.innerHTML = state.sfxList
      .map(
        (f) => `
      <div class="bin-item" draggable="true" data-drag-kind="sfx" data-drag-src="${esc(f)}" title="Kéo thả xuống track SFX / Nhạc">
        <span class="bin-item-name">🔊 ${esc(f)}</span>
        <button type="button" class="btn btn-icon" data-play-sfx="${esc(f)}" title="Nghe thử">▶</button>
      </div>`
      )
      .join("");
    el.querySelectorAll("[data-play-sfx]").forEach((b) =>
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        playOneShotSfx(b.dataset.playSfx, 0.55);
      })
    );
    el.querySelectorAll('[data-drag-kind="sfx"]').forEach((item) => {
      item.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("text/plain", JSON.stringify({ kind: "sfx", src: item.dataset.dragSrc }));
        ev.dataTransfer.effectAllowed = "copy";
      });
    });
  } else {
    el.innerHTML = state.bgmList
      .map(
        (f) => `
      <div class="bin-item" data-use-bgm="${esc(f)}">
        <span class="bin-item-name">🎵 ${esc(baseName(f))}</span>
        <span style="color:var(--accent);font-size:10px;">${state.spec?.bgm?.src === f ? "Đang dùng" : "Chọn"}</span>
      </div>`
      )
      .join("");
    el.querySelectorAll("[data-use-bgm]").forEach((item) =>
      item.addEventListener("click", () => {
        pushUndo();
        state.spec.bgm = { src: item.dataset.useBgm, volume: state.spec.bgm?.volume ?? 0.14 };
        $("bgmAudio").src = mediaUrl(item.dataset.useBgm);
        renderAll();
        showToast(`Đã chọn nhạc nền: ${baseName(item.dataset.useBgm)}`);
      })
    );
  }
}

/* ---------- 4-Track Interactive Timeline ---------- */
function renderTimeline() {
  const spec = state.spec;
  if (!spec) return;
  const dur = Math.max(10, Number(spec.durationSec || 30));
  $("timelineContent").style.width = `${Math.ceil((dur + 3) * state.pxPerSec)}px`;
  document.querySelector('[data-track="video"]').textContent = `Video (${(spec.scenes || []).length})`;

  // Ruler ticks
  const ruler = $("timeRuler");
  const stepSec = state.pxPerSec >= 70 ? 1 : state.pxPerSec >= 35 ? 2 : 5;
  let ticks = "";
  for (let t = 0; t <= dur + 2; t += stepSec) {
    ticks += `<div class="ruler-tick" style="left:${t * state.pxPerSec}px">${t}s</div>`;
  }
  ruler.innerHTML = ticks;

  // Track 1: Hook & KeywordPops
  const ov = $("trackOverlay");
  let ovHtml = "";
  if (spec.hook) {
    const x = spec.hook.startSec * state.pxPerSec;
    const w = Math.max(36, (spec.hook.endSec - spec.hook.startSec) * state.pxPerSec);
    const sel = state.selection.type === "hook" ? "selected" : "";
    ovHtml += `
      <div class="tl-item tl-hook ${sel}" data-sel-type="hook" data-sel-idx="0" data-move-hook="1" style="left:${x}px;width:${w}px">
        <div class="trim-handle left" data-resize-hook="left" title="Kéo trái để chỉnh bắt đầu"></div>
        Hook (${(spec.hook.endSec - spec.hook.startSec).toFixed(1)}s)
        <div class="trim-handle right" data-resize-hook="right" title="Kéo phải để chỉnh kết thúc"></div>
      </div>`;
  }
  (spec.keywordPops || []).forEach((kp, idx) => {
    const d = kp.durationSec ?? 1.6;
    const x = kp.atSec * state.pxPerSec;
    const w = Math.max(38, d * state.pxPerSec);
    const sel = state.selection.type === "keyword" && state.selection.index === idx ? "selected" : "";
    ovHtml += `
      <div class="tl-item tl-kw ${sel}" data-sel-type="keyword" data-sel-idx="${idx}" data-move-kw="${idx}" style="left:${x}px;width:${w}px">
        ${esc(kp.text)}
        <div class="trim-handle right" data-resize-kw="${idx}" title="Kéo để chỉnh độ dài chữ"></div>
      </div>`;
  });
  ov.innerHTML = ovHtml;

  // Track 2: Video Scenes (Drag body to reorder, drag right edge to trim!)
  const tv = $("trackVideo");
  tv.innerHTML = (spec.scenes || [])
    .map((sc, idx) => {
      const x = sc.startSec * state.pxPerSec;
      const w = Math.max(28, (sc.endSec - sc.startSec) * state.pxPerSec);
      const sel = state.selection.type === "scene" && state.selection.index === idx ? "selected" : "";
      const hasCo = sc.callout ? "has-callout" : "";
      const d = (sc.endSec - sc.startSec).toFixed(1);
      return `
      <div class="tl-item tl-scene ${hasCo} ${sel}" data-sel-type="scene" data-sel-idx="${idx}" data-scene-idx="${idx}" style="left:${x}px;width:${w}px" title="Kéo thân cảnh để đổi vị trí • Kéo mép phải để chỉnh độ dài">
        <span class="tl-title">#${idx + 1} ${esc(sc.label || baseName(sc.footageSrc))}</span>
        <span class="tl-sub">${d}s</span>
        <div class="trim-handle right" data-trim-scene="${idx}" title="Kéo để chỉnh độ dài cảnh"></div>
      </div>`;
    })
    .join("");

  // Track 3: Voiceover
  const tVo = $("trackVoice");
  tVo.innerHTML = spec.voiceover?.src
    ? `<div class="tl-item tl-voice ${state.selection.type === "audio" ? "selected" : ""}" data-sel-type="audio" data-sel-idx="0" style="left:0;width:${dur * state.pxPerSec}px">🎙 ${esc(baseName(spec.voiceover.src))}</div>`
    : "";

  // Track 4: Combined SFX + BGM
  const tAud = $("trackAudio");
  let audHtml = "";
  (spec.sfx || []).forEach((s, idx) => {
    const x = Math.max(0, s.atSec * state.pxPerSec - 12);
    const sel = state.selection.type === "sfx" && state.selection.index === idx ? "selected" : "";
    audHtml += `<div class="tl-item tl-sfx ${sel}" data-sel-type="sfx" data-sel-idx="${idx}" data-move-sfx="${idx}" style="left:${x}px" title="${esc(s.file)} @ ${s.atSec}s">♪</div>`;
  });
  if (spec.bgm?.src) {
    audHtml += `<div class="tl-item tl-bgm ${state.selection.type === "audio" ? "selected" : ""}" data-sel-type="audio" data-sel-idx="0" style="left:0;width:${dur * state.pxPerSec}px">🎵 ${esc(baseName(spec.bgm.src))} (${Math.round((spec.bgm.volume ?? 0.14) * 100)}%)</div>`;
  }
  tAud.innerHTML = audHtml;

  wireTimelineInteractions(spec, ov, tv, tAud);
  updatePlayheadPosition();
}

function wireTimelineInteractions(spec, ov, tv, tAud) {
  // Click to select
  $("timelineContent").querySelectorAll("[data-sel-type]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      if (ev.target.classList.contains("trim-handle")) return;
      state.selection = { type: el.dataset.selType, index: Number(el.dataset.selIdx) };
      renderTimeline();
      renderInspector();
      updatePreview(false);
    });
  });

  // 1) HOOK move & resize (left/right handles)
  const hookEl = ov.querySelector("[data-move-hook]");
  if (hookEl && spec.hook) {
    hookEl.addEventListener("pointerdown", (ev) => {
      if (ev.target.dataset.resizeHook) return;
      const startX = ev.clientX;
      const origS = spec.hook.startSec;
      const len = spec.hook.endSec - spec.hook.startSec;
      let moved = false;
      const onMove = (e2) => {
        const dx = e2.clientX - startX;
        if (Math.abs(dx) > 4 && !moved) { moved = true; pushUndo(); }
        if (moved) {
          const ns = Math.max(0, Number((origS + dx / state.pxPerSec).toFixed(2)));
          spec.hook.startSec = ns;
          spec.hook.endSec = Number((ns + len).toFixed(2));
          renderTimeline();
        }
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (moved) { renderInspector(); updatePreview(false); }
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    ov.querySelectorAll("[data-resize-hook]").forEach((h) => {
      h.addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        const side = h.dataset.resizeHook;
        const startX = ev.clientX;
        const origS = spec.hook.startSec;
        const origE = spec.hook.endSec;
        pushUndo();
        const onMove = (e2) => {
          const dt = (e2.clientX - startX) / state.pxPerSec;
          if (side === "left") {
            spec.hook.startSec = Math.max(0, Math.min(origE - 0.8, Number((origS + dt).toFixed(2))));
          } else {
            spec.hook.endSec = Math.max(origS + 0.8, Number((origE + dt).toFixed(2)));
          }
          renderTimeline();
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          renderInspector();
          updatePreview(false);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });
  }

  // 2) KEYWORDPOP move & resize
  ov.querySelectorAll("[data-move-kw]").forEach((el) => {
    el.addEventListener("pointerdown", (ev) => {
      if (ev.target.dataset.resizeKw) return;
      const idx = Number(el.dataset.moveKw);
      const startX = ev.clientX;
      const origAt = spec.keywordPops[idx].atSec;
      let moved = false;
      const onMove = (e2) => {
        const dx = e2.clientX - startX;
        if (Math.abs(dx) > 4 && !moved) { moved = true; pushUndo(); }
        if (moved) {
          spec.keywordPops[idx].atSec = Math.max(0, Number((origAt + dx / state.pxPerSec).toFixed(2)));
          renderTimeline();
          updatePreview(false);
        }
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (moved) renderInspector();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  });
  ov.querySelectorAll("[data-resize-kw]").forEach((h) => {
    h.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      const idx = Number(h.dataset.resizeKw);
      const startX = ev.clientX;
      const origDur = spec.keywordPops[idx].durationSec ?? 1.6;
      pushUndo();
      const onMove = (e2) => {
        spec.keywordPops[idx].durationSec = Math.max(0.5, Number((origDur + (e2.clientX - startX) / state.pxPerSec).toFixed(2)));
        renderTimeline();
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        renderInspector();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  });

  // 3) VIDEO SCENES: Drag body to REORDER with insertion indicator!
  tv.querySelectorAll("[data-scene-idx]").forEach((el) => {
    el.addEventListener("pointerdown", (ev) => {
      if (ev.target.classList.contains("trim-handle")) return;
      const fromIdx = Number(el.dataset.sceneIdx);
      const startX = ev.clientX;
      let dragging = false;
      let targetIdx = fromIdx;
      const indicator = $("dropIndicator");

      const onMove = (e2) => {
        const dx = e2.clientX - startX;
        if (!dragging && Math.abs(dx) > 8) {
          dragging = true;
          el.classList.add("is-dragging");
        }
        if (!dragging) return;
        const rect = $("timelineContent").getBoundingClientRect();
        const tSec = Math.max(0, (e2.clientX - rect.left) / state.pxPerSec);
        targetIdx = spec.scenes.length;
        for (let i = 0; i < spec.scenes.length; i++) {
          const mid = (spec.scenes[i].startSec + spec.scenes[i].endSec) / 2;
          if (tSec < mid) {
            targetIdx = i;
            break;
          }
        }
        const barX =
          targetIdx < spec.scenes.length
            ? spec.scenes[targetIdx].startSec * state.pxPerSec
            : spec.durationSec * state.pxPerSec;
        indicator.style.left = `${barX - 2}px`;
        indicator.hidden = false;
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        el.classList.remove("is-dragging");
        indicator.hidden = true;
        if (!dragging) return;
        const adjusted = targetIdx > fromIdx ? targetIdx - 1 : targetIdx;
        if (adjusted !== fromIdx) {
          pushUndo();
          const [moved] = spec.scenes.splice(fromIdx, 1);
          spec.scenes.splice(adjusted, 0, moved);
          repackScenes();
          state.selection = { type: "scene", index: adjusted };
          renderAll();
          showToast(`Đã di chuyển cảnh #${fromIdx + 1} → #${adjusted + 1}`);
        }
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  });

  // 4) VIDEO SCENES: Drag right edge handle to TRIM (ripple-locked)
  tv.querySelectorAll("[data-trim-scene]").forEach((h) => {
    h.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      const idx = Number(h.dataset.trimScene);
      const startX = ev.clientX;
      const origEnd = spec.scenes[idx].endSec;
      const minEnd = spec.scenes[idx].startSec + 0.5;
      const maxEnd = idx < spec.scenes.length - 1 ? spec.scenes[idx + 1].endSec - 0.5 : origEnd + 20;
      pushUndo();
      const onMove = (e2) => {
        const nextEnd = Math.min(maxEnd, Math.max(minEnd, Number((origEnd + (e2.clientX - startX) / state.pxPerSec).toFixed(2))));
        spec.scenes[idx].endSec = nextEnd;
        if (idx < spec.scenes.length - 1) spec.scenes[idx + 1].startSec = nextEnd;
        repackScenes();
        renderTimeline();
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        renderInspector();
        updatePreview(true);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  });

  // 5) SFX drag horizontally
  tAud.querySelectorAll("[data-move-sfx]").forEach((el) => {
    el.addEventListener("pointerdown", (ev) => {
      const idx = Number(el.dataset.moveSfx);
      const startX = ev.clientX;
      const origAt = spec.sfx[idx].atSec;
      let moved = false;
      const onMove = (e2) => {
        const dx = e2.clientX - startX;
        if (Math.abs(dx) > 4 && !moved) { moved = true; pushUndo(); }
        if (moved) {
          spec.sfx[idx].atSec = Math.max(0, Number((origAt + dx / state.pxPerSec).toFixed(2)));
          renderTimeline();
        }
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (moved) renderInspector();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  });

  // 6) DROP FROM MEDIA BIN -> VIDEO TRACK / SCENE
  tv.ondragover = (ev) => {
    ev.preventDefault();
    tv.classList.add("drag-over");
    tv.querySelectorAll("[data-scene-idx]").forEach((c) => c.classList.remove("drop-target"));
    const targetScene = ev.target.closest("[data-scene-idx]");
    if (targetScene) targetScene.classList.add("drop-target");
  };
  tv.ondragleave = () => {
    tv.classList.remove("drag-over");
  };
  tv.ondrop = (ev) => {
    ev.preventDefault();
    tv.classList.remove("drag-over");
    tv.querySelectorAll("[data-scene-idx]").forEach((c) => c.classList.remove("drop-target"));
    try {
      const payload = JSON.parse(ev.dataTransfer.getData("text/plain"));
      if (payload.kind !== "clip") return;
      const targetScene = ev.target.closest("[data-scene-idx]");
      pushUndo();
      if (targetScene) {
        const idx = Number(targetScene.dataset.sceneIdx);
        spec.scenes[idx].footageSrc = payload.src;
        spec.scenes[idx].footageStartSec = 0;
        state.selection = { type: "scene", index: idx };
        showToast(`Đã thay clip cho cảnh #${idx + 1}`);
      } else {
        const last = spec.scenes[spec.scenes.length - 1];
        const s = last ? last.endSec : 0;
        spec.scenes.push({
          startSec: s,
          endSec: Number((s + 3).toFixed(2)),
          footageSrc: payload.src,
          footageStartSec: 0,
          footageVolume: 0,
          cameraMotion: "linear",
          zoomFrom: 1,
          zoomTo: 1.04,
          transitionIn: "none",
          label: baseName(payload.src).replace(/\.mp4$/i, ""),
        });
        repackScenes();
        state.selection = { type: "scene", index: spec.scenes.length - 1 };
        showToast(`Đã thêm cảnh mới từ ${baseName(payload.src)}`);
      }
      renderAll();
    } catch {}
  };

  // 7) DROP SFX FROM MEDIA BIN -> SFX/AUDIO TRACK
  tAud.ondragover = (ev) => {
    ev.preventDefault();
    tAud.classList.add("drag-over");
  };
  tAud.ondragleave = () => tAud.classList.remove("drag-over");
  tAud.ondrop = (ev) => {
    ev.preventDefault();
    tAud.classList.remove("drag-over");
    try {
      const payload = JSON.parse(ev.dataTransfer.getData("text/plain"));
      if (payload.kind !== "sfx") return;
      const rect = $("timelineContent").getBoundingClientRect();
      const atSec = Math.max(0, Number(((ev.clientX - rect.left) / state.pxPerSec).toFixed(2)));
      pushUndo();
      spec.sfx = spec.sfx || [];
      spec.sfx.push({ file: payload.src, atSec, volume: 0.52 });
      state.selection = { type: "sfx", index: spec.sfx.length - 1 };
      renderAll();
      showToast(`Đã thả SFX ${payload.src} @ ${atSec}s`);
    } catch {}
  };
}

function updatePlayheadPosition() {
  $("playhead").style.left = `${state.playhead * state.pxPerSec}px`;
}

/* ---------- Live 9:16 Preview + DIRECT TEXT DRAGGING ON CANVAS ---------- */
function findActiveScene(t) {
  const scenes = state.spec?.scenes || [];
  for (let i = 0; i < scenes.length; i++) {
    if (t >= scenes[i].startSec && (t < scenes[i].endSec || i === scenes.length - 1)) {
      return { scene: scenes[i], index: i };
    }
  }
  return scenes.length ? { scene: scenes[0], index: 0 } : null;
}

function updatePreview(forceSeekVideo) {
  const spec = state.spec;
  if (!spec) return;
  const dur = Number(spec.durationSec || 0);
  const t = Math.max(0, Math.min(dur, state.playhead));
  $("timeReadout").textContent = `${fmtTime(t)} / ${fmtTime(dur)}`;
  updatePlayheadPosition();

  const found = findActiveScene(t);
  const video = $("previewVideo");
  if (found) {
    const { scene, index } = found;
    const nextUrl = mediaUrl(scene.footageSrc);
    if (state.currentVideoSrc !== nextUrl) {
      state.currentVideoSrc = nextUrl;
      video.src = nextUrl;
    }
    const targetTime = Math.max(0, scene.footageStartSec + (t - scene.startSec) * (scene.playbackRate || 1));
    if (forceSeekVideo || Math.abs(video.currentTime - targetTime) > 0.22) {
      try { video.currentTime = targetTime; } catch {}
    }
    const p = Math.max(0, Math.min(1, (t - scene.startSec) / Math.max(0.01, scene.endSec - scene.startSec)));
    const scale = (scene.zoomFrom ?? 1) + ((scene.zoomTo ?? 1.04) - (scene.zoomFrom ?? 1)) * p;
    video.style.transform = `scale(${scale.toFixed(4)})`;
    video.muted = true;
    renderOverlays(t, scene, index);
  }
}

function highlightPart(text, hw, color, font, size) {
  const t = String(text || "");
  const h = String(hw || "").trim();
  if (!h) return esc(t);
  const idx = t.toLowerCase().indexOf(h.toLowerCase());
  if (idx === -1) return esc(t);
  return `${esc(t.slice(0, idx))}<span style="font-family:${font};font-size:${size}px;color:${color};margin:0 8px;display:inline-block;text-shadow:${SHADOW_3L}">${esc(t.slice(idx, idx + h.length))}</span>${esc(t.slice(idx + h.length))}`;
}

function startInlineEdit(el, targetNode, onInlineEdit) {
  if (!targetNode || targetNode.contentEditable === "true") return;
  el.classList.add("is-editing");
  targetNode.contentEditable = "true";
  targetNode.focus();

  try {
    const range = document.createRange();
    range.selectNodeContents(targetNode);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  } catch {}

  let undoSaved = false;
  const onInput = () => {
    if (!undoSaved) {
      pushUndo();
      undoSaved = true;
    }
    const val = targetNode.innerText.replace(/\r?\n/g, " ");
    onInlineEdit(targetNode.dataset.editKey, val);
  };
  const onKeyDown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      targetNode.blur();
    }
  };
  const onPointerDown = (e) => {
    e.stopPropagation();
  };
  const onBlur = () => {
    targetNode.removeEventListener("input", onInput);
    targetNode.removeEventListener("keydown", onKeyDown);
    targetNode.removeEventListener("pointerdown", onPointerDown);
    targetNode.removeEventListener("blur", onBlur);
    targetNode.contentEditable = "false";
    el.classList.remove("is-editing");
    renderTimeline();
    renderInspector();
    updatePreview(false);
  };

  targetNode.addEventListener("input", onInput);
  targetNode.addEventListener("keydown", onKeyDown);
  targetNode.addEventListener("pointerdown", onPointerDown);
  targetNode.addEventListener("blur", onBlur);
}

function attachCanvasDrag(el, { getTop, setTop, getOffsetX, setOffsetX, getSizeLabel, onScale, onInlineEdit, selObj }) {
  // Floating mini bar above selected overlay
  const miniBar = document.createElement("div");
  miniBar.className = "canvas-mini-bar";
  const infoSpan = document.createElement("span");
  const refreshInfo = () => {
    infoSpan.textContent = `X: ${Math.round(getOffsetX())} • Y: ${Math.round(getTop())} • ${getSizeLabel()}`;
  };
  refreshInfo();
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "canvas-mini-btn";
  editBtn.textContent = "✏️ Sửa chữ";
  editBtn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
  editBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const firstEditable = el.querySelector(".inline-editable");
    if (firstEditable && onInlineEdit) {
      startInlineEdit(el, firstEditable, onInlineEdit);
    }
  });
  miniBar.appendChild(infoSpan);
  miniBar.appendChild(editBtn);
  el.appendChild(miniBar);

  // 4 CapCut-style corner resize handles
  const corners = [
    { cls: "rc-nw", sx: -1, sy: -1 },
    { cls: "rc-ne", sx: 1, sy: -1 },
    { cls: "rc-sw", sx: -1, sy: 1 },
    { cls: "rc-se", sx: 1, sy: 1 },
  ];
  for (const c of corners) {
    const corner = document.createElement("div");
    corner.className = `resize-corner ${c.cls}`;
    corner.title = "Kéo góc để phóng to / thu nhỏ chữ";
    corner.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      state.selection = selObj;
      $("overlayCanvas").querySelectorAll(".draggable-overlay").forEach((o) => o.classList.remove("is-selected"));
      el.classList.add("is-selected");
      const startX = ev.clientX;
      const startY = ev.clientY;
      const baseScaleSnapshot = onScale(1, null, true);
      const scale = Math.max(0.1, getStageScale());
      let moved = false;

      const badge = document.createElement("div");
      badge.className = "drag-badge";
      badge.textContent = `Cỡ: ${getSizeLabel()}`;
      el.appendChild(badge);
      el.classList.add("is-dragging");

      const onMove = (e2) => {
        const dx = (e2.clientX - startX) / scale;
        const dy = (e2.clientY - startY) / scale;
        const delta = (dx * c.sx + dy * c.sy) * 0.7;
        if (Math.abs(delta) > 4 && !moved) {
          moved = true;
          pushUndo();
        }
        if (moved) {
          const factor = Math.max(0.45, Math.min(2.2, 1 + delta / 260));
          onScale(factor, baseScaleSnapshot, false);
          badge.textContent = `Cỡ: ${getSizeLabel()}`;
          refreshInfo();
        }
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        el.classList.remove("is-dragging");
        badge.remove();
        renderTimeline();
        renderInspector();
        updatePreview(false);
        if (moved) showToast(`Đã chỉnh cỡ chữ (${getSizeLabel()})`);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    el.appendChild(corner);
  }

  // Double-click any text node directly on the 9:16 video to edit inline
  el.querySelectorAll(".inline-editable").forEach((node) => {
    node.addEventListener("dblclick", (ev) => {
      ev.stopPropagation();
      state.selection = selObj;
      $("overlayCanvas").querySelectorAll(".draggable-overlay").forEach((o) => o.classList.remove("is-selected"));
      el.classList.add("is-selected");
      if (onInlineEdit) {
        startInlineEdit(el, node, onInlineEdit);
      }
    });
  });

  // Free 2D body drag (X + Y) with center snap guide
  el.addEventListener("pointerdown", (ev) => {
    if (
      el.classList.contains("is-editing") ||
      ev.target.classList.contains("resize-corner") ||
      ev.target.closest(".canvas-mini-bar") ||
      ev.target.closest('[contenteditable="true"]')
    ) {
      return;
    }
    ev.stopPropagation();
    state.selection = selObj;
    // Instant visual selection on first click
    $("overlayCanvas").querySelectorAll(".draggable-overlay").forEach((o) => o.classList.remove("is-selected"));
    el.classList.add("is-selected");

    const startX = ev.clientX;
    const startY = ev.clientY;
    const origX = getOffsetX();
    const origTop = getTop();
    const scale = getStageScale();
    const snapGuide = $("snapGuideV");
    let moved = false;

    const badge = document.createElement("div");
    badge.className = "drag-badge";
    badge.textContent = `X: ${Math.round(origX)} • Y: ${Math.round(origTop)}`;
    el.appendChild(badge);
    el.classList.add("is-dragging");

    const onMove = (e2) => {
      const dxCanvas = (e2.clientX - startX) / Math.max(0.1, scale);
      const dyCanvas = (e2.clientY - startY) / Math.max(0.1, scale);
      if ((Math.abs(dxCanvas) > 3 || Math.abs(dyCanvas) > 3) && !moved) {
        moved = true;
        pushUndo();
      }
      if (moved) {
        const rawX = origX + dxCanvas;
        let nextX;
        if (Math.abs(rawX) <= 18) {
          nextX = 0;
          if (snapGuide) snapGuide.hidden = false;
        } else {
          nextX = Math.round(Math.max(-420, Math.min(420, rawX)));
          if (snapGuide) snapGuide.hidden = true;
        }
        const nextTop = Math.round(Math.max(80, Math.min(1720, origTop + dyCanvas)));
        setOffsetX(nextX);
        setTop(nextTop);
        el.style.top = `${nextTop}px`;
        el.style.transform = `translateX(${nextX}px)`;
        badge.textContent = `X: ${nextX} • Y: ${nextTop}`;
        refreshInfo();
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.classList.remove("is-dragging");
      badge.remove();
      if (snapGuide) snapGuide.hidden = true;
      renderTimeline();
      renderInspector();
      if (moved) showToast(`Đã di chuyển đến X=${Math.round(getOffsetX())}, Y=${Math.round(getTop())}`);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  });
}

function renderOverlays(t, scene, sceneIdx) {
  const spec = state.spec;
  const box = $("overlayCanvas");
  box.innerHTML = `<div id="snapGuideV" class="snap-guide-v" hidden></div>`;

  // Hook draggable + resizable + inline-editable block
  const hook = spec.hook;
  if (hook && t >= hook.startSec && t <= hook.endSec) {
    const lines = hook.headlineLines || [];
    const el = document.createElement("div");
    const hTop = hook.top ?? 875;
    const hOffX = hook.offsetX ?? 0;
    const sTop = hook.topLineSize ?? 54;
    const sBig = hook.headlineFontSize ?? 108;
    const sL1 = hook.line1Size ?? 50;
    const sL2 = hook.line2Size ?? 34;
    el.className = `draggable-overlay ${state.selection.type === "hook" ? "is-selected" : ""}`;
    el.style.cssText = `position:absolute;left:80px;right:175px;top:${hTop}px;transform:translateX(${hOffX}px);display:flex;flex-direction:column;align-items:center;text-align:center;`;
    if (hook.layout === "metric-split" && lines.length === 4) {
      el.innerHTML = `
        <div class="inline-editable" data-edit-key="line:0" data-hk-top style="font-family:KanitBlack;font-size:${sTop}px;color:#FFE44D;line-height:1.3;white-space:nowrap;margin-bottom:6px;text-shadow:${SHADOW_3L}">${esc(lines[0])}</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:20px;">
          <div class="inline-editable" data-edit-key="line:1" data-hk-big style="font-family:KanitBlack;font-size:${sBig}px;color:#FFE44D;line-height:1;text-shadow:${SHADOW_3L}">${esc(lines[1])}</div>
          <div style="text-align:left;">
            <div class="inline-editable" data-edit-key="line:2" data-hk-l1 style="font-family:KanitBlack;font-size:${sL1}px;color:#FFFFFF;line-height:1.25;text-shadow:${SHADOW_3L}">${esc(lines[2])}</div>
            <div class="inline-editable" data-edit-key="line:3" data-hk-l2 style="font-family:KanitExtraBoldItalic;font-size:${sL2}px;color:#FFE44D;line-height:1.3;text-shadow:${SHADOW_3L}">${esc(lines[3])}</div>
          </div>
        </div>`;
    } else {
      el.innerHTML = lines.map((l, i) => `<div class="inline-editable" data-edit-key="line:${i}" style="font-family:KanitBlack;font-size:${sTop}px;color:#FFE44D;line-height:1.3;text-shadow:${SHADOW_3L}">${esc(l)}</div>`).join("");
    }
    attachCanvasDrag(el, {
      getTop: () => hook.top ?? 875,
      setTop: (v) => (hook.top = v),
      getOffsetX: () => hook.offsetX ?? 0,
      setOffsetX: (v) => (hook.offsetX = v),
      getSizeLabel: () => `${hook.topLineSize ?? 54}px`,
      onScale: (factor, snap, capture) => {
        if (capture) {
          return {
            topLineSize: hook.topLineSize ?? 54,
            headlineFontSize: hook.headlineFontSize ?? 108,
            line1Size: hook.line1Size ?? 50,
            line2Size: hook.line2Size ?? 34,
          };
        }
        hook.topLineSize = Math.max(24, Math.min(110, Math.round(snap.topLineSize * factor)));
        hook.headlineFontSize = Math.max(48, Math.min(200, Math.round(snap.headlineFontSize * factor)));
        hook.line1Size = Math.max(22, Math.min(96, Math.round(snap.line1Size * factor)));
        hook.line2Size = Math.max(18, Math.min(72, Math.round(snap.line2Size * factor)));
        const nTop = el.querySelector("[data-hk-top]");
        const nBig = el.querySelector("[data-hk-big]");
        const nL1 = el.querySelector("[data-hk-l1]");
        const nL2 = el.querySelector("[data-hk-l2]");
        if (nTop) nTop.style.fontSize = `${hook.topLineSize}px`;
        if (nBig) nBig.style.fontSize = `${hook.headlineFontSize}px`;
        if (nL1) nL1.style.fontSize = `${hook.line1Size}px`;
        if (nL2) nL2.style.fontSize = `${hook.line2Size}px`;
      },
      onInlineEdit: (key, val) => {
        if (key?.startsWith("line:")) {
          const i = Number(key.slice(5));
          hook.headlineLines[i] = val;
          const inp = $(`hLine${i}`);
          if (inp) inp.value = val;
        }
      },
      selObj: { type: "hook", index: 0 },
    });
    box.appendChild(el);
  }

  // Callout draggable + resizable + inline-editable block
  if (scene.callout) {
    const co = scene.callout;
    const cTop = co.top ?? 910;
    const cOffX = co.offsetX ?? 0;
    const mSize = co.mainSize ?? 46;
    const hSize = co.highlightSize ?? 76;
    const el = document.createElement("div");
    el.className = `draggable-overlay ${state.selection.type === "scene" && state.selection.index === sceneIdx ? "is-selected" : ""}`;
    el.style.cssText = `position:absolute;left:40px;right:40px;top:${cTop}px;transform:translateX(${cOffX}px);display:flex;flex-direction:column;align-items:center;text-align:center;`;
    if (co.styleVariant === "korean-glass") {
      el.innerHTML = `
        <div style="background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.2);border-radius:24px;padding:24px 36px;">
          <div class="inline-editable" data-edit-key="mainLine" data-co-main style="font-family:KanitBlack;font-size:${mSize}px;color:#FFFFFF;line-height:1.25">${esc(co.mainLine)}</div>
          <div style="width:90px;height:6px;background:#38BDF8;border-radius:99px;margin:10px auto"></div>
          ${co.subLine ? `<div class="inline-editable" data-edit-key="subLine" style="font-family:BeVietnamProMedium;font-size:32px;color:rgba(255,255,255,0.92)">${esc(co.subLine)}</div>` : ""}
        </div>`;
    } else if (co.styleVariant === "clean-editorial") {
      el.innerHTML = `
        <div style="background:rgba(255,255,255,0.92);border-radius:24px;padding:24px 36px;box-shadow:0 16px 40px rgba(0,0,0,0.35);">
          <div class="inline-editable" data-edit-key="mainLine" data-co-main style="font-family:KanitBlack;font-size:${mSize}px;color:#0F172A;line-height:1.25">${esc(co.mainLine)}</div>
          ${co.subLine ? `<div class="inline-editable" data-edit-key="subLine" style="font-family:BeVietnamProMedium;font-size:32px;color:#334155;margin-top:6px">${esc(co.subLine)}</div>` : ""}
        </div>`;
    } else {
      el.innerHTML = `
        <div class="inline-editable" data-edit-key="mainLine" data-co-main style="font-family:KanitBlack;font-size:${mSize}px;color:#FFFFFF;line-height:1.35;white-space:nowrap;text-shadow:${SHADOW_3L}">${highlightPart(co.mainLine, co.highlightWord, co.accentColor || "#FFE44D", "KanitBlack", hSize)}</div>
        ${co.subLine ? `<div class="inline-editable" data-edit-key="subLine" style="margin-top:8px;font-family:BeVietnamProMedium;font-size:32px;color:rgba(255,255,255,0.95);text-shadow:0 3px 14px rgba(0,0,0,0.6)">${esc(co.subLine)}</div>` : ""}
        ${co.showCartBadge ? `<div style="margin-top:20px;padding:14px 28px;border-radius:999px;background:rgba(15,23,42,0.75);border:1.5px solid rgba(255,255,255,0.35);font-family:BeVietnamProBold;font-size:32px;color:#FFFFFF">🛒 ${esc(co.cartLabel || "Tham khảo góc trái ↙")}</div>` : ""}`;
    }
    attachCanvasDrag(el, {
      getTop: () => co.top ?? 910,
      setTop: (v) => (co.top = v),
      getOffsetX: () => co.offsetX ?? 0,
      setOffsetX: (v) => (co.offsetX = v),
      getSizeLabel: () => `${co.mainSize ?? 46}px`,
      onScale: (factor, snap, capture) => {
        if (capture) {
          return { mainSize: co.mainSize ?? 46, highlightSize: co.highlightSize ?? 76 };
        }
        co.mainSize = Math.max(24, Math.min(96, Math.round(snap.mainSize * factor)));
        co.highlightSize = Math.max(36, Math.min(140, Math.round(snap.highlightSize * factor)));
        const nMain = el.querySelector("[data-co-main]");
        if (nMain) {
          nMain.style.fontSize = `${co.mainSize}px`;
          const hiSpan = nMain.querySelector("span");
          if (hiSpan) hiSpan.style.fontSize = `${co.highlightSize}px`;
        }
      },
      onInlineEdit: (key, val) => {
        if (key === "mainLine" || key === "subLine") {
          co[key] = val;
          const inp = key === "mainLine" ? $("fCoMain") : $("fCoSub");
          if (inp) inp.value = val;
        }
      },
      selObj: { type: "scene", index: sceneIdx },
    });
    box.appendChild(el);
  }

  // KeywordPop draggable + resizable + inline-editable block
  const kwIdx = (spec.keywordPops || []).findIndex((k) => t >= k.atSec && t <= k.atSec + (k.durationSec ?? 1.6));
  if (kwIdx !== -1) {
    const kw = spec.keywordPops[kwIdx];
    const kSize = kw.fontSize ?? 48;
    const kOffX = kw.offsetX ?? 0;
    const el = document.createElement("div");
    el.className = `draggable-overlay ${state.selection.type === "keyword" && state.selection.index === kwIdx ? "is-selected" : ""}`;
    el.style.cssText = `position:absolute;left:40px;right:40px;top:${kw.top ?? 1040}px;transform:translateX(${kOffX}px);text-align:center;`;
    el.innerHTML = `<div class="inline-editable" data-edit-key="text" data-kw-main style="font-family:KanitExtraBoldItalic;font-size:${kSize}px;color:#FFFFFF;text-shadow:${SHADOW_3L}">${highlightPart(kw.text, kw.highlightWord, kw.accentColor || "#FFE44D", "KanitBlack", Math.round(kSize * 1.4))}</div>`;
    attachCanvasDrag(el, {
      getTop: () => kw.top ?? 1040,
      setTop: (v) => (kw.top = v),
      getOffsetX: () => kw.offsetX ?? 0,
      setOffsetX: (v) => (kw.offsetX = v),
      getSizeLabel: () => `${kw.fontSize ?? 48}px`,
      onScale: (factor, snap, capture) => {
        if (capture) return { fontSize: kw.fontSize ?? 48 };
        kw.fontSize = Math.max(24, Math.min(110, Math.round(snap.fontSize * factor)));
        const nMain = el.querySelector("[data-kw-main]");
        if (nMain) {
          nMain.style.fontSize = `${kw.fontSize}px`;
          const hiSpan = nMain.querySelector("span");
          if (hiSpan) hiSpan.style.fontSize = `${Math.round(kw.fontSize * 1.4)}px`;
        }
      },
      onInlineEdit: (key, val) => {
        if (key === "text") {
          kw.text = val;
          const inp = $("kText");
          if (inp) inp.value = val;
        }
      },
      selObj: { type: "keyword", index: kwIdx },
    });
    box.appendChild(el);
  }
}

/* ---------- Playback ---------- */
function playOneShotSfx(file, volume = 0.5) {
  const a = new Audio(mediaUrl(`assets/sfx/${file}`));
  a.volume = Math.max(0, Math.min(1, volume));
  a.play().catch(() => {});
}

function play() {
  if (!state.spec || state.playing) return;
  if (state.playhead >= state.spec.durationSec - 0.05) state.playhead = 0;
  state.playing = true;
  state.lastTickMs = performance.now();
  state.firedSfxIndices.clear();
  $("btnPlay").textContent = "⏸ Dừng";
  const vo = $("voiceAudio");
  const bgm = $("bgmAudio");
  if (vo.src) {
    vo.currentTime = Math.min(vo.duration || state.playhead, state.playhead);
    vo.volume = Math.max(0, Math.min(1, state.spec.voiceover?.volume ?? 1));
    vo.play().catch(() => {});
  }
  if (bgm.src) {
    bgm.currentTime = state.playhead % Math.max(1, bgm.duration || 60);
    bgm.volume = Math.max(0, Math.min(1, state.spec.bgm?.volume ?? 0.14));
    bgm.play().catch(() => {});
  }
  const loop = (now) => {
    if (!state.playing) return;
    const dt = (now - state.lastTickMs) / 1000;
    state.lastTickMs = now;
    state.playhead += dt;
    (state.spec.sfx || []).forEach((s, idx) => {
      if (!state.firedSfxIndices.has(idx) && state.playhead >= s.atSec && state.playhead - s.atSec < 0.18) {
        state.firedSfxIndices.add(idx);
        playOneShotSfx(s.file, s.volume ?? 0.5);
      }
    });
    if (state.playhead >= state.spec.durationSec) {
      state.playhead = state.spec.durationSec;
      updatePreview(false);
      pause();
      return;
    }
    updatePreview(false);
    state.rafId = requestAnimationFrame(loop);
  };
  state.rafId = requestAnimationFrame(loop);
}

function pause() {
  state.playing = false;
  $("btnPlay").textContent = "▶ Phát";
  if (state.rafId) cancelAnimationFrame(state.rafId);
  $("voiceAudio").pause();
  $("bgmAudio").pause();
}

function seekTo(sec) {
  state.playhead = Math.max(0, Math.min(Number(state.spec?.durationSec || 0), sec));
  state.firedSfxIndices.clear();
  if (state.playing && $("voiceAudio").src) {
    $("voiceAudio").currentTime = state.playhead;
  }
  updatePreview(true);
}

/* ---------- Simple Basic / Advanced Inspector ---------- */
function renderInspector() {
  document.querySelectorAll("[data-insp-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.inspTab === state.inspTab);
  });
  const titleEl = $("inspectorTitle");
  const body = $("inspectorBody");
  const spec = state.spec;
  if (!spec) return;

  if (state.selection.type === "scene") {
    const idx = state.selection.index;
    const sc = spec.scenes[idx];
    if (!sc) return;
    titleEl.textContent = `Cảnh #${idx + 1} / ${spec.scenes.length}`;
    const co = sc.callout || null;

    if (state.inspTab === "basic") {
      body.innerHTML = `
        <div class="section-card">
          <h3>Chỉnh nhanh cảnh này</h3>
          <div class="field"><label>Ghi chú cảnh</label><input id="fLabel" type="text" value="${esc(sc.label || "")}" /></div>
          <div class="field">
            <label>Chọn đoạn trong clip <span id="fFootStartVal" class="val-chip">${Number(sc.footageStartSec).toFixed(1)}s</span></label>
            <input id="fFootSlider" type="range" min="0" max="115" step="0.2" value="${sc.footageStartSec}" />
          </div>
          <div class="btn-row">
            <button type="button" class="btn" id="btnJumpScene">⏩ Xem cảnh này</button>
            <button type="button" class="btn btn-danger" id="btnDelScene">🗑 Xóa</button>
          </div>
        </div>
        <div class="section-card">
          <h3>Chữ trên cảnh</h3>
          <label class="toggle-pill"><input id="fHasCallout" type="checkbox" ${co ? "checked" : ""} /><span>Hiện chữ Callout</span></label>
          ${co ? `
            <div class="field"><label>Dòng chính</label><input id="fCoMain" type="text" value="${esc(co.mainLine || "")}" /></div>
            <div class="field"><label>Từ nhấn màu vàng</label><input id="fCoHi" type="text" value="${esc(co.highlightWord || "")}" /></div>
            <div class="field"><label>Dòng phụ</label><input id="fCoSub" type="text" value="${esc(co.subLine || "")}" /></div>
            <div class="field">
              <label>Cỡ chữ chính <span id="fCoSizeVal" class="val-chip">${co.mainSize ?? 46}px</span></label>
              <input id="fCoSize" type="range" min="24" max="96" step="1" value="${co.mainSize ?? 46}" />
            </div>
            <div class="field">
              <label>Cỡ từ nhấn <span id="fCoHiSizeVal" class="val-chip">${co.highlightSize ?? 76}px</span></label>
              <input id="fCoHiSize" type="range" min="36" max="140" step="1" value="${co.highlightSize ?? 76}" />
            </div>
            <div class="field">
              <label>Vị trí ngang X <span id="fCoOffXVal" class="val-chip">${co.offsetX ?? 0}px</span></label>
              <div style="display:flex;gap:6px;align-items:center;">
                <input id="fCoOffX" type="range" min="-420" max="420" step="5" value="${co.offsetX ?? 0}" style="flex:1;" />
                <button type="button" class="btn btn-icon" id="btnCoCenter" title="Căn giữa ngang">Căn giữa</button>
              </div>
            </div>
            <label class="toggle-pill"><input id="fCoCart" type="checkbox" ${co.showCartBadge ? "checked" : ""} /><span>Hiện nút giỏ hàng</span></label>
          ` : ""}
        </div>`;

      $("fLabel").addEventListener("change", (e) => { pushUndo(); sc.label = e.target.value; renderTimeline(); });
      $("fFootSlider").addEventListener("input", (e) => {
        sc.footageStartSec = Number(e.target.value);
        $("fFootStartVal").textContent = `${sc.footageStartSec.toFixed(1)}s`;
        state.playhead = sc.startSec + 0.05;
        updatePreview(true);
      });
      $("fFootSlider").addEventListener("change", () => { state.dirty = true; syncDirtyAndUndoUI(); });
      $("fHasCallout").addEventListener("change", (e) => {
        pushUndo();
        sc.callout = e.target.checked
          ? { styleVariant: "clean-minimal", textPreset: "honey", accentColor: "#FFE44D", baseFont: "Kanit-Black.ttf", highlightFont: "Kanit-Black.ttf", mainLine: "NỘI DUNG CHÍNH", highlightWord: "CHÍNH", subLine: "Mô tả ngắn", top: 910, mainSize: 46, highlightSize: 76 }
          : undefined;
        renderAll();
      });
      if (co) {
        ["fCoMain", "fCoHi", "fCoSub"].forEach((id, i) => {
          const keys = ["mainLine", "highlightWord", "subLine"];
          let undoSaved = false;
          $(id).addEventListener("focus", () => (undoSaved = false));
          $(id).addEventListener("input", (e) => {
            if (!undoSaved) { pushUndo(); undoSaved = true; }
            co[keys[i]] = e.target.value;
            updatePreview(false);
          });
        });
        let coSzUndo = false;
        $("fCoSize").addEventListener("pointerdown", () => (coSzUndo = false));
        $("fCoSize").addEventListener("input", (e) => {
          if (!coSzUndo) { pushUndo(); coSzUndo = true; }
          co.mainSize = Number(e.target.value);
          $("fCoSizeVal").textContent = `${co.mainSize}px`;
          updatePreview(false);
        });
        let coHiUndo = false;
        $("fCoHiSize").addEventListener("pointerdown", () => (coHiUndo = false));
        $("fCoHiSize").addEventListener("input", (e) => {
          if (!coHiUndo) { pushUndo(); coHiUndo = true; }
          co.highlightSize = Number(e.target.value);
          $("fCoHiSizeVal").textContent = `${co.highlightSize}px`;
          updatePreview(false);
        });
        let coXUndo = false;
        $("fCoOffX").addEventListener("pointerdown", () => (coXUndo = false));
        $("fCoOffX").addEventListener("input", (e) => {
          if (!coXUndo) { pushUndo(); coXUndo = true; }
          co.offsetX = Number(e.target.value);
          $("fCoOffXVal").textContent = `${co.offsetX}px`;
          updatePreview(false);
        });
        $("btnCoCenter").addEventListener("click", () => {
          pushUndo();
          co.offsetX = 0;
          $("fCoOffX").value = 0;
          $("fCoOffXVal").textContent = "0px";
          updatePreview(false);
        });
        $("fCoCart").addEventListener("change", (e) => { pushUndo(); co.showCartBadge = e.target.checked; updatePreview(false); });
      }
      $("btnJumpScene").addEventListener("click", () => seekTo(sc.startSec + 0.05));
      $("btnDelScene").addEventListener("click", () => {
        if (spec.scenes.length <= 1) return showToast("Cần ít nhất 1 cảnh!");
        pushUndo();
        spec.scenes.splice(idx, 1);
        repackScenes();
        state.selection = { type: "scene", index: Math.max(0, idx - 1) };
        renderAll();
      });
    } else {
      body.innerHTML = `
        <div class="section-card">
          <h3>Thông số kỹ thuật</h3>
          <div class="field"><label>File clip</label><select id="fClip">${state.clips.map((c) => `<option value="${esc(c)}" ${c === sc.footageSrc ? "selected" : ""}>${esc(baseName(c))}</option>`).join("")}</select></div>
          <div class="field-row">
            <div class="field"><label>Start (s)</label><input id="fStart" type="number" step="0.1" value="${sc.startSec}" /></div>
            <div class="field"><label>End (s)</label><input id="fEnd" type="number" step="0.1" value="${sc.endSec}" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label>Zoom From</label><input id="fZoomFrom" type="number" step="0.01" value="${sc.zoomFrom ?? 1}" /></div>
            <div class="field"><label>Zoom To</label><input id="fZoomTo" type="number" step="0.01" value="${sc.zoomTo ?? 1.04}" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label>Motion</label><select id="fMotion">${CAMERA_MOTIONS.map((m) => `<option ${m === (sc.cameraMotion || "linear") ? "selected" : ""}>${m}</option>`).join("")}</select></div>
            <div class="field"><label>Transition</label><select id="fTrans">${TRANSITIONS.map((tr) => `<option ${tr === (sc.transitionIn || "none") ? "selected" : ""}>${tr}</option>`).join("")}</select></div>
          </div>
          <div class="field"><label>Âm lượng footage (0 = tắt)</label><input id="fFootVol" type="number" step="0.05" min="0" max="1" value="${sc.footageVolume ?? 0}" /></div>
        </div>
        ${co ? `
        <div class="section-card">
          <h3>Kiểu chữ Callout</h3>
          <div class="field-row">
            <div class="field"><label>Phong cách</label><select id="fCoStyle">${CALLOUT_STYLES.map((st) => `<option ${st === (co.styleVariant || "clean-minimal") ? "selected" : ""}>${st}</option>`).join("")}</select></div>
            <div class="field"><label>Vị trí Y (px)</label><input id="fCoTop" type="number" step="10" value="${co.top ?? 910}" /></div>
          </div>
          <div class="field"><label>Màu nhấn (hex)</label><input id="fCoColor" type="text" value="${esc(co.accentColor || "#FFE44D")}" /></div>
        </div>` : ""}`;
      const bind = (id, fn) => { const el = $(id); if (el) el.addEventListener("change", () => { pushUndo(); fn(el); renderTimeline(); updatePreview(true); }); };
      bind("fClip", (el) => (sc.footageSrc = el.value));
      bind("fStart", (el) => { const v = Number(el.value || 0); sc.startSec = v; if (idx > 0) spec.scenes[idx - 1].endSec = v; repackScenes(); });
      bind("fEnd", (el) => { const v = Number(el.value || 0); sc.endSec = v; if (idx < spec.scenes.length - 1) spec.scenes[idx + 1].startSec = v; repackScenes(); });
      bind("fZoomFrom", (el) => (sc.zoomFrom = Number(el.value || 1)));
      bind("fZoomTo", (el) => (sc.zoomTo = Number(el.value || 1.04)));
      bind("fMotion", (el) => (sc.cameraMotion = el.value));
      bind("fTrans", (el) => (sc.transitionIn = el.value));
      bind("fFootVol", (el) => (sc.footageVolume = Number(el.value || 0)));
      bind("fCoStyle", (el) => (sc.callout.styleVariant = el.value));
      bind("fCoTop", (el) => (sc.callout.top = Number(el.value || 910)));
      bind("fCoColor", (el) => (sc.callout.accentColor = el.value));
    }
  } else if (state.selection.type === "hook" && spec.hook) {
    const h = spec.hook;
    h.headlineLines = h.headlineLines || [];
    const lines = h.headlineLines;
    const is4 = lines.length === 4;
    const labels = is4
      ? ["Dòng trên (vàng)", "Số lớn (vàng)", "Chữ chính (trắng)", "Dòng phụ (vàng nghiêng)"]
      : lines.map((_, i) => `Dòng ${i + 1}`);
    const sTop = h.topLineSize ?? 54;
    const sBig = h.headlineFontSize ?? 108;
    const sL1 = h.line1Size ?? 50;
    const sL2 = h.line2Size ?? 34;
    const hTop = h.top ?? 875;

    titleEl.textContent = "Chỉnh sửa Hook";
    body.innerHTML = `
      <div class="section-card">
        <h3>Nội dung Hook (gõ đổi trực tiếp)</h3>
        ${lines.map((l, i) => `
          <div class="field">
            <label>${esc(labels[i])}</label>
            <input id="hLine${i}" type="text" value="${esc(l)}" />
          </div>`).join("")}
      </div>
      <div class="section-card">
        <h3>Cỡ chữ &amp; Vị trí (kéo góc trên video)</h3>
        <div class="field">
          <label>Dòng trên <span id="hTopSzVal" class="val-chip">${sTop}px</span></label>
          <input id="hTopSz" type="range" min="24" max="110" step="1" value="${sTop}" />
        </div>
        ${is4 ? `
          <div class="field">
            <label>Số lớn <span id="hBigSzVal" class="val-chip">${sBig}px</span></label>
            <input id="hBigSz" type="range" min="48" max="200" step="1" value="${sBig}" />
          </div>
          <div class="field">
            <label>Chữ chính <span id="hL1SzVal" class="val-chip">${sL1}px</span></label>
            <input id="hL1Sz" type="range" min="22" max="96" step="1" value="${sL1}" />
          </div>
          <div class="field">
            <label>Dòng phụ <span id="hL2SzVal" class="val-chip">${sL2}px</span></label>
            <input id="hL2Sz" type="range" min="18" max="72" step="1" value="${sL2}" />
          </div>` : ""}
        <div class="field">
          <label>Vị trí dọc Y <span id="hTopVal" class="val-chip">${hTop}px</span></label>
          <input id="hTopSlider" type="range" min="200" max="1500" step="5" value="${hTop}" />
        </div>
        <div class="field">
          <label>Vị trí ngang X <span id="hOffXVal" class="val-chip">${h.offsetX ?? 0}px</span></label>
          <div style="display:flex;gap:6px;align-items:center;">
            <input id="hOffXSlider" type="range" min="-420" max="420" step="5" value="${h.offsetX ?? 0}" style="flex:1;" />
            <button type="button" class="btn btn-icon" id="btnHookCenter" title="Căn giữa ngang">Căn giữa</button>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label>Bắt đầu (s)</label><input id="hStart" type="number" step="0.1" value="${h.startSec}" /></div>
          <div class="field"><label>Kết thúc (s)</label><input id="hEnd" type="number" step="0.1" value="${h.endSec}" /></div>
        </div>
      </div>`;

    lines.forEach((_, i) => {
      const inp = $(`hLine${i}`);
      let undoSaved = false;
      inp.addEventListener("focus", () => (undoSaved = false));
      inp.addEventListener("input", (e) => {
        if (!undoSaved) { pushUndo(); undoSaved = true; }
        h.headlineLines[i] = e.target.value;
        updatePreview(false);
      });
    });

    const bindSlider = (id, valId, key) => {
      const el = $(id);
      if (!el) return;
      let undoSaved = false;
      el.addEventListener("pointerdown", () => (undoSaved = false));
      el.addEventListener("input", (e) => {
        if (!undoSaved) { pushUndo(); undoSaved = true; }
        h[key] = Number(e.target.value);
        $(valId).textContent = `${h[key]}px`;
        updatePreview(false);
      });
    };
    bindSlider("hTopSz", "hTopSzVal", "topLineSize");
    bindSlider("hBigSz", "hBigSzVal", "headlineFontSize");
    bindSlider("hL1Sz", "hL1SzVal", "line1Size");
    bindSlider("hL2Sz", "hL2SzVal", "line2Size");
    bindSlider("hTopSlider", "hTopVal", "top");
    bindSlider("hOffXSlider", "hOffXVal", "offsetX");
    $("btnHookCenter").addEventListener("click", () => {
      pushUndo();
      h.offsetX = 0;
      $("hOffXSlider").value = 0;
      $("hOffXVal").textContent = "0px";
      updatePreview(false);
    });

    ["hStart", "hEnd"].forEach((id) =>
      $(id).addEventListener("change", () => {
        pushUndo();
        h.startSec = Number($("hStart").value || 0);
        h.endSec = Number($("hEnd").value || 3.5);
        renderTimeline();
        updatePreview(true);
      })
    );
  } else if (state.selection.type === "keyword") {
    const idx = state.selection.index;
    const kw = (spec.keywordPops || [])[idx];
    if (!kw) return;
    const kSize = kw.fontSize ?? 48;
    const kTop = kw.top ?? 1040;
    titleEl.textContent = `Chữ bật #${idx + 1}`;
    body.innerHTML = `
      <div class="section-card">
        <h3>Nội dung &amp; Cỡ chữ</h3>
        <div class="field"><label>Nội dung</label><input id="kText" type="text" value="${esc(kw.text)}" /></div>
        <div class="field"><label>Từ nhấn màu vàng</label><input id="kHi" type="text" value="${esc(kw.highlightWord || "")}" /></div>
        <div class="field">
          <label>Cỡ chữ <span id="kSizeVal" class="val-chip">${kSize}px</span></label>
          <input id="kSize" type="range" min="24" max="110" step="1" value="${kSize}" />
        </div>
        <div class="field">
          <label>Vị trí dọc Y <span id="kTopVal" class="val-chip">${kTop}px</span></label>
          <input id="kTop" type="range" min="200" max="1500" step="5" value="${kTop}" />
        </div>
        <div class="field">
          <label>Vị trí ngang X <span id="kOffXVal" class="val-chip">${kw.offsetX ?? 0}px</span></label>
          <div style="display:flex;gap:6px;align-items:center;">
            <input id="kOffX" type="range" min="-420" max="420" step="5" value="${kw.offsetX ?? 0}" style="flex:1;" />
            <button type="button" class="btn btn-icon" id="btnKwCenter" title="Căn giữa ngang">Căn giữa</button>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label>Hiện lúc (s)</label><input id="kAt" type="number" step="0.1" value="${kw.atSec}" /></div>
          <div class="field"><label>Độ dài (s)</label><input id="kDur" type="number" step="0.1" value="${kw.durationSec ?? 1.6}" /></div>
        </div>
        <button type="button" class="btn btn-danger" id="btnDelKw">🗑 Xóa chữ bật</button>
      </div>`;
    ["kText", "kHi"].forEach((id, i) => {
      const key = i === 0 ? "text" : "highlightWord";
      let undoSaved = false;
      $(id).addEventListener("focus", () => (undoSaved = false));
      $(id).addEventListener("input", (e) => {
        if (!undoSaved) { pushUndo(); undoSaved = true; }
        kw[key] = e.target.value;
        renderTimeline();
        updatePreview(false);
      });
    });
    let kSzUndo = false;
    $("kSize").addEventListener("pointerdown", () => (kSzUndo = false));
    $("kSize").addEventListener("input", (e) => {
      if (!kSzUndo) { pushUndo(); kSzUndo = true; }
      kw.fontSize = Number(e.target.value);
      $("kSizeVal").textContent = `${kw.fontSize}px`;
      updatePreview(false);
    });
    let kTopUndo = false;
    $("kTop").addEventListener("pointerdown", () => (kTopUndo = false));
    $("kTop").addEventListener("input", (e) => {
      if (!kTopUndo) { pushUndo(); kTopUndo = true; }
      kw.top = Number(e.target.value);
      $("kTopVal").textContent = `${kw.top}px`;
      updatePreview(false);
    });
    let kXUndo = false;
    $("kOffX").addEventListener("pointerdown", () => (kXUndo = false));
    $("kOffX").addEventListener("input", (e) => {
      if (!kXUndo) { pushUndo(); kXUndo = true; }
      kw.offsetX = Number(e.target.value);
      $("kOffXVal").textContent = `${kw.offsetX}px`;
      updatePreview(false);
    });
    $("btnKwCenter").addEventListener("click", () => {
      pushUndo();
      kw.offsetX = 0;
      $("kOffX").value = 0;
      $("kOffXVal").textContent = "0px";
      updatePreview(false);
    });
    ["kAt", "kDur"].forEach((id) =>
      $(id).addEventListener("change", () => {
        pushUndo();
        kw.atSec = Number($("kAt").value || 0);
        kw.durationSec = Number($("kDur").value || 1.6);
        renderTimeline();
        updatePreview(false);
      })
    );
    $("btnDelKw").addEventListener("click", () => { pushUndo(); spec.keywordPops.splice(idx, 1); state.selection = { type: "scene", index: 0 }; renderAll(); });
  } else if (state.selection.type === "sfx") {
    const idx = state.selection.index;
    const s = (spec.sfx || [])[idx];
    if (!s) return;
    titleEl.textContent = `Hiệu ứng âm thanh #${idx + 1}`;
    body.innerHTML = `
      <div class="section-card">
        <div class="field"><label>File SFX</label><select id="sFile">${state.sfxList.map((f) => `<option ${f === s.file ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div>
        <div class="field-row">
          <div class="field"><label>Mốc giây (s)</label><input id="sAt" type="number" step="0.05" value="${s.atSec}" /></div>
          <div class="field"><label>Âm lượng</label><input id="sVol" type="number" step="0.05" min="0" max="1" value="${s.volume ?? 0.5}" /></div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn" id="btnPrevSfx">▶ Nghe thử</button>
          <button type="button" class="btn btn-danger" id="btnDelSfx">🗑 Xóa</button>
        </div>
      </div>`;
    ["sFile", "sAt", "sVol"].forEach((id) =>
      $(id).addEventListener("change", () => {
        pushUndo();
        s.file = $("sFile").value;
        s.atSec = Number($("sAt").value || 0);
        s.volume = Number($("sVol").value || 0.5);
        renderTimeline();
      })
    );
    $("btnPrevSfx").addEventListener("click", () => playOneShotSfx(s.file, s.volume ?? 0.5));
    $("btnDelSfx").addEventListener("click", () => { pushUndo(); spec.sfx.splice(idx, 1); state.selection = { type: "scene", index: 0 }; renderAll(); });
  } else if (state.selection.type === "audio") {
    titleEl.textContent = "Âm thanh";
    body.innerHTML = `
      <div class="section-card">
        <h3>Giọng đọc &amp; Nhạc nền</h3>
        <div class="field"><label>Âm lượng giọng đọc</label><input id="aVoVol" type="range" step="0.05" min="0" max="1.5" value="${spec.voiceover?.volume ?? 1}" /></div>
        <div class="field"><label>Âm lượng nhạc nền</label><input id="aBgmVol" type="range" step="0.02" min="0" max="0.6" value="${spec.bgm?.volume ?? 0.14}" /></div>
      </div>`;
    $("aVoVol").addEventListener("input", (e) => { if (spec.voiceover) spec.voiceover.volume = Number(e.target.value); });
    $("aBgmVol").addEventListener("input", (e) => { if (spec.bgm) spec.bgm.volume = Number(e.target.value); renderTimeline(); });
  }
}

/* ---------- Actions ---------- */
async function saveSpec() {
  if (!state.projectId || !state.spec) return;
  await apiJson(`/api/project/save?id=${encodeURIComponent(state.projectId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state.spec),
  });
  state.dirty = false;
  syncDirtyAndUndoUI();
  showToast("Đã lưu edit_spec.json!");
}

async function runValidate() {
  if (!state.projectId) return;
  if (state.dirty) await saveSpec();
  const data = await apiJson(`/api/project/validate?id=${encodeURIComponent(state.projectId)}`, { method: "POST" });
  $("validateOutput").textContent = data.output || "(Không có output)";
  $("validateDialog").showModal();
}

async function startRender() {
  if (!state.projectId) return;
  if (state.dirty) await saveSpec();
  await apiJson(`/api/project/render?id=${encodeURIComponent(state.projectId)}`, { method: "POST" });
  $("renderDialog").showModal();
  clearInterval(state.renderPollTimer);
  const poll = async () => {
    const st = await apiJson("/api/render/status");
    $("renderStatusText").textContent = st.statusText;
    $("renderProgressBar").style.width = `${st.progressPct}%`;
    $("renderLogs").textContent = (st.logsTail || []).join("\n");
    if (!st.running) {
      clearInterval(state.renderPollTimer);
      showToast(st.lastError ? st.lastError : "Đã xuất xong MP4!");
    }
  };
  await poll();
  state.renderPollTimer = setInterval(poll, 1200);
}

function splitAtPlayhead() {
  const found = findActiveScene(state.playhead);
  if (!found) return;
  const { scene, index } = found;
  if (state.playhead - scene.startSec < 0.4 || scene.endSec - state.playhead < 0.4) {
    return showToast("Đưa kim vào giữa cảnh rồi bấm cắt!");
  }
  pushUndo();
  const cutT = Number(state.playhead.toFixed(2));
  const second = {
    ...structuredClone(scene),
    startSec: cutT,
    footageStartSec: Number((scene.footageStartSec + (cutT - scene.startSec) * (scene.playbackRate || 1)).toFixed(2)),
    callout: undefined,
    transitionIn: "none",
    label: `${scene.label || "Cảnh"} (2)`,
  };
  scene.endSec = cutT;
  state.spec.scenes.splice(index + 1, 0, second);
  state.selection = { type: "scene", index: index + 1 };
  renderAll();
  showToast(`Đã cắt tại ${cutT}s`);
}

function bindEvents() {
  $("projectSelect").addEventListener("change", (e) => loadProject(e.target.value));
  $("btnUndo").addEventListener("click", undo);
  $("btnRedo").addEventListener("click", redo);
  $("btnSave").addEventListener("click", () => saveSpec().catch((e) => showToast(e.message)));
  $("btnValidate").addEventListener("click", () => runValidate().catch((e) => showToast(e.message)));
  $("btnRender").addEventListener("click", () => startRender().catch((e) => showToast(e.message)));

  $("chkSafeZone").addEventListener("change", (e) => {
    $("safeZoneOverlay").hidden = !e.target.checked;
  });

  $("btnPlay").addEventListener("click", () => (state.playing ? pause() : play()));
  $("btnStepBack").addEventListener("click", () => seekTo(state.playhead - 0.1));
  $("btnStepFwd").addEventListener("click", () => seekTo(state.playhead + 0.1));
  $("btnSplit").addEventListener("click", splitAtPlayhead);
  $("btnAddKeyword").addEventListener("click", () => {
    pushUndo();
    state.spec.keywordPops = state.spec.keywordPops || [];
    state.spec.keywordPops.push({
      text: "CHỮ MỚI",
      highlightWord: "MỚI",
      atSec: Number(state.playhead.toFixed(2)),
      durationSec: 1.6,
      top: 1040,
      style: "clean-minimal",
      accentColor: "#FFE44D",
    });
    state.selection = { type: "keyword", index: state.spec.keywordPops.length - 1 };
    renderAll();
  });
  $("btnMuteAll").addEventListener("click", () => {
    pushUndo();
    for (const sc of state.spec.scenes || []) sc.footageVolume = 0;
    renderInspector();
    showToast("Đã tắt 100% tiếng footage gốc!");
  });
  $("zoomSlider").addEventListener("input", (e) => {
    state.pxPerSec = Number(e.target.value);
    $("zoomVal").textContent = `${state.pxPerSec}px/s`;
    renderTimeline();
  });
  document.querySelectorAll("[data-bin-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.binTab = btn.dataset.binTab;
      renderBin();
    })
  );
  document.querySelectorAll("[data-insp-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.inspTab = btn.dataset.inspTab;
      renderInspector();
    })
  );

  // Smooth playhead scrubbing on ruler
  const ruler = $("timeRuler");
  ruler.addEventListener("pointerdown", (ev) => {
    const scrub = (e2) => {
      const rect = ruler.getBoundingClientRect();
      seekTo((e2.clientX - rect.left) / state.pxPerSec);
    };
    scrub(ev);
    const onUp = () => {
      window.removeEventListener("pointermove", scrub);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", scrub);
    window.addEventListener("pointerup", onUp);
  });

  document.querySelectorAll("[data-close-dialog]").forEach((b) =>
    b.addEventListener("click", () => $(b.dataset.closeDialog).close())
  );

  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
    if (e.code === "Space") { e.preventDefault(); state.playing ? pause() : play(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seekTo(state.playhead - 0.1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); seekTo(state.playhead + 0.1); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveSpec().catch((err) => showToast(err.message)); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
    else if (e.key.toLowerCase() === "s" && !e.ctrlKey && !e.metaKey) { splitAtPlayhead(); }
  });
}

init().catch((err) => {
  console.error(err);
  showToast(`Lỗi: ${err.message}`);
});
