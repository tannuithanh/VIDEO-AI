# Quy tắc bắt buộc trong workspace `E:\PROJECT NEW\VIDEO-AI`

## Quy tắc số 1 (BẮT BUỘC): Hỏi kênh trước khi tạo dự án mới
Khi người dùng yêu cầu tạo dự án video mới, viết kịch bản, làm Hook, tạo giọng đọc (voiceover) hoặc dựng video mà **chưa nói rõ dành cho kênh TikTok nào**, **PHẢI hỏi xác nhận ngay** dự án này dành cho kênh nào trước khi thực hiện các bước tiếp theo.

## Cấu hình các kênh TikTok hiện có
Nguồn chuẩn máy đọc: `E:\PROJECT NEW\VIDEO-AI\prompts\channels_config.json`

| Kênh | ID (`--channel` / `edit_spec.json`) | Màu chủ đề (`textPreset`) | Prompt giọng đọc (`tts.py`) | Thumbnail |
| :--- | :--- | :--- | :--- | :--- |
| **Kênh 1 — Kênh Mẹ Bầu / Mẹ & Bé chính** | `me-bau` | Xoay vòng 4 preset (`honey` / `peach` / `rose` / `sky-pop`) theo nền footage, không lặp video liền trước | `prompts\voice_me_bim_tiktok.txt` (`--channel me-bau --voice Kore --preset tiktok`) | Mẫu 1 — Hồng Kem Pastel Căn Giữa |
| **Kênh 2 — Tân Ròm Beo** | `tan-rom-beo` | **CỐ ĐỊNH 100% màu Hồng Phấn** (`pastel-pink`: gradient `#E05286` → `#FF85B3` → `#FFE3F0`, hỗ trợ nhấn `#FFB3D1` / `#FFE6F1`). **KHÔNG xoay vòng sang `honey`/`sky-pop`** trừ khi chủ kênh yêu cầu khác. | `prompts\voice_tan_rom_beo.txt` (`--channel tan-rom-beo --voice Puck --preset tiktok`) — **GIỌNG NAM** 25–28 tuổi miền Nam trẻ trung, ấm áp, năng lượng, hơi dí dỏm, cao độ trung bình tự nhiên (KHÔNG dùng giọng nữ `Kore`). | Series *Nhật Ký Của Tân*: **CỐ ĐỊNH Mẫu 5 — Trang Nhật Ký Dán Ảnh Hồng Phấn** (`pastel-journal-collage`). Review SP: Hồng Phấn Pastel Căn Giữa (`#FFFFFF` → `#FFE6F1` → `#FFC9E1`, chữ nhấn `#E05286` / `#FF85B3`) |

## Quy chuẩn bắt buộc khi tạo/dựng dự án
1. **Cấu trúc thư mục tách riêng theo từng kênh:**
   - Dự án lẻ: `E:\PROJECT NEW\VIDEO-AI\projects\<channel>\<ten-du-an>\raw\`
   - Series dài tập: `E:\PROJECT NEW\VIDEO-AI\projects\<channel>\<ten-series>\tap-XX\raw\`
   - Video xuất ra: `E:\PROJECT NEW\VIDEO-AI\output\<channel>\<ten-du-an>.mp4`
   - Thumbnail xuất ra: `E:\PROJECT NEW\VIDEO-AI\thumbnails\<channel>\<ten-du-an>_thumbnail.png`
2. **`edit_spec.json`:** Luôn ghi rõ `"channel": "me-bau"` hoặc `"channel": "tan-rom-beo"` ở cấp gốc. Với `tan-rom-beo`, luôn dùng `"textPreset": "pastel-pink"` xuyên suốt Hook, Key Callout, KeywordPops, đồ họa sản phẩm (mũi tên 3D, bảng màu, đường đo, nút giỏ hàng) và Thumbnail.
3. **Chạy script:** Luôn truyền `--channel <me-bau|tan-rom-beo>` khi chạy `scripts\write_script.py`, `scripts\tts.py` và `scripts\prep_clips.py`.
4. **Kiểm tra tự động:** Chạy `python E:\PROJECT NEW\VIDEO-AI\scripts\validate_spec.py <edit_spec.json>` trước khi render Storyboard hoặc `.mp4`.

## Quy tắc số 2 (BẮT BUỘC): Liệt kê Skill kèm tên dự án gốc khi người dùng hỏi
Khi người dùng hỏi về danh sách skill hiện có (hoặc muốn chọn phong cách edit video), **PHẢI liệt kê rõ tên từng skill, phong cách chính, kênh và tên dự án gốc** tạo ra skill đó:

| Skill | Phong cách / Nội dung | Kênh | Dự án gốc |
| :--- | :--- | :--- | :--- |
| **`autonomous-video-studio`** | Studio sản xuất video tự chủ end-to-end (Research đa ngôn ngữ → Phân tích tham khảo → Footage Intelligence OpenCV/Gemini → 3–5 Creative Concepts → Dựng Remotion CRF 14 → QA 4 lớp → Tích lũy `VIDEO_PRODUCTION_KNOWLEDGE/`) | `me-bau` & `tan-rom-beo` | **Nâng cấp hệ thống `d:\ai-remotion` (Phases 01–07)** |
| **`tiktok-ke-chuyen-ban-hang`** | Kể chuyện để bán hàng (Hook 4 video `2×2` ô dưới phải cầm hộp sản phẩm, bố cục 3 dòng so le `Kanit Black 64px` + `Kanit ExtraBold Italic 48px`, vàng phẳng `#FFE44D` + trắng `#FFFFFF` đổ bóng 3 lớp không viền, thân video Mẫu A `clean-minimal` đồng bộ màu & chữ nhấn `76px / 46px`, nối cảnh `linear` mượt, Tracking 3D bám điểm & tự ẩn) | `me-bau` | **`thuoc-tao-bon`** |
| **`tiktok-me-bau-video-edit`** | Review sản phẩm mẹ & bé chuẩn 4 cổng duyệt (`HookGallery`, 3 mẫu Storyboard, `validate_spec.py`, render CRF 14, Thumbnail) | `me-bau` | **`dai-do-bung-bau`**, **`tam-lot-san-dich`**, **`co-rua-binh-sua-zaxion`**, **`quan-bau-lysava`** |

*(Mỗi khi lưu thêm skill mới, bắt buộc cập nhật thêm dòng tương ứng kèm tên dự án gốc vào bảng này.)*

## Định tuyến tri thức Studio (`d:\ai-remotion`)
- Trước khi thực hiện nhiệm vụ sản xuất video, tham khảo bảng định tuyến theo chủ đề tại `d:\ai-remotion\AGENTS.md` để chỉ đọc đúng **2–4 tài liệu cần thiết** trong `d:\ai-remotion\VIDEO_PRODUCTION_KNOWLEDGE/` (tối ưu token).
