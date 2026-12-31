#!/usr/bin/env python3
"""Chuẩn hóa toàn bộ footage thô trong raw\\ sang clips\\ theo chuẩn kênh (-crf 14, giữ foley)."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
VIDEO_EXTS = {".mov", ".mp4", ".m4v", ".mkv"}


def configure_utf8_console() -> None:
    """Đảm bảo in tiếng Việt không bị lỗi mã hóa trên Windows PowerShell."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def slugify_stem(stem: str) -> str:
    nfkd = unicodedata.normalize("NFKD", stem)
    ascii_str = "".join(c for c in nfkd if not unicodedata.combining(c))
    ascii_str = ascii_str.replace("đ", "d").replace("Đ", "D")
    slug = re.sub(r"[^a-zA-Z0-9]+", "_", ascii_str).strip("_").lower()
    return slug or "clip"


def resolve_project_dir(arg: str, channel_id: str | None = None) -> Path:
    p = Path(arg)
    if p.is_dir():
        return p
    if channel_id:
        ch_candidate = ROOT_DIR / "projects" / channel_id / arg
        if ch_candidate.is_dir():
            return ch_candidate
    candidate = ROOT_DIR / "projects" / arg
    if candidate.is_dir():
        return candidate
    projects_root = ROOT_DIR / "projects"
    if projects_root.is_dir():
        matches = [
            child / arg
            for child in sorted(projects_root.iterdir())
            if child.is_dir() and (child / arg).is_dir()
        ]
        if len(matches) == 1:
            return matches[0]
        if len(matches) > 1:
            found = ", ".join(str(m.relative_to(projects_root)) for m in matches)
            print(
                f"Cảnh báo: Tìm thấy nhiều thư mục trùng tên '{arg}' ({found}). "
                "Vui lòng truyền thêm --channel <me-bau|tan-rom-beo>.",
                file=sys.stderr,
            )
    return p


def probe_clip(path: Path) -> dict:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return {"has_audio": False, "duration": 0.0, "resolution": "?", "v_mbps": 0.0}
    cmd = [
        ffprobe,
        "-v",
        "error",
        "-print_format",
        "json",
        "-show_format",
        "-show_streams",
        str(path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not res.stdout.strip():
        return {"has_audio": False, "duration": 0.0, "resolution": "?", "v_mbps": 0.0}
    data = json.loads(res.stdout)
    streams = data.get("streams", [])
    fmt = data.get("format", {})
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
    w = v_stream.get("width", "?")
    h = v_stream.get("height", "?")
    duration = float(fmt.get("duration", 0.0) or 0.0)
    bit_rate_raw = v_stream.get("bit_rate") or fmt.get("bit_rate") or 0
    v_mbps = float(bit_rate_raw) / 1_000_000 if bit_rate_raw else 0.0
    return {
        "has_audio": has_audio,
        "duration": duration,
        "resolution": f"{w}x{h}",
        "v_mbps": v_mbps,
    }


def main() -> int:
    configure_utf8_console()
    parser = argparse.ArgumentParser(
        description="Chuẩn hóa footage thô raw\\ -> clips\\ (1080x1920, 30fps, -crf 14, giữ foley)."
    )
    parser.add_argument(
        "project",
        type=str,
        help="Tên slug dự án (vd: co-rua-binh-sua-zaxion hoặc tan-rom-beo/nhat-ky-cua-tan/tap-01) hoặc đường dẫn thư mục dự án.",
    )
    parser.add_argument(
        "--channel",
        type=str,
        default=None,
        help="Kênh chứa dự án (vd: me-bau, tan-rom-beo).",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Ghi đè các clip đã tồn tại trong clips\\.",
    )
    args = parser.parse_args()

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("Lỗi: Không tìm thấy ffmpeg trong PATH.", file=sys.stderr)
        return 1

    proj_dir = resolve_project_dir(args.project, channel_id=args.channel)
    raw_dir = proj_dir / "raw"
    clips_dir = proj_dir / "clips"

    if not raw_dir.is_dir():
        print(f"Lỗi: Không tìm thấy thư mục raw: {raw_dir}", file=sys.stderr)
        return 1

    raw_files = sorted(
        f for f in raw_dir.iterdir() if f.is_file() and f.suffix.lower() in VIDEO_EXTS
    )
    if not raw_files:
        print(f"Không có file video nào trong {raw_dir}")
        return 0

    clips_dir.mkdir(parents=True, exist_ok=True)
    results: list[tuple[str, str, float, str, float, str]] = []

    for src in raw_files:
        out_name = f"{slugify_stem(src.stem)}.mp4"
        dst = clips_dir / out_name
        if dst.exists() and not args.force:
            info = probe_clip(dst)
            results.append((src.name, out_name, info["duration"], info["resolution"], info["v_mbps"], "SKIP"))
            continue

        src_info = probe_clip(src)
        cmd = [
            ffmpeg,
            "-y",
            "-i",
            str(src),
            "-vf",
            "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
            "-c:v",
            "libx264",
            "-crf",
            "14",
            "-preset",
            "fast",
            "-pix_fmt",
            "yuv420p",
        ]
        if src_info["has_audio"]:
            cmd += [
                "-af",
                "highpass=f=180,volume=1.3",
                "-c:a",
                "aac",
                "-b:a",
                "192k",
            ]
        else:
            cmd += ["-an"]
        cmd += ["-movflags", "+faststart", str(dst)]

        print(f"Đang chuẩn hóa: {src.name} -> {out_name} (audio={src_info['has_audio']})...")
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            print(f"  LỖI khi xử lý {src.name}:", file=sys.stderr)
            if proc.stderr:
                print(proc.stderr.strip().splitlines()[-1], file=sys.stderr)
            results.append((src.name, out_name, 0.0, "ERR", 0.0, "FAIL"))
            continue

        out_info = probe_clip(dst)
        results.append((src.name, out_name, out_info["duration"], out_info["resolution"], out_info["v_mbps"], "OK"))

    print("\n" + "=" * 90)
    print(f"{'FILE GỐC':<28} {'CLIP ĐẦU RA':<28} {'GIÂY':>6} {'RES':>10} {'MBPS':>6} {'STATUS':>7}")
    print("-" * 90)
    for src_n, out_n, dur, res, mbps, st in results:
        print(f"{src_n[:27]:<28} {out_n[:27]:<28} {dur:>6.1f} {res:>10} {mbps:>6.1f} {st:>7}")
    print("=" * 90)
    return 1 if any(r[5] == "FAIL" for r in results) else 0


if __name__ == "__main__":
    raise SystemExit(main())
