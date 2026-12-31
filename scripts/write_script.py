#!/usr/bin/env python3
"""Viết 7 mẫu Hook, CTA, Shotlist và kịch bản chuẩn TTS (1 đoạn liền mạch) bằng Claude Opus."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT_DIR / ".env"
CHANNELS_CONFIG_PATH = ROOT_DIR / "prompts" / "channels_config.json"
HOOK_TEMPLATES_PATH = ROOT_DIR / "prompts" / "hook_templates_7_groups.md"
DEFAULT_MODEL = "nghi/claude-opus-5.6"

SYSTEM_PROMPT = """Bạn là biên kịch TikTok Shop chuyên ngách Mẹ & Bé / Mẹ Bầu tại Việt Nam, nổi tiếng vì viết giọng đời thường tự nhiên như chị em mẹ bỉm tâm sự thật lòng — tuyệt đối KHÔNG văn mẫu quảng cáo, KHÔNG kêu gào sến súa.

BẮT BUỘC tuân thủ nghiêm ngặt quy tắc kênh:
1. Dùng ngôn ngữ đời thường miền Nam nhẹ nhàng, gần gũi, dễ nghe.
2. Tuyệt đối KHÔNG dùng từ "TEST" hay "TEST THỰC TẾ" (nếu cần thì dùng "THỬ NGHIỆM THỰC TẾ").
3. Khi nói về bụng bầu, luôn dùng "bụng bị trì xuống" (không dùng "trề" hay "trễ").
4. Riêng trong phần SCRIPT_TXT (dùng đưa thẳng vào Gemini TTS):
   - BẮT BUỘC viết thành ĐÚNG 1 đoạn văn tiếng Việt liền mạch duy nhất (không xuống dòng, không gạch đầu dòng, không emoji, không ghi chú trong ngoặc vuông/ngoặc tròn).
   - CẤM chèn từ tiếng Anh thô dễ làm TTS đọc vấp (như test, review, 3D, set, box, full, sale, voucher) — Việt hóa tự nhiên trong lời đọc (chỉ giữ tên thương hiệu riêng nếu bắt buộc).
   - Cấu trúc 5 nhịp chuyển đổi: Hook 3s đánh thẳng tâm lý → Khơi nỗi đau thật → Giải pháp & Chứng minh trực quan → Xử lý rào cản mua hàng / Ưu đãi → CTA chốt đơn tự nhiên như bạn bè mách nhau.

ĐỊNH DẠNG ĐẦU RA BẮT BUỘC (giữ nguyên đúng 4 dòng marker):
===PLAN_MD===
(nội dung Markdown)
===END_PLAN_MD===
===SCRIPT_TXT===
(đúng 1 đoạn văn tiếng Việt liền mạch duy nhất)
===END_SCRIPT_TXT==="""


def configure_utf8_console() -> None:
    """Đảm bảo in tiếng Việt không bị lỗi mã hóa trên Windows PowerShell."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def load_hook_templates() -> str:
    """Đọc bộ 7 nhóm câu Hook chuẩn từ prompts/hook_templates_7_groups.md."""
    try:
        if HOOK_TEMPLATES_PATH.is_file():
            return HOOK_TEMPLATES_PATH.read_text(encoding="utf-8").strip()
    except Exception:
        pass
    return (
        "1. Giật mình – Sốc nhẹ\n"
        "2. Bán lợi ích – Đánh thẳng nỗi đau\n"
        "3. Đời sống – Tự nhiên – Thật\n"
        "4. Review thực tế\n"
        "5. Giảm giá – Deal hời\n"
        "6. Kiến thức – Giải pháp\n"
        "7. Tối ưu chuyển đổi – Cấp bách"
    )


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
        print(f"      Giọng đọc  : {voice.get('promptFile', '')}")
    return 0


