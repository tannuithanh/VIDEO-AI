# Màu Sắc & Bảo Toàn Màu Gốc (Color Grading)

> **Quy tắc bất di bất dịch của studio:** Giữ nguyên **100% màu video gốc** trên footage tự quay thật. Không phủ lớp scrim tối toàn màn hình, không áp filter làm lệch tone da, màu áo hay màu thật của sản phẩm.

---

## 1. Tại sao không chỉnh màu nặng trong review sản phẩm?

- Với ngành **mẹ & bé, skincare, thời trang, đồ bầu**, người xem cần nhìn thấy **màu thật, chất thật, tone da thật** để tin tưởng quyết định mua hàng.
- Phủ tối màn hình hoặc áp LUT nặng tạo cảm giác "quảng cáo ảo", làm giảm uy tín và phá vỡ sự đồng nhất ánh sáng thật giữa các cảnh.

## 2. Xử lý tách chữ khỏi nền mà KHÔNG cần làm tối video

- Dùng **bóng đổ 3 lớp mềm** phía sau chữ (`textShadow` cho chữ trắng phẳng, `filter: drop-shadow(...)` 3 lớp cho chữ `<GradientText />`).
- Chọn vị trí chữ ở vùng nền có độ tương phản cao hơn (thường 1/3 dưới hoặc vùng tường thoáng), không đặt chữ trắng lên mảng cháy sáng.
- Khi cần đọc chữ trên cảnh rất sáng/rối, chỉ dùng thẻ kính mờ cục bộ nhỏ (`korean-glass`) thay vì scrim toàn màn hình.

## 3. Chọn Preset màu chữ hài hòa với nền thật (kênh `me-bau`)

| Tông nền footage thật | Preset khuyến nghị | Lý do thị giác |
| :--- | :--- | :--- |
| Rèm xám xanh, nền trung tính / hơi tối | **`honey`** (`#A16207 → #F59E0B → #FDE9A9`) | Vàng ấm tách bật khỏi nền lạnh, sang mắt |
| Cảnh em bé, áo hồng pastel, ánh nắng nhẹ | **`peach`** (`#C22B33 → #F4735B → #FFDFC2`) | Ấm áp, dịu, đồng điệu cảm xúc mẹ & bé |
| Skincare, phòng trắng kem tối giản | **`rose`** (`#A61E4D → #F06595 → #FFD9E8`) | Nữ tính, mềm mại, hợp ngành beauty |
| Tường kem ấm, nội thất gỗ, ánh đèn vàng | **`sky-pop`** (`#0B4F8A → #2E9BD6 → #D6F3FF`) | Tương phản nóng–lạnh sạch sẽ, hiện đại |
| **Mọi video kênh `tan-rom-beo`** | **`pastel-pink`** (`#E05286 → #FF85B3 → #FFE3F0`) | **Cố định 100%** theo nhận diện kênh |

## 4. Đồng nhất phơi sáng ngay từ khâu chọn footage

Trong `scripts/analyze_footage.py`, tự động kiểm tra:
- **Luminance trung bình (`brightness_mean`):** Loại cảnh quá tối (`< 45`) hoặc cháy sáng (`> 225`).
- **Tỷ lệ cháy sáng/tối (`clipped_high_pct`, `clipped_low_pct`):** Tránh cảnh mất chi tiết nhãn sản phẩm.
- Chỉ ghép các shot có ánh sáng tương đương gần nhau để mắt người xem không bị giật độ sáng.
