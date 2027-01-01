# Thư Viện Hook 0–3 Giây (Hook Library)

> 0–3 giây đầu quyết định phần lớn tỷ lệ giữ chân (3s Hook Rate). Một Hook mạnh luôn kết hợp **Visual Hook + Audio Hook + Text Hook** đồng nhất, trung thực với nội dung video.

---

## 1. Kiến trúc 3 tầng của Hook 0–3s

- **Visual Hook (Hình ảnh):** Vào ngay hành động/biểu cảm/kết quả mạnh nhất (xé gói, mở nắp, cầm hộp sản phẩm, `grid-2x2` 4 khoảnh khắc). **Tránh** mở đầu bằng cảnh đứng chờ hoặc cười gượng.
- **Audio Hook (Âm thanh):** Mở bằng `whoosh_swish_clean.wav` / `whoosh_zoom.wav` ở `0.0s`, câu thoại đầu đi thẳng vào vấn đề, thêm 1 SFX sáng gọn (`pop_bloop` / `ding_message` / `reveal_cute_pyui`) cách `≥ 0.60s`.
- **Text Hook (Chữ):** Tối đa 2–3 dòng ngắn, đọc trọn trong `< 1.2s`, font rõ trong Safe Zone, **không** dùng chữ vàng viền đen dày kiểu cũ (`WebkitTextStroke`).

## 2. Bộ 7 nhóm Hook chuẩn (xem chi tiết tại `prompts/hook_templates_7_groups.md`)

1. **Giật mình – Sốc nhẹ:** Phá định kiến hoặc nỗi lo bất ngờ.
2. **Bán lợi ích – Đánh thẳng nỗi đau:** Gọi đúng vấn đề người xem đang chịu.
3. **Đời sống – Tự nhiên – Thật:** Mở bằng tình huống sinh hoạt gần gũi.
4. **Review thực tế:** Vào thẳng kết quả sau trải nghiệm thật.
5. **Giảm giá – Deal hời:** Chỉ dùng khi có ưu đãi thật xác minh được.
6. **Kiến thức – Giải pháp:** Mở bằng mẹo/tiêu chí chọn sản phẩm an toàn.
7. **Tối ưu chuyển đổi – Cấp bách:** Phù hợp remarketing hoặc sản phẩm giải quyết vấn đề rõ rệt.

## 3. Công thức Hook đã duyệt: `grid-2x2` 4 Video Chạy Đồng Thời

*(Chuẩn `USER_APPROVED` từ dự án `thuoc-tao-bon` — skill `tiktok-ke-chuyen-ban-hang`)*
- Bắt buộc dùng **`collage.videos`** (4 `<OffthreadVideo>` chạy đồng thời, `volume: 0`, giữ 100% màu gốc). **Không** dùng ảnh tĩnh `collage.frames` cho file `.mp4` cuối.
- 4 ô theo đúng vai trò câu chuyện: (1) Bối cảnh/mở đầu · (2) Nỗi đau/biểu cảm · (3) Cách cũ không hiệu quả · (4) **Ô dưới phải luôn là cảnh cầm hộp sản phẩm rõ nét**.
- Bố cục chữ 3 dòng so le `Kanit Black 64px` (vàng phẳng `#FFE44D`) + `Kanit ExtraBold Italic 48px` (trắng `#FFFFFF`), bóng 3 lớp sâu mềm, không viền.
- Nhịp vào: `0.00s` dòng 1 + whoosh · `0.27s` dòng 2 · `0.60s` dòng 3 spring + `pop_bloop` · `1.33s` `ding_message`.

## 4. Hook dạng Social Proof (`ReviewCard`)

- Gom cụm 2–3 thẻ đánh giá 5★ **sát ngay trên/dưới cụm chữ Hook** (`16–24px`), tạo 1 khối tâm điểm duy nhất thay vì tách rời đầu–cuối màn hình.

## 5. Checklist trước khi gửi duyệt Hook (Cổng 1)

- [ ] Đủ 7 nhóm Hook (hoặc mẫu đã được chủ kênh chỉ định).
- [ ] Chính tả tiếng Việt đồng bộ 100% giữa chữ Hook và giọng đọc.
- [ ] Không trùng góc quay video cũ của cùng sản phẩm.
- [ ] Render cả ảnh tĩnh PNG lẫn video chuyển động MP4 (`--crf=14`) để duyệt nhịp & SFX.
- [ ] Không lừa click (clickbait sai sự thật làm sụt giảm thời lượng xem trung bình và uy tín kênh).
