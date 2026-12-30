#!/usr/bin/env python3
"""Tạo phụ đề .srt (chuẩn TikTok) và file mốc thời gian từng từ .words.json bằng Whisper."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import whisper


def configure_utf8_console() -> None:
    """Đảm bảo in tiếng Việt không bị lỗi mã hóa trên Windows PowerShell."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def format_srt_timestamp(seconds: float) -> str:
    seconds = max(0.0, float(seconds))
    total_ms = int(round(seconds * 1000))
    hours = total_ms // 3_600_000
    remainder = total_ms % 3_600_000
    minutes = remainder // 60_000
    remainder %= 60_000
    secs = remainder // 1000
    ms = remainder % 1000
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"


def build_tiktok_chunks(
    words: list[dict], max_words: int = 6, pause_threshold: float = 0.6
) -> list[dict]:
    """Gom các từ thành từng cụm ngắn để dễ đọc trên video dọc TikTok."""
    chunks: list[dict] = []
    current: list[dict] = []

    for i, word_obj in enumerate(words):
        if current:
            prev = current[-1]
            gap = word_obj["start"] - prev["end"]
            if gap > pause_threshold or len(current) >= max_words:
                chunks.append(
                    {
                        "start": current[0]["start"],
                        "end": current[-1]["end"],
                        "text": " ".join(item["word"] for item in current),
                    }
                )
                current = []

        current.append(word_obj)

        text = word_obj["word"]
        ends_sentence = text.endswith((".", "!", "?"))
        if ends_sentence and i < len(words) - 1:
            chunks.append(
                {
                    "start": current[0]["start"],
                    "end": current[-1]["end"],
                    "text": " ".join(item["word"] for item in current),
                }
            )
            current = []

    if current:
        chunks.append(
            {
                "start": current[0]["start"],
                "end": current[-1]["end"],
                "text": " ".join(item["word"] for item in current),
            }
        )

    return chunks


def render_srt(chunks: list[dict]) -> str:
    lines: list[str] = []
    for idx, chunk in enumerate(chunks, start=1):
        start_ts = format_srt_timestamp(chunk["start"])
        end_ts = format_srt_timestamp(chunk["end"])
        lines.append(f"{idx}\n{start_ts} --> {end_ts}\n{chunk['text']}\n")
    return "\n".join(lines).strip() + ("\n" if lines else "")


def main() -> int:
    configure_utf8_console()

    parser = argparse.ArgumentParser(
        description="Chuyển giọng đọc thành phụ đề .srt và mốc thời gian từng từ .words.json bằng Whisper."
    )
    parser.add_argument(
        "audio",
        type=str,
        help="Đường dẫn tới file audio/video (.wav, .mp3, .mp4, ...).",
    )
    parser.add_argument(
        "--out-dir",
        type=str,
        default=None,
        help="Thư mục lưu file đầu ra (mặc định: cùng thư mục với file audio).",
    )
    parser.add_argument(
        "--model",
        type=str,
        default="small",
        help="Kích thước model Whisper: tiny, base, small, medium, large-v3, turbo (mặc định: small).",
    )
    parser.add_argument(
        "--language",
        type=str,
        default="vi",
        help="Mã ngôn ngữ (mặc định: vi).",
    )
    parser.add_argument(
        "--hint",
        type=str,
        default="",
        help='Gợi ý từ khóa / tên thương hiệu để Whisper nhận diện đúng hơn (vd: "AKAMAMA, Heme").',
    )
    parser.add_argument(
        "--max-words",
        type=int,
        default=6,
        help="Số từ tối đa trên mỗi dòng phụ đề .srt (mặc định: 6).",
    )

    args = parser.parse_args()

    audio_path = Path(args.audio)
    if not audio_path.is_file():
        print(f"Lỗi: Không tìm thấy file audio: {audio_path}", file=sys.stderr)
        return 1

    out_dir = Path(args.out_dir) if args.out_dir else audio_path.parent
    out_dir.mkdir(parents=True, exist_ok=True)

    stem = audio_path.stem
    srt_path = out_dir / f"{stem}.srt"
    words_json_path = out_dir / f"{stem}.words.json"

    print(f"Đang tải model Whisper '{args.model}' (lần đầu sẽ tự tải về máy)...")
    model = whisper.load_model(args.model)

    print(f"Đang nhận diện giọng nói từ: {audio_path}")
    result = model.transcribe(
        str(audio_path),
        language=args.language,
        word_timestamps=True,
        fp16=False,
        initial_prompt=args.hint.strip() or None,
    )

    words: list[dict] = []
    segments_out: list[dict] = []
    for seg in result.get("segments", []):
        seg_words = []
        for w in seg.get("words", []) or []:
            token = (w.get("word") or "").strip()
            if not token:
                continue
            item = {
                "word": token,
                "start": round(float(w.get("start", 0.0)), 3),
                "end": round(float(w.get("end", 0.0)), 3),
            }
            words.append(item)
            seg_words.append(item)

        segments_out.append(
            {
                "id": seg.get("id"),
                "start": round(float(seg.get("start", 0.0)), 3),
                "end": round(float(seg.get("end", 0.0)), 3),
                "text": (seg.get("text") or "").strip(),
                "words": seg_words,
            }
        )

    chunks = build_tiktok_chunks(words, max_words=max(1, args.max_words))
    srt_path.write_text(render_srt(chunks), encoding="utf-8")

    payload = {
        "audio": str(audio_path),
        "model": args.model,
        "language": args.language,
        "text": (result.get("text") or "").strip(),
        "words": words,
        "segments": segments_out,
    }
    words_json_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print("Hoàn tất!")
    print(f"  - Model       : {args.model}")
    print(f"  - Số từ       : {len(words)}")
    print(f"  - File SRT    : {srt_path}")
    print(f"  - File JSON   : {words_json_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
