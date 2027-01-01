#!/usr/bin/env python3
"""Phase 05 — Footage Intelligence Engine CLI.

Inspects every real video file in a footage directory using ffprobe + OpenCV:
- Resolution, aspect ratio, FPS, duration, bitrate, audio presence
- Sharpness (Laplacian variance) -> flags blurry segments
- Camera shake (optical flow jitter) -> flags shaky segments
- Frozen / duplicate frames (mean abs diff < 0.8) -> flags stutter/freezes
- Exposure / brightness & clipped highlights/shadows
- Splits long clips (>6s) into candidate segments with quality scores (0-100)
- Optional (--ai): Gemini Video Understanding semantic classification per clip
Outputs footage_catalog.json and FOOTAGE_CATALOG.md.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import cv2
import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent
VIDEO_EXTS = {".mp4", ".mov", ".m4v", ".mkv"}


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


def probe_clip(path: Path) -> dict:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return {"width": 0, "height": 0, "fps": 0.0, "duration_sec": 0.0, "bitrate_mbps": 0.0, "has_audio": False, "aspect_ratio": "?"}
    cmd = [ffprobe, "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    if res.returncode != 0 or not res.stdout.strip():
        return {"width": 0, "height": 0, "fps": 0.0, "duration_sec": 0.0, "bitrate_mbps": 0.0, "has_audio": False, "aspect_ratio": "?"}
    data = json.loads(res.stdout)
    streams = data.get("streams", [])
    fmt = data.get("format", {})
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    w = int(v.get("width") or 0)
    h = int(v.get("height") or 0)
    fps_str = str(v.get("r_frame_rate") or "0/1")
    if "/" in fps_str:
        num, den = fps_str.split("/", 1)
        fps = float(num) / max(1.0, float(den))
    else:
        fps = float(fps_str or 0.0)
    dur = float(fmt.get("duration") or 0.0)
    br = v.get("bit_rate") or fmt.get("bit_rate") or 0
    if w and h:
        ar = "9:16" if abs((w / h) - (9 / 16)) < 0.08 else ("16:9" if abs((w / h) - (16 / 9)) < 0.08 else f"{w}:{h}")
    else:
        ar = "?"
    return {
        "width": w,
        "height": h,
        "resolution": f"{w}x{h}",
        "aspect_ratio": ar,
        "fps": round(fps, 2),
        "duration_sec": round(dur, 2),
        "bitrate_mbps": round(float(br) / 1_000_000, 2) if br else 0.0,
        "has_audio": has_audio,
    }


def score_metrics(sharpness: float, shake: float, frozen_ratio: float, brightness: float, clipped_high: float) -> tuple[int, list[str], list[str]]:
    score = 100
    defects: list[str] = []
    recs: list[str] = []

    if sharpness < 45:
        score -= 35
        defects.append("blurry_or_out_of_focus")
        recs.append("Độ nét thấp — ưu tiên cắt bỏ hoặc thay bằng cảnh thật khác")
    elif sharpness < 80:
        score -= 15
        defects.append("soft_focus")
        recs.append("Độ nét trung bình — tránh dùng làm Hero Shot / Thumbnail")

    if shake > 14.0:
        score -= 30
        defects.append("heavy_shake")
        recs.append("Rung mạnh — cắt bỏ đoạn rung hoặc thay shot khác")
    elif shake > 8.0:
        score -= 12
        defects.append("moderate_shake")
        recs.append("Hơi rung cầm tay — dùng đoạn ngắn 1.5–2.5s hoặc cắt nhanh")

    if frozen_ratio >= 0.15:
        score -= 25
        defects.append("frozen_or_duplicate_frames")
        recs.append("Có dấu hiệu đứng hình/trùng frame — kiểm tra kỹ trước khi cắt")

    if brightness < 45:
        score -= 20
        defects.append("underexposed")
        recs.append("Thiếu sáng — hạn chế làm Hook")
    elif brightness > 220 or clipped_high > 20.0:
        score -= 15
        defects.append("overexposed")
        recs.append("Cháy sáng — cẩn thận mất chi tiết sản phẩm")

    if not recs:
        recs.append("Chất lượng tốt — dùng được cho Hook / Hero / B-roll")

    return max(0, min(100, score)), defects, recs


def analyze_frames_cv(path: Path, sample_fps: float, segment_len: float = 4.0) -> tuple[dict, list[dict]]:
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        return {}, []
    native_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = total_frames / max(1.0, native_fps)
    step = max(1, int(round(native_fps / max(0.25, sample_fps))))

    samples: list[dict] = []
    prev_small_gray = None
    idx = 0

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if idx % step == 0:
            t_sec = round(idx / max(1.0, native_fps), 2)
            # Resize preserving portrait/landscape ratio for fast consistent metrics
            h, w = frame.shape[:2]
            scale = 360.0 / max(1, min(w, h))
            small = cv2.resize(frame, (max(16, int(w * scale)), max(16, int(h * scale))))
            gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)

            sharpness = float(cv2.Laplacian(gray, cv2.CV_64F).var())
            brightness = float(np.mean(gray))
            clipped_high = float(np.mean(gray >= 248) * 100.0)
            clipped_low = float(np.mean(gray <= 12) * 100.0)

            diff_val = 0.0
            shake_val = 0.0
            if prev_small_gray is not None:
                diff_val = float(np.mean(cv2.absdiff(prev_small_gray, gray)))
                # Fast motion magnitude estimate via dense optical flow on half-res
                flow = cv2.calcOpticalFlowFarneback(
                    cv2.resize(prev_small_gray, (120, 214)),
                    cv2.resize(gray, (120, 214)),
                    None, 0.5, 2, 15, 2, 5, 1.1, 0
                )
                mag = np.sqrt(flow[..., 0] ** 2 + flow[..., 1] ** 2)
                shake_val = float(np.median(mag))

            samples.append({
                "t": t_sec,
                "sharpness": sharpness,
                "brightness": brightness,
                "clipped_high": clipped_high,
                "clipped_low": clipped_low,
                "diff": diff_val,
                "shake": shake_val,
                "frozen": 1 if (prev_small_gray is not None and diff_val < 0.8) else 0,
            })
            prev_small_gray = gray
        idx += 1
    cap.release()

    if not samples:
        return {}, []

    def summarize(arr: list[dict]) -> dict:
        sharp_med = round(float(np.median([x["sharpness"] for x in arr])), 1)
        sharp_min = round(float(np.min([x["sharpness"] for x in arr])), 1)
        shake_med = round(float(np.median([x["shake"] for x in arr])), 2)
        frozen_r = round(float(sum(x["frozen"] for x in arr)) / max(1, len(arr) - 1), 3)
        bright_m = round(float(np.mean([x["brightness"] for x in arr])), 1)
        ch_m = round(float(np.mean([x["clipped_high"] for x in arr])), 1)
        cl_m = round(float(np.mean([x["clipped_low"] for x in arr])), 1)
        return {
            "sharpness_median": sharp_med,
            "sharpness_min": sharp_min,
            "shake_score": shake_med,
            "frozen_ratio": frozen_r,
            "brightness_mean": bright_m,
            "clipped_high_pct": ch_m,
            "clipped_low_pct": cl_m,
        }

    overall = summarize(samples)
    segments: list[dict] = []
    if duration <= 6.0:
        sc, defs, recs = score_metrics(
            overall["sharpness_median"], overall["shake_score"],
            overall["frozen_ratio"], overall["brightness_mean"], overall["clipped_high_pct"]
        )
        segments.append({
            "start_sec": 0.0,
            "end_sec": round(duration, 2),
            "quality_score": sc,
            "metrics": overall,
            "defects": defs,
            "recommendation": recs[0],
            "suggested_roles": ["Hook", "B-roll"] if sc >= 75 else ["B-roll"],
        })
    else:
        t0 = 0.0
        while t0 < duration - 0.5:
            t1 = min(duration, t0 + segment_len)
            bucket = [x for x in samples if t0 <= x["t"] < t1]
            if bucket:
                m = summarize(bucket)
                sc, defs, recs = score_metrics(
                    m["sharpness_median"], m["shake_score"],
                    m["frozen_ratio"], m["brightness_mean"], m["clipped_high_pct"]
                )
                roles = ["B-roll"]
                if sc >= 85 and m["shake_score"] <= 5.0:
                    roles = ["Hero Shot", "Product Close-up", "Hook"]
                elif sc >= 75:
                    roles = ["Hook", "B-roll", "Ending"]
                segments.append({
                    "start_sec": round(t0, 2),
                    "end_sec": round(t1, 2),
                    "quality_score": sc,
                    "metrics": m,
                    "defects": defs,
                    "recommendation": recs[0],
                    "suggested_roles": roles,
                })
            t0 += segment_len
    return overall, segments


def analyze_clip_with_gemini(path: Path, model_name: str) -> dict | None:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    from google import genai  # type: ignore

    client = genai.Client(api_key=api_key)
    uploaded = client.files.upload(file=str(path))
    try:
        while uploaded.state.name == "PROCESSING":
            time.sleep(3)
            uploaded = client.files.get(name=uploaded.name)
        if uploaded.state.name == "FAILED":
            return None
        prompt = """
