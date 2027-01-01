# Hệ Thống Phân Tích Footage Tự Động (Footage Intelligence — Phase 05)

> Quy tắc cứng: **Không bao giờ chọn cảnh chỉ dựa trên tên file.** Toàn bộ cảnh phải được kiểm định định lượng bằng `scripts/analyze_footage.py` và xác nhận bằng mắt trước khi render.

---

## 1. Cách chạy engine phân tích

```powershell
# Quét kỹ thuật local (nhanh, miễn phí, 100% offline: ffprobe + OpenCV)
python scripts/analyze_footage.py --dir "projects/me-bau/<slug>/clips" --sample-fps 1.0

# Quét kèm phân tích ngữ nghĩa từng clip bằng Gemini Video Understanding
python scripts/analyze_footage.py --dir "projects/me-bau/<slug>/clips" --sample-fps 1.0 --ai
```

Đầu ra tự động:
- `footage_catalog.json` (máy đọc — dùng cho `build_creative_concepts.py` và QA).
- `FOOTAGE_CATALOG.md` (người đọc — bảng tóm tắt chất lượng, lỗi và gợi ý xử lý).

## 2. Chỉ số kỹ thuật & ngưỡng đánh giá (`OpenCV` + `ffprobe`)

| Chỉ số | Phương pháp đo | Ngưỡng tốt | Cảnh báo / Loại |
| :--- | :--- | :--- | :--- |
| **Độ nét (`sharpness_median`)** | Phương sai Laplacian (`cv2.Laplacian(...).var()`) | `≥ 80` (rất nét `≥ 180`) | `< 45`: dễ mờ / mất nét |
| **Độ rung (`shake_score`)** | Độ lệch chuẩn/biến thiên optical flow giữa các frame liên tiếp | `≤ 8.0` (rất ổn định `≤ 3.5`) | `> 14.0`: rung giật mạnh |
| **Frame đứng / trùng (`frozen_ratio`)** | Tỷ lệ frame có sai khác tuyệt đối trung bình `< 0.8` | `< 0.05` | `≥ 0.15`: có đoạn đứng hình / stutter |
| **Phơi sáng (`brightness_mean`)** | Giá trị luminance trung bình (0–255) | `70–190` | `< 45`: quá tối; `> 220`: cháy sáng |
| **Tỷ lệ khung hình** | `ffprobe` width/height | `9:16` (`1080×1920`) | Khác `9:16`: cần kiểm tra crop an toàn |
| **Âm thanh thật** | `has_audio` + RMS dB | Có track sạch cho cảnh hành động | Mất audio: không có foley gốc |

## 3. Phân vai từng đoạn cảnh (`usability_tags`)

- **`Hook`:** Hành động mạnh, biểu cảm rõ, nét căng, ánh sáng đẹp trong 1.5–3.0s đầu.
- **`Hero Shot`:** Thấy trọn vẹn sản phẩm rõ nhãn, ổn định, đẹp mắt.
- **`Product Close-up`:** Cận chi tiết chất liệu/giọt/đầu cọ/thông số, độ nét cao.
- **`B-roll`:** Bối cảnh đời sống, thao tác phụ (nếu chậm có thể đề xuất tua `1.4–2.0x`).
- **`Ending`:** Biểu cảm thân thiện, giơ sản phẩm hoặc góc thoáng hợp nút CTA giỏ hàng.

## 4. Schema chuẩn của `footage_catalog.json`

Mỗi clip gồm: `filename`, `path`, `resolution`, `aspect_ratio`, `fps`, `duration_sec`, `bitrate_mbps`, `has_audio`, `metrics` (`sharpness_median`, `sharpness_min`, `shake_score`, `frozen_ratio`, `brightness_mean`, `clipped_high_pct`, `clipped_low_pct`), `quality_score` (`0–100`), `defects[]`, `recommendations[]`, `segments[]` (`start_sec`, `end_sec`, `quality_score`, `sharpness`, `shake`, `frozen_ratio`, `brightness`, `defects[]`, `recommendation`, `suggested_roles[]`), và `ai_analysis` (khi bật `--ai`).

## 5. Xử lý khi gặp cảnh lỗi

- **Cảnh rung/mờ/đứng hình:** Đánh dấu rõ mốc `[start_sec, end_sec]` và **ưu tiên thay bằng cảnh quay thật khác** trong kho footage.
- **Tuyệt đối không** dùng AI tạo cảnh giả để lấp chỗ trống.
- Mọi cảnh mở hộp / bung nắp / gài khớp vẫn phải soi thêm ở `1–2 FPS` trước khi chốt cut chính xác.
