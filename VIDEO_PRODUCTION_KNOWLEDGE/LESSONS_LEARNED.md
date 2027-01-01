# Bài Học Đã Kiểm Chứng & Vòng Lặp Tích Lũy (Lessons Learned)

> Bản tóm lược cấu trúc từ 25 bài học thực tế tại `prompts/lessons_learned_and_errors.md` để tra cứu nhanh. **Sau mỗi dự án mới**, ghi thêm bài học mới vào mục 2 bên dưới (hoặc cập nhật kèm file gốc).

---

## 1. Tóm tắt 25 bài học nền tảng (đã khóa quy chuẩn)

| Nhóm | Bài học chính (số hiệu trong file gốc) |
| :--- | :--- |
| **Chất lượng & Render** | (#1) Chuẩn hóa & render bắt buộc **`-crf 14` / `--jpeg-quality=95`**, bitrate `> 12–15 Mbps`. |
| **Giọng đọc & Kịch bản** | (#2) `script.txt` viết **1 đoạn liền mạch**, không từ tiếng Anh thô dễ vấp, kiểm tra lại `voice_v2.srt`. (#11) Con số trên tiêu đề (`4 KHÔNG`) phải liệt kê đủ. (#14) Cấm `"TEST"` / `"TEST THỰC TẾ"`. |
| **Âm thanh / Foley / SFX** | (#3) Giữ foley gốc camera (`highpass=f=180,volume=1.3`), bật `footageVolume` đúng cảnh hành động, không spam click. (#13) Cấm cắt SFX dính BGM gốc. (#17) 4 nguyên tắc Quạ HD (`0.0s` opener, nhịp `~7s`, cách nhau `≥ 0.60s`, bắt tai > thô, tắt `autoTransitionSfx`). |
| **Hook & Bố cục** | (#4) Gom chặt `ReviewCard` sát cụm chữ Hook (`16–24px`). (#8) Quét hết `raw/`, tránh trùng góc quay video cũ. (#9) Không dùng chữ vàng viền đen dày cũ kỹ. (#25) Hook ghép 4 khung trong `.mp4` **bắt buộc dùng `collage.videos`**, không dùng ảnh tĩnh. |
| **Cắt dựng & Chuyển cảnh** | (#16) Soi `1–2 FPS` mọi cảnh mở hộp/lắp ráp, cắt bỏ đoạn loay hoay. (#17) Cấm double-zoom (`zoom-blur` + zoom motion). (#18) Cấm `whip-*`/`wipe-*` giữa 2 cảnh cùng góc quay. |
| **Typography & Chữ** | (#10) Chỉ hiện Callout ở 5–6 cảnh cốt lõi. (#19) Cấm `·`/`•`, spam `topLine` (`≤ 2`), bỏ `magnifier`/`compareBadges`. (#20) Bật 4–6 `keywordPops` cho người tắt tiếng. (#21) `clean-minimal`, tối đa 1 cụm chữ/frame, 40–50% sạch chữ. (#22) Gradient 3 điểm `<GradientText />`, cấm `ArchivoBlack`/`Jost`. |
| **Đồ họa & An toàn** | (#5) Che mờ nhạy cảm `PrivacyBlurOverlay` feather mềm. (#6) `DimensionLinesOverlay` cho số đo, `ShoppingCartBadge` ở CTA. (#24) **Cấm** mũi tên 3D (`pointerCallout`) cho vlog đời sống. |
| **Quy trình & Đa kênh** | (#15) Cổng 2 gửi tối thiểu 3 mẫu Storyboard. (#23) Bắt buộc hỏi kênh (`me-bau` / `tan-rom-beo`); `tan-rom-beo` cố định `pastel-pink` + giọng nam `Puck`. |
| **Thumbnail** | (#7) Chuẩn căn giữa Hồng Kem Pastel, sản phẩm 100% không dính ngón tay. (#12) Tách nền nhân vật nguyên vẹn không cắt thẳng vai/tay. |

## 2. Mẫu ghi nhận bài học mới (sau mỗi dự án)

```markdown
### [YYYY-MM-DD] — Dự án `<channel>/<slug>`
- **Vấn đề / Góp ý của chủ kênh:** ...
- **Nguyên nhân gốc:** ...
- **Quy tắc mới / cách xử lý:** ...
- **Đã cập nhật vào file nào:** (vd: `validate_spec.py` / `VIDEO_EDITING_RULES.md` / `STYLE_LIBRARY/`)
```
