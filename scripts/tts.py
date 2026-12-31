#!/usr/bin/env python3
"""Tạo giọng đọc tiếng Việt bằng Gemini TTS API và chuẩn hóa âm lượng bằng FFmpeg."""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT_DIR / ".env"
CHANNELS_CONFIG_PATH = ROOT_DIR / "prompts" / "channels_config.json"
DEFAULT_PROMPT_PATH = ROOT_DIR / "prompts" / "voice_me_bim_tiktok.txt"
DEFAULT_OUTPUT_PATH = ROOT_DIR / "output" / "test_voice.wav"
DEFAULT_MODEL = "gemini-2.5-flash-preview-tts"
DEFAULT_VOICE = "Kore"
TTS_PRESETS = {
    "tiktok": "silenceremove=stop_periods=-1:stop_duration=0.50:stop_threshold=-42dB,atempo=1.04,loudnorm=I=-13:TP=-1.2:LRA=9",
    "basic": "loudnorm=I=-14:TP=-1.5:LRA=11",
}
RAW_ENGLISH_WARN_WORDS = ("test", "review", "3d")


def load_channels_config() -> dict:
    if not CHANNELS_CONFIG_PATH.is_file():
        return {"channels": {}}
    return json.loads(CHANNELS_CONFIG_PATH.read_text(encoding="utf-8"))


def resolve_channel(channel_arg: str) -> tuple[str, dict] | None:
    cfg = load_channels_config()
    channels = cfg.get("channels") or {}
    key = channel_arg.strip().lower()
    for cid, cdata in channels.items():
        if cid.lower() == key:
            return cid, cdata
        aliases = [str(a).strip().lower() for a in (cdata.get("aliases") or [])]
        if key in aliases:
            return cid, cdata
    return None


def list_channels() -> int:
    cfg = load_channels_config()
    channels = cfg.get("channels") or {}
    print(f"Danh sách kênh TikTok đã cấu hình ({CHANNELS_CONFIG_PATH}):")
    if not channels:
        print("  (Chưa có kênh nào được cấu hình.)")
        return 0
    for cid, cdata in channels.items():
        name = cdata.get("name", cid)
        theme = cdata.get("theme") or {}
        voice = cdata.get("voice") or {}
        fixed = theme.get("fixedTextPreset")
        theme_desc = f"Cố định '{fixed}'" if fixed else f"Xoay vòng {theme.get('allowedPresets', [])}"
        print(f"  - {cid}: {name}")
        print(f"      Chủ đề màu : {theme_desc}")
        print(f"      Giọng đọc  : {voice.get('voiceName', DEFAULT_VOICE)} | preset={voice.get('ttsPreset', 'tiktok')} | prompt={voice.get('promptFile', '')}")
    return 0


