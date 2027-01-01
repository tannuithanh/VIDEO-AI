# Quy Tắc Dựng Phim & Nhịp Điệu (Video Editing Rules)

> Nguyên tắc gốc: **Cắt vì cảm xúc và thông tin, không cắt cho đủ số hiệu ứng.** Video dọc chuyên nghiệp giữ người xem bằng *nhịp tự nhiên và ý nghĩa hình ảnh*, không phải spam transition.

---

## 1. Nhịp dựng (Pacing) & Thời lượng cảnh

- **Thời lượng cảnh chuẩn (Short-form 9:16):**
  - Hook (`0–3s`): `1.0–1.8s` mỗi cut (hoặc `grid-2x2` 4 video chạy đồng thời trong `3.0–3.8s`).
  - Thân bài Review / Storytelling: `2.0–3.8s` mỗi cảnh.
  - **Cấm:** Giữ 1 shot thao tác chậm (xếp đồ, lấy sản phẩm, chuẩn bị) kéo dài `> 4.0s`.
- **Cắt vào đúng hành động (Cut on Action):** Bỏ toàn bộ phần đứng chờ, hít thở thừa, tay loay hoay đầu clip. Bắt đầu cảnh ngay khi bàn tay chạm sản phẩm, nắp bật mở hoặc mắt nhìn thẳng ống kính.
- **Speed Ramping / Tua nhanh:** Các cảnh chuẩn bị/đóng gói/mở túi phụ dùng `playbackRate: 1.4–2.0`. Tránh tua nhanh cảnh nói chuyện trực diện hoặc macro khoe kết cấu mềm mại.

## 2. Bộ kỹ thuật cắt chuẩn điện ảnh (ứng dụng cho video dọc)

| Kỹ thuật | Nguyên lý | Khi nào nên dùng |
| :--- | :--- | :--- |
| **Hard Cut (Cắt thẳng)** | Đổi cảnh tức thời không hiệu ứng | Jump-cut cùng góc quay, nhịp nói nhanh, review chân thật |
| **Jump Cut** | Cắt bỏ khoảng lặng giữa cùng 1 khung hình | Talking head năng động, storytelling gọn gàng |
| **Cut on Beat** | Cắt khớp phách mạnh BGM hoặc âm đầu câu nói | Montage B-roll, unbox nhịp cao, hook mở màn |
| **Match Cut** | Nối 2 cảnh có hình dạng / chuyển động tương đồng | Chuyển từ đồ vật đời sống sang sản phẩm |
| **J-Cut (Âm vào trước hình)** | Tiếng câu sau / foley phát trước điểm cắt hình `0.15–0.4s` | Tạo độ mượt điện ảnh khi đổi phân đoạn lớn |
| **L-Cut (Âm kéo qua cảnh sau)** | Tiếng cảnh trước tiếp tục vang đè lên đầu B-roll mới | Kết nối tự nhiên giữa lời kể và cảnh minh họa |
| **Punch In / Punch Out** | Zoom nhẹ `1.0 → 1.06–1.08` nhấn ý | Nhấn câu đinh, từ khóa số liệu, cảm xúc ngạc nhiên |
| **Pattern Interrupt** | Phá nhịp thị giác mỗi `4–6s` (đổi góc, đổi cỡ cảnh, bật keyword, foley) | Giữ retention suốt 30–45s |
| **Freeze Frame** | Đóng băng 1 khung `0.4–0.8s` | Chỉ khi thật sự cần chỉ điểm chi tiết hoặc nhấn hài hước |
| **Split Screen / Grid 2×2** | 2–4 video chạy đồng thời | Hook `grid-2x2` tổng hợp câu chuyện, hoặc so sánh song song |

## 3. Luật nối cảnh liên tục (`linear` Continuity — tránh giật)

Khi tách **2 cảnh liên tiếp từ cùng 1 clip gốc**:
```text
scene[i+1].footageStartSec = scene[i].footageStartSec + (scene[i].endSec - scene[i].startSec) * scene[i].playbackRate
```
- Bắt buộc dùng `cameraMotion: "linear"` với `scene[i].zoomTo == scene[i+1].zoomFrom` (vd: `1.00 → 1.03` nối sang `1.03 → 1.06`).
- Dùng `transitionIn: "none"` (cắt thẳng mượt).

## 4. Chống cảm giác "template công nghiệp"

1. Không dùng lặp đi lặp lại 1 `cameraMotion` cho cả video (phối hợp `linear`, `punch-in`, `zoom-out-reveal`, `focus-zoom`, `pan-*`, `breathing`).
2. Không lạm dụng `whip-*` / `wipe-*` giữa 2 cảnh **cùng góc quay**.
3. Không chèn chữ mọi cảnh — để **40–50% thời lượng sạch chữ**.
4. Khớp ngữ nghĩa tuyệt đối: mỗi cảnh phải **chứng minh hoặc minh họa** đúng câu đang đọc; luôn soi frame thật, không đoán theo tên file.
