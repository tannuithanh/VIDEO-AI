import asyncio
import base64
import os
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path

import edge_tts
import requests

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "projects" / "tan-rom-beo" / "nhat-ky-cua-tan" / "tap-02"
SCRIPT_FILE = PROJ / "script.txt"
PROMPT_FILE = ROOT / "prompts" / "voice_tan_rom_beo.txt"
ENV_FILE = ROOT / ".env"
OUT_WAV = PROJ / "voice_v2.wav"

AF = "silenceremove=stop_periods=-1:stop_duration=0.50:stop_threshold=-42dB,atempo=1.04,loudnorm=I=-13:TP=-1.2:LRA=9"


def load_key() -> str:
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if k:
        return k
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("GEMINI_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def probe_dur(p: Path) -> float:
    return float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(p)],
            text=True,
        ).strip()
    )


def gen_gemini(key: str, script: str, out_wav: Path) -> float:
    if not key:
        raise RuntimeError("No GEMINI_API_KEY")
    tpl = PROMPT_FILE.read_text(encoding="utf-8")
    prompt = tpl.replace("[INSERT VIETNAMESE SCRIPT HERE]", script) if "[INSERT VIETNAMESE SCRIPT HERE]" in tpl else f"{tpl}\n\n{script}"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key={key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Puck"}}},
        },
    }
    resp = requests.post(url, json=payload, timeout=90)
    if resp.status_code != 200:
        raise RuntimeError(f"Gemini HTTP {resp.status_code}: {resp.text[:200]}")
    inline = resp.json()["candidates"][0]["content"]["parts"][0]["inlineData"]
    raw_pcm = base64.b64decode(inline["data"])
    mime = inline.get("mimeType", "audio/L16;rate=24000")
    sr = 24000
    for part in mime.split(";"):
        if part.strip().startswith("rate="):
            sr = int(part.split("=", 1)[1])
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_w = Path(tmp.name)
    try:
        with wave.open(str(tmp_w), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(raw_pcm)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp_w), "-af", AF, "-ar", "48000", str(out_wav)], check=True)
        return probe_dur(out_wav)
    finally:
        tmp_w.unlink(missing_ok=True)


def gen_edge(script: str, out_wav: Path) -> float:
    sentences = [s.strip() for s in script.replace("!", "!|").replace(".", ".|").split("|") if s.strip()]
    tmp_dir = PROJ / "_tts_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    parts = []
    for i, s in enumerate(sentences, 1):
        mp = tmp_dir / f"s{i}.mp3"
        async def _save(t, r, p):
            await edge_tts.Communicate(t, voice="vi-VN-NamMinhNeural", rate=r, pitch=p).save(str(mp))
        ok = False
        for r, p in [("+8%", "+2Hz"), ("+0%", "+0Hz"), ("+0%", "+0Hz")]:
            try:
                asyncio.run(_save(s, r, p))
                if mp.exists() and mp.stat().st_size > 500:
                    ok = True
                    break
            except Exception:
                time.sleep(1.5)
        if not ok:
            raise RuntimeError(f"edge-tts failed on sentence {i}")
        parts.append(mp)
    lst = tmp_dir / "list.txt"
    lst.write_text("\n".join(f"file '{p.resolve().as_posix()}'" for p in parts), encoding="utf-8")
    merged = tmp_dir / "merged.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), str(merged)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(merged), "-af", AF, "-ar", "48000", str(out_wav)], check=True)
    for f in tmp_dir.iterdir():
        f.unlink(missing_ok=True)
    tmp_dir.rmdir()
    return probe_dur(out_wav)


def main():
    script = SCRIPT_FILE.read_text(encoding="utf-8").strip()
    key = load_key()
    eng = "gemini"
    try:
        dur = gen_gemini(key, script, OUT_WAV)
    except Exception as e:
        print(f"[fallback -> edge-tts] {e}")
        dur = gen_edge(script, OUT_WAV)
        eng = "edge_tts"

    if dur > 38.0:
        tempo = min(1.3, round(dur / 36.8, 3))
        tmp_f = OUT_WAV.with_name("voice_v2_fast.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT_WAV), "-af", f"atempo={tempo}", "-ar", "48000", str(tmp_f)], check=True)
        tmp_f.replace(OUT_WAV)
        dur = probe_dur(OUT_WAV)
        print(f"Adjusted with atempo={tempo}")

    print(f"OK [{eng}]: {OUT_WAV} ({dur:.2f}s)")


if __name__ == "__main__":
    main()
