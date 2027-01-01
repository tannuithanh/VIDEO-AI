#!/usr/bin/env python3
"""Phase 04 — Video Reference Analysis Engine CLI.

Reverse-engineers a reference video (local file or public URL via yt-dlp) across:
- Technical metadata (ffprobe)
- Shot cuts, Average Shot Length & pacing curve (OpenCV HSV histogram delta)
- Audio energy & beat-onset estimate (ffmpeg + numpy/scipy)
- Optional Whisper transcript (--transcribe)
- Deep multimodal creative breakdown (Gemini Video Understanding via google-genai)
Outputs <slug>.json and <slug>.md into REFERENCE_DATABASE/ (or --out-dir).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import unicodedata
import wave
from datetime import datetime, timezone
from pathlib import Path

import cv2
import numpy as np
from scipy.signal import find_peaks

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_OUT_DIR = ROOT_DIR / "VIDEO_PRODUCTION_KNOWLEDGE" / "REFERENCE_DATABASE"


def configure_utf8_console() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def load_env_file(env_path: Path) -> None:
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def slugify(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_str = "".join(c for c in nfkd if not unicodedata.combining(c))
    ascii_str = ascii_str.replace("đ", "d").replace("Đ", "D")
    return re.sub(r"[^a-zA-Z0-9]+", "-", ascii_str).strip("-").lower() or "reference"


def probe_video(path: Path) -> dict:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return {}
    cmd = [
        ffprobe, "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    if res.returncode != 0 or not res.stdout.strip():
        return {}
    data = json.loads(res.stdout)
    streams = data.get("streams", [])
    fmt = data.get("format", {})
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    fps_str = str(v.get("r_frame_rate") or "0/1")
    if "/" in fps_str:
        num, den = fps_str.split("/", 1)
        fps = float(num) / max(1.0, float(den))
    else:
        fps = float(fps_str or 0.0)
    br = v.get("bit_rate") or fmt.get("bit_rate") or 0
    return {
        "width": int(v.get("width") or 0),
        "height": int(v.get("height") or 0),
        "fps": round(fps, 2),
        "duration_sec": round(float(fmt.get("duration") or 0.0), 2),
        "video_codec": v.get("codec_name"),
        "bitrate_mbps": round(float(br) / 1_000_000, 2) if br else 0.0,
        "has_audio": has_audio,
    }


def detect_cuts_opencv(path: Path, threshold: float = 0.42, sample_fps: float = 5.0) -> dict:
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        return {"cut_timestamps_sec": [], "shot_count": 0, "avg_shot_len_sec": 0.0, "shot_durations_sec": []}
    native_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = total_frames / max(1.0, native_fps)
    step = max(1, int(round(native_fps / max(1.0, sample_fps))))

    prev_hist = None
    cuts: list[float] = []
    min_gap_sec = 0.35
    idx = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if idx % step == 0:
            small = cv2.resize(frame, (180, 320))
            hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
            hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256])
            cv2.normalize(hist, hist, 0, 1, cv2.NORM_MINMAX)
            if prev_hist is not None:
                corr = cv2.compareHist(prev_hist, hist, cv2.HISTCMP_CORREL)
                delta = 1.0 - float(corr)
                t_sec = round(idx / max(1.0, native_fps), 2)
                if delta >= threshold and (not cuts or t_sec - cuts[-1] >= min_gap_sec):
                    cuts.append(t_sec)
            prev_hist = hist
        idx += 1
    cap.release()

    boundaries = [0.0] + cuts + [round(duration, 2)]
    shot_durs = [round(boundaries[i + 1] - boundaries[i], 2) for i in range(len(boundaries) - 1) if boundaries[i + 1] > boundaries[i]]
    asl = round(sum(shot_durs) / len(shot_durs), 2) if shot_durs else 0.0
    return {
        "cut_timestamps_sec": cuts,
        "shot_count": len(shot_durs),
        "avg_shot_len_sec": asl,
        "shot_durations_sec": shot_durs,
    }


def analyze_audio_energy(video_path: Path, tmp_dir: Path) -> dict:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return {"has_audio_analysis": False}
    wav_path = tmp_dir / "ref_audio.wav"
    cmd = [
        ffmpeg, "-y", "-i", str(video_path),
        "-vn", "-ac", "1", "-ar", "16000", "-f", "wav", str(wav_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    if res.returncode != 0 or not wav_path.is_file():
        return {"has_audio_analysis": False}

    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    if not raw:
        return {"has_audio_analysis": False}

    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    hop = int(sr * 0.05)  # 50ms window
    n_hops = len(samples) // max(1, hop)
    if n_hops < 4:
        return {"has_audio_analysis": False}

    rms = np.sqrt(np.mean(samples[: n_hops * hop].reshape(n_hops, hop) ** 2, axis=1) + 1e-12)
    onset = np.maximum(0.0, np.diff(rms, prepend=rms[0]))
    thresh = float(np.mean(onset) + 1.2 * np.std(onset))
    peaks, _ = find_peaks(onset, height=thresh, distance=4)
    peak_times = [round(float(p * 0.05), 2) for p in peaks[:60]]

    est_bpm = None
    if len(peaks) >= 4:
        intervals = np.diff(peaks * 0.05)
        valid = intervals[(intervals >= 0.25) & (intervals <= 1.2)]
        if len(valid) >= 2:
            est_bpm = round(float(60.0 / np.median(valid)), 1)

    return {
        "has_audio_analysis": True,
        "mean_rms": round(float(np.mean(rms)), 4),
        "peak_rms": round(float(np.max(rms)), 4),
        "onset_count": int(len(peaks)),
        "estimated_bpm": est_bpm,
        "sample_peak_times_sec": peak_times[:25],
    }


def transcribe_optional(video_path: Path) -> str | None:
    try:
        import whisper  # type: ignore
    except ImportError:
        return None
    model = whisper.load_model("base")
    result = model.transcribe(str(video_path))
    return str(result.get("text", "")).strip() or None


def download_public_url(url: str, tmp_dir: Path) -> tuple[Path | None, dict]:
    yt_dlp = shutil.which("yt-dlp")
    if not yt_dlp:
        return None, {"error": "yt-dlp not found in PATH"}
    out_tpl = str(tmp_dir / "ref.%(ext)s")
    cmd = [
        yt_dlp,
        "-f", "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/b",
        "--merge-output-format", "mp4",
        "--write-info-json",
        "--no-playlist",
        "-o", out_tpl,
        url,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=180, encoding="utf-8", errors="ignore")
    if res.returncode != 0:
        err_tail = "\n".join(res.stderr.strip().splitlines()[-4:])
        return None, {"error": f"Platform blocked or download failed (never bypassing access controls): {err_tail}"}

    mp4s = list(tmp_dir.glob("ref*.mp4"))
    info_files = list(tmp_dir.glob("ref*.info.json"))
    meta = {}
    if info_files:
        try:
            raw = json.loads(info_files[0].read_text(encoding="utf-8"))
            meta = {
                "title": raw.get("title"),
                "channel": raw.get("channel") or raw.get("uploader"),
                "upload_date": raw.get("upload_date"),
                "view_count": raw.get("view_count"),
                "like_count": raw.get("like_count"),
                "duration_sec": raw.get("duration"),
            }
        except Exception:
            pass
    return (mp4s[0] if mp4s else None), meta


def analyze_with_gemini(video_path: Path, model_name: str, cuts: dict, audio: dict) -> dict | None:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Cảnh báo: Không có GEMINI_API_KEY, bỏ qua phân tích Gemini.", file=sys.stderr)
        return None

    from google import genai  # type: ignore

    client = genai.Client(api_key=api_key)
    print(f"Đang upload video lên Gemini Files API ({video_path.name})...")
    uploaded = client.files.upload(file=str(video_path))
    try:
        while uploaded.state.name == "PROCESSING":
            time.sleep(3)
            uploaded = client.files.get(name=uploaded.name)
        if uploaded.state.name == "FAILED":
            print(f"Lỗi: Gemini xử lý video thất bại ({uploaded.state.name}).", file=sys.stderr)
            return None

        prompt = f"""