def configure_utf8_console() -> None:
    """Đảm bảo in tiếng Việt không bị lỗi mã hóa trên Windows PowerShell."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def parse_sample_rate(mime_type: str | None, default: int = 24000) -> int:
    if not mime_type:
        return default
    match = re.search(r"rate=(\d+)", mime_type, flags=re.IGNORECASE)
    return int(match.group(1)) if match else default


def write_audio_wav(audio_bytes: bytes, mime_type: str | None, output_path: Path) -> None:
    """Lưu dữ liệu audio thành file WAV chuẩn (hỗ trợ cả RIFF WAV và raw PCM L16)."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    if audio_bytes[:4] == b"RIFF":
        output_path.write_bytes(audio_bytes)
        return

    sample_rate = parse_sample_rate(mime_type, default=24000)
    with wave.open(str(output_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)  # 16-bit PCM
        wf.setframerate(sample_rate)
        wf.writeframes(audio_bytes)


def normalize_loudness(input_wav: Path, output_wav: Path, preset: str = "tiktok") -> bool:
    """Chuẩn hóa âm lượng bằng FFmpeg theo preset kênh ('tiktok' hoặc 'basic')."""
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("Cảnh báo: Không tìm thấy FFmpeg, giữ nguyên file âm thanh gốc.", file=sys.stderr)
        shutil.move(str(input_wav), str(output_wav))
        return False

    af_chain = TTS_PRESETS.get(preset, TTS_PRESETS["tiktok"])
    output_wav.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        ffmpeg,
        "-y",
        "-i",
        str(input_wav),
        "-af",
        af_chain,
        str(output_wav),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print("Cảnh báo: FFmpeg chuẩn hóa thất bại, giữ nguyên file gốc.", file=sys.stderr)
        if result.stderr:
            print(result.stderr.strip().splitlines()[-1], file=sys.stderr)
        shutil.move(str(input_wav), str(output_wav))
        return False
    return True


def get_audio_duration(audio_path: Path) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return None
    cmd = [
        ffprobe,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode == 0 and result.stdout.strip():
        try:
            return float(result.stdout.strip())
        except ValueError:
            return None
    return None


def list_audio_models(client: genai.Client) -> int:
    print("Danh sách các model hỗ trợ TTS / Audio của API key hiện tại:")
    found = 0
    for model in client.models.list():
        name = getattr(model, "name", "") or ""
        lower = name.lower()
        if "tts" in lower or "audio" in lower:
            display = getattr(model, "display_name", "") or ""
            print(f"  - {name}" + (f" ({display})" if display else ""))
            found += 1
    if found == 0:
        print("  (Không tìm thấy model nào có chữ 'tts' hoặc 'audio'.)")
    return 0


def build_prompt_text(script_text: str, style_prompt: str) -> str:
    if not style_prompt:
        return script_text
    return (
        f"{style_prompt.strip()}\n\n"
        f"**SCRIPT TO READ:**\n"
        f"{script_text.strip()}"
    )


def main() -> int:
    configure_utf8_console()
    load_dotenv(dotenv_path=ENV_PATH)

    parser = argparse.ArgumentParser(
        description="Tạo giọng đọc tiếng Việt bằng Gemini TTS API (lưu trong D:\\ai-remotion)."
    )
    source_group = parser.add_mutually_exclusive_group()
    source_group.add_argument(
        "--script",
        type=str,
        help="Đường dẫn tới file .txt chứa kịch bản tiếng Việt cần đọc.",
    )
    source_group.add_argument(
        "--text",
        type=str,
        help="Nhập trực tiếp đoạn văn bản tiếng Việt cần đọc.",
    )
    parser.add_argument(
        "--channel",
        type=str,
        default=None,
        help="Chọn kênh TikTok từ prompts\\channels_config.json (vd: me-bau, tan-rom-beo).",
    )
    parser.add_argument(
        "--list-channels",
        action="store_true",
        help="Liệt kê các kênh TikTok đã cấu hình trong prompts\\channels_config.json.",
    )
    parser.add_argument(
        "--prompt",
        type=str,
        default=None,
        help=(
            f"Đường dẫn file style prompt (mặc định theo --channel hoặc {DEFAULT_PROMPT_PATH}). "
            'Truyền --prompt "" để tắt style prompt.'
        ),
    )
    parser.add_argument(
        "-o",
        "--output",
        type=str,
        default=str(DEFAULT_OUTPUT_PATH),
        help=f"Đường dẫn file .wav đầu ra (mặc định: {DEFAULT_OUTPUT_PATH}).",
    )
    parser.add_argument(
        "--voice",
        type=str,
        default=None,
        help=f"Tên giọng đọc (mặc định theo --channel, GEMINI_TTS_VOICE trong .env, hoặc {DEFAULT_VOICE}).",
    )
    parser.add_argument(
        "--model",
        type=str,
        default=os.getenv("GEMINI_TTS_MODEL") or DEFAULT_MODEL,
        help=f"Tên model Gemini TTS (mặc định: {DEFAULT_MODEL} hoặc GEMINI_TTS_MODEL trong .env).",
    )
    parser.add_argument(
        "--preset",
        type=str,
        choices=["tiktok", "basic"],
        default=None,
        help="Preset xử lý FFmpeg: 'tiktok' (silenceremove + atempo=1.04 + -13 LUFS, mặc định) hoặc 'basic' (-14 LUFS).",
    )
    parser.add_argument(
        "--auto-join",
        action="store_true",
        help="Tự động gộp nhiều dòng trong kịch bản thành 1 đoạn liền mạch trước khi đọc.",
    )
    parser.add_argument(
        "--no-normalize",
        action="store_true",
        help="Bỏ qua bước chuẩn hóa âm lượng bằng FFmpeg.",
    )
    parser.add_argument(
        "--list-models",
        action="store_true",
        help="Liệt kê các model có chứa 'tts' hoặc 'audio' khả dụng với API key hiện tại.",
    )

    args = parser.parse_args()

    if args.list_channels:
        return list_channels()

    channel_id: str | None = None
    channel_voice_cfg: dict = {}
    if args.channel:
        resolved = resolve_channel(args.channel)
        if not resolved:
            print(
                f"Lỗi: Không tìm thấy kênh '{args.channel}' trong {CHANNELS_CONFIG_PATH}. "
                "Chạy --list-channels để xem danh sách kênh hợp lệ.",
                file=sys.stderr,
            )
            return 1
        channel_id, channel_cfg = resolved
        channel_voice_cfg = channel_cfg.get("voice") or {}

    if args.prompt is not None:
        selected_prompt = args.prompt
    elif channel_voice_cfg.get("promptFile"):
        p_path = Path(channel_voice_cfg["promptFile"])
        selected_prompt = str(p_path if p_path.is_absolute() else ROOT_DIR / p_path)
    else:
        selected_prompt = str(DEFAULT_PROMPT_PATH)

    selected_voice = (
        args.voice
        or channel_voice_cfg.get("voiceName")
        or os.getenv("GEMINI_TTS_VOICE")
        or DEFAULT_VOICE
    )
    selected_preset = args.preset or channel_voice_cfg.get("ttsPreset") or "tiktok"

    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        print(
            "Lỗi: Chưa có GEMINI_API_KEY!\n"
            f"  1. Lấy API key miễn phí tại: https://aistudio.google.com/apikey\n"
            f"  2. Mở file {ENV_PATH} và dán vào dòng: GEMINI_API_KEY=your_key_here",
            file=sys.stderr,
        )
        return 1

    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(api_version="v1beta"),
    )

    if args.list_models:
        return list_audio_models(client)

    if args.script:
        script_path = Path(args.script)
        if not script_path.is_file():
            print(f"Lỗi: Không tìm thấy file kịch bản: {script_path}", file=sys.stderr)
            return 1
        script_text = script_path.read_text(encoding="utf-8").strip()
    elif args.text:
        script_text = args.text.strip()
    else:
        print(
            "Lỗi: Vui lòng cung cấp kịch bản bằng --script <file.txt> hoặc --text \"...\".\n"
            "Hoặc dùng --list-models để xem các model TTS khả dụng.",
            file=sys.stderr,
        )
        return 1

    if not script_text:
        print("Lỗi: Nội dung kịch bản đang trống.", file=sys.stderr)
        return 1

    non_empty_lines = [ln.strip() for ln in script_text.splitlines() if ln.strip()]
    if len(non_empty_lines) > 1:
        if args.auto_join:
            script_text = " ".join(non_empty_lines)
            print(
                f"Lưu ý: Đã tự động gộp {len(non_empty_lines)} dòng kịch bản thành 1 đoạn liền mạch."
            )
        else:
            print(
                f"CẢNH BÁO: Kịch bản đang tách {len(non_empty_lines)} dòng — "
                "Gemini TTS dễ đổi giọng/tông giữa các dòng! "
                "Nên gộp thành 1 đoạn văn liền mạch (hoặc truyền --auto-join).",
                file=sys.stderr,
            )

    found_en = [
        w
        for w in RAW_ENGLISH_WARN_WORDS
        if re.search(rf"\b{re.escape(w)}\b", script_text, flags=re.IGNORECASE)
    ]
    if found_en:
        print(
            f"CẢNH BÁO: Kịch bản có từ tiếng Anh dễ đọc vấp ({', '.join(found_en)}) — "
            "cân nhắc Việt hóa trước khi tạo voice.",
            file=sys.stderr,
        )

    style_prompt = ""
    if selected_prompt and selected_prompt.strip():
        prompt_path = Path(selected_prompt)
        if not prompt_path.is_file():
            print(f"Lỗi: Không tìm thấy file style prompt: {prompt_path}", file=sys.stderr)
            return 1
        style_prompt = prompt_path.read_text(encoding="utf-8").strip()

    contents = build_prompt_text(script_text, style_prompt)

    channel_info = f", kênh '{channel_id}'" if channel_id else ""
    print(f"Đang tạo giọng đọc bằng model '{args.model}', giọng '{selected_voice}'{channel_info}...")
    config = types.GenerateContentConfig(
        response_modalities=["AUDIO"],
        speech_config=types.SpeechConfig(
            voice_config=types.VoiceConfig(
                prebuilt_voice_config=types.PrebuiltVoiceConfig(
                    voice_name=selected_voice
                )
            )
        ),
    )

    try:
        response = client.models.generate_content(
            model=args.model,
            contents=contents,
            config=config,
        )
    except Exception as exc:
        print(f"Lỗi khi gọi Gemini TTS API: {exc}", file=sys.stderr)
        print(
            "Gợi ý: Chạy 'python D:\\ai-remotion\\scripts\\tts.py --list-models' "
            "để kiểm tra tên model TTS khả dụng cho API key của bạn.",
            file=sys.stderr,
        )
        return 1

    inline_data = None
    if getattr(response, "candidates", None):
        for candidate in response.candidates:
            content = getattr(candidate, "content", None)
            if not content or not getattr(content, "parts", None):
                continue
            for part in content.parts:
                if getattr(part, "inline_data", None) and part.inline_data.data:
                    inline_data = part.inline_data
                    break
            if inline_data:
                break

    if inline_data is None:
        print(
            "Lỗi: Gemini không trả về dữ liệu âm thanh.\n"
            "Có thể nội dung bị bộ lọc an toàn chặn hoặc kịch bản quá dài.",
            file=sys.stderr,
        )
        return 1

    raw_data = inline_data.data
    if isinstance(raw_data, str):
        audio_bytes = base64.b64decode(raw_data)
    else:
        audio_bytes = bytes(raw_data)

    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    if args.no_normalize:
        write_audio_wav(audio_bytes, inline_data.mime_type, output_path)
        normalized = False
    else:
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp_path = Path(tmp.name)
        try:
            write_audio_wav(audio_bytes, inline_data.mime_type, tmp_path)
            normalized = normalize_loudness(tmp_path, output_path, preset=selected_preset)
        finally:
            if tmp_path.exists():
                tmp_path.unlink(missing_ok=True)

    duration = get_audio_duration(output_path)
    print("Hoàn tất!")
    print(f"  - File xuất ra : {output_path}")
    print(
        f"  - Chuẩn hóa dB : {'Có (preset ' + selected_preset + ')' if normalized else 'Không'}"
    )
    if duration is not None:
        print(f"  - Thời lượng   : {duration:.2f} giây")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
