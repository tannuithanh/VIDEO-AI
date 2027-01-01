# Ngôn Ngữ Máy Quay & Đánh Giá Footage Thật (Cinematography)

> Toàn bộ footage chính do chủ kênh tự quay thật. Mục tiêu của Cinematography trong studio là **hiểu đúng góc quay, ánh sáng, chuyển động** để chọn shot đẹp nhất và loại bỏ shot lỗi — tuyệt đối không thay bằng cảnh AI giả.

---

## 1. Phân loại góc máy & vai trò kể chuyện

| Loại shot | Mô tả | Vai trò tối ưu trong video 9:16 |
| :--- | :--- | :--- |
| **Talking Head (Medium / MCU)** | Từ ngực hoặc vai lên đầu, nhìn ống kính | Hook, đồng cảm, storytelling, CTA |
| **Product Hero Shot** | Sản phẩm chiếm 35–55% khung, rõ nhãn mác, sạch tay thừa | Reveal sản phẩm, Thumbnail, chốt niềm tin |
| **Macro / Texture Close-up** | Cận sát chất kem, giọt serum, đường may, bề mặt vải | Chứng minh chất lượng, tạo cảm giác "chạm được" |
| **POV / Hands-in-Frame** | Góc nhìn người dùng trực tiếp cầm, xé, nhỏ, thoa | Unbox, demo thực tế, tạo tính chân thật UGC |
| **Flatlay / Top-down** | Quay thẳng từ trên xuống bàn/thảm sạch | Bày trọn bộ sản phẩm, đo kích thước, bảng màu |
| **Wide / Lifestyle Context** | Thấy bối cảnh phòng, đường phố, bàn làm việc | Mở câu chuyện đời sống, B-roll chuyển đoạn |

## 2. Chuyển động máy có động cơ (Motivated Movement)

- **Đứng yên + `punch-in` nhẹ:** Khi nói câu quan trọng hoặc khẳng định kết quả.
- **`zoom-out-reveal`:** Khi mở hộp / lộ toàn cảnh sản phẩm từ chi tiết nhỏ.
- **`focus-zoom` (`focusOrigin: [x, y]`):** Khi muốn mắt người xem dồn vào 1 chi tiết bao bì, thành phần, hoặc phản ứng biểu cảm.
- **`pan-*` chậm:** Khi lướt qua bộ sưu tập, dãy sản phẩm hoặc không gian phòng (cần scale tối thiểu `1.12` tránh viền đen).
- **`breathing`:** Cho shot cảm xúc, skincare thư giãn, nhật ký đời sống.
- **`linear` (`1.0 → 1.0`):** Bắt buộc khi có `targetTrack` (Motion Tracking 3D) để không lệch điểm bám.

## 3. Tiêu chuẩn kỹ thuật chọn & loại cảnh quay thật

- **Độ nét (Focus / Sharpness):** Ưu tiên shot có chủ thể rõ nét (chi tiết nhãn, mắt nhân vật). Nếu đoạn giữa bị out nét → cắt bỏ hoặc chọn shot thực tế khác.
- **Độ rung (Stability):** Rung nhẹ tự nhiên chấp nhận được trong UGC; rung giật mạnh làm nhòe hình → loại bỏ.
- **Ánh sáng (Lighting):** Ưu tiên ánh sáng mềm tự nhiên, mặt không bị cháy trắng hoặc quá tối bệt màu. Đảm bảo giữa 2 cảnh nối nhau không nhảy sáng/tối gắt nếu không có chủ đích chuyển cảnh.
- **Bàn tay & vật thừa:** Với shot `Hero` / `Product Close-up` / `Thumbnail`, tránh cảnh ngón tay che tên sản phẩm, chỉ tay xuống đất vô nghĩa, hoặc nhắm mắt giữa chừng.
- **Kiểm tra góc nhạy cảm:** Luôn rà soát góc nằm/ngồi/váy/quần ngắn → gắn `PrivacyBlurOverlay` mềm nếu cần, hoặc đổi shot an toàn hơn.
