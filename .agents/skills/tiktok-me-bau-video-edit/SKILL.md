---
name: tiktok-me-bau-video-edit
description: >-
  Quy trình chuẩn tự động dựng video ngắn TikTok 9:16 (review sản phẩm mẹ & bé)
  bằng bộ công cụ tại E:\PROJECT NEW\VIDEO-AI (Remotion + Gemini TTS + Whisper + FFmpeg).
  Kích hoạt khi người dùng muốn edit video mới từ footage tự quay, tạo 7 mẫu Hook,
  tạo Storyboard & Timeline để duyệt, hoặc xuất thumbnail TikTok.
---

# Skill: Edit Video Review TikTok Mẹ & Bé (`E:\PROJECT NEW\VIDEO-AI`)

## Phân vai hệ thống (3 trụ cột chuẩn studio)
- **Claude Opus (`scripts\write_script.py`):** Biên kịch, viết 7 Hook, chọn Preset chữ/màu (`honey`/`peach`/`rose`/`sky-pop`), duyệt tỷ lệ 60-30-10 & khoảng trống.
- **Canva Pro (`canva_canva` MCP):** Thiết kế **Thumbnail TikTok (Cổng 4)** (ưu tiên Brand Template autofill hoặc thiết kế mới trên Canva + trả link chỉnh tay + export PNG `1080×1920`), tách nền Pro (`remove-background`), và tạo **graphic/sticker/sơ đồ minh họa PNG nền trong suốt** (hoặc `separate-image-layers` / `generate-image`) để đưa sang Remotion làm chuyển động.
- **Remotion + Python (`E:\PROJECT NEW\VIDEO-AI`):** Cắt dựng khớp 0.1s giọng đọc, `cameraMotion`, `transitionIn`, Mũi tên Tracking 3D (`track_point.py`), `keywordPops` + `<GradientText />`, xử lý âm thanh (`tts.py`, `transcribe.py`, SFX/BGM/foley), kiểm tra tự động (`validate_spec.py`), render nét căng `--crf=14`.

## Bản đồ hệ thống & Nguyên liệu
- **Thư mục gốc:** `E:\PROJECT NEW\VIDEO-AI`
- **Tài liệu chuẩn bắt buộc đọc trước khi dựng:**
  - **Danh mục lỗi & tiêu chuẩn đã chốt (ĐỌC ĐẦU TIÊN):** `E:\PROJECT NEW\VIDEO-AI\prompts\lessons_learned_and_errors.md`
  - **Bộ 7 nhóm câu Hook chuẩn (BẮT BUỘC dùng ở Cổng 1):** `E:\PROJECT NEW\VIDEO-AI\prompts\hook_templates_7_groups.md`
  - Font & Motion Typography: `E:\PROJECT NEW\VIDEO-AI\prompts\font_and_typography_guide.md`
  - SFX & Phong cách Edit + Quy tắc kênh: `E:\PROJECT NEW\VIDEO-AI\prompts\sfx_and_edit_style_guide.md`
  - **Bộ cấu hình đa kênh TikTok (BẮT BUỘC kiểm tra trước khi tạo dự án mới):** `E:\PROJECT NEW\VIDEO-AI\prompts\channels_config.json`
  - **Prompt giọng đọc mẹ bỉm miền Nam (Kênh 1 — `me-bau`):** `E:\PROJECT NEW\VIDEO-AI\prompts\voice_me_bim_tiktok.txt`
  - **Prompt giọng đọc kênh Tân Ròm Beo (Kênh 2 — `tan-rom-beo`):** `E:\PROJECT NEW\VIDEO-AI\prompts\voice_tan_rom_beo.txt`
