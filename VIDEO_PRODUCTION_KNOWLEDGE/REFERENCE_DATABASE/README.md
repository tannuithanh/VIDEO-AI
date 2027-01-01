# Reference Database — Cơ Sở Dữ Liệu Video Tham Khảo

Thư mục này lưu kết quả phân tích sâu từng video tham khảo do `scripts/analyze_reference.py` sinh ra (`<ref-slug>.json` + `<ref-slug>.md`).

## Quy ước đặt tên
- `<platform>_<niche>_<short-slug>.json` (vd: `youtube_skincare_korean-serum-minimal.json`)
- `<platform>_<niche>_<short-slug>.md` (bản tóm tắt dễ đọc cho con người & Agent)

## Quy tắc liêm chính
- Chỉ lưu URL **có thật, đã xác minh**.
- Phân biệt rõ `verified: true` (đã xác minh nguồn/metadata) và `actually_analyzed: true` (đã thực sự phân tích frame/audio/video).
- **Tuyệt đối không** lưu footage/nhạc/logo gốc có bản quyền của bên thứ ba vào repo — chỉ lưu **phân tích kỹ thuật & nguyên lý sáng tạo**.