Bạn là Senior Creative Director & Professional Video Editor.
Hãy phân tích CHUYÊN SÂU video tham khảo này theo từng mốc thời gian.
Dữ liệu kỹ thuật đã đo được:
- Số cảnh ước tính: {cuts.get('shot_count')} | ASL: {cuts.get('avg_shot_len_sec')}s | Cuts: {cuts.get('cut_timestamps_sec')[:20]}
- Audio BPM ước tính: {audio.get('estimated_bpm')} | Onset count: {audio.get('onset_count')}

Trả về DUY NHẤT JSON hợp lệ (không markdown code fence) theo đúng schema sau:
{{
  "summary": "Tóm tắt 2-3 câu phong cách và điểm đắt giá nhất",
  "hook_0_3s": {{
    "visual_hook": "...",
    "audio_hook": "...",
    "text_hook": "...",
    "product_intro_sec": null,
    "curiosity_mechanism": "..."
  }},
  "editing": {{
    "pacing_style": "...",
    "cut_techniques": ["..."],
    "transitions_observed": ["..."],
    "camera_motion": ["..."],
    "pattern_interrupts": ["..."]
  }},
  "visual_design": {{
    "composition": "...",
    "visual_hierarchy": "...",
    "negative_space": "...",
    "color_palette": ["..."],
    "lighting_and_grading": "...",
    "safe_zone_notes": "..."
  }},
  "typography": {{
    "font_style_and_pairing": "...",
    "size_hierarchy": "...",
    "placement": "...",
    "text_animation": "...",
    "callout_or_subtitle_strategy": "..."
  }},
  "sound_design": {{
    "music_mood_and_tempo": "...",
    "sfx_usage": "...",
    "voiceover_style": "...",
    "audio_ducking_and_sync": "..."
  }},
  "core_principles": ["Nguyên lý tại sao video này hiệu quả (không sao chép nguyên xi)..."],
  "recreation_guidance_real_footage": ["Cách áp dụng vào footage tự quay thật trên Remotion..."],
  "scene_breakdown": [
    {{"start_sec": 0.0, "end_sec": 2.5, "visual": "...", "editing_note": "...", "text_on_screen": "...", "audio_note": "..."}}
  ]
}}
""".strip()

        resp = client.models.generate_content(
            model=model_name,
            contents=[uploaded, prompt],
        )
        text = (resp.text or "").strip()
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.IGNORECASE).strip()
        return json.loads(text)
    except Exception as exc:
        print(f"Cảnh báo: Lỗi khi phân tích Gemini: {exc}", file=sys.stderr)
        return None
    finally:
        try:
            client.files.delete(name=uploaded.name)
        except Exception:
            pass


def render_markdown(report: dict) -> str:
    t = report.get("technical", {})
    c = report.get("editing_metrics", {})
    a = report.get("audio_metrics", {})
    g = report.get("gemini_analysis") or {}
    lines = [
        f"# Reference Analysis — {report['slug']}",
        "",
        f"- **Nguồn:** {report['source']}",
        f"- **Nền tảng:** `{report['platform']}`",
        f"- **Phân tích lúc:** {report['analyzed_at']}",
        f"- **Đã phân tích thực tế (`actually_analyzed`):** `{report['actually_analyzed']}`",
        "",
        "## 1. Thông số kỹ thuật & Nhịp cắt (OpenCV + FFprobe + SciPy)",
        f"- Độ phân giải: `{t.get('width')}×{t.get('height')}` | FPS: `{t.get('fps')}` | Thời lượng: `{t.get('duration_sec')}s` | Bitrate: `{t.get('bitrate_mbps')} Mbps`",
        f"- Số cảnh (shot count): `{c.get('shot_count')}` | Độ dài cảnh TB (ASL): `{c.get('avg_shot_len_sec')}s`",
        f"- Mốc cắt: `{c.get('cut_timestamps_sec')}`",
        f"- Audio BPM ước tính: `{a.get('estimated_bpm')}` | Onsets: `{a.get('onset_count')}` | Mean RMS: `{a.get('mean_rms')}`",
        "",
    ]
    if g:
        lines += [
            "## 2. Phân tích Sáng tạo (Gemini Video Understanding)",
            f"**Tóm tắt:** {g.get('summary', '')}",
            "",
            "### Hook (0–3s)",
            f"- Visual: {g.get('hook_0_3s', {}).get('visual_hook', '')}",
            f"- Audio: {g.get('hook_0_3s', {}).get('audio_hook', '')}",
            f"- Text: {g.get('hook_0_3s', {}).get('text_hook', '')}",
            "",
            "### Nguyên lý cốt lõi (học kỹ thuật, không sao chép tài sản)",
        ]
        for p in g.get("core_principles", []):
            lines.append(f"- {p}")
        lines.append("")
        if g.get("scene_breakdown"):
            lines += [
                "### Bóc tách theo cảnh",
                "| Mốc giây | Hình ảnh | Kỹ thuật dựng | Chữ trên màn hình | Âm thanh |",
                "| :---: | :--- | :--- | :--- | :--- |",
            ]
            for s in g["scene_breakdown"]:
                lines.append(
                    f"| `{s.get('start_sec')}–{s.get('end_sec')}s` | {s.get('visual','')} | {s.get('editing_note','')} | {s.get('text_on_screen','')} | {s.get('audio_note','')} |"
                )
            lines.append("")
    if report.get("transcript"):
        lines += ["## 3. Transcript (Whisper)", "", report["transcript"], ""]
    return "\n".join(lines)


def main() -> int:
    configure_utf8_console()
    load_env_file(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Video Reference Analysis Engine (Phase 04).")
    parser.add_argument("--input", required=True, help="Đường dẫn file video local hoặc URL công khai.")
    parser.add_argument("--platform", default="local", help="tiktok|instagram-reels|youtube-shorts|youtube|vimeo|local")
    parser.add_argument("--slug", default=None, help="Tên file kết quả (không gồm đuôi).")
    parser.add_argument("--out-dir", default=str(DEFAULT_OUT_DIR), help="Thư mục lưu JSON + MD.")
    parser.add_argument("--cut-threshold", type=float, default=0.42, help="Ngưỡng phát hiện chuyển cảnh HSV (mặc định: 0.42).")
    parser.add_argument("--transcribe", action="store_true", help="Chạy thêm Whisper local (base).")
    parser.add_argument("--no-ai", action="store_true", help="Chỉ chạy phân tích kỹ thuật local (không gọi Gemini).")
    parser.add_argument("--model", default="gemini-2.5-flash", help="Model Gemini Video Understanding.")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    is_url = args.input.startswith("http://") or args.input.startswith("https://")
    slug = args.slug or f"{slugify(args.platform)}_{slugify(Path(args.input).stem if not is_url else args.input[-24:])}"

    with tempfile.TemporaryDirectory(prefix="vidref_") as tmp:
        tmp_dir = Path(tmp)
        source_meta = {}
        if is_url:
            print(f"Đang tải URL công khai bằng yt-dlp: {args.input}")
            video_path, source_meta = download_public_url(args.input, tmp_dir)
            if video_path is None:
                print(f"KHÔNG THỂ PHÂN TÍCH: {source_meta.get('error')}", file=sys.stderr)
                return 2
        else:
            video_path = Path(args.input)
            if not video_path.is_file():
                print(f"Lỗi: Không tìm thấy file video: {video_path}", file=sys.stderr)
                return 1

        technical = probe_video(video_path)
        cuts = detect_cuts_opencv(video_path, threshold=args.cut_threshold)
        audio = analyze_audio_energy(video_path, tmp_dir)
        transcript = transcribe_optional(video_path) if args.transcribe else None
        gemini_analysis = None if args.no_ai else analyze_with_gemini(video_path, args.model, cuts, audio)

    report = {
        "slug": slug,
        "source": args.input,
        "platform": args.platform,
        "source_metadata": source_meta,
        "analyzed_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "actually_analyzed": True,
        "technical": technical,
        "editing_metrics": cuts,
        "audio_metrics": audio,
        "transcript": transcript,
        "gemini_analysis": gemini_analysis,
    }

    json_path = out_dir / f"{slug}.json"
    md_path = out_dir / f"{slug}.md"
    json_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    md_path.write_text(render_markdown(report), encoding="utf-8")

    print(f"Đã lưu phân tích tham khảo:")
    print(f"  JSON: {json_path}")
    print(f"  MD:   {md_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