- **Kho nguyên liệu:**
  - Font (22 bộ Google Fonts, 43 `.ttf`): `E:\PROJECT NEW\VIDEO-AI\assets\fonts\` (`fonts_index.json`)
  - SFX (28 file `.wav` sạch 48kHz): `E:\PROJECT NEW\VIDEO-AI\assets\sfx\` (`sfx_catalog.json`)
  - Sticker vector (12 `.svg` nền trong suốt): `E:\PROJECT NEW\VIDEO-AI\assets\stickers\icons\` (`stickers_catalog.json`) + `memes\`
  - Nhạc nền BGM: `E:\PROJECT NEW\VIDEO-AI\assets\bgm\` (`bgm_catalog.json`)
- **Script tự động:**
  - Viết 7 Hook + Kịch bản + CTA + Shotlist bằng Claude Opus: `E:\PROJECT NEW\VIDEO-AI\scripts\write_script.py`
  - Chuẩn hóa footage (`raw\` → `clips\`): `E:\PROJECT NEW\VIDEO-AI\scripts\prep_clips.py`
  - Giọng đọc Gemini TTS (kèm preset `tiktok`): `E:\PROJECT NEW\VIDEO-AI\scripts\tts.py`
  - Mốc thời gian Whisper: `E:\PROJECT NEW\VIDEO-AI\scripts\transcribe.py`
  - Kiểm tra lỗi tự động trước khi render: `E:\PROJECT NEW\VIDEO-AI\scripts\validate_spec.py`
- **Động cơ render Remotion (chạy ngầm headless):** `E:\PROJECT NEW\VIDEO-AI\apps\remotion\`
  - `TikTokVideo`: xuất video `1080×1920`, `30fps`
  - `HookGallery`: render 7 mẫu Hook trong 1 lượt `--sequence`
  - `StoryboardPreview`: render ảnh xem trước từng cảnh trong 1 lượt `--sequence`
  - `ThumbnailGallery`: render 5 mẫu Thumbnail trong 1 lượt `--sequence`
- **Quy chuẩn đặt tên dự án (BẮT BUỘC):**
  - Đặt theo tên sản phẩm dạng slug chữ thường không dấu, nối bằng dấu gạch ngang (`kebab-case`), ví dụ: `dai-do-bung-bau`, `tui-zip-gummi`.
  - **KHÔNG** đặt tên thư mục kiểu `ep01`, `ep02`.
- **Nơi nhận footage / xuất thành phẩm (tách riêng theo kênh `<channel>`: `me-bau` hoặc `tan-rom-beo`):**
  - Footage gốc mỗi dự án: `E:\PROJECT NEW\VIDEO-AI\projects\<channel>\<ten-du-an>\raw\` *(series dài tập: `E:\PROJECT NEW\VIDEO-AI\projects\<channel>\<ten-series>\tap-XX\raw\`)*
  - Video xuất ra: `E:\PROJECT NEW\VIDEO-AI\output\<channel>\<ten-du-an>.mp4`
  - Thumbnail xuất ra (CHỈ sau khi video đã duyệt): `E:\PROJECT NEW\VIDEO-AI\thumbnails\<channel>\<ten-du-an>_thumbnail.png`

---

## Quy tắc bắt buộc của kênh (KHÔNG được vi phạm)
1. **Giữ nguyên 100% màu video gốc:** Không phủ lớp scrim tối toàn màn hình, không chỉnh màu/filter làm lệch tone da, màu áo hay bối cảnh. Chỉ dùng `textShadow` gọn phía sau chữ.
2. **KHÔNG chạy phụ đề đầy đủ — thay bằng nhấn từ khóa (`keywordPops` + `highlightWord`):** Không chèn phụ đề karaoke toàn bộ lời thoại. Thay vào đó, chỉ hiển thị **Key Callout chữ lớn không hộp pill nhỏ** cho các ý chính VÀ **4–6 từ khóa bán hàng đắt nhất (`keywordPops`, 1–4 chữ/lần)** bật nổi bật đúng mốc giây lời đọc kèm 1 SFX gọn (`pop_bloop` / `ding_message` / `sparkle_magic`) để người xem **tắt tiếng vẫn nắm trọn nội dung**.
3. **Đồng bộ typography giữa tất cả các cảnh:** Mọi cảnh dùng chung 1 ngôn ngữ chữ nhất quán (tránh đổi lệch trái/phải hay màu lạc quẻ ở riêng 1 cảnh).
4. **Chống đè chữ / che mặt:** Sticker luôn đặt neo tương đối **ngoài góc chữ**, không bao giờ đè lên chữ hoặc mặt nhân vật.
5. **Tag kênh nhỏ, nội dung sản phẩm TO:** Các tag cố định của kênh (vd: `BẦU 28 TUẦN · TĂNG 18KG`) để dạng tag nhỏ gọn; tiêu đề chính to nhất phải nói thẳng **vấn đề + giải pháp sản phẩm** (dùng đúng từ ngữ người dùng chốt, vd: **`bụng bị trì xuống`**, không dùng `trề`/`trễ`).
6. **Cắt vào đúng hành động & giữ nhịp nhanh (2.0s–4.0s/cảnh):** Bỏ đoạn đứng chờ/chuẩn bị thừa; cắt ngay lúc nhân vật đang thao tác hoặc bắt đầu di chuyển. **KHÔNG bao giờ giữ 1 shot thao tác chậm kéo dài > 4 giây** (tránh tuyệt đối cảnh mất 5–7s chỉ để bỏ 1 món đồ/xếp khăn). Với các đoạn thao tác đóng gói/chuẩn bị, tách thành nhiều cú cắt nhanh và dùng `playbackRate: 1.4–2.0` để giữ nhịp cuốn.
7. **Âm thanh review bán hàng:**
   - Giọng đọc Gemini TTS `--voice Kore` (hoặc giọng user chỉ định), FFmpeg `silenceremove` + **`atempo=1.04`** (chậm vừa, rõ chữ cho bán hàng) + `loudnorm=I=-13:TP=-1.2:LRA=9`.
   - SFX nghe rõ sống động (`volume: 0.48–0.62` trong Remotion), khớp từng cú cắt và bật chữ.
   - BGM đủ nghe rõ êm dịu (**`volume: 0.13–0.16`**, mặc định **`0.14`**), chọn đúng mood trong 5 bài ở `assets\bgm\bgm_catalog.json`, không để `0.07` quá nhỏ.
8. **KHÔNG chạy Remotion Studio (port 3000):** Chạy 100% headless. **Thứ tự duyệt bắt buộc 4 bước cho MỌI video:**
   1. **Duyệt Hook trước** (7 mẫu hình Hook — đủ 7 nhóm câu Hook chuẩn + câu hook 3–4s đầu đánh thẳng tâm lý) → dừng chờ duyệt.
   2. **Duyệt Timeline & Storyboard** (ảnh xem trước từng cảnh + bảng timeline chi tiết) → dừng chờ duyệt.
   3. **Duyệt Video `.mp4`** (render xong + Visual QA) → dừng chờ duyệt.
   4. **Tạo Thumbnail SAU CÙNG** (**CHỈ được tạo sau khi người dùng đã duyệt xong video `.mp4`**).
9. **Chữ gọn tự nhiên — CẤM nối chữ bằng dấu `·` và CẤM spam thẻ pill `topLine`:** Không bao giờ dùng dấu chấm giữa (`·`, `•`) để ghép 2 vế chữ trên màn hình (nhìn rất "mùi AI"); viết 1 cụm tự nhiên, ngắn gọn. Không gắn thẻ pill nhỏ (`topLine`) lên đầu mỗi cảnh — 1 video ngắn tối đa **0–2 thẻ `topLine`** (ưu tiên bỏ hẳn `topLine`, chỉ để `mainLine` + `subLine` gọn sạch).
10. **Chuẩn thẩm mỹ `clean-minimal` (Gradient 3 điểm `@quahd` + Bóng 3 lớp `@kobe.media79` + 4 Preset xoay vòng):**
    - **Mỗi khung hình tối đa 1 cụm chữ duy nhất:** CẤM chồng Hook + KeywordPop hoặc Callout trên đầu + Mũi tên 3D cùng lúc. Ít nhất **40–50% thời lượng video để trống sạch không chữ** để hình ảnh thở.
    - **Tỷ lệ 60-30-10:** Chữ nền giữ trắng thuần + bóng mềm (`54px`, `lineHeight ≥ 1.35`), CHỈ **1 từ khóa đắt nhất** lên **Gradient 3 điểm đi theo cung màu** (`linear-gradient(0deg, tối 0%, lânCận 48%, kemSáng 100%)`, `76–78px`, component `<GradientText />`). CẤM dùng `textShadow` trên chữ gradient (phải dùng `filter: drop-shadow(...)` 3 lớp).
    - **CẤM tự sáng tạo cặp font mới — CHỈ chọn trong đúng 17 cặp font đã chốt tại `prompts\font_and_typography_guide.md`** (100% đủ dấu tiếng Việt; loại bỏ `ArchivoBlack-Regular.ttf`, `Jost-Regular.ttf`, `Jost-SemiBold.ttf` vì thiếu 92 ký tự tiếng Việt — đã khóa chặn trong `validate_spec.py`).
    - **Xoay vòng 4 Preset (`textPreset` trong `edit_spec.json`, không lặp lại preset của video liền trước — khớp đúng cặp trong guide):**
      - `honey` (mặc định, rèm xám xanh): `#A16207 → #F59E0B → #FDE9A9` | `Anton Regular + Inter SemiBold` (P1 #2)
      - `peach` (cảnh bé / áo hồng pastel): `#C22B33 → #F4735B → #FFDFC2` | `Kanit Black + Be Vietnam Pro Medium` (P1 #3)
      - `rose` (skincare / mẹ bầu nhẹ nhàng): `#A61E4D → #F06595 → #FFD9E8` | `Playfair Display Black + Georama Regular` (P1 #4 — đã loại bỏ `Playfair Display + Inter` theo yêu cầu chủ kênh)
      - `sky-pop` (nổi trên nền ấm): `#0B4F8A → #2E9BD6 → #D6F3FF` | `Oswald Bold + Noto Sans Regular` (P2)
    - **Mũi tên Tracking 3D tối giản (`minimal: true`, mặc định):** 1 dòng ngắn 2–3 chữ cỡ `34px`, nền kính mờ nhẹ, đường line `3.5px`, chấm neo `r: 8` (bám điểm bằng `scripts\track_point.py`).
    - **Nút giỏ hàng CTA tối giản (`minimal: true`):** Kính mờ cỡ `32px`, icon vàng ấm, không viền đen hoạt hình.
11. **Quản lý đa kênh (BẮT BUỘC hỏi kênh trước khi tạo dự án mới):**
    - Nguồn cấu hình chuẩn: `E:\PROJECT NEW\VIDEO-AI\prompts\channels_config.json`.
    - Nếu người dùng chưa nói rõ video dành cho kênh nào, **PHẢI hỏi ngay** trước khi khởi tạo dự án, viết kịch bản, tạo voiceover hay dựng Hook.
    - **Kênh 1 (`me-bau`) — Kênh Mẹ Bầu / Mẹ & Bé chính:** Xoay vòng 4 preset (`honey` / `peach` / `rose` / `sky-pop`) theo nền footage, giọng `prompts\voice_me_bim_tiktok.txt`.
    - **Kênh 2 (`tan-rom-beo`) — Tân Ròm Beo:** Chủ đề **CỐ ĐỊNH 100% màu Hồng Phấn (`pastel-pink`: `#E05286` → `#FF85B3` → `#FFE3F0`, hỗ trợ nhấn `#FFB3D1` / `#FFE6F1`)** xuyên suốt Hook, Key Callout, KeywordPops, đồ họa sản phẩm và Thumbnail; **giọng NAM** `prompts\voice_tan_rom_beo.txt` (`--channel tan-rom-beo --voice Puck --preset tiktok` — KHÔNG dùng giọng nữ `Kore`).
    - Luôn ghi `"channel": "me-bau"` hoặc `"channel": "tan-rom-beo"` ở cấp gốc `edit_spec.json`.

---

## Quy trình chuẩn 4 cổng duyệt cho mỗi dự án video mới

### Bước 0: [BẮT BUỘC] Xác định kênh TikTok trước khi khởi tạo dự án
- Kiểm tra xem người dùng đã nói rõ làm cho kênh nào chưa:
  - `me-bau` (Kênh 1 — Mẹ Bầu / Mẹ & Bé chính, xoay vòng 4 preset)
  - `tan-rom-beo` (Kênh 2 — Tân Ròm Beo, chủ đề cố định Hồng Phấn `pastel-pink` + giọng `voice_tan_rom_beo.txt`)
- Nếu chưa rõ, **hỏi xác nhận kênh trước** khi làm Bước 1.

### Bước 1: Chuẩn hóa & xem footage
- Chạy `python E:\PROJECT NEW\VIDEO-AI\scripts\prep_clips.py <ten-du-an>` để chuẩn hóa toàn bộ file gốc trong `projects\<ten-du-an>\raw\` sang `projects\<ten-du-an>\clips\` ở định dạng `1080×1920`, `30fps`, `libx264`, **`-crf 14 -preset fast -pix_fmt yuv420p`** và **giữ tiếng foley gốc đã lọc ồn** (`highpass=f=180,volume=1.3`). Không xóa/sửa file gốc trong `raw\`.
- Xem toàn bộ footage bằng `read_file` (`ContentLayers: ["frames"]`, `FPS: 0.2–0.5`); riêng **mọi cảnh mở hộp / bung nắp / gài khớp / lắp ráp phải soi kỹ ở `1–2 FPS`** để cắt bỏ đoạn lúng túng.
- Lập bản đồ từng cảnh/hành động kèm mốc giây chính xác và chọn frame đẹp nhất cho Hook (tránh trùng góc quay video cũ).

### Bước 2: [CỔNG 1 — DUYỆT HOOK] Gửi 7 mẫu Hook để duyệt trước
- Đọc bắt buộc `E:\PROJECT NEW\VIDEO-AI\prompts\hook_templates_7_groups.md` để tạo đủ **7 kiểu Hook** tương ứng đúng 7 nhóm câu Hook chuẩn:
  1. **Giật mình – Sốc nhẹ**
  2. **Bán lợi ích – Đánh thẳng nỗi đau**
  3. **Đời sống – Tự nhiên – Thật**
  4. **Review thực tế**
  5. **Giảm giá – Deal hời**
  6. **Kiến thức – Giải pháp**
  7. **Tối ưu chuyển đổi – Cấp bách**
- Mỗi mẫu gồm: *Nhóm Hook*, *Lời nói hook 3–4s đầu* (biến tấu sát sản phẩm, tuân thủ quy tắc kênh) và *Text Hook ngắn trên màn hình*.
- Render **7 mẫu hình Hook** (`1080×1920` PNG) trên frame thật bằng `HookGallery` (`--sequence --image-format=png`).
- **Quy chuẩn mới (Cổng 1 cả Ảnh + Video):** Render kèm **7 video Hook chuyển động (`HookVideo01`..`HookVideo07` + video tổng hợp `All7HooksVideo`)** với `--crf=14 --jpeg-quality=95` để chủ kênh duyệt trực tiếp cả chuyển động, nhịp cắt và SFX thay vì chỉ xem ảnh tĩnh.
- **Visual QA** cả 7 ảnh bằng `read_file` (đủ dấu tiếng Việt, không wrapping 3–4 dòng đè mặt, không đè sticker, giữ 100% màu video gốc).
- Gửi qua Artifact carousel (kèm đủ 7 câu hook + link 7 video MP4 + video tổng hợp) và **DỪNG chờ người dùng chốt Hook** (chưa làm voiceover, timeline hay thumbnail).

### Bước 3: [CỔNG 2 — DUYỆT TIMELINE] Tạo giọng đọc + Whisper + Storyboard & Timeline
- Lưu kịch bản **1 đoạn văn tiếng Việt liền mạch duy nhất** (không xuống dòng, không chèn từ tiếng Anh thô dễ vấp) vào `projects\<ten-du-an>\script.txt`.
- Chạy 1 lệnh gọn:
  ```powershell
  python E:\PROJECT NEW\VIDEO-AI\scripts\tts.py --channel <me-bau|tan-rom-beo> --script ...\script.txt --voice Kore --preset tiktok -o ...\voice_v2.wav
  ```
- Chạy `python E:\PROJECT NEW\VIDEO-AI\scripts\transcribe.py ...\voice_v2.wav --model small --hint "<từ khóa sản phẩm>"`.
- Đọc `voice_v2.srt` để lấy chính xác mốc giây cho từng cảnh cắt, Key Callout và SFX (chỉ để căn timing, **không** hiển thị phụ đề lên video).
- Viết `projects\<ten-du-an>\edit_spec.json`:
  - Các cảnh nối liên tiếp từ `0` đến `durationSec`, không khoảng đen; **chỉ gắn Key Callout ở 5–6 cảnh cốt lõi**; `words: []`; SFX `0.48–0.62` (tinh gọn, không spam click); bật `footageVolume` ở cảnh hành động thật; BGM **`0.13–0.16` (mặc định `0.14`)** chọn từ 5 bài trong `assets\bgm\bgm_catalog.json` (tự fade-out 1.5s cuối).
  - **Đa dạng chuyển động & chuyển cảnh (tránh "1 màu"):** Phối hợp `cameraMotion` (`punch-in`, `zoom-out-reveal`, `focus-zoom` kèm `focusOrigin: [x, y]`, `pan-left`/`pan-right`/`pan-up`/`pan-down`, `bounce-pop`, `breathing`) và `transitionIn` (`whip-left`/`whip-right`/`whip-up`, `zoom-blur`, `flash-white`, `film-burn`, `wipe-left`, `cross-dissolve`) ở các điểm chuyển đoạn lớn (Hook → Nỗi đau → Reveal → Thử nghiệm → CTA).
  - **Nhấn từ khóa theo nhịp nói (`keywordPops` + `callout.highlightWord`):** Chọn **4–6 từ khóa bán hàng đắt nhất** (1–4 chữ/lần, cấm dùng dấu `·`/`•`), bật nổi bật bằng `style: "pop-bold"` hoặc `"marker-sweep"` đúng mốc giây trong `voice_v2.srt`, kèm **1 SFX gọn** (`pop_bloop` / `ding_message` / `sparkle_magic`) để người xem tắt tiếng vẫn hiểu ngay ý chính. Dùng `callout.highlightWord` để làm nổi 1 từ khóa quan trọng ngay trong dòng `mainLine`.
  - **Đồ họa gắn vào sản phẩm (bắt buộc tối thiểu 2 điểm nhấn/video):** Ưu tiên đồ họa tự nhiên, có chiều sâu thay vì chỉ dán chữ phía trên đầu: `pointerCallout`/`pointerCallouts` (mũi tên chỉ thẳng chi tiết sản phẩm, hỗ trợ **Motion Tracking 3D bám điểm** bằng `python E:\PROJECT NEW\VIDEO-AI\scripts\track_point.py`), `colorSwatches` (thanh chấm tròn bảng màu), `dimensionLines` (đường đo kích thước), và `reviewCards` (thẻ đánh giá khách mua). **KHÔNG dùng `magnifier`** (zoom số từ 1080p bị mờ hạt) và **KHÔNG dùng `compareBadges`** (thẻ checklist tích xanh kiểu video AI).
  - **Chuẩn SFX (đúc kết từ Quạ HD `@quahd`):** `autoTransitionSfx` mặc định tắt (`false`) để tránh spam. Mở màn tại `0.0s` luôn có **1 tiếng vút vào gọn** (`whoosh_zoom.wav`, `volume: 0.55–0.58`) tạo lực ngay frame đầu, sau đó cách `≥ 0.60s` đặt **1 SFX tần số cao sáng, sắc, gọn** (`reveal_cute_pyui`, `ding_message`, `sparkle_magic`, `ui_scifi_click`); cả video áp dụng **nhịp ~7s / 1 điểm nhấn** (**6–7 SFX chính**, `volume: 0.48–0.62`, ưu tiên **bắt tai đúng nhịp** hơn mô phỏng thô, cấm chồng SFX `< 0.35s`). Với **3–4 cú chuyển đoạn lớn** (`whip-*`, `zoom-blur`), có thể bật nhẹ `"transitionSfx": "whoosh_whip.wav"` / `"whoosh_zoom.wav"` kèm `"transitionSfxVolume": 0.26–0.30` để khớp lực hình ảnh–âm thanh mà không lấn giọng đọc.
  - Bật `"showSafeZone": true` khi cần kiểm tra khung nút TikTok ở Cổng 2 (nhớ tắt khi duyệt bản sạch).
- **Chạy kiểm tra lỗi tự động (BẮT BUỘC trước khi render Storyboard hoặc `.mp4`):**
  ```powershell
  python E:\PROJECT NEW\VIDEO-AI\scripts\validate_spec.py E:\PROJECT NEW\VIDEO-AI\projects\<ten-du-an>\edit_spec.json
  ```
- Trích ảnh nền thật `bg_<i>.jpg` từng cảnh bằng `ffmpeg` và render **tối thiểu 3 mẫu phong cách Storyboard/Callout khác nhau** bằng `StoryboardPreview` (`--sequence --image-format=png`) — **KHÔNG dùng chữ `"TEST THỰC TẾ"`**, luôn dùng **`"THỬ NGHIỆM THỰC TẾ"`**.
- **Visual QA** các cảnh quan trọng của cả 3 mẫu bằng `read_file`.
- Tạo Artifact gồm 3 carousel ảnh cho 3 mẫu Storyboard + bảng Timeline (`Cảnh | Mốc giây | Lời thoại | Text | Motion/Transition | SFX`) và **DỪNG chờ người dùng chọn mẫu & duyệt Timeline**.

### Bước 4: [CỔNG 3 — DUYỆT VIDEO] Xuất `.mp4` hoàn chỉnh + Visual QA
- Render ngầm (bắt buộc giữ độ nét cao):
  ```powershell
  npx remotion render src/index.ts TikTokVideo E:\PROJECT NEW\VIDEO-AI\output\<ten-du-an>.mp4 --props="E:\PROJECT NEW\VIDEO-AI\projects\<ten-du-an>\edit_spec.json" --crf=14 --jpeg-quality=95
  ```
- Kiểm tra `ffprobe` (`1080×1920`, `30fps`, `h264 + aac`, bitrate cao `> 12 Mbps`, đúng thời lượng).
- Gửi video `.mp4` cho người dùng xem và **DỪNG chờ người dùng duyệt xong video**.

### Bước 5: [CỔNG 4 — TẠO THUMBNAIL] Chỉ chạy SAU KHI video `.mp4` đã được duyệt
- **Ưu tiên 1 — Canva Pro (`canva_canva` MCP):**
  - Upload frame nhân vật chính & ảnh sản phẩm (**100% không dính tay/ngón tay**), dùng `remove-background` Pro để tách nền sạch mép.
  - Tạo Thumbnail `1080×1920` chuẩn **Mẫu 1 — Hồng Kem Pastel Căn Giữa** (hoặc autofill từ Brand Template của kênh nếu đã có), giữ cụm chữ + nhân vật + sản phẩm gọn vùng trung tâm đẹp cả khi TikTok crop tỷ lệ 3:4.
  - Xuất PNG `1080×1920` về `E:\PROJECT NEW\VIDEO-AI\thumbnails\<ten-du-an>_thumbnail.png`, **gửi kèm link Canva chỉnh tay** cho chủ kênh và luôn soi Visual QA bằng `read_file` trước khi giao.
- **Dự phòng (nếu Canva không khả dụng):** Dùng `ThumbnailGallery` của Remotion + `rembg` (`bria-rmbg`) với nền `radial-gradient(circle at 50% 48%, #FFFFFF 0%, #FFE6F1 52%, #FFC9E1 100%)` và cặp font `AlexBrush-Regular.ttf` (`74px`, `#3A1F2C`) + `DelaGothicOne-Regular.ttf` (`68px` `#D92B6B` / `60px` `#241419`).
