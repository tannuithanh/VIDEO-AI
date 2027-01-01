# Thẩm Mỹ Thị Giác & Bố Cục 9:16 (Visual Aesthetics)

> Mục tiêu: Đạt cảm giác **tinh tế, sang, dễ thở** như biên tập viên chuyên nghiệp — không rối thẻ, không màu mè rẻ tiền.

---

## 1. Safe Zone bắt buộc (Canvas `1080 × 1920`)

Giao diện TikTok / Reels / Shorts che các vùng biên sau:
- **Trên cùng (`top: 0–160px`):** Thanh tìm kiếm, tab *Đang follow / Dành cho bạn*.
- **Dưới cùng (`bottom: 0–320px`):** Tên kênh, caption, nhạc nền, nút giỏ hàng TikTok Shop.
- **Bên phải (`right: 0–130px`, từ `y: 800–1650px`):** Avatar, tim, bình luận, lưu, chia sẻ.
- **Vùng an toàn chính cho chữ & đồ họa:** `left: 96px`, `right: 112–130px`, `top: 220px–1480px` *(bản Hook `grid-2x2` giữ `paddingBottom: 60px`, căn trong vùng giữa-dưới thoáng UI)*.

## 2. Phân cấp thị giác (Visual Hierarchy)

Mỗi khung hình chỉ có **1 điểm nhìn chính (Focal Point)**:
- **Bậc 1 (Đọc trong 0.5s):** Chủ thể / sản phẩm hoặc 1 từ khóa nhấn lớn (`76–78px`).
- **Bậc 2 (Đọc bổ trợ):** Câu dẫn trắng gọn (`46–56px`).
- **Bậc 3 (Chi tiết):** Nút giỏ hàng nhỏ, nhãn tracking 3D (`32–34px`), hoặc mũi tên mảnh.

## 3. Khoảng thở (Negative Space) & Luật 1 cụm chữ

- **Tối đa 1 cụm chữ duy nhất trên 1 khung hình.** Không chồng Hook + KeywordPop, hoặc Callout trên đầu + Mũi tên 3D cùng lúc.
- **40–50% thời lượng video không có chữ** để mắt người xem nghỉ và tập trung vào hình ảnh thật của sản phẩm.
- Không phủ hộp pill nặng nề lên nền nếu chỉ cần **bóng đổ 3 lớp mềm** tách chữ khỏi hậu cảnh.

## 4. Quy tắc màu 60-30-10 & Tính nhất quán

- **60%:** Màu tự nhiên của footage gốc (giữ nguyên 100%, không chỉnh lệch tone da).
- **30%:** Chữ nền trắng thuần (`#FFFFFF` hoặc kem sáng) sạch mắt.
- **10%:** 1 màu nhấn duy nhất xuyên suốt video theo kênh/preset (`honey`, `peach`, `rose`, `sky-pop`, hoặc cố định `pastel-pink` cho `tan-rom-beo`).

## 5. Chiều sâu (Depth) & Layer Composition

Thứ tự lớp chuẩn từ sau ra trước:
1. Footage gốc sắc nét (không filter bệt màu).
2. Che mờ nhạy cảm cục bộ (nếu có — `PrivacyBlurOverlay` feather mềm).
3. Đồ họa bám vật thể (mũi tên 3D / đường đo kích thước / bảng màu).
4. Typography chính (1 cụm duy nhất, đặt lệch hoặc căn giữa tránh che mặt & sản phẩm).
5. CTA giỏ hàng nhỏ ở cuối video.

## 6. Bố cục khung hình cơ bản

- **Rule of Thirds:** Đặt mắt nhân vật hoặc sản phẩm hero ở đường 1/3 trên (`y ≈ 600–720px`) khi cần không gian chữ ở 1/3 dưới.
- **Leading Lines:** Tận dụng cạnh bàn, khung cửa, cánh tay hướng vào sản phẩm.
- **Tính đồng nhất:** Không đổi lệch căn trái/phải hay đổi màu chữ tùy tiện giữa các cảnh.
