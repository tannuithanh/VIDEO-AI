# Tổng Quan Hệ Thống — Autonomous AI Video Production Studio (`d:\ai-remotion`)

> **Phạm vi kiểm chứng:** Audit trực tiếp source code, cấu hình, công cụ CLI và môi trường Python tại `d:\ai-remotion` (Phase 01 & Phase 02). Không dựa trên giả định.

---

## 1. Kiến trúc hiện tại (Phase 01 Audit)

- **Workspace root thực tế:** `d:\ai-remotion` *(đường dẫn cũ `E:\PROJECT NEW\VIDEO-AI` trong tài liệu legacy không tồn tại trên máy này; các script Python đã dùng `ROOT_DIR = Path(__file__).resolve().parent.parent`).*
- **Động cơ render:** `apps/remotion` — **Remotion `4.0.551`**, React `18.3.1`, TypeScript `5.6.0`, chạy 100% headless.
- **Compositions đã có (`apps/remotion/src/Root.tsx`):**
  - `TikTokVideo`, `StoryboardPreview`, `HookPreview`, `HookGallery`, `All7HooksVideo`, `HookVideo01..07`, `KhanUotAll4Hooks`, `KhanUotHook01..04`, `ThumbnailGallery`, `Tap02ScrapbookVideo`, `Tap02Thumbnail`, `StyleCompareSheet`, `TransitionShowcase`, `FontPairingGallery`.
- **Năng lực motion & đồ họa hiện có:**
  - `CameraMotion.ts`: 10 kiểu chuyển động (`linear`, `punch-in`, `zoom-out-reveal`, `focus-zoom`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `bounce-pop`, `breathing`).
  - `SceneTransitions.tsx`: 9 kiểu chuyển cảnh (`none`, `whip-left`, `whip-right`, `whip-up`, `zoom-blur`, `flash-white`, `film-burn`, `wipe-left`, `cross-dissolve`).
  - `SceneEffects.tsx`: 5 `TEXT_PRESETS` (`honey`, `peach`, `rose`, `sky-pop`, `pastel-pink`), `<GradientText />`, `PrivacyBlurOverlay`, `DimensionLinesOverlay`, `PointerCalloutOverlay` (hỗ trợ OpenCV `targetTrack`), `ColorSwatchBarOverlay`, `ShoppingCartBadge`, `KeywordPopOverlay`, `ReviewCard` *(lưu ý: `MagnifierOverlay` và `CompareBadgeOverlay` vẫn tồn tại trong code cho tương thích ngược nhưng **đã cấm dùng** cho dự án mới).*
- **Script tự động hiện có (`scripts/`):**
  - `prep_clips.py` (chuẩn hóa `raw/` → `clips/`, `1080×1920`, `30fps`, `-crf 14`, giữ foley `highpass=f=180,volume=1.3`).
  - `tts.py` (Gemini TTS + FFmpeg preset `tiktok`).
  - `transcribe.py` (Whisper → `.srt` / `.words.json`).
  - `track_point.py` (OpenCV pyramidal Lucas-Kanade optical flow tracking 3D).
  - `validate_spec.py` (kiểm tra tự động kênh, màu, timeline, file, bounds, từ cấm, SFX spacing, double-zoom).
  - `write_script.py` (biên kịch bằng Claude API).
- **Kho nguyên liệu (`assets/`):** 22 bộ Google Fonts (43 `.ttf`), 28+ SFX `.wav` 48kHz, 5 BGM `.mp3`, stickers SVG.
- **Đa kênh (`prompts/channels_config.json`):** `me-bau` (xoay vòng 4 preset, giọng nữ `Kore`) và `tan-rom-beo` (cố định `pastel-pink`, giọng nam `Puck`).

### Tình trạng môi trường & công cụ đã kiểm chứng