def build_user_prompt(
    product_info: str,
    duration_sec: int,
    angle: str,
    channel_cfg: dict | None = None,
) -> str:
    min_words = max(45, int(duration_sec * 2.7))
    max_words = max(60, int(duration_sec * 3.3))
    angle_line = (
        f"- Góc bán hàng ưu tiên: {angle}\n"
        if angle
        else "- Góc bán hàng ưu tiên: tự chọn góc dễ ra đơn nhất cho sản phẩm này.\n"
    )
    channel_line = ""
    if channel_cfg:
        ch_name = channel_cfg.get("name", "")
        theme = channel_cfg.get("theme") or {}
        fixed = theme.get("fixedTextPreset")
        if fixed:
            theme_note = f"chủ đề màu CỐ ĐỊNH '{fixed}' ({theme.get('description', '')})"
        else:
            theme_note = theme.get("description", "xoay vòng 4 preset chuẩn")
        channel_line = f"- Kênh TikTok đích: {ch_name} — {theme_note}\n"
    hook_templates = load_hook_templates()
    return (
        f"Hãy lên kế hoạch kịch bản chuyển đổi cho video TikTok review sản phẩm dài khoảng {duration_sec} giây.\n"
        f"{channel_line}"
        f"- Độ dài lời đọc SCRIPT_TXT mục tiêu: khoảng {min_words}–{max_words} từ tiếng Việt.\n"
        f"{angle_line}\n"
        f"THÔNG TIN SẢN PHẨM / GHI CHÚ:\n{product_info.strip()}\n\n"
        f"KHO 7 NHÓM CÂU HOOK CHUẨN BẮT BUỘC THAM KHẢO:\n{hook_templates}\n\n"
        "Trong phần ===PLAN_MD===, trình bày gọn, rõ, dễ áp dụng quay ngay:\n"
        "1. **Phân tích bán hàng:** Nỗi đau thật (bằng đúng lời mẹ bỉm), 1–2 rào cản khiến khách chưa bấm mua, và 1 USP ăn tiền nhất.\n"
        "2. **7 mẫu Hook 3–4 giây đầu (đủ 7 nhóm câu Hook chuẩn):** 1. Giật mình – Sốc nhẹ, 2. Bán lợi ích – Đánh thẳng nỗi đau, 3. Đời sống – Tự nhiên – Thật, 4. Review thực tế, 5. Giảm giá – Deal hời, 6. Kiến thức – Giải pháp, 7. Tối ưu chuyển đổi – Cấp bách — mỗi mẫu ghi rõ *Nhóm*, *Lời nói 3–4s* (chọn/biến tấu sát sản phẩm từ kho trên, không dùng từ 'test') và *Chữ Hook ngắn trên màn hình*.\n"
        "3. **3 phương án CTA chốt đơn tự nhiên** (như chị em mách nhau).\n"
        "4. **Bảng Shotlist 6–8 cảnh cần quay** (`Cảnh | Giây | Hành động cần quay | Mục đích | Ghi chú`), nhịp 2.5–4.0s/cảnh, ghi rõ 1 cảnh đặt sản phẩm sạch **100% không dính tay/ngón tay** để làm Thumbnail.\n\n"
        "Trong phần ===SCRIPT_TXT===, chọn Hook mạnh nhất + CTA mượt nhất viết thành **đúng 1 đoạn văn tiếng Việt liền mạch duy nhất** sẵn sàng đưa thẳng vào Gemini TTS."
    )


def extract_block(text: str, start_tag: str, end_tag: str) -> str:
    pattern = re.compile(
        re.escape(start_tag) + r"\s*(.*?)\s*" + re.escape(end_tag),
        flags=re.DOTALL,
    )
    match = pattern.search(text)
    return match.group(1).strip() if match else ""


def list_models(client) -> int:
    print("Danh sách các model Anthropic khả dụng với API key hiện tại:")
    for model in client.models.list():
        mid = getattr(model, "id", "") or ""
        name = getattr(model, "display_name", "") or ""
        print(f"  - {mid}" + (f" ({name})" if name else ""))
    return 0


