# Cấu Trúc Kể Chuyện Video Ngắn (Storytelling)

> Người xem lướt qua quảng cáo gượng gạo, nhưng ở lại nghe **câu chuyện thật của một con người thật**.

---

## 1. Cấu trúc A — Kể Chuyện Để Bán Hàng (Storytelling-to-Sell, 8 nhịp, 35–45s)

1. **Hook nỗi đau hài hước / giật mình (`0–4s`):** Nêu thẳng tình huống đồng cảm (`grid-2x2` hoặc talking head).
2. **Đời sống thật (`4–10s`):** Bối cảnh sinh hoạt thường ngày + 1 `keywordPop` ngắn.
3. **Thử cách cũ thất bại (`10–16s`):** Nói thật điều đã thử nhưng không ổn + SFX `fx_negative_glitch_1.wav` tiết chế.
4. **Reveal giải pháp tự nhiên (`16–20s`):** Đưa sản phẩm vào như lựa chọn cá nhân (không đọc văn mẫu hãng).
5. **Bằng chứng & niềm tin (`20–27s`):** 1–2 ý cốt lõi (thành phần/nguồn gốc/độ an toàn) trên cảnh giơ rõ hộp/nhãn.
6. **Trải nghiệm trực quan (`27–31s`):** Cận cảnh dùng/texture/chi tiết — có thể gắn `pointerCallout` Tracking 3D nếu là sản phẩm vật lý.
7. **Kỳ vọng thực tế (`31–35s`):** Nói thật thời gian cần kiên trì / ai phù hợp / điểm lưu ý để tăng độ tin cậy.
8. **Hỏi xoáy tương tác + CTA mềm (`35–42s`):** Tách 2 shot ngắn (`< 4s`/shot), câu hỏi mở kéo bình luận + `showCartBadge: true`.

## 2. Cấu trúc B — PAS (Problem → Agitate → Solve, 20–35s)

- **P (0–4s):** Nêu đúng nỗi đau cụ thể.
- **A (4–12s):** Cho thấy sự bất tiện thật trong sinh hoạt (cảnh B-roll chứng minh).
- **S (12–28s):** Trình diễn sản phẩm giải quyết trực tiếp nỗi đau đó + lợi ích đo được.
- **CTA (28–35s):** Chốt nhẹ, không ép mua.

## 3. Cấu trúc C — Nhật Ký / Vlog Đời Sống (UGC Diary, 30–60s)

- Mở bằng khoảnh khắc ấn tượng nhất trong ngày.
- Kể tuần tự bằng cảm xúc thật, xen kẽ âm thanh môi trường (foley).
- **Tắt hoàn toàn mũi tên 3D (`pointerCallout`)**; chỉ dùng `keywordPops` sạch + Callout tối giản đúng màu kênh (vd: `pastel-pink` cho *Nhật Ký Của Tân*).

## 4. Cấu trúc D — Review Nhanh Thực Chiến (Direct Review, 25–40s)

- **Hook kết quả (0–3s):** Cầm sản phẩm + kết luận ngắn gây tò mò.
- **3 điểm ăn tiền (3–25s):** Mỗi điểm 1 shot hành động rõ + foley thật (xé/mở/sờ/đo).
- **1 lưu ý thật (25–30s):** Cho thấy bạn thực sự dùng, không "khen mù".
- **CTA (30–35s):** Gợi ý góc trái.

## 5. Nguyên tắc lời thoại (`script.txt`)

- Viết thành **1 đoạn văn tiếng Việt liền mạch duy nhất** (không xuống dòng giữa các câu để tránh Gemini TTS đổi giọng/tông).
- Việt hóa tự nhiên các từ dễ đọc vấp trong lời thoại; giữ nguyên tên chuẩn tiếng Anh trên chữ màn hình/callout.
- Nếu tiêu đề nêu con số cụ thể (vd: `4 KHÔNG`, `3 lớp`), lời thoại và phụ đề nhấn **phải liệt kê đủ đúng số lượng**.
