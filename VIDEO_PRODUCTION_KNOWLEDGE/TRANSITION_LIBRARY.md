# Thư Viện Chuyển Cảnh (Transition Library)

> Nguồn kiểm chứng: `apps/remotion/src/SceneTransitions.tsx`. Tổng cộng **9 kiểu `TransitionInType`** đã code sẵn, trong đó **6 kiểu là overlap transitions** (`wipe-left`, `cross-dissolve`, `whip-left`, `whip-right`, `whip-up`, `zoom-blur`) để tránh chớp đen.

---

## 1. Danh mục 9 kiểu chuyển cảnh Remotion hiện có

| `transitionIn` | Overlap? | Thời lượng gợi ý | Hiệu ứng hình ảnh | Khi nào dùng tốt | SFX đi kèm (tùy chọn) |
| :--- | :---: | :---: | :--- | :--- | :--- |
| **`none`** | Không | 0f | Hard cut thẳng | Jump-cut cùng góc, nối cảnh `linear` cùng clip | Không (để sạch) |
| **`whip-left`** | Có | `8–12f` | Đẩy ngang phải → trái + motion blur nhẹ | Đổi bối cảnh/góc quay khác hẳn, sang năng lượng | `whoosh_swish_clean.wav` / `whoosh_whip.wav` (`0.26–0.30`) |
| **`whip-right`** | Có | `8–12f` | Đẩy ngang trái → phải + motion blur nhẹ | Đối lập trước/sau, quay lại chủ đề | `whoosh_swish_clean.wav` (`0.26–0.30`) |
| **`whip-up`** | Có | `8–12f` | Đẩy dọc từ dưới lên + motion blur nhẹ | Lật sang danh mục mới / reveal CTA | `whoosh_whip.wav` (`0.26–0.30`) |
| **`zoom-blur`** | Có | `10–14f` | Phóng to mờ nhẹ (`1.14 → 1.0`) + cross-fade | Chuyển từ Hook/Vấn đề sang Reveal sản phẩm | `whoosh_zoom.wav` (`0.28–0.30`) |
| **`flash-white`** | Không | `8–10f` | Nhá trắng nhanh (ramp out/in) | Điểm nhấn thời trang, beauty, before → after | `whoosh_movie_flash.wav` (`0.26–0.30`) |
| **`film-burn`** | Không | `10–14f` | Loé sáng cam ấm `mixBlendMode: screen` | Vlog, nhật ký đời sống, cảnh hoài niệm/ấm áp | `transition_film_burn.wav` (`0.26–0.30`) |
| **`wipe-left`** | Có | `10–14f` | Mặt nạ gradient trượt ngang mượt | So sánh kết cấu, chuyển góc flatlay | `whoosh_whip.wav` (`0.26`) |
| **`cross-dissolve`** | Có | `10–16f` | Mờ chồng dịu nhẹ | Skincare nhẹ nhàng, kết thúc cảm xúc | Không (hoặc giữ BGM mượt) |

## 2. Quy tắc cấm & chống lỗi chuyển cảnh

1. **CẤM `whip-*` / `wipe-*` giữa 2 cảnh CÙNG góc quay / cùng bối cảnh.** (Nhìn dư thừa, khó chịu — dùng hard cut `none` hoặc `punch-in`).
2. **CẤM Double-Zoom:** Không ghép `transitionIn: "zoom-blur"` với `cameraMotion: "zoom-out-reveal"`, `"punch-in"`, hoặc `"bounce-pop"` trên cùng 1 cảnh (đã khóa chặn trong `validate_spec.py`).
3. **Không spam transition:** Trong video 35–45s (~12 cảnh), chỉ cần **3–4 cú chuyển cảnh lớn** ở ranh giới các hồi (Hook → Đời sống → Reveal → CTA). Các cảnh còn lại cắt thẳng sạch sẽ.
4. **Đặt SFX vắt ngang đường cắt:** Bắt đầu SFX trước điểm cắt ~`2 frames` (`preLapFrames: 2`, ~`0.07–0.10s`) để đỉnh âm rơi đúng khoảnh khắc đổi hình.
5. **Chỉnh biên độ tinh tế:** Motion blur chỉ nên ở `3.5–6px` (đủ cảm giác máy quay thật, không nát hình).

## 3. Chuyển cảnh nâng cao từ video tham khảo (học nguyên lý)

- **Seamless Match Cut:** Quay 2 cảnh cùng hướng vung tay / che ống kính rồi cắt thẳng ở điểm mờ nhất.
- **Masking Transition:** Dùng vật thể tối đi ngang khung hình để chuyển cảnh (có thể triển khai bằng SVG `clipPath`/`maskImage` động trong Remotion khi cần).
- **Audio Bridge (J-Cut / L-Cut):** Dùng âm thanh thật của cảnh sau vào sớm `0.2s` để nối mượt mà không cần bất kỳ hiệu ứng hình ảnh nào.