Phân tích clip footage tự quay thật này. Trả về DUY NHẤT JSON hợp lệ (không markdown):
{
  "content_summary": "Mô tả chính xác hành động và vật thể trong clip",
  "camera_angle": "talking-head | close-up | macro | flatlay | pov | wide | other",
  "subject_and_product": "...",
  "lighting_quality": "good | soft | dark | overexposed | mixed",
  "expression_or_action": "...",
  "best_moments": [{"start_sec": 0.0, "end_sec": 2.5, "role": "Hook|Hero Shot|Product Close-up|B-roll|Ending", "note": "..."}],
  "avoid_ranges": [{"start_sec": 0.0, "end_sec": 1.0, "reason": "..."}]
}
""".strip()
        resp = client.models.generate_content(model=model_name, contents=[uploaded, prompt])
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", (resp.text or "").strip(), flags=re.IGNORECASE).strip()
        return json.loads(text)
    except Exception as exc:
        print(f"  [AI SKIP] {path.name}: {exc}", file=sys.stderr)
        return None
    finally:
        try:
            client.files.delete(name=uploaded.name)
        except Exception:
            pass


def render_markdown(catalog: dict) -> str:
    lines = [
        f"# Footage Catalog — `{catalog['footage_dir']}`",
        "",
        f"- **Quét lúc:** {catalog['analyzed_at']}",
        f"- **Số file đã phân tích:** `{len(catalog['clips'])}`",
        f"- **Phân tích AI ngữ nghĩa (`--ai`):** `{catalog['ai_enabled']}`",
        "",
        "| File | Res | Ratio | FPS | Giây | Audio | Nét (Lap) | Rung | Điểm | Lỗi phát hiện | Gợi ý |",
        "| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |",
    ]
    for clip in catalog["clips"]:
        m = clip.get("metrics", {})
        defs = ", ".join(clip.get("defects", [])) or "Không"
        rec = (clip.get("recommendations") or [""])[0]
        lines.append(
            f"| `{clip['filename']}` | `{clip.get('resolution')}` | `{clip.get('aspect_ratio')}` | "
            f"`{clip.get('fps')}` | `{clip.get('duration_sec')}s` | {'Có' if clip.get('has_audio') else 'Không'} | "
            f"`{m.get('sharpness_median')}` | `{m.get('shake_score')}` | **{clip.get('quality_score')}** | {defs} | {rec} |"
        )
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    configure_utf8_console()
    load_env_file(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Footage Intelligence Engine (Phase 05).")
    parser.add_argument("--dir", required=True, help="Thư mục chứa footage.")
    parser.add_argument("--out-dir", default=None, help="Thư mục xuất catalog (mặc định: thư mục cha của --dir).")
    parser.add_argument("--sample-fps", type=float, default=1.0, help="Tần suất lấy mẫu frame/giây (mặc định: 1.0).")
    parser.add_argument("--ai", action="store_true", help="Bật phân tích ngữ nghĩa từng clip bằng Gemini.")
    parser.add_argument("--model", default="gemini-2.5-flash", help="Model Gemini.")
    parser.add_argument("--max-clips", type=int, default=0, help="Giới hạn số clip quét (0 = tất cả).")
    args = parser.parse_args()

    footage_dir = Path(args.dir)
    if not footage_dir.is_dir():
        print(f"Lỗi: Không tìm thấy thư mục footage: {footage_dir}", file=sys.stderr)
        return 1

    files = sorted(f for f in footage_dir.iterdir() if f.is_file() and f.suffix.lower() in VIDEO_EXTS)
    if args.max_clips > 0:
        files = files[: args.max_clips]
    if not files:
        print(f"Không có file video nào trong {footage_dir}")
        return 0

    out_dir = Path(args.out_dir) if args.out_dir else footage_dir.parent
    out_dir.mkdir(parents=True, exist_ok=True)

    clips_out = []
    for f in files:
        print(f"Đang phân tích: {f.name}...")
        info = probe_clip(f)
        metrics, segments = analyze_frames_cv(f, sample_fps=args.sample_fps)
        if metrics:
            score, defects, recs = score_metrics(
                metrics["sharpness_median"], metrics["shake_score"],
                metrics["frozen_ratio"], metrics["brightness_mean"], metrics["clipped_high_pct"]
            )
        else:
            score, defects, recs = 0, ["unreadable_video"], ["Không đọc được frame bằng OpenCV"]

        ai_info = analyze_clip_with_gemini(f, args.model) if args.ai else None
        clips_out.append({
            **info,
            "filename": f.name,
            "path": str(f.resolve()),
            "metrics": metrics,
            "quality_score": score,
            "defects": defects,
            "recommendations": recs,
            "segments": segments,
            "ai_analysis": ai_info,
        })

    catalog = {
        "footage_dir": str(footage_dir.resolve()),
        "analyzed_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sample_fps": args.sample_fps,
        "ai_enabled": bool(args.ai),
        "clips": clips_out,
    }

    json_path = out_dir / "footage_catalog.json"
    md_path = out_dir / "FOOTAGE_CATALOG.md"
    json_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    md_path.write_text(render_markdown(catalog), encoding="utf-8")

    print(f"Hoàn tất phân tích {len(clips_out)} clip:")
    print(f"  JSON: {json_path}")
    print(f"  MD:   {md_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
