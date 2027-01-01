#!/usr/bin/env python3
"""Phase 06 — Creative Director Concept Generator CLI.

Synthesizes 3-5 distinct Creative Concepts strictly grounded in:
- Real footage from footage_catalog.json (Phase 05)
- Verified reference analyses from REFERENCE_DATABASE/ (Phase 04)
- Channel identity rules from prompts/channels_config.json (me-bau / tan-rom-beo)

Without --ai, outputs a validated, ready-to-fill structured template grounded in
the actual footage list. With --ai, calls Gemini to generate complete concepts.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
CHANNELS_CONFIG = ROOT_DIR / "prompts" / "channels_config.json"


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


def load_references(refs_arg: str | None) -> list[dict]:
    if not refs_arg:
        return []
    out: list[dict] = []
    for part in refs_arg.split(","):
        p = Path(part.strip())
        if p.is_dir():
            for jf in sorted(p.glob("*.json")):
                if jf.name == "research_manifest.json":
                    continue
                try:
                    out.append(json.loads(jf.read_text(encoding="utf-8")))
                except Exception:
                    pass
        elif p.is_file():
            try:
                out.append(json.loads(p.read_text(encoding="utf-8")))
            except Exception:
                pass
    return out


def build_template_concepts(topic: str, channel_cfg: dict, catalog: dict, refs: list[dict], count: int, duration_sec: int | None) -> dict:
    channel_id = channel_cfg.get("id", "me-bau")
    fixed_preset = (channel_cfg.get("theme") or {}).get("fixedTextPreset")
    allowed = (channel_cfg.get("theme") or {}).get("allowedPresets") or ["honey", "peach", "rose", "sky-pop"]
    clips = catalog.get("clips") or []
    clip_names = [c["filename"] for c in sorted(clips, key=lambda x: -x.get("quality_score", 0))]
    ref_sources = [r.get("source") or r.get("slug") for r in refs if r.get("source") or r.get("slug")]

    archetypes = [
        ("Clean Minimal Review", "clean-minimal", allowed[0] if not fixed_preset else fixed_preset, "Hiện đại, thoáng sạch 40-50% không chữ, giữ 100% màu gốc"),
        ("Storytelling-to-Sell 2×2", "storytelling-2x2", fixed_preset or "honey", "Hook 4 video thật chạy đồng thời, kể chuyện đồng cảm 8 nhịp"),
        ("Korean Minimalist", "korean-glass", fixed_preset or "rose", "Nhẹ nhàng, thẩm mỹ sáng dịu, chuyển cảnh mềm"),
        ("Editorial Product Showcase", "clean-editorial", fixed_preset or "peach", "Chữ tương phản editorial, nhấn mạnh Hero Shot & texture"),
        ("Authentic UGC High-Retention", "clean-minimal", fixed_preset or "sky-pop", "Nhịp nhanh 2.0-3.2s/shot, foley thật, kết nối trực diện"),
    ][: max(3, min(5, count))]

    concepts = []
    for i, (name, style_id, preset, pitch) in enumerate(archetypes, 1):
        concepts.append({
            "id": f"concept-{i}",
            "name": name,
            "style_category": style_id,
            "big_idea": f"[{pitch}] cho chủ đề '{topic}'",
            "moodboard": f"Phong cách {style_id}, giữ nguyên 100% màu footage tự quay thật",
            "visual_direction": "Ưu tiên shot điểm chất lượng cao từ footage_catalog.json; tối đa 1 cụm chữ/khung hình",
            "color_palette": {"textPreset": preset, "note": "Cố định pastel-pink cho tan-rom-beo" if fixed_preset else "Đồng bộ 60-30-10 theo nền thật"},
            "typography": "Chọn từ 17 cặp tiếng Việt an toàn (không dùng ArchivoBlack/Jost), lineHeight >= 1.35",
            "transitions": "Hard cut cho cùng góc quay; chỉ 3-4 chuyển cảnh lớn (whip/zoom-blur/cross-dissolve)",
            "pacing": f"2.0-3.6s/cảnh, tổng thời lượng mục tiêu ~{duration_sec or 38}s",
            "sound_design": f"Voice {(channel_cfg.get('voice') or {}).get('voiceName')} ({(channel_cfg.get('voice') or {}).get('promptFile')}), BGM 0.14, SFX chuẩn Quạ HD (>=0.60s spacing)",
            "hook_0_3s": "Đi thẳng vào hành động mạnh nhất / nỗi đau chính trong 0-3s",
            "storyboard": [],
            "timeline": [],
            "footage_used": clip_names[:6],
            "effects": ["keywordPops (4-6 từ khóa đắt)", "ShoppingCartBadge (CTA cuối)"],
            "why_it_fits": f"Tận dụng {len(clip_names)} clip thật đã phân tích chất lượng",
            "verified_references": ref_sources,
        })

    return {
        "topic": topic,
        "channel": channel_id,
        "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "mode": "template",
        "recommended_concept": "concept-1",
        "recommendation_reason": "Template mặc định — chạy kèm --ai hoặc để Agent Creative Director tinh chỉnh storyboard/timeline chi tiết theo footage thật.",
        "concepts": concepts,
    }


def generate_with_gemini(topic: str, channel_cfg: dict, catalog: dict, refs: list[dict], brief: str | None, count: int, duration_sec: int | None, model_name: str) -> dict | None:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Cảnh báo: Không có GEMINI_API_KEY, chuyển về chế độ template.", file=sys.stderr)
        return None
    from google import genai  # type: ignore

    client = genai.Client(api_key=api_key)
    compact_clips = [
        {
            "filename": c["filename"],
            "duration_sec": c.get("duration_sec"),
            "quality_score": c.get("quality_score"),
            "defects": c.get("defects"),
            "has_audio": c.get("has_audio"),
            "ai_summary": (c.get("ai_analysis") or {}).get("content_summary"),
        }
        for c in (catalog.get("clips") or [])
    ]
    compact_refs = [
        {
            "slug": r.get("slug"),
            "source": r.get("source"),
            "summary": (r.get("gemini_analysis") or {}).get("summary"),
            "principles": (r.get("gemini_analysis") or {}).get("core_principles"),
        }
        for r in refs[:8]
    ]
    prompt = f"""
