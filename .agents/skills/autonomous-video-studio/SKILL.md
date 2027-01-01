---
name: autonomous-video-studio
description: >-
  Quy trình Autonomous AI Video Production Studio hoàn chỉnh tại d:\ai-remotion:
  từ chủ đề + thư mục footage gốc tự quay, tự động nghiên cứu video tham khảo
  đa ngôn ngữ, phân tích sâu tham khảo & footage thật (OpenCV + FFprobe + Gemini),
  đề xuất 3–5 Creative Concept, sản xuất Remotion chất lượng cao (--crf=14),
  QA 4 lớp và tích lũy tri thức vào VIDEO_PRODUCTION_KNOWLEDGE/.
---

# Skill: Autonomous AI Video Production Studio (`d:\ai-remotion`)

Kích hoạt skill này khi người dùng chỉ cung cấp **chủ đề + thư mục footage gốc** (kèm tùy chọn kịch bản/yêu cầu nhãn hàng/thời lượng) và muốn Agent chủ động đảm nhận toàn bộ vai trò từ **nghiên cứu sáng tạo → phân tích footage → đề xuất concept → dựng phim Remotion → QA → tích lũy kiến thức**.

## Nguyên tắc bắt buộc
1. Đọc `d:\ai-remotion\AGENTS.md` trước để định tuyến đúng **2–4 file** trong `VIDEO_PRODUCTION_KNOWLEDGE/` (không đọc toàn bộ kho).
2. **Hỏi kênh** (`me-bau` hoặc `tan-rom-beo`) ngay nếu chủ kênh chưa nói rõ.
3. **100% footage thật:** Không tạo video AI, người mẫu AI hay cảnh quay giả.
4. **Không bịa URL/lượt xem/phân tích:** Phân biệt rõ `verified: true` và `actually_analyzed: true`.

## Các bước thực thi tự động
1. **Nghiên cứu tham khảo (Phase 03):** Chạy `scripts/research_references.py --topic "<chủ đề>" --discover-yt --limit 20 --out "projects/<channel>/<slug>/research"` (có thể bổ sung URL công khai qua `search_web` / `browser` subagent nếu cần).
2. **Phân tích video tham khảo (Phase 04):** Chạy `scripts/analyze_reference.py --input "<url|file>" --platform "<platform>" --slug "<slug>"` cho các video mẫu giá trị nhất để rút ra nguyên lý Hook, nhịp cắt, visual, typography và sound design.
3. **Chuẩn hóa & phân tích footage thật (Phase 05):**
   - `python scripts/prep_clips.py <slug> --channel <channel>`
   - `python scripts/analyze_footage.py --dir "projects/<channel>/<slug>/clips" --sample-fps 1.0 --ai`
   - Loại bỏ/tránh các đoạn mờ, rung mạnh, đứng hình; **chọn cảnh theo chất lượng và ngữ nghĩa thật**, không đoán theo tên file.
4. **Xây dựng 3–5 Creative Concepts (Phase 06):**
   - Chạy `scripts/build_creative_concepts.py --topic "<chủ đề>" --channel <channel> --catalog "projects/<channel>/<slug>/footage_catalog.json" --refs "VIDEO_PRODUCTION_KNOWLEDGE/REFERENCE_DATABASE" --ai`
   - Nếu chủ kênh không yêu cầu duyệt concept, tự chọn phương án phù hợp nhất với footage thật và giải thích lý do.
5. **Dựng & QA theo chuẩn kênh:**
   - Theo 4 cổng duyệt (`Hook` → `Timeline & 3 Storyboards` → `MP4 --crf=14` → `Thumbnail`).
   - Luôn chạy `python scripts/validate_spec.py <edit_spec.json>` đạt `0 FAIL`, kiểm tra `ffprobe` (`1080×1920`, `30fps`, `>12 Mbps`), soi Visual QA bằng `read_file`.
6. **Vòng lặp học tập (Phase 07):** Ghi bài học mới vào `VIDEO_PRODUCTION_KNOWLEDGE/LESSONS_LEARNED.md` và cập nhật `VIDEO_PRODUCTION_KNOWLEDGE/PROJECT_HISTORY/README.md`.