def main() -> int:
    configure_utf8_console()
    load_dotenv(dotenv_path=ENV_PATH)

    parser = argparse.ArgumentParser(
        description="Viết 7 mẫu Hook, CTA, Shotlist và script.txt chuẩn TTS bằng Claude Opus."
    )
    source_group = parser.add_mutually_exclusive_group()
    source_group.add_argument(
        "--product",
        type=str,
        help="Tên sản phẩm + mô tả / điểm nổi bật / giá / quà tặng.",
    )
    source_group.add_argument(
        "--brief",
        type=str,
        help="Đường dẫn tới file .txt/.md chứa thông tin nghiên cứu sản phẩm.",
    )
    parser.add_argument(
        "--project",
        type=str,
        default=None,
        help="Slug dự án (vd: binh-giu-nhiet-cho-be). Tự lưu vào D:\\ai-remotion\\projects\\<channel>\\<slug>\\.",
    )
    parser.add_argument(
        "--out-dir",
        type=str,
        default=None,
        help="Thư mục lưu file đầu ra (nếu không dùng --project).",
    )
    parser.add_argument(
        "--duration",
        type=int,
        default=35,
        help="Thời lượng video mục tiêu theo giây (mặc định: 35).",
    )
    parser.add_argument(
        "--angle",
        type=str,
        default="",
        help="Góc bán hàng ưu tiên (tùy chọn).",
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
        "--list-models",
        action="store_true",
        help="Liệt kê các model Anthropic khả dụng cho API key hiện tại.",
    )

    args = parser.parse_args()

    if args.list_channels:
        return list_channels()

    channel_id: str | None = None
    channel_cfg: dict | None = None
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

    api_key = (os.getenv("ANTHROPIC_API_KEY") or "").strip()
    if not api_key:
        print(
            "Lỗi: Chưa có ANTHROPIC_API_KEY!\n"
            "  1. Tạo API key tại: https://console.anthropic.com/settings/keys\n"
            f"  2. Mở file {ENV_PATH} và dán (bỏ dấu #) vào dòng: ANTHROPIC_API_KEY=sk-ant-...",
            file=sys.stderr,
        )
        return 1

    try:
        import anthropic
    except ImportError:
        print("Lỗi: Chưa cài thư viện 'anthropic'. Chạy: pip install anthropic", file=sys.stderr)
        return 1

    model_id = (os.getenv("ANTHROPIC_OPUS_MODEL") or DEFAULT_MODEL).strip()
    base_url = (os.getenv("ANTHROPIC_BASE_URL") or "").strip() or None
    client = anthropic.Anthropic(api_key=api_key, base_url=base_url)

    if args.list_models:
        return list_models(client)

    if args.product:
        product_info = args.product.strip()
    elif args.brief:
        brief_path = Path(args.brief)
        if not brief_path.is_file():
            print(f"Lỗi: Không tìm thấy file brief: {brief_path}", file=sys.stderr)
            return 1
        product_info = brief_path.read_text(encoding="utf-8").strip()
    else:
        print(
            'Lỗi: Vui lòng truyền --product "..." hoặc --brief <file.md>.',
            file=sys.stderr,
        )
        return 1

    if not product_info:
        print("Lỗi: Thông tin sản phẩm đang trống.", file=sys.stderr)
        return 1

    user_prompt = build_user_prompt(
        product_info,
        args.duration,
        args.angle.strip(),
        channel_cfg=channel_cfg,
    )
    print(f"Đang gọi Claude Opus ('{model_id}') để viết 7 Hook + Kịch bản + CTA + Shotlist...")

    try:
        response = client.messages.create(
            model=model_id,
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": user_prompt}],
        )
    except Exception as exc:
        print(f"Lỗi khi gọi Anthropic API: {exc}", file=sys.stderr)
        print(
            "Gợi ý: Chạy 'python D:\\ai-remotion\\scripts\\write_script.py --list-models' "
            "để kiểm tra model ID khả dụng.",
            file=sys.stderr,
        )
        return 1

    full_text = "".join(
        getattr(block, "text", "")
        for block in getattr(response, "content", [])
        if getattr(block, "type", "") == "text"
    ).strip()

    plan_md = extract_block(full_text, "===PLAN_MD===", "===END_PLAN_MD===")
    raw_script = extract_block(full_text, "===SCRIPT_TXT===", "===END_SCRIPT_TXT===")
    script_txt = " ".join(ln.strip() for ln in raw_script.splitlines() if ln.strip())

    if not plan_md and not script_txt:
        plan_md = full_text

    out_dir: Path | None = None
    if args.out_dir:
        out_dir = Path(args.out_dir)
    elif args.project:
        proj_rel = args.project.strip().strip("/\\")
        if channel_id and not (
            proj_rel.lower().startswith(f"{channel_id.lower()}/")
            or proj_rel.lower().startswith(f"{channel_id.lower()}\\")
        ):
            out_dir = ROOT_DIR / "projects" / channel_id / proj_rel
        else:
            out_dir = ROOT_DIR / "projects" / proj_rel

    if out_dir is not None:
        out_dir.mkdir(parents=True, exist_ok=True)
        plan_path = out_dir / "script_plan.md"
        script_path = out_dir / "script.txt"
        if plan_md:
            plan_path.write_text(plan_md + "\n", encoding="utf-8")
        if script_txt:
            script_path.write_text(script_txt + "\n", encoding="utf-8")

        word_count = len(script_txt.split())
        est_sec = word_count / 3.0 if word_count else 0.0
        print("Hoàn tất!")
        print(f"  - Model         : {model_id}")
        if plan_md:
            print(f"  - Kế hoạch/Hook : {plan_path}")
        if script_txt:
            print(f"  - Kịch bản TTS  : {script_path} ({word_count} từ, ~{est_sec:.1f}s)")
            voice_out = out_dir / "voice_v2.wav"
            channel_flag = f"--channel {channel_id} " if channel_id else ""
            print(
                f"  - Bước tiếp theo: python D:\\ai-remotion\\scripts\\tts.py "
                f'{channel_flag}--script "{script_path}" --preset tiktok -o "{voice_out}"'
            )
    else:
        if plan_md:
            print(plan_md)
        if script_txt:
            print("\n=== SCRIPT.TXT (1 đoạn liền mạch chuẩn TTS) ===")
            print(script_txt)
            print(f"\n[Số từ: {len(script_txt.split())} từ]")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
