# Đồ Họa Chuyển Động & Yếu Tố Bám Vật Thể (Motion Graphics)

> Mục tiêu: Đồ họa chuyển động phải **có lý do vật lý/thông tin** (gắn vào sản phẩm, kích thước, màu sắc, bằng chứng khách hàng) — tuyệt đối không dán sticker hay thẻ AI tràn lan.

---

## 1. Các component đồ họa ĐƯỢC PHÉP & KHUYẾN DÙNG

| Component (`apps/remotion/src/`) | Công dụng | Quy tắc thẩm mỹ |
| :--- | :--- | :--- |
| **`PointerCalloutOverlay`** (`pointerCallout` / `pointerCallouts`) | Mũi tên chỉ thẳng chi tiết sản phẩm, hỗ trợ **Motion Tracking 3D** qua `targetTrack` | Mặc định `minimal: true`, 1 dòng 2–3 chữ `34px`, line `3.5px`, chấm neo `r: 8`. **Không** gắn cho vlog đời sống. |
| **`DimensionLinesOverlay`** (`dimensionLines`) | Đường đo kích thước + viền nét đứt + badge số đo | Hợp sản phẩm có kích thước thực (tấm lót, khăn, túi, đai bầu). |
| **`ColorSwatchBarOverlay`** (`colorSwatches`) | Thanh chấm tròn bảng màu sản phẩm | Hợp thời trang, đồ bầu, mỹ phẩm nhiều tone. |
| **`ReviewCard`** (`reviewCards`) | Thẻ đánh giá khách mua 5★ (chụp/gắn gọn) | Gom chặt cạnh cụm chữ Hook (`16–24px`), không tách xa lên đỉnh. |
| **`ShoppingCartBadge`** (`showCartBadge: true`) | Nút giỏ hàng góc trái CTA cuối video | Mặc định `minimal: true`, `32px`, kính mờ, lắc nhẹ `±5.5°`, không viền đen hoạt hình. |
| **`KeywordPopOverlay`** (`keywordPops`) | Nhấn 4–6 từ khóa đắt nhất theo nhịp nói | 1–4 chữ/lần, ưu tiên `clean-minimal`, đồng bộ màu kênh/Hook. |
| **`PrivacyBlurOverlay`** (`privacyBlur`) | Che mờ oval feather mềm vùng nhạy cảm | `maskImage` mờ dần `30% → 100%`, không lộ viền cứng. |

## 2. Quy trình Motion Tracking 3D bám điểm thật

1. Xuất contact sheet `2 FPS` đoạn hành động, **đọc ảnh thật** để lấy chính xác `(x, y)` trên hệ tọa độ `1080×1920` và giây vật thể rời khung/biến mất.
2. Chạy tracker OpenCV:
   ```powershell
   python scripts/track_point.py --video "<clip.mp4>" --start <s0> --duration <dur> --at-sec <ref> --x <x> --y <y> --step 2 --out "<track.json>"
   ```
3. Khóa `cameraMotion: "linear"`, `zoomFrom: 1.0`, `zoomTo: 1.0` trên cảnh có `targetTrack` để tránh lệch do zoom số.
4. Set `v: 0` cho mọi frame **sau khi vật thể biến mất / bỏ vào miệng / bị che khuất** — mũi tên tự ẩn sạch sẽ.
5. Khi bật `pointerCallout`, **tắt `callout` trên đầu** để giữ luật tối đa 1 cụm chữ/khung hình.

## 3. Các yếu tố ĐÃ BỊ CẤM (nhìn "mùi AI" / kém nét)

- **CẤM `magnifier`** (kính lúp zoom số từ video 1080p bị mờ hạt, vỡ nét).
- **CẤM `compareBadges`** (thẻ checklist tích xanh kiểu video AI công nghiệp).
- **CẤM spam `topLine` pill:** Tối đa `0–2` thẻ `topLine` cả video (ưu tiên `0`).
- **CẤM dấu `·` / `•`** nối 2 vế chữ.
- **CẤM dùng `pointerCallout` cho video Vlog / Nhật ký đời sống** (chỉ dùng cho review sản phẩm có chi tiết vật lý).
