# Thiết Kế Âm Thanh & Nhịp Nhạc (Sound Design)

> Âm thanh chiếm 50% cảm giác "cao cấp" của video ngắn. Hình đẹp mà âm khô, chồng tiếng hoặc quá nhỏ sẽ khiến video rẻ tiền ngay lập tức.

---

## 1. Kiến trúc 4 lớp âm thanh (4-Stem Mix)

| Lớp | Mức âm chuẩn | Công cụ / Nguồn |
| :--- | :--- | :--- |
| **Voiceover (Giọng đọc chính)** | `loudnorm=I=-13:TP=-1.2:LRA=9`, `atempo=1.04` | `scripts/tts.py --preset tiktok` (`Kore` cho `me-bau`, `Puck` cho `tan-rom-beo`) |
| **Foley thật (từ camera gốc)** | Lọc ồn `highpass=f=180,volume=1.3`; `footageVolume`: xé gói `0.80–0.90`, rút SP/xòe `0.45–0.55`, sờ bề mặt `0.35–0.45`, nói/mặt `0.0` | `scripts/prep_clips.py` giữ nguyên track audio sạch |
| **SFX điểm nhấn** | `volume: 0.48–0.62` (đủ nghe rõ trên giọng `-13 LUFS`); SFX chuyển đoạn lớn `0.26–0.30` | `assets/sfx/` (28+ file `.wav` 48kHz sạch) |
| **BGM (Nhạc nền)** | `volume: 0.13–0.16` (mặc định **`0.14`**), tự fade-out `1.5s` cuối | `assets/bgm/` (`bgm_catalog.json`) |

## 2. 4 Nguyên tắc SFX chuẩn (đúc kết từ `@quahd`)

1. **Mở màn (`0.0s`):** 1 tiếng vút vào gọn (`whoosh_swish_clean.wav` / `whoosh_zoom.wav`, `0.50–0.58`) tạo lực ngay frame đầu.
2. **Quy tắc ~7 giây:** Trung bình `6–7s` mới có 1 SFX điểm nhấn chính (video 35–42s chỉ cần **5–7 SFX chính**). Khoảng cách tối thiểu giữa 2 SFX **`≥ 0.60s`** (cấm `< 0.35s` gây chồng nhiễu — đã khóa chặn trong `validate_spec.py`).
3. **"Bắt tai & đúng nhịp" hơn "mô phỏng thô":** Ưu tiên SFX sáng, gọn, tần số cao (`reveal_cute_pyui`, `ding_message`, `sparkle_magic`, `pop_bloop`, `ui_scifi_click`) thay vì âm carton đục/thô.
4. **Tắt `autoTransitionSfx` mặc định (`false`):** Không tự phát whoosh ở mọi chuyển cảnh nhỏ gây mệt tai.

## 3. Cặp chuyển cảnh ↔ SFX & Pre-lap

- Luôn đặt SFX chuyển cảnh **vắt ngang đường cắt** (`preLapFrames: 2`, ~`0.07–0.10s` trước điểm cắt) để đỉnh âm rơi đúng frame đổi hình.
- `whip-*` / `wipe-left`: `whoosh_swish_clean.wav` hoặc `whoosh_whip.wav`.
- `zoom-blur`: `whoosh_zoom.wav`.
- `flash-white` / `film-burn`: `whoosh_movie_flash.wav` / `transition_film_burn.wav`.
- Báo lỗi / cách cũ không hiệu quả: `fx_negative_glitch_1.wav`.
- Báo giá / ưu đãi / CTA giỏ hàng: `fx_money_kaching.wav` hoặc `ui_success_chime.wav`.

## 4. Audio Ducking & Beat Mapping

- Khi có giọng đọc liên tục, giữ BGM cố định ở vùng êm `0.13–0.16` (không tranh dải tần trung `1–4 kHz` với giọng nói).
- Trong `scripts/analyze_reference.py`, năng lượng âm thanh và vị trí peak/beat được tính bằng `ffmpeg` + `numpy`/`scipy` để tham khảo nhịp cắt (Cut on Beat) từ video mẫu.

## 5. Quy chuẩn khi bổ sung SFX mới vào `assets/sfx/`

- Luôn nghe kiểm tra nguồn trước (cấm cắt SFX từ video TikTok có BGM dính dưới nền).
- Cắt khoảng lặng đầu/cuối bằng `areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse`.
- Chuẩn hóa **`48kHz / 16-bit / stereo / -16 LUFS`**, cập nhật `assets/sfx/sfx_catalog.json`.
