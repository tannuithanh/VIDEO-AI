#!/usr/bin/env python3
"""Phase 03 — Autonomous Creative Research Agent CLI.

Generates multi-language search queries across 10+ creative angles for a given
video topic and optionally discovers real, verified YouTube/Shorts reference URLs
using yt-dlp (never fabricating URLs, view counts, or analysis claims).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent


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
    return re.sub(r"[^a-zA-Z0-9]+", "-", ascii_str).strip("-").lower() or "research"


def infer_topic_keywords(topic: str, niche: str | None) -> dict[str, str]:
    low = topic.lower()
    is_beauty = any(k in low for k in ("serum", "skincare", "dưỡng da", "kem", "mỹ phẩm", "rửa mặt", "toner", "chống nắng"))
    is_mom = any(k in low for k in ("mẹ bầu", "bà bầu", "mẹ bỉm", "thai", "sơ sinh", "em bé", "bình sữa", "tã", "đai bầu"))
    if niche:
        en_core = niche.strip()
    elif is_beauty and is_mom:
        en_core = "pregnancy skincare serum"
    elif is_beauty:
        en_core = "skincare beauty product"
    elif is_mom:
        en_core = "maternity baby product"
    else:
        en_core = topic.strip()

    if is_beauty:
        kr_core = "스킨케어 뷰티 제품 리뷰"
    elif is_mom:
        kr_core = "임산부 육아템 리뷰"
    else:
        kr_core = ""

    return {
        "vi_core": topic.strip(),
        "en_core": en_core,
        "kr_core": kr_core,
        "is_beauty": "true" if is_beauty else "false",
        "is_mom": "true" if is_mom else "false",
    }


def build_query_clusters(topic: str, niche: str | None, platforms: list[str]) -> list[dict]:
    kw = infer_topic_keywords(topic, niche)
    vi = kw["vi_core"]
    en = kw["en_core"]
    kr = kw["kr_core"]

    clusters = [
        {
            "angle": "Product Review",
            "goal": "Cấu trúc review thật, cách nêu ưu/nhược và chứng minh chất lượng",
            "queries": {
                "vi": [f"{vi}", f"review thực tế {vi}"],
                "en": [f"{en} honest review short", f"{en} product review editing"],
            },
        },
        {
            "angle": "Authentic UGC",
            "goal": "Nhịp talking-head + B-roll tự nhiên, tạo niềm tin cao",
            "queries": {
                "vi": [f"trải nghiệm {vi} tiktok"],
                "en": [f"{en} UGC reel", f"{en} authentic UGC video ad"],
            },
        },
        {
            "angle": "Niche / Audience Context",
            "goal": "Ngôn ngữ, nỗi đau và câu Hook đánh đúng đối tượng mục tiêu",
            "queries": {
                "vi": [f"kinh nghiệm chọn {vi}", f"lưu ý khi dùng {vi}"],
                "en": [f"best {en} routine", f"{en} tips reels"],
            },
        },
        {
            "angle": "Cinematic Product Commercial",
            "goal": "Góc quay macro, texture, ánh sáng mềm và chuyển cảnh mượt",
            "queries": {
                "vi": [f"quay sản phẩm {vi} cinematic"],
                "en": [f"cinematic {en} commercial", f"{en} b-roll macro texture"],
            },
        },
        {
            "angle": "Korean Minimalist / K-Beauty",
            "goal": "Khoảng thở rộng, màu sáng dịu, typography mảnh tinh tế",
            "queries": {
                "vi": [f"edit phong cách hàn quốc {vi}"],
                "en": [f"korean minimalist {en} reel", f"aesthetic korean {en} editing"],
                **({"kr": [f"{kr} 릴스", f"{kr} 쇼츠"]} if kr else {}),
            },
        },
        {
            "angle": "Luxury / Premium Advertisement",
            "goal": "Nhịp sang trọng, bố cục editorial, ánh sáng và chuyển động đắt giá",
            "queries": {
                "vi": [],
                "en": [f"luxury {en} ad film", f"high end {en} commercial vimeo"],
            },
        },
        {
            "angle": "Aesthetic Reels / Shorts",
            "goal": "Chuyển cảnh tự nhiên, visual hierarchy sạch, không rối mắt",
            "queries": {
                "vi": [f"reels {vi} aesthetic"],
                "en": [f"aesthetic {en} reels transition", f"soft pastel {en} short video"],
            },
        },
        {
            "angle": "Minimalist Review Typography",
            "goal": "Cách phối 2 font, callout ngắn và không spam phụ đề",
            "queries": {
                "vi": [f"cách chèn chữ video review tối giản"],
                "en": [f"minimalist product review typography", f"clean editorial short video text"],
            },
        },
        {
            "angle": "High-Retention TikTok Editing",
            "goal": "Hook 0–3s, pattern interrupt, pacing giữ người xem tới cuối",
            "queries": {
                "vi": [f"hook tiktok {vi}", f"cách edit giữ chân {vi}"],
                "en": [f"high retention tiktok {en} hook", f"short form editing pacing breakdown"],
            },
        },
        {
            "angle": "Premium Motion Graphics",
            "goal": "Product callout, pointer tracking, dimension line, subtle UI",
            "queries": {
                "vi": [f"motion graphics review sản phẩm"],
                "en": [f"{en} callout motion graphics", f"clean kinetic typography product ad"],
            },
        },
    ]

    for c in clusters:
        c["target_platforms"] = platforms
    return clusters


def discover_youtube_references(query_clusters: list[dict], limit: int) -> list[dict]:
    yt_dlp = shutil.which("yt-dlp")
    if not yt_dlp:
        print("Cảnh báo: Không tìm thấy yt-dlp trong PATH, bỏ qua bước tìm kiếm tự động.", file=sys.stderr)
        return []

    seen_urls: set[str] = set()
    discovered: list[dict] = []
    per_query = 3

    for cluster in query_clusters:
        if len(discovered) >= limit:
            break
        queries = cluster["queries"].get("en", [])[:1] + cluster["queries"].get("vi", [])[:1]
        for q in queries:
            if len(discovered) >= limit:
                break
            cmd = [
                yt_dlp,
                f"ytsearch{per_query}:{q}",
                "--flat-playlist",
                "--dump-json",
                "--no-warnings",
                "--skip-download",
            ]
            try:
                res = subprocess.run(cmd, capture_output=True, text=True, timeout=45, encoding="utf-8", errors="ignore")
            except Exception as exc:
                print(f"  [SKIP] Lỗi yt-dlp cho '{q}': {exc}", file=sys.stderr)
                continue
            if res.returncode != 0 or not res.stdout.strip():
                continue

            for line in res.stdout.splitlines():
                if len(discovered) >= limit:
                    break
                line = line.strip()
                if not line:
                    continue
                try:
                    item = json.loads(line)
                except json.JSONDecodeError:
                    continue
                vid_id = item.get("id")
                url = item.get("url") or (f"https://www.youtube.com/watch?v={vid_id}" if vid_id else None)
                if not url:
                    continue
                if not url.startswith("http"):
                    url = f"https://www.youtube.com/watch?v={url}"
                if url in seen_urls:
                    continue
                seen_urls.add(url)

                duration = item.get("duration")
                platform = "youtube-shorts" if (duration is not None and float(duration) <= 65) or "/shorts/" in url else "youtube"
                discovered.append(
                    {
                        "url": url,
                        "title": item.get("title") or "(Không có tiêu đề)",
                        "platform": platform,
                        "channel": item.get("channel") or item.get("uploader"),
                        "published_date": item.get("upload_date"),
                        "duration_sec": duration,
                        "views_or_engagement": item.get("view_count"),
                        "editing_style": f"Candidate for angle: {cluster['angle']}",
                        "selection_reason": f"Khớp từ khóa thật '{q}' ({cluster['goal']})",
                        "applicability": "Cần phân tích bằng scripts/analyze_reference.py trước khi áp dụng",
                        "search_query": q,
                        "creative_angle": cluster["angle"],
                        "verified": True,
                        "actually_analyzed": False,
                    }
                )
    return discovered


def render_markdown(manifest: dict) -> str:
    lines = [
        f"# Research Brief — {manifest['topic']}",
        "",
        f"- **Thời điểm tạo:** {manifest['created_at']}",
        f"- **Nền tảng mục tiêu:** {', '.join(manifest['platforms'])}",
        f"- **Mục tiêu số lượng tham khảo:** 10–30 video (giới hạn run: `{manifest['limit']}`)",
        f"- **Số URL thật đã tìm được (`yt-dlp`):** `{len(manifest['references'])}`",
        "",
        "> **Quy tắc liêm chính:** Chỉ URL đánh dấu `verified: true` mới là URL thật đã thu thập. ",
        "> Chưa được tuyên bố đã phân tích video nếu `actually_analyzed` vẫn là `false`. ",
        "> Dùng `scripts/analyze_reference.py --input <url>` để phân tích sâu từng video.",
        "",
        "## 1. Ma trận từ khóa sáng tạo đa ngôn ngữ (10 góc nhìn)",
        "",
    ]

    for idx, c in enumerate(manifest["query_clusters"], 1):
        lines.append(f"### {idx}. {c['angle']}")
        lines.append(f"- **Mục tiêu học hỏi:** {c['goal']}")
        for lang, qs in c["queries"].items():
            if qs:
                lines.append(f"- **{lang.upper()}:** " + " | ".join(f"`{q}`" for q in qs))
        lines.append("")

    lines.append("## 2. Danh sách video tham khảo đã thu thập (Verified Metadata)")
    lines.append("")
    if not manifest["references"]:
        lines.append("_Chưa chạy `--discover-yt` hoặc chưa bổ sung URL từ Browser/Search. Không tự bịa URL._")
    else:
        lines.append("| # | Tiêu đề | Nền tảng | Thời lượng | Lượt xem | Góc sáng tạo | Đã phân tích? |")
        lines.append("| :-: | :--- | :--- | :---: | :---: | :--- | :---: |")
        for i, ref in enumerate(manifest["references"], 1):
            title = str(ref.get("title", "")).replace("|", "\\|")
            url = ref.get("url", "")
            dur = f"{int(ref['duration_sec'])}s" if ref.get("duration_sec") is not None else "—"
            views = f"{int(ref['views_or_engagement']):,}" if ref.get("views_or_engagement") is not None else "—"
            analyzed = "Có" if ref.get("actually_analyzed") else "Chưa"
            lines.append(f"| {i} | [{title}]({url}) | `{ref['platform']}` | {dur} | {views} | {ref.get('creative_angle', '')} | {analyzed} |")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    configure_utf8_console()
    load_env_file(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Autonomous Creative Research Agent CLI (Phase 03).")
    parser.add_argument("--topic", required=True, help="Chủ đề video cần nghiên cứu.")
    parser.add_argument("--niche", default=None, help="Từ khóa ngành hàng tiếng Anh (tùy chọn).")
    parser.add_argument(
        "--platforms",
        default="tiktok,instagram-reels,youtube-shorts,youtube,vimeo,behance,pinterest",
        help="Danh sách nền tảng cách nhau bởi dấu phẩy.",
    )
    parser.add_argument("--limit", type=int, default=20, help="Số video tham khảo tối đa (mặc định: 20).")
    parser.add_argument("--discover-yt", action="store_true", help="Dùng yt-dlp tìm URL YouTube/Shorts thật.")
    parser.add_argument("--out", default=None, help="Thư mục xuất manifest và brief.")
    args = parser.parse_args()

    platforms = [p.strip() for p in args.platforms.split(",") if p.strip()]
    clusters = build_query_clusters(args.topic, args.niche, platforms)
    references = discover_youtube_references(clusters, args.limit) if args.discover_yt else []

    out_dir = Path(args.out) if args.out else ROOT_DIR / "VIDEO_PRODUCTION_KNOWLEDGE" / "REFERENCE_DATABASE" / f"research_{slugify(args.topic)}"
    out_dir.mkdir(parents=True, exist_ok=True)

    manifest = {
        "topic": args.topic,
        "niche": args.niche,
        "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "platforms": platforms,
        "limit": args.limit,
        "discover_yt_enabled": bool(args.discover_yt),
        "query_clusters": clusters,
        "references": references,
        "notes": "Add verified TikTok/Reels/Vimeo/Behance URLs discovered via Browser/Web Search here without fabricating metadata.",
    }

    manifest_path = out_dir / "research_manifest.json"
    brief_path = out_dir / "RESEARCH_BRIEF.md"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    brief_path.write_text(render_markdown(manifest), encoding="utf-8")

    print(f"Đã tạo {len(clusters)} nhóm từ khóa đa ngôn ngữ.")
    print(f"Video tham khảo thật thu được: {len(references)}")
    print(f"Manifest: {manifest_path}")
    print(f"Brief:    {brief_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
