# Cấu Trúc Video Quảng Cáo Sản Phẩm (Product Commercial)

> Dùng cho các video review/bán hàng đồ mẹ & bé, gia dụng, phụ kiện bầu, thời trang, sản phẩm vật lý có chi tiết cần chứng minh trực quan.

---

## 1. 5 Khối hình ảnh bắt buộc (Product Proof Pillars)

1. **Hook / Problem Shot:** Tình huống thực tế sản phẩm cần giải quyết hoặc cú mở hộp bắt mắt.
2. **Hero Reveal:** Toàn cảnh sản phẩm rõ nhãn, sạch tay thừa, ánh sáng đều.
3. **Detail / Proof Shot:** Cận cảnh chất liệu, đường may, kích thước (`DimensionLinesOverlay`), bảng màu (`ColorSwatchBarOverlay`), hoặc chi tiết cơ chế (`PointerCalloutOverlay` Tracking 3D).
4. **In-Use Demo:** Cảnh sử dụng thật trên người/bàn/không gian sống (cắt bỏ đoạn loay hoay).
5. **CTA / Closing Shot:** Shot thân thiện, góc dưới trái thoáng cho `ShoppingCartBadge`.

## 2. Tiêu chuẩn âm thanh thương mại

- **Foley thật làm tăng giá trị cảm nhận:**
  - Xé túi / mở niêm phong: `footageVolume: 0.80–0.90`.
  - Rút sản phẩm / xòe vải / bật nắp: `0.45–0.55`.
  - Sờ chất liệu / nhỏ giọt: `0.35–0.45`.
- **SFX nhấn đúng điểm tiền (value points):** `fx_money_kaching.wav` khi có giá/deal thật, `ui_success_chime.wav` khi xác nhận tiêu chí đạt chuẩn.

## 3. Phân biệt Product Commercial vs Vlog

| Tiêu chí | Product Commercial / Review | Vlog / Nhật ký đời sống |
| :--- | :--- | :--- |
| Mũi tên 3D (`pointerCallout`) | Được phép (khi chỉ chi tiết vật lý) | **Tắt hoàn toàn** |
| Đường đo / bảng màu | Khuyến khích khi có số đo / nhiều màu | Không cần |
| `footageVolume` | Cao ở cảnh unbox / demo | Vừa phải (âm môi trường) |
| CTA giỏ hàng | Góc trái cuối video (`showCartBadge: true`) | Tùy chọn / nhẹ nhàng |
