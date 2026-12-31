#!/usr/bin/env python3
"""Pre-flight validator for edit_spec.json and script.txt enforcing channel rules."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
CHANNELS_CONFIG_PATH = ROOT_DIR / "prompts" / "channels_config.json"
RAW_ENGLISH_WORDS = ("test", "review", "3d", "set", "box", "full")


def configure_utf8_console() -> None:
    """Đảm bảo in tiếng Việt không bị lỗi mã hóa trên Windows PowerShell."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def probe_duration(file_path: Path, cache: dict[Path, float | None]) -> float | None:
    if file_path in cache:
        return cache[file_path]
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        cache[file_path] = None
        return None
    cmd = [
        ffprobe,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(file_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and res.stdout.strip():
        try:
            dur = float(res.stdout.strip())
            cache[file_path] = dur
            return dur
        except ValueError:
            pass
    cache[file_path] = None
    return None


def resolve_asset_path(rel_or_abs: str) -> Path:
    p = Path(rel_or_abs)
    if p.is_absolute():
        return p
    return ROOT_DIR / p


def check_forbidden_text(text: str, location: str, errors: list[str]) -> None:
    if not text:
        return
    if re.search(r"\btest\b", text, flags=re.IGNORECASE):
        errors.append(
            f"[TỪ CẤM] {location}: chứa từ 'test' ('{text}') — đổi sang 'THỬ NGHIỆM THỰC TẾ'!"
        )
    if re.search(r"bụng.*?\b(trề|trễ)\b|\b(trề|trễ)\b.*?bụng", text, flags=re.IGNORECASE):
        errors.append(
            f"[TỪ CẤM] {location}: dùng 'trề/trễ' với 'bụng' ('{text}') — đổi sang 'bụng bị trì xuống'!"
        )
    if "·" in text or "•" in text:
        errors.append(
            f"[TỪ CẤM] {location}: không dùng dấu '·'/'•' nối 2 vế chữ ('{text}') — viết 1 câu ngắn tự nhiên!"
        )


def validate(spec_path: Path, script_path: Path | None, strict: bool) -> int:
    errors: list[str] = []
    warnings: list[str] = []
    passes: list[str] = []
    duration_cache: dict[Path, float | None] = {}

    if not spec_path.is_file():
        print(f"ERROR: Không tìm thấy file spec: {spec_path}", file=sys.stderr)
        return 1

    try:
        spec = json.loads(spec_path.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"ERROR: Không đọc được JSON ({spec_path}): {exc}", file=sys.stderr)
        return 1

    duration_sec = float(spec.get("durationSec", 0.0) or 0.0)
    scenes = spec.get("scenes") or []
    sfx_list = spec.get("sfx") or []
    words = spec.get("words") or []
    hook = spec.get("hook") or {}

    # 0. Channel & Theme validation
    channels_map: dict = {}
    if CHANNELS_CONFIG_PATH.is_file():
        try:
            channels_map = (
                json.loads(CHANNELS_CONFIG_PATH.read_text(encoding="utf-8")).get("channels") or {}
            )
        except Exception as exc:
            warnings.append(f"[KÊNH] Không đọc được {CHANNELS_CONFIG_PATH.name}: {exc}")

    channel_id = str(spec.get("channel") or "").strip()
    if not channel_id:
        warnings.append(
            "[KÊNH] Chưa khai báo trường 'channel' ('me-bau' hoặc 'tan-rom-beo') trong edit_spec.json."
        )
    elif channel_id not in channels_map:
        errors.append(
            f"[KÊNH] Không tìm thấy kênh '{channel_id}' trong prompts\\channels_config.json."
        )
    else:
        ch_cfg = channels_map[channel_id]
        ch_name = ch_cfg.get("name", channel_id)
        fixed_preset = (ch_cfg.get("theme") or {}).get("fixedTextPreset")
        if fixed_preset:
            theme_bad = False
            preset_checks: list[tuple[str, str | None]] = [
                ("textPreset", spec.get("textPreset")),
                ("hook.textPreset", hook.get("textPreset") if hook else None),
            ]
            for idx, sc in enumerate(scenes):
                co = sc.get("callout") or {}
                preset_checks.append((f"Cảnh {idx + 1}.callout.textPreset", co.get("textPreset")))
            for ki, kp in enumerate(spec.get("keywordPops") or []):
                preset_checks.append((f"keywordPops[{ki}].textPreset", kp.get("textPreset")))

            for loc, val in preset_checks:
                if val is not None and str(val).strip() and str(val).strip() != fixed_preset:
                    errors.append(
                        f"[CHỦ ĐỀ KÊNH] Kênh '{ch_name}' bắt buộc dùng chủ đề màu hồng phấn "
                        f"(textPreset: '{fixed_preset}'), đang đặt '{val}' tại {loc}!"
                    )
                    theme_bad = True
            if not theme_bad:
                passes.append(
                    f"Kênh '{ch_name}' — đúng chủ đề màu Hồng Phấn ({fixed_preset})."
                )
        else:
            passes.append(f"Kênh '{ch_name}' hợp lệ.")

    # 1. Timeline continuity
    if not scenes:
        errors.append("[TIMELINE] Danh sách 'scenes' đang trống.")
    else:
        first_start = float(scenes[0].get("startSec", 0.0))
        if first_start > 0.05:
            errors.append(f"[TIMELINE] Cảnh 1 bắt đầu trễ ({first_start:.2f}s > 0.05s).")
        for i in range(len(scenes) - 1):
            e_curr = float(scenes[i].get("endSec", 0.0))
            s_next = float(scenes[i + 1].get("startSec", 0.0))
            if abs(e_curr - s_next) > 0.05:
                errors.append(
                    f"[TIMELINE] Hở/chồng giữa Cảnh {i + 1} (end {e_curr:.2f}s) và Cảnh {i + 2} (start {s_next:.2f}s)."
                )
        last_end = float(scenes[-1].get("endSec", 0.0))
        if abs(last_end - duration_sec) > 0.15:
            errors.append(
                f"[TIMELINE] Cảnh cuối kết thúc lúc {last_end:.2f}s nhưng durationSec={duration_sec:.2f}s."
            )
        if not any("TIMELINE" in e for e in errors):
            passes.append(f"Timeline liền mạch ({len(scenes)} cảnh, {duration_sec:.2f}s).")

    # 2. File existence & 3. Footage bounds
    missing_files = 0
    bounds_errors = 0

    vo = spec.get("voiceover") or {}
    if vo.get("src"):
        vo_path = resolve_asset_path(vo["src"])
        if not vo_path.is_file():
            errors.append(f"[FILE] Thiếu file voiceover: {vo_path}")
            missing_files += 1

    bgm = spec.get("bgm") or {}
    if bgm.get("src"):
        bgm_path = resolve_asset_path(bgm["src"])
        if not bgm_path.is_file():
            errors.append(f"[FILE] Thiếu file BGM: {bgm_path}")
            missing_files += 1

    for idx, cue in enumerate(sfx_list):
        sfx_file = cue.get("file", "")
        sfx_path = ROOT_DIR / "assets" / "sfx" / sfx_file
        if not sfx_path.is_file():
            errors.append(f"[FILE] Thiếu SFX #{idx + 1}: {sfx_path}")
            missing_files += 1

    for idx, sc in enumerate(scenes):
        src = sc.get("footageSrc", "")
        if not src:
            errors.append(f"[FILE] Cảnh {idx + 1} thiếu 'footageSrc'.")
            missing_files += 1
            continue
        clip_path = resolve_asset_path(src)
        if not clip_path.is_file():
            errors.append(f"[FILE] Cảnh {idx + 1}: không tìm thấy clip {clip_path}")
            missing_files += 1
            continue
        clip_dur = probe_duration(clip_path, duration_cache)
        if clip_dur is not None:
            sc_dur = float(sc.get("endSec", 0.0)) - float(sc.get("startSec", 0.0))
            rate = float(sc.get("playbackRate", 1.0) or 1.0)
            f_start = float(sc.get("footageStartSec", 0.0) or 0.0)
            needed_end = f_start + sc_dur * rate
            if needed_end > clip_dur + 0.25:
                errors.append(
                    f"[FOOTAGE] Cảnh {idx + 1} ({sc.get('label', '')}): cần đến {needed_end:.2f}s nhưng clip '{clip_path.name}' chỉ dài {clip_dur:.2f}s."
                )
                bounds_errors += 1

    if missing_files == 0:
        passes.append("Tất cả file footage, voiceover, BGM và SFX đều tồn tại.")
    if bounds_errors == 0 and scenes:
        passes.append("Tất cả cảnh đều nằm trong thời lượng clip gốc.")

    # 4. Forbidden words in Hook & Callouts
    if hook:
        check_forbidden_text(str(hook.get("leadText", "")), "hook.leadText", errors)
        check_forbidden_text(str(hook.get("headline", "")), "hook.headline", errors)
        check_forbidden_text(str(hook.get("subtitle", "")), "hook.subtitle", errors)
        for li, line in enumerate(hook.get("headlineLines") or []):
            check_forbidden_text(str(line), f"hook.headlineLines[{li}]", errors)

    callout_count = 0
    top_line_count = 0
    for idx, sc in enumerate(scenes):
        co = sc.get("callout")
        if co:
            callout_count += 1
            if str(co.get("topLine", "")).strip():
                top_line_count += 1
            check_forbidden_text(str(co.get("topLine", "")), f"Cảnh {idx + 1}.callout.topLine", errors)
            check_forbidden_text(str(co.get("mainLine", "")), f"Cảnh {idx + 1}.callout.mainLine", errors)
            check_forbidden_text(str(co.get("subLine", "")), f"Cảnh {idx + 1}.callout.subLine", errors)
    if top_line_count > 2:
        errors.append(
            f"[QUÁ NHIỀU THẺ] Có {top_line_count} cảnh gắn thẻ pill 'topLine' (> 2) — 1 video ngắn chỉ nên dùng tối đa 0–2 thẻ để đỡ rối mắt!"
        )
    else:
        passes.append(f"Số thẻ pill 'topLine' gọn gàng ({top_line_count} cảnh ≤ 2).")

    for ki, kp in enumerate(spec.get("keywordPops") or []):
        check_forbidden_text(str(kp.get("text", "")), f"keywordPops[{ki}].text", errors)
        check_forbidden_text(str(kp.get("highlightWord", "")), f"keywordPops[{ki}].highlightWord", errors)

    # 4b. Broken Vietnamese fonts blacklist
    broken_fonts = ("archivoblack", "jost")
    def _check_font(val: str, loc: str) -> None:
        if val and any(bf in val.lower() for bf in broken_fonts):
            errors.append(
                f"[FONT LỖI VN] {loc}: font '{val}' thiếu 92 ký tự tiếng Việt — cấm dùng!"
            )

    if hook:
        _check_font(str(hook.get("headlineFont", "")), "hook.headlineFont")
        _check_font(str(hook.get("subtitleFont", "")), "hook.subtitleFont")
    for idx, sc in enumerate(scenes):
        co = sc.get("callout") or {}
        _check_font(str(co.get("highlightFont", "")), f"Cảnh {idx + 1}.callout.highlightFont")
    for ki, kp in enumerate(spec.get("keywordPops") or []):
        _check_font(str(kp.get("highlightFont", "")), f"keywordPops[{ki}].highlightFont")

    if not any("TỪ CẤM" in e for e in errors):
        passes.append("Không có từ cấm ('test', 'bụng trề/trễ').")

    # 5. No full subtitles
    if words:
        errors.append(
            f"[PHỤ ĐỀ] 'words' có {len(words)} phần tử — quy tắc kênh CẤM chạy phụ đề đầy đủ (để words: [])."
        )
    else:
        passes.append("Không chạy phụ đề đầy đủ (words: []).")

    # 6. Callout restraint
    if callout_count > 8:
        errors.append(
            f"[CALLOUT] Có {callout_count} cảnh gắn Callout (> 8) — quá dày, giống phụ đề!"
        )
    elif callout_count > 6:
        warnings.append(
            f"[CALLOUT] Có {callout_count} cảnh gắn Callout (nên tiết chế 5–6 cảnh cốt lõi)."
        )
    else:
        passes.append(f"Số lượng Callout gọn gàng ({callout_count} cảnh).")

    # 7. Shot pacing
    slow_scenes = []
    for idx, sc in enumerate(scenes):
        sc_dur = float(sc.get("endSec", 0.0)) - float(sc.get("startSec", 0.0))
        if sc_dur > 4.5:
            slow_scenes.append(f"Cảnh {idx + 1} ({sc_dur:.2f}s)")
    if slow_scenes:
        warnings.append(
            f"[NHỊP CẮT] Cảnh kéo dài > 4.5s: {', '.join(slow_scenes)}."
        )
    elif scenes:
        passes.append("Nhịp cắt nhanh gọn (mọi cảnh ≤ 4.5s).")

    # 8. Foley & SFX hygiene + collision check
    if scenes and all(float(sc.get("footageVolume", 0.0) or 0.0) == 0.0 for sc in scenes):
        warnings.append(
            "[FOLEY] Toàn bộ cảnh đang tắt tiếng camera (footageVolume=0) — thiếu tiếng foley thật!"
        )
    if len(sfx_list) > 14:
        warnings.append(
            f"[SFX] Có {len(sfx_list)} hiệu ứng SFX (> 14) — dễ bị spam tiếng click."
        )
    elif sfx_list:
        passes.append(f"SFX tinh gọn ({len(sfx_list)} điểm).")

    if len(sfx_list) >= 2:
        sorted_sfx = sorted(sfx_list, key=lambda c: float(c.get("atSec", 0.0)))
        collision_found = False
        for i in range(len(sorted_sfx) - 1):
            prev_c = sorted_sfx[i]
            curr_c = sorted_sfx[i + 1]
            t1 = float(prev_c.get("atSec", 0.0))
            t2 = float(curr_c.get("atSec", 0.0))
            gap = t2 - t1
            if gap < 0.35:
                errors.append(
                    f"[SFX CHỒNG] '{prev_c.get('file')}' ({t1:.2f}s) và '{curr_c.get('file')}' ({t2:.2f}s) cách nhau chỉ {gap:.2f}s (< 0.35s) — chồng âm gây nhiễu!"
                )
                collision_found = True
            elif gap < 0.60:
                warnings.append(
                    f"[SFX SÁT] '{prev_c.get('file')}' ({t1:.2f}s) và '{curr_c.get('file')}' ({t2:.2f}s) cách nhau chỉ {gap:.2f}s (< 0.60s) — dễ rối tai."
                )
                collision_found = True
        if not collision_found:
            passes.append("Khoảng cách giữa các SFX thoáng (≥ 0.60s).")

    # 8b. Double-zoom check
    double_zoom_found = False
    for idx, sc in enumerate(scenes):
        trans = sc.get("transitionIn") or "none"
        motion = sc.get("cameraMotion") or "linear"
        if trans == "zoom-blur" and motion in ("zoom-out-reveal", "punch-in", "bounce-pop"):
            errors.append(
                f"[CHỒNG ZOOM] Cảnh {idx + 1} ghép transitionIn='zoom-blur' với cameraMotion='{motion}' — gây phóng đôi xấu! Dùng cameraMotion='linear' hoặc đổi transitionIn."
            )
            double_zoom_found = True
    if scenes and not double_zoom_found:
        passes.append("Không có cảnh bị chồng hiệu ứng phóng đôi (double-zoom).")

    # 9. Visual variety (cameraMotion & transitionIn)
    if scenes:
        has_motion = any(
            (sc.get("cameraMotion") or "linear") != "linear" for sc in scenes
        )
        has_transition = any(
            (sc.get("transitionIn") or "none") != "none" for sc in scenes
        )
        if not has_motion and not has_transition:
            warnings.append(
                "[ĐA DẠNG] 100% cảnh chưa dùng cameraMotion (keyframe) hoặc transitionIn — video dễ bị '1 màu'!"
            )
        else:
            motion_cnt = sum(
                1 for sc in scenes if (sc.get("cameraMotion") or "linear") != "linear"
            )
            trans_cnt = sum(
                1 for sc in scenes if (sc.get("transitionIn") or "none") != "none"
            )
            passes.append(
                f"Đa dạng chuyển động: {motion_cnt} cảnh keyframe, {trans_cnt} cảnh transition."
            )

    # 9b. Product-anchored graphics
    product_graphic_count = 0
    if hook and hook.get("reviewCards"):
        product_graphic_count += 1
    for sc in scenes:
        if any(
            sc.get(k)
            for k in (
                "dimensionLines",
                "pointerCallout",
                "pointerCallouts",
                "colorSwatches",
                "reviewCards",
            )
        ):
            product_graphic_count += 1
    if product_graphic_count == 0:
        warnings.append(
            "[ĐỒ HỌA SẢN PHẨM] Chưa dùng hiệu ứng đồ họa gắn vào sản phẩm nào (pointerCallout / colorSwatches / dimensionLines / reviewCards) — video dễ bị đơn điệu '1 màu'!"
        )
    else:
        passes.append(
            f"Đồ họa gắn vào sản phẩm: {product_graphic_count} cảnh có hiệu ứng đặc tả."
        )

    # 10. Script check
    candidate_script = script_path if script_path else (spec_path.parent / "script.txt")
    if candidate_script.is_file():
        raw_text = candidate_script.read_text(encoding="utf-8")
        non_empty_lines = [ln.strip() for ln in raw_text.splitlines() if ln.strip()]
        if len(non_empty_lines) > 1:
            msg = (
                f"[SCRIPT] '{candidate_script.name}' bị tách {len(non_empty_lines)} dòng — "
                "nên gộp 1 đoạn liền mạch để Gemini TTS không đổi giọng!"
            )
            warnings.append(msg)
        else:
            passes.append(f"Script '{candidate_script.name}' liền mạch 1 đoạn.")

        found_en = [
            w for w in RAW_ENGLISH_WORDS if re.search(rf"\b{re.escape(w)}\b", raw_text, flags=re.IGNORECASE)
        ]
        if found_en:
            warnings.append(
                f"[SCRIPT] Chứa từ tiếng Anh dễ đọc vấp: {', '.join(found_en)} — cân nhắc Việt hóa trong kịch bản đọc."
            )

    # Report
    print("=" * 68)
    print(f"KIỂM TRA SPEC: {spec_path}")
    print("=" * 68)
    for item in passes:
        print(f"  [PASS] {item}")
    for item in warnings:
        print(f"  [WARN] {item}")
    for item in errors:
        print(f"  [FAIL] {item}")
    print("-" * 68)
    print(f"TỔNG KẾT: {len(passes)} PASS | {len(warnings)} WARN | {len(errors)} FAIL")

    if errors or (strict and warnings):
        print("KẾT QUẢ: KHÔNG ĐẠT — hãy sửa các mục FAIL trước khi render!")
        return 1
    print("KẾT QUẢ: ĐẠT — sẵn sàng render!")
    return 0


def main() -> int:
    configure_utf8_console()
    parser = argparse.ArgumentParser(
        description="Kiểm tra tự động edit_spec.json & script.txt theo tiêu chuẩn kênh D:\\ai-remotion."
    )
    parser.add_argument("spec", type=str, help="Đường dẫn tới edit_spec.json.")
    parser.add_argument(
        "--script",
        type=str,
        default=None,
        help="Đường dẫn tới script.txt (mặc định tự tìm cạnh edit_spec.json).",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Coi cả WARN là lỗi (exit code 1).",
    )
    args = parser.parse_args()
    return validate(
        Path(args.spec),
        Path(args.script) if args.script else None,
        args.strict,
    )


if __name__ == "__main__":
    raise SystemExit(main())
