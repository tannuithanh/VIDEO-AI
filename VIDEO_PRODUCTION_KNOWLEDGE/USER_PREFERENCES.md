# Sở Thích & Ràng Buộc Bắt Buộc Của Chủ Kênh (User Preferences)

> Đọc ngắn gọn file này trước khi bắt đầu mọi dự án để đi đúng gu ngay từ lần đầu.

---

## 1. Triết lý sản xuất cốt lõi

- **100% Footage thật do chủ kênh tự quay.**
- **KHÔNG dùng AI tạo:** Text-to-Video, người mẫu AI, cảnh quay giả bằng AI, hoặc thay thế footage thật bằng footage AI.
- **Tối thiểu hóa công sức người dùng:** Chủ kênh chỉ cần cung cấp:
  1. Chủ đề video.
  2. Thư mục footage gốc.
  3. *(Tùy chọn)* Kịch bản/ý chính, yêu cầu nhãn hàng, thời lượng mong muốn.
  Studio tự động làm phần còn lại (nghiên cứu tham khảo, phân tích footage, đề xuất 3–5 concept, biên tập, QA).

## 2. Quy tắc đa kênh (`prompts/channels_config.json`)

**BẮT BUỘC hỏi kênh trước khi khởi tạo dự án mới** nếu người dùng chưa nói rõ:
- **`me-bau` (Kênh Mẹ Bầu / Mẹ & Bé):** Xoay vòng 4 preset (`honey` / `peach` / `rose` / `sky-pop`) theo nền footage, giọng nữ `Kore` (`prompts/voice_me_bim_tiktok.txt`), Thumbnail Mẫu 1 — Hồng Kem Pastel Căn Giữa.
- **`tan-rom-beo` (Kênh Tân Ròm Beo):** **CỐ ĐỊNH 100% màu Hồng Phấn (`pastel-pink`)** xuyên suốt Hook/Callout/KeywordPops/Đồ họa/Thumbnail; **giọng NAM `Puck`** (`prompts/voice_tan_rom_beo.txt` — cấm nhầm giọng nữ `Kore`); Series *Nhật Ký Của Tân* cố định Thumbnail Mẫu 5 (`pastel-journal-collage`).

## 3. Quy trình 4 cổng duyệt chuẩn

1. **Cổng 1 — Duyệt Hook:** Gửi ảnh PNG + video MP4 chuyển động (`--crf=14`), dừng chờ chốt.
2. **Cổng 2 — Duyệt Timeline & tối thiểu 3 mẫu Storyboard:** Chạy `validate_spec.py` đạt `0 FAIL`, dừng chờ chọn mẫu.
3. **Cổng 3 — Duyệt Video `.mp4` hoàn chỉnh:** Đã qua `ffprobe` + Visual QA.
4. **Cổng 4 — Tạo Thumbnail SAU CÙNG:** Chỉ tạo sau khi chủ kênh đã duyệt `.mp4` (ưu tiên Canva Pro khi đã đăng nhập, hoặc Remotion + `rembg`).

## 4. Sở thích thẩm mỹ nhất quán

- Giữ nguyên 100% màu gốc footage.
- Không phụ đề karaoke đầy đủ → dùng `keywordPops` + Key Callout gọn.
- Tối đa 1 cụm chữ / khung hình, 40–50% thời lượng sạch chữ.
- Cấm chữ vàng viền đen dày cũ kỹ, cấm `·`/`•`, cấm từ `"TEST"`, cấm `magnifier`/`compareBadges`, cấm spam `topLine`.
