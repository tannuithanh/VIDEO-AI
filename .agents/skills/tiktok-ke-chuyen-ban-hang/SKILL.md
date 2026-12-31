---
name: tiktok-ke-chuyen-ban-hang
description: >-
  Skill dựng video TikTok 9:16 phong cách Kể Chuyện Để Bán Hàng (Storytelling-to-Sell)
  tại E:\PROJECT NEW\VIDEO-AI — chuẩn đã được chủ kênh duyệt từ dự án thuoc-tao-bon
  (kênh me-bau): Hook 4 video 2×2 (3 dòng so le Font 1 Kanit Black + Kanit ExtraBold Italic,
  vàng phẳng #FFE44D + trắng #FFFFFF, đổ bóng 3 lớp không viền), đồng bộ màu &
  phân cấp chữ thân video Mẫu A clean-minimal, nối cảnh linear mượt không giật,
  Motion Tracking 3D bám điểm và tự ẩn khi vật thể biến mất, kiểm định validate_spec.py + render CRF 14.
---

# Skill: Kể Chuyện Để Bán Hàng — TikTok 9:16 (`E:\PROJECT NEW\VIDEO-AI`)

Kích hoạt skill này khi người dùng yêu cầu dựng video **kể chuyện bán hàng** / **tâm sự đời sống lồng sản phẩm** (đặc biệt cho **kênh `me-bau`** hoặc khi muốn áp dụng công thức **Hook 4 video 2×2 + Mẫu A `clean-minimal` + Tracking 3D** đã chốt từ dự án `thuoc-tao-bon`).

---

## 1. Công Thức Đã Duyệt (`USER_APPROVED` — Chuẩn `thuoc-tao-bon`)

### A. Hook Mặc Định (Final Approved): **4 Video Thật Chạy Đồng Thời `2×2` + 3 Dòng So Le `Kanit`**
- **Bố cục:** `collage.layout: "grid-2x2"`, `bgColor: "#14110B"`, `gap: 4px` (4 ô `<OffthreadVideo>` chạy đồng thời, `volume: 0`, giữ 100% màu gốc).
- **Chọn 4 cảnh đại diện câu chuyện:** (1) Cảnh mở đầu/đồ ăn/bối cảnh · (2) Cảnh nỗi đau/biểu cảm · (3) Cảnh thử cách cũ không hiệu quả · (4) **Ô dưới cùng bên phải luôn là video cầm hộp sản phẩm rõ nét**.
- **Màu sắc:** **Vàng tươi phẳng `#FFE44D` + Trắng `#FFFFFF`** — **KHÔNG viền chữ (`WebkitTextStroke`), KHÔNG hộp pill, KHÔNG gradient**, KHÔNG dùng màu hồng.
- **Typography & Safe Zone TikTok điện thoại (`left: 96px, right: 112px, paddingBottom: 60px`):**
  - **Dòng 1 *(căn trái)*:** Bối cảnh (vd: `BẦU 29W TĂNG 20KG`) — **`Kanit-Black.ttf` `64px`**, vàng phẳng `#FFE44D`.
  - **Dòng 2 *(căn trái)*:** Câu dẫn (vd: `Không sợ mập chỉ sợ...`) — **`Kanit-ExtraBoldItalic.ttf` `48px`**, trắng `#FFFFFF`.
  - **Dòng 3 *(căn phải so le)*:** Câu đinh (vd: `CHƯA ĐẺ ĐÃ BỊ TRĨ`) — **`Kanit-Black.ttf` `64px`** *(to bằng đúng dòng 1)*, vàng phẳng `#FFE44D`.
  - **Đổ bóng 3 lớp sâu mềm cho cả 3 dòng:** `0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)`.
  - **Không dùng badge preview** ở bản cuối; luôn kiểm tra chính tả tiếng Việt đồng bộ giữa chữ Hook và lời thoại (vd: `TRĨ`).
- **Nhịp animation & SFX mở màn (cách nhau ≥ `0.60s`):**
  - `0.00s`: Dòng 1 vào mượt + `whoosh_swish_clean.wav` (`volume: 0.50`).
  - `0.27s` (`8f`): Dòng 2 trượt nhẹ lên.
  - `0.60s` (`18f`): Dòng 3 bật bằng spring snappy (`damping: 11, stiffness: 250`, `from: 0.86 → 1`) + `pop_bloop.wav` (`volume: 0.54`).
  - `1.33s–1.40s`: `ding_message.wav` (`volume: 0.52`) — điểm nhấn sáng tai.

### B. Cấu Trúc Kể Chuyện Bán Hàng (10–14 cảnh, ~`3.0–3.8s`/cảnh)
1. **Hook nỗi đau hài hước / giật mình (`0–4s`):** Nói thẳng vấn đề ai cũng sợ/gặp phải (vd: *bầu 29w tăng 20kg, chưa đẻ đã bị trĩ*).
2. **Đời sống thật — đồng cảm (`4–10s`):** Cảnh sinh hoạt bình thường + 1 `keywordPop` ngắn (`ĐẦU RA KHỔ QUÁ`).
3. **Thử cách cũ thất bại (`10–16s`):** Kể cách dân gian/quen thuộc + 1 `keywordPop` (`KHÔNG ĂN THUA`) kèm `fx_negative_glitch_1.wav`.
4. **Reveal giải pháp tự nhiên (`16–20s`):** Đưa sản phẩm vào như lựa chọn cá nhân (không quảng cáo gượng), Callout `MEN VI SINH BIOGAIA`.
5. **Bằng chứng & niềm tin (`20–27s`):** 1–2 Callout ngắn gọn về thành phần/nguồn gốc/nghiên cứu (**chọn cảnh giơ rõ hộp + vỉ sản phẩm**, TUYỆT ĐỐI tránh cảnh chỉ tay xuống hoặc góc tay loay hoay).
6. **Trải nghiệm trực quan + Tracking 3D (`27–31s`):** Cận cảnh dùng/cầm viên/chi tiết sản phẩm gắn **`pointerCallout` Motion Tracking 3D** (không gắn Callout trên đầu để giữ tối đa 1 cụm chữ/khung hình).
7. **Kỳ vọng thực tế / hướng dẫn (`31–35s`):** Kể thời gian kiên trì thật (`KIÊN TRÌ 2 TUẦN ĐẾN 1 THÁNG`) tạo uy tín.
8. **Hỏi xoáy tương tác + CTA mềm (`35–42s`):** Tách 2 shot ngắn tránh kéo dài > 4s, kết bằng câu hỏi gợi bình luận + **Nút giỏ hàng `Tham khảo ... góc trái ↙`** (`showCartBadge: true`).

### C. Phong Cách Thân Video Mặc Định: **Mẫu A (`clean-minimal`, Đồng Bộ Hook)**
- **Đồng bộ 100% màu sắc phẳng với Hook:** Mọi `callout` và `keywordPop` đều gắn `"accentColor": "#FFE44D"` (vàng tươi phẳng) + chữ nền trắng `#FFFFFF`, đổ bóng 3 lớp sâu (`0 4px 0 rgba(0,0,0,0.55), 0 10px 24px rgba(0,0,0,0.85), 0 2px 10px rgba(0,0,0,0.75)`) — **KHÔNG dùng gradient cam** lệch tông.
- **Phân cấp kích thước nhấn mạnh rõ rệt:**
  - `callout`: từ khóa nhấn **`Kanit-Black.ttf` `76px`** nổi bật vượt trội so với chữ nền trắng **`BeVietnamPro-Bold.ttf` `46px`** (`~1.65×`).
  - `keywordPops`: chữ nền `Kanit-ExtraBoldItalic.ttf` trắng + từ khóa nhấn **`Kanit-Black.ttf` `76px`** vàng phẳng `#FFE44D`.
- Không hộp pill nặng nề, không chạy phụ đề đầy đủ (`words: []`).
- Mỗi khung hình **tối đa 1 cụm chữ duy nhất**; giữ **40–50% thời lượng sạch chữ** để hình ảnh thở.
- **0–2 thẻ `topLine`** tối đa (ưu tiên `0`), **tuyệt đối không dùng dấu `·`/`•`**, **không dùng `magnifier` / `compareBadges`**, **không dùng từ `"TEST"`**.

---

## 2. Quy Tắc Kỹ Thuật Bắt Buộc (Tránh Lặp Lại 3 Lỗi Đã Gặp)

1. **Cấm cắt giật lùi & zoom giật giữa 2 cảnh liên tiếp cùng clip:**
   - Khi tách 2 cảnh liền nhau từ **cùng 1 clip** (như Cảnh 3–4 uống bạc xỉu), bắt buộc nối chính xác:
     `scene[i+1].footageStartSec = scene[i].footageStartSec + (scene[i].endSec - scene[i].startSec)`
   - Dùng `cameraMotion: "linear"` với `zoomTo` của cảnh trước = `zoomFrom` của cảnh sau (vd: `1.0 → 1.03` rồi `1.03 → 1.06`), `transitionIn: "none"`.
2. **Motion Tracking 3D bắt buộc bám thật & tự ẩn khi vật thể biến mất:**
   - Luôn tạo contact sheet `2 FPS` đoạn hành động, đọc ảnh xác định đúng tọa độ `(x, y)` và **giây vật thể rời tay / bỏ vào miệng**.
   - Chạy: `python E:\PROJECT NEW\VIDEO-AI\scripts\track_point.py --video "<clip>" --start <s0> --duration <dur> --at-sec <ref> --x <x> --y <y> --step 2 --out "<track.json>"`
   - Khóa `cameraMotion: "linear", zoomFrom: 1.0, zoomTo: 1.0` trên cảnh có `targetTrack` để không bị lệch do zoom.
   - Đảm bảo **`v: 0`** cho toàn bộ khung hình sau khi vật thể biến mất (mũi tên 3D tự động ẩn hoàn toàn).
3. **Chọn cảnh đúng ngữ nghĩa lời thoại:**
   - Trước khi render, luôn soi khung hình thực tế của **mọi cảnh** (`bg_i.jpg` / `contact sheet`) — không để cảnh chỉ tay xuống, nhắm mắt giữa chừng hoặc động tác không ăn nhập với câu nói.

---

## 3. Quy Trình 4 Cổng Duyệt Nhanh

1. **Bước 0 — Hỏi kênh & chuẩn bị:** Xác nhận kênh (`me-bau` hay `tan-rom-beo`), nhận footage vào `projects\<channel>\<slug>\raw\` và chạy `python scripts\prep_clips.py <slug> --channel <channel>`.
2. **Cổng 1 — Duyệt Hook 4 video 2×2:** Tạo trước preview PNG + MP4 Hook 4 ô (tông vàng `honey` + trắng kem cho `me-bau`, chỉnh cỡ chữ & SFX bắt tai), dừng chờ duyệt.
3. **Cổng 2 — Voiceover + Whisper + Timeline & 3 Mẫu Storyboard:**
   - Chạy TTS `Kore` (`prompts\voice_me_bim_tiktok.txt`, FFmpeg preset `tiktok`: `silenceremove` + `atempo=1.04` + `loudnorm=I=-13:TP=-1.2:LRA=9`) → kiểm tra phát âm tên sản phẩm/thuật ngữ. *(Lưu ý máy hiện tại: dùng Python 3.11 nếu cần `python-dotenv`/`faster-whisper`.)*
   - Tạo `edit_spec.json` (**Mẫu A `clean-minimal`**), `edit_spec_b.json` (`korean-glass`), `edit_spec_c.json` (`clean-editorial`), chạy `python scripts\validate_spec.py` đạt **`0 FAIL`**.
   - Xuất Storyboard + bảng Timeline chi tiết, dừng chờ chọn mẫu.
4. **Cổng 3 — Render `.mp4` nét căng & Visual QA:**
   - Render `TikTokVideo` bằng `--crf=14 --jpeg-quality=95 --concurrency=4` (tại máy có sandbox symlink `EPERM`, stage `--public-dir` không symlink rồi xóa sau khi xong).
   - Kiểm tra `ffprobe` (`1080×1920`, `30fps`, `h264 + aac`, bitrate `> 12–15 Mbps`) và **soi ảnh QA tại các điểm chuyển cảnh nhạy cảm, cảnh sản phẩm, 3 điểm đầu-giữa-cuối của Tracking 3D và CTA**.
5. **Cổng 4 — Tạo Thumbnail (chỉ sau khi duyệt `.mp4`):** Thiết kế căn giữa sạch đẹp, không dính ngón tay ở ảnh sản phẩm, soi Visual QA trước khi giao.
