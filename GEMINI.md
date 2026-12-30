# Quy tắc bắt buộc trong workspace `D:\ai-remotion`

## Quy tắc số 1 (BẮT BUỘC): Hỏi kênh trước khi tạo dự án mới
Khi người dùng yêu cầu tạo dự án video mới, viết kịch bản, làm Hook, tạo giọng đọc (voiceover) hoặc dựng video mà **chưa nói rõ dành cho kênh TikTok nào**, **PHẢI hỏi xác nhận ngay** dự án này dành cho kênh nào trước khi thực hiện các bước tiếp theo.

## Cấu hình các kênh TikTok hiện có
Nguồn chuẩn máy đọc: `D:\ai-remotion\prompts\channels_config.json`

| Kênh | ID (`--channel` / `edit_spec.json`) | Màu chủ đề (`textPreset`) | Prompt giọng đọc (`tts.py`) | Thumbnail |
| :--- | :--- | :--- | :--- | :--- |
| **Kênh 1 — Kênh Mẹ Bầu / Mẹ & Bé chính** | `me-bau` | Xoay vòng 4 preset (`honey` / `peach` / `rose` / `sky-pop`) theo nền footage, không lặp video liền trước | `prompts\voice_me_bim_tiktok.txt` (`--channel me-bau --voice Kore --preset tiktok`) | Mẫu 1 — Hồng Kem Pastel Căn Giữa |
| **Kênh 2 — Tân Ròm Beo** | `tan-rom-beo` | **CỐ ĐỊNH 100% màu Hồng Phấn** (`pastel-pink`: gradient `#E05286` → `#FF85B3` → `#FFE3F0`, hỗ trợ nhấn `#FFB3D1` / `#FFE6F1`). **KHÔNG xoay vòng sang `honey`/`sky-pop`** trừ khi chủ kênh yêu cầu khác. | `prompts\voice_tan_rom_beo.txt` (`--channel tan-rom-beo --voice Puck --preset tiktok`) — **GIỌNG NAM** 25–28 tuổi miền Nam trẻ trung, ấm áp, năng lượng, hơi dí dỏm, cao độ trung bình tự nhiên (KHÔNG dùng giọng nữ `Kore`). | Series *Nhật Ký Của Tân*: **CỐ ĐỊNH Mẫu 5 — Trang Nhật Ký Dán Ảnh Hồng Phấn** (`pastel-journal-collage`). Review SP: Hồng Phấn Pastel Căn Giữa (`#FFFFFF` → `#FFE6F1` → `#FFC9E1`, chữ nhấn `#E05286` / `#FF85B3`) |

## Quy chuẩn bắt buộc khi tạo/dựng dự án
1. **Cấu trúc thư mục tách riêng theo từng kênh:**
   - Dự án lẻ: `D:\ai-remotion\projects\<channel>\<ten-du-an>\raw\`
   - Series dài tập: `D:\ai-remotion\projects\<channel>\<ten-series>\tap-XX\raw\`
   - Video xuất ra: `D:\ai-remotion\output\<channel>\<ten-du-an>.mp4`
   - Thumbnail xuất ra: `D:\ai-remotion\thumbnails\<channel>\<ten-du-an>_thumbnail.png`
2. **`edit_spec.json`:** Luôn ghi rõ `"channel": "me-bau"` hoặc `"channel": "tan-rom-beo"` ở cấp gốc. Với `tan-rom-beo`, luôn dùng `"textPreset": "pastel-pink"` xuyên suốt Hook, Key Callout, KeywordPops, đồ họa sản phẩm (mũi tên 3D, bảng màu, đường đo, nút giỏ hàng) và Thumbnail.
3. **Chạy script:** Luôn truyền `--channel <me-bau|tan-rom-beo>` khi chạy `scripts\write_script.py`, `scripts\tts.py` và `scripts\prep_clips.py`.
4. **Kiểm tra tự động:** Chạy `python D:\ai-remotion\scripts\validate_spec.py <edit_spec.json>` trước khi render Storyboard hoặc `.mp4`.