| Nhóm | Đã cài đặt (sẵn dùng) | Chưa cài đặt |
| :--- | :--- | :--- |
| **CLI tools** | `node`, `npm`, `npx`, `python` (3.12), `ffmpeg` (9.1), `ffprobe`, `yt-dlp.exe`, `git` | — |
| **Python packages** | `cv2` (OpenCV), `whisper`, `google.genai`, `numpy`, `PIL`, `scipy` | `mediapipe`, `scenedetect`, `faster_whisper`, `easyocr`, `pytesseract`, `librosa`, `playwright` |
| **API Keys (`.env`)** | `GEMINI_API_KEY`, `ANTHROPIC_API_KEY` (đã cấu hình) | — |
| **Plugins** | `canva` (đã cài, đang chờ người dùng đăng nhập trong Plugins Manager) | — |

### Ghi nhận 4 lỗi TypeScript tồn tại sẵn (không chặn bundler)
Khi chạy `npx tsc --noEmit` trong `apps/remotion` (baseline audit), phát hiện 4 lỗi typing cũ:
- `src/Root.tsx(47,20)`: `TS2558` — Expected 2 type arguments, but got 1.
- `src/Root.tsx(64,20)`: `TS2558` — Expected 2 type arguments, but got 1.
- `src/Root.tsx(76,14)`: `TS2558` — Expected 2 type arguments, but got 1.
- `src/StoryboardPreview.tsx(686,14)`: `TS18048` — `'col.frames'` is possibly `'undefined'`.

> **Quyết định:** Giữ nguyên 100% `apps/remotion` trong giai đoạn nâng cấp này để tránh rủi ro hỏng các dự án Remotion đang hoạt động ổn định. Sẽ xử lý 4 lỗi typing này ở một đợt bảo trì riêng khi chủ kênh yêu cầu.

### Hạn chế khiến video dễ mang cảm giác "template công nghiệp" (đã nhận diện)
1. **Thiếu bước nghiên cứu tham khảo chủ động:** Chưa có engine tự mở rộng từ khóa đa ngôn ngữ, tìm video tham khảo thật và lưu database có kiểm chứng.
2. **Thiếu bộ giải phẫu video tham khảo (Reverse-Engineering):** Chưa có pipeline bóc tách cut rate, nhịp nhạc, Hook 0–3s, typography và sound design thành JSON chuẩn hóa.
3. **Thiếu Footage Intelligence tự động:** Trước đây chọn cảnh dựa trên soi tay contact sheet; chưa tự chấm điểm độ nét (Laplacian), độ rung (optical flow), frame đứng/trùng, phơi sáng và phân vai cảnh (`Hook`, `Hero`, `B-roll`, `Ending`).
4. **Lạm dụng một số cấu trúc cố định:** Dễ lặp lại `callout` + `topLine` + `whip-left` nếu không có bước đề xuất 3–5 Creative Concept khác nhau dựa trên footage thật.
5. **Tri thức rải rác:** Tài liệu nằm phân tán ở `prompts/` và 2 `SKILL.md`; chưa có kho `VIDEO_PRODUCTION_KNOWLEDGE/` phân theo chủ đề và định tuyến token-efficient trong `AGENTS.md`.

### Khả năng đã có / chưa có / vừa bổ sung

| Khả năng | Trước nâng cấp | Sau nâng cấp (Phase 03–07) |
| :--- | :--- | :--- |
| Truy cập Internet tìm video tham khảo | Có (`search_web`, `yt-dlp`, `browser` subagent) | Tự động hóa sinh query đa ngôn ngữ & thu thập URL xác thực qua `scripts/research_references.py` |
| Phân tích video trực tiếp từ URL / local | Thủ công bằng `read_file` | Tự động hóa qua `scripts/analyze_reference.py` (`yt-dlp` + `ffmpeg` + OpenCV + `scipy` + Gemini Video Understanding) |
| Phân tích footage local định lượng | Chỉ có `track_point.py` | Tự động hóa qua `scripts/analyze_footage.py` (độ nét, rung, đứng hình, phơi sáng, sub-segment, optional Gemini AI) |
| Đề xuất 3–5 Creative Concepts | Thủ công trong chat | Chuẩn hóa schema & generator qua `scripts/build_creative_concepts.py` |
| Kho tri thức định tuyến theo chủ đề | Phân tán | `VIDEO_PRODUCTION_KNOWLEDGE/` (21 tài liệu + 4 thư mục DB) + `AGENTS.md` |

