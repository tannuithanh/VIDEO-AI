# Nhật ký mẹ bầu - Tập 27

- **Slug dự án:** `nhat-ky-me-bau-tap-27`
- **Thư mục footage gốc (`raw\`):** `D:\ai-remotion\projects\nhat-ky-me-bau-tap-27\raw\`
- **Thư mục clip chuẩn hóa (`clips\`):** `D:\ai-remotion\projects\nhat-ky-me-bau-tap-27\clips\`
- **Video xuất ra:** `D:\ai-remotion\output\nhat-ky-me-bau-tap-27.mp4`
- **Thumbnail (CHỈ tạo sau khi duyệt video):** `D:\ai-remotion\thumbnails\nhat-ky-me-bau-tap-27_thumbnail.png`

## Thông tin tập 27

- **Chủ đề / Sản phẩm review:** _(điền tại đây)_
- **Điểm nổi bật / Giá / Quà tặng:** _(điền tại đây)_
- **Góc bán hàng ưu tiên:** _(điền tại đây)_
- **Ghi chú quay / cảnh nhạy cảm (nếu có):** _(điền tại đây)_
- **Preset chữ (`textPreset`, chọn 1 trong 4 — không lặp video liền trước):** `honey` | `peach` | `rose` | `sky-pop`

## Quy trình 4 cổng duyệt

1. **Cổng 1 — Duyệt Hook:** Đủ 7 nhóm câu Hook chuẩn + 7 mẫu hình Hook `1080×1920` trên frame thật → dừng chờ duyệt.
2. **Cổng 2 — Duyệt Timeline & Storyboard:** Tạo `script.txt` (1 đoạn liền mạch) → `voice_v2.wav` (`tts.py --voice Kore`) → `voice_v2.srt` (`transcribe.py`) → `edit_spec.json` → `validate_spec.py` → render tối thiểu 3 mẫu Storyboard → dừng chờ duyệt.
3. **Cổng 3 — Duyệt Video `.mp4`:** Render Remotion `--crf=14 --jpeg-quality=95` → kiểm tra `ffprobe` + Visual QA → dừng chờ duyệt.
4. **Cổng 4 — Tạo Thumbnail:** CHỈ chạy sau khi video `.mp4` đã duyệt (ưu tiên Canva Pro, mẫu Hồng Kem Pastel căn giữa, sản phẩm 100% không dính tay).