Bạn là Senior Creative Director cho Autonomous AI Video Production Studio.
Hãy tạo {count} Creative Concept KHÁC NHAU (3-5 concept) chỉ dùng footage thật đã kiểm định.

THÔNG TIN ĐẦU VÀO:
- Chủ đề: {topic}
- Kênh: {json.dumps(channel_cfg, ensure_ascii=False)}
- Brief / kịch bản / yêu cầu nhãn hàng: {brief or 'Không có'}
- Thời lượng mục tiêu: {duration_sec or 38}s
- Footage thật (CHỈ được dùng tên file trong danh sách này): {json.dumps(compact_clips, ensure_ascii=False)}
- Video tham khảo đã phân tích: {json.dumps(compact_refs, ensure_ascii=False)}

RÀNG BUỘC CỨNG:
1. KHÔNG đề xuất cảnh quay giả / Text-to-Video / người mẫu AI.
2. Nếu channel là 'tan-rom-beo', BẮT BUỘC dùng textPreset='pastel-pink' và giọng nam Puck.
3. Không dùng magnifier, compareBadges, từ 'TEST', dấu '·'/'•'.
4. Trả về DUY NHẤT JSON hợp lệ (không markdown fence) theo cấu trúc:
{{
  "topic": "{topic}",
  "channel": "{channel_cfg.get('id')}",
  "mode": "gemini",
  "recommended_concept": "concept-1",
  "recommendation_reason": "...",
  "concepts": [
    {{
      "id": "concept-1",
      "name": "...",
      "style_category": "...",
      "big_idea": "...",
      "moodboard": "...",
      "visual_direction": "...",
      "color_palette": {{"textPreset": "...", "notes": "..."}},
      "typography": "...",
      "transitions": "...",
      "pacing": "...",
      "sound_design": "...",
      "hook_0_3s": "...",
      "storyboard": ["Cảnh 1: ..."],
      "timeline": [{{"start_sec": 0.0, "end_sec": 3.0, "clip": "...", "note": "..."}}],
      "footage_used": ["..."],
      "effects": ["..."],
      "why_it_fits": "...",
      "verified_references": ["..."]
    }}
  ]
}}
""".strip()

    try:
        resp = client.models.generate_content(model=model_name, contents=prompt)
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", (resp.text or "").strip(), flags=re.IGNORECASE).strip()
        data = json.loads(text)
        data["created_at"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
        return data
    except Exception as exc:
        print(f"Cảnh báo: Lỗi Gemini Creative Director ({exc}), chuyển về template.", file=sys.stderr)
        return None


def render_markdown(data: dict) -> str:
    lines = [
        f"# Creative Concepts — {data['topic']}",
        "",
        f"- **Kênh:** `{data['channel']}`",
        f"- **Chế độ sinh:** `{data.get('mode')}`",
        f"- **Đề xuất chọn:** **`{data.get('recommended_concept')}`** — {data.get('recommendation_reason', '')}",
        "",
    ]
    for c in data.get("concepts", []):
        lines += [
            f"## {c['id'].upper()}: {c['name']} (`{c['style_category']}`)",
            f"- **Ý tưởng chủ đạo:** {c['big_idea']}",
            f"- **Moodboard:** {c['moodboard']}",
            f"- **Định hướng hình ảnh:** {c['visual_direction']}",
            f"- **Bảng màu:** `{json.dumps(c['color_palette'], ensure_ascii=False)}`",
            f"- **Typography:** {c['typography']}",
            f"- **Chuyển cảnh:** {c['transitions']}",
            f"- **Nhịp dựng:** {c['pacing']}",
            f"- **Sound Design:** {c['sound_design']}",
            f"- **Hook 0–3s:** {c['hook_0_3s']}",
            f"- **Footage sử dụng:** {', '.join(f'`{f}`' for f in c.get('footage_used', []))}",
            f"- **Hiệu ứng:** {', '.join(c.get('effects', []))}",
            f"- **Lý do phù hợp:** {c['why_it_fits']}",
            f"- **Tham khảo xác thực:** {', '.join(c.get('verified_references', [])) or 'Chưa đính kèm'}",
            "",
        ]
    return "\n".join(lines)


def main() -> int:
    configure_utf8_console()
    load_env_file(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Creative Director Concept Generator (Phase 06).")
    parser.add_argument("--topic", required=True, help="Chủ đề video.")
    parser.add_argument("--channel", required=True, choices=["me-bau", "tan-rom-beo"], help="Kênh TikTok mục tiêu.")
    parser.add_argument("--catalog", required=True, help="Đường dẫn tới footage_catalog.json.")
    parser.add_argument("--refs", default=None, help="File JSON hoặc thư mục REFERENCE_DATABASE (ngăn cách dấu phẩy).")
    parser.add_argument("--brief", default=None, help="Kịch bản / yêu cầu nhãn hàng (tùy chọn).")
    parser.add_argument("--duration", type=int, default=38, help="Thời lượng mong muốn (giây).")
    parser.add_argument("--count", type=int, default=4, help="Số lượng concept (3–5).")
    parser.add_argument("--out-dir", default=None, help="Thư mục lưu creative_concepts.json & MD.")
    parser.add_argument("--ai", action="store_true", help="Gọi Gemini để sinh concept hoàn chỉnh.")
    parser.add_argument("--model", default="gemini-2.5-flash", help="Model Gemini.")
    args = parser.parse_args()

    catalog_path = Path(args.catalog)
    if not catalog_path.is_file():
        print(f"Lỗi: Không tìm thấy catalog: {catalog_path}", file=sys.stderr)
        return 1
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    channels = json.loads(CHANNELS_CONFIG.read_text(encoding="utf-8")).get("channels", {})
    channel_cfg = channels.get(args.channel, {"id": args.channel})
    refs = load_references(args.refs)
    count = max(3, min(5, args.count))

    data = None
    if args.ai:
        data = generate_with_gemini(args.topic, channel_cfg, catalog, refs, args.brief, count, args.duration, args.model)
    if data is None:
        data = build_template_concepts(args.topic, channel_cfg, catalog, refs, count, args.duration)

    out_dir = Path(args.out_dir) if args.out_dir else catalog_path.parent
    out_dir.mkdir(parents=True, exist_ok=True)
    json_path = out_dir / "creative_concepts.json"
    md_path = out_dir / "CREATIVE_CONCEPTS.md"
    json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    md_path.write_text(render_markdown(data), encoding="utf-8")

    print(f"Đã tạo {len(data['concepts'])} Creative Concepts ({data['mode']}):")
    print(f"  JSON: {json_path}")
    print(f"  MD:   {md_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