---

## 2. Ma Trận Đánh Giá Công Cụ, GitHub Repo & MCP (Phase 02)

> Nguyên tắc: **Ưu tiên miễn phí, mã nguồn mở, chạy local.** Không cài đặt mù quáng repo chưa kiểm tra bảo mật. Không tự đăng ký dịch vụ trả phí. Không sử dụng công cụ tạo video AI giả.

| Công cụ | Chức năng thực tế | Tích hợp Antigravity | Hoạt động với Remotion | Tìm video theo chủ đề | Phân tích URL | Phân tích footage local | Chi phí | API Key | Giấy phép | Ổn định | Bảo mật | Bảo trì | Giới hạn nền tảng | **Quyết định** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Remotion Official Skills** (`remotion-dev/skills`) | Bộ skill chuẩn cho AI agent viết Remotion, markup, render, animation | Tốt (skill Markdown) | Trực tiếp (chính chủ) | Không | Không | Không | Miễn phí | Không | MIT | Cao | Cao (chính chủ) | Rất tốt (thay thế Docs MCP cũ) | Không | **KHUYÊN DÙNG** làm tài liệu chuẩn |
| **Remotion Docs (`.md` fetch)** | Đọc tài liệu chính thức dạng Markdown trực tiếp | Tốt | Trực tiếp | Không | Không | Không | Miễn phí | Không | Docs công khai | Cao | Cao | Rất tốt | Không | **KHUYÊN DÙNG** |
| **Mimic MCP** (`pouyashahrdami/mimic-mcp`) | MCP clone phong cách video mẫu sang Remotion (analyze → scaffold → render → self-review) | Trung bình (stdio MCP) | Có (tạo scaffold riêng) | Không | Hạn chế | Có | Miễn phí | Tùy chọn | Mã nguồn mở | Trung bình | Cần rà soát code trước khi chạy | Đang phát triển | Phụ thuộc FFmpeg/Node | **HỌC KIẾN TRÚC** (contract recipe + QA loop), không cài mù vì lệch schema đa kênh hiện có |
| **WatchReel MCP** (`chevgan/watchreel`) | CLI/MCP phân tích video local & URL (`yt-dlp` + `faster-whisper` + RapidOCR) | Tốt (stdio MCP) | Gián tiếp (JSON) | Không | Có (qua `yt-dlp`) | Có | Miễn phí | Không | Mã nguồn mở | Tốt | Tốt (local, không telemetry) | Đang hoạt động | Nền tảng chặn bot/login | **KHÔNG CẦN CÀI** vì pipeline native `analyze_reference.py` mạnh hơn (thêm Gemini visual/motion analysis) |
| **Revid AI API / MCP** | SaaS tạo video faceless bằng AI, có REST API + MCP 43 tools | Có (remote MCP) | Không (render riêng trên cloud) | Có (trend AI) | Hạn chế | Không tối ưu footage tự quay | Trả phí (`$39–$199/tháng` + credit) | Bắt buộc | Thương mại | Tốt | Cloud 3P | Tốt | Theo credit | **TỪ CHỐI** — sai nhu cầu (tạo video AI) & phát sinh chi phí |
| **Gemini Video Understanding** (`google-genai`) | Phân tích video đa phương thức (hình ảnh, âm thanh, timestamp, motion, text) từ file local hoặc YouTube URL | Rất tốt (SDK đã cài) | Gián tiếp (xuất JSON/spec) | Không | YouTube URL (cần billing tier) / local upload | Rất tốt (Files API) | Free tier / trả phí theo token | `GEMINI_API_KEY` (đã có) | Google API | Cao | Cao (xóa file remote sau phân tích) | Rất tốt | File upload TTL; YouTube cần paid tier | **ĐÃ TÍCH HỢP** trong `analyze_reference.py` & `analyze_footage.py` |
| **Antigravity Browser Subagent** | Duyệt web tương tác thật, xem trang JS/UI | Tích hợp sẵn | Gián tiếp | Tốt | Có thể xem công khai | Không | Miễn phí (theo phiên) | Không | Nội bộ | Cao | Cao (sandbox) | Rất tốt | Tôn trọng login/CAPTCHA/origin block | **SỬ DỤNG** cho nghiên cứu tham khảo công khai |
| **Playwright** | Tự động hóa trình duyệt bằng code | Tốt (nếu cài) | Gián tiếp | Có (bị giới hạn bot check) | Hạn chế | Không | Miễn phí | Không | Apache 2.0 | Cao | Trung bình | Rất tốt | TikTok/IG chặn headless gắt | **CHƯA CẦN CÀI** (Browser subagent đã đáp ứng) |
| **FFmpeg & FFprobe** | Cắt, chuẩn hóa, trích frame, phân tích metadata/codec/bitrate/audio | Rất tốt (đã cài v9.1) | Nền tảng bắt buộc | Không | Không | Rất tốt | Miễn phí | Không | LGPL/GPL | Rất cao | Rất cao (local) | Rất tốt | Không | **CỐT LÕI** — đang chạy trong mọi script |
| **PySceneDetect** | Phát hiện chuyển cảnh chuyên dụng (Content/Adaptive) | Tốt | Gián tiếp | Không | Không | Rất tốt | Miễn phí | Không | BSD-3 | Cao | Cao | Tốt | Không | **TÙY CHỌN TƯƠNG LAI** (đã thay thế gọn bằng OpenCV HSV histogram delta) |
| **OpenCV (`cv2`)** | Optical flow tracking, Laplacian sharpness, histogram cut detection, exposure | Rất tốt (đã cài) | Trực tiếp qua JSON (`track_point.py`) | Không | Không | Rất tốt | Miễn phí | Không | Apache 2.0 | Rất cao | Rất cao (local) | Rất tốt | Không | **CỐT LÕI** — đang chạy trong `track_point.py`, `analyze_reference.py`, `analyze_footage.py` |
| **MediaPipe** | Face/hand/pose landmark tracking | Tốt | Gián tiếp | Không | Không | Tốt | Miễn phí | Không | Apache 2.0 | Cao | Cao | Tốt | Tương thích version Python | **TÙY CHỌN TƯƠNG LAI** (chưa cài) |
| **Whisper (OpenAI)** | Speech-to-text lấy mốc thời gian từ/câu tiếng Việt | Rất tốt (đã cài) | Trực tiếp (`voice_v2.srt`, `words.json`) | Không | Không | Rất tốt | Miễn phí | Không | MIT | Cao | Rất cao (local) | Tốt | Tốn CPU/GPU với model lớn | **CỐT LÕI** — đang chạy trong `transcribe.py` |
| **OCR Tools (EasyOCR / Tesseract)** | Đọc text trên video tham khảo | Tốt | Gián tiếp | Không | Không | Khá | Miễn phí | Không | Apache 2.0 | Trung bình | Cao | Tốt | Tiếng Việt trên frame động kém hơn VLM | **KHÔNG CẦN** khi đã có Gemini Video Understanding đọc text tiếng Việt chuẩn hơn |
| **Audio Analysis (`scipy` / `librosa`)** | Phân tích năng lượng RMS, onset/beat estimation, đỉnh SFX | Rất tốt (`scipy` đã cài) | Gián tiếp (beat map) | Không | Không | Tốt | Miễn phí | Không | BSD / ISC | Cao | Rất cao (local) | Tốt | Không | **ĐÃ TÍCH HỢP** bằng `ffmpeg` + `numpy`/`scipy` (không cần cài nặng `librosa`) |
| **yt-dlp** | Tìm kiếm metadata YouTube (`ytsearch`) & tải video công khai hợp pháp | Rất tốt (đã cài) | Gián tiếp | Có (YouTube/Shorts) | Có (public URL) | Không | Miễn phí | Không | Unlicense | Cao | Cao (local) | Rất tốt | Không vượt login/private/DRM | **ĐÃ TÍCH HỢP** trong `research_references.py` & `analyze_reference.py` |
