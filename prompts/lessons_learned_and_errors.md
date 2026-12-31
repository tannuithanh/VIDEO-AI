# Danh Mục Lỗi Đã Gặp & Tiêu Chuẩn Đã Chốt Của Kênh (`E:\PROJECT NEW\VIDEO-AI`)

> Tài liệu này ghi lại toàn bộ các lỗi thực tế đã gặp và những điều chủ kênh **không ưng / bắt buộc sửa** (đúc kết từ dự án `tam-lot-san-dich` và các dự án trước). **BẮT BUỘC đọc trước khi dựng bất kỳ video mới nào.**

---

## 1. Chất lượng & Độ nét video (KHÔNG được nén mờ)
- **Lỗi đã gặp:** Chuẩn hóa clip gốc bằng `-crf 21 -preset veryfast` làm tụt bitrate từ `13.1 Mbps` xuống chỉ còn `~2.8 Mbps` → video xuất ra bị mờ, xấu rõ rệt so với file gốc. Render Remotion mặc định cũng làm giảm chất lượng JPEG.
- **Quy tắc bắt buộc:**
  - Chuẩn hóa `raw\` → `clips\` bằng **`-crf 14 -preset fast -pix_fmt yuv420p`** (giữ bitrate `~8–16 Mbps`, nét căng như gốc).
  - Xuất `.mp4` bằng Remotion bắt buộc kèm **`--crf=14 --jpeg-quality=95`**.
  - Kiểm tra `ffprobe` sau khi xuất để đảm bảo bitrate video cao (`> 12–15 Mbps`), `1080×1920`, `30fps`, `h264 + aac`.

## 2. Giọng đọc đồng bộ & rõ chữ (KHÔNG tách dòng / KHÔNG từ tiếng Anh thô)
- **Lỗi đã gặp:** Viết `script.txt` tách thành 8 dòng xuống hàng + chèn từ tiếng Anh (`WAI LADY`, `test`, `review`, `3D`) khiến Gemini TTS **đổi giọng/tông giữa các dòng** và đọc sai hàng loạt từ (`quá rai`, `tế thật`, `lây đồn`, `rích da`, `thay biển`).
- **Quy tắc bắt buộc:**
  - `script.txt` luôn viết thành **1 đoạn văn tiếng Việt liền mạch duy nhất** (không xuống dòng giữa các câu, giống hệt chuẩn `dai-do-bung-bau` & `tui-zip-gummi`).
  - **Không chèn từ tiếng Anh thô** dễ gây đọc vấp — Việt hóa tự nhiên trong kịch bản đọc (giữ từ đúng trên chữ màn hình/callout).
  - Dùng thống nhất giọng **`--voice Kore`**, xử lý `silenceremove` + **`atempo=1.04`** + `loudnorm=I=-13:TP=-1.2:LRA=9`.
  - Luôn đọc lại `voice_v2.srt` sau Whisper để kiểm tra phát âm trước khi dựng.

## 3. Âm thanh hành động thật (Foley) + SFX tinh gọn (KHÔNG spam click)
- **Lỗi đã gặp:** Tắt sạch tiếng camera (`-an`) nên lúc **xé gói nilon / rút sản phẩm / sờ bề mặt** không có tiếng thật nghe rất giả; đồng thời chèn 18 tiếng UI click liên tục nghe nghiệp dư.
- **Quy tắc bắt buộc:**
  - Khi chuẩn hóa clip gốc, **giữ lại track âm thanh thật từ camera** đã lọc ồn nền (`-af "highpass=f=180,volume=1.3" -c:a aac -b:a 192k`).
  - Bật `footageVolume` trên đúng các cảnh hành động đắt giá:
    - Xé túi / mở gói: `0.80–0.90`
    - Rút sản phẩm / xòe quạt / lật mặt đáy: `0.45–0.55`
    - Sờ bề mặt / chất liệu: `0.35–0.45`
    - Các cảnh có mặt nói / nằm trên giường: `0.0` (để giọng đọc sạch).
  - **Không spam SFX click** — chỉ giữ **5–8 điểm SFX tinh gọn** (`pop_bloop`, `ding_message`, `whoosh_deep`, `sparkle_magic`) đúng những hiệu ứng/cú reveal quan trọng.

## 4. Bố cục Hook thẻ bình luận (KHÔNG tách xa comment và chữ)
- **Lỗi đã gặp:** Đặt 3 thẻ review 5★ ở sát đỉnh màn hình và đẩy chữ Hook xuống tận dưới cùng (cách nhau 500–700px) → rời rạc, không giống video mẫu `@kieneditcuong`.
- **Quy tắc bắt buộc:**
  - Thẻ đánh giá 5★ và cụm chữ Hook phải **gom chặt thành 1 khối trung tâm duy nhất** (cách nhau chỉ `16–24px`), tạo 1 điểm nhìn mạnh ngay giây đầu tiên.
  - Component tái sử dụng: `E:\PROJECT NEW\VIDEO-AI\apps\remotion\src\ReviewCard.tsx`.

## 5. Che mờ vùng nhạy cảm trên cơ thể
- **Lỗi đã gặp:** Cảnh nằm/lăn trên giường để lộ khe quần đùi sát đùi trong — dễ bị người xem soi hoặc vi phạm kiểm duyệt TikTok.
- **Quy tắc bắt buộc:**
  - Mọi cảnh có góc nhạy cảm phải gắn **`PrivacyBlurOverlay`** (`backdropFilter: blur(30px)` + feather gradient mềm `maskImage` mờ dần từ `30% → 100%` để **không lộ viền oval cứng**).
  - Luôn soi Visual QA bằng `read_file` để đảm bảo vùng mờ trượt đúng vị trí theo chuyển động.

## 6. Hiệu ứng minh họa trực quan (không để chữ khô khan)
- **Góp ý đã chốt từ chủ kênh:**
  - **Cảnh đo kích thước / trải sản phẩm:** Dùng **`DimensionLinesOverlay`** (đường line + mũi tên 2 đầu + viền nét đứt + pill số đo sát rìa sản phẩm).
  - **Cảnh chỉ thông số nhỏ / chi tiết bao bì:** Dùng **`MagnifierOverlay`** (kính lúp tròn phóng to quang học `2.0×`, đặt tách gọn không che chữ gốc & ngón tay).
  - **Cảnh CTA cuối video:** Luôn gắn **`ShoppingCartBadge`** (`🛒 Bấm giỏ hàng góc trái ↙`) lắc nhẹ `±5.5°` ngay dưới câu CTA.
- Component tái sử dụng: `E:\PROJECT NEW\VIDEO-AI\apps\remotion\src\SceneEffects.tsx`.

## 7. Chuẩn Thumbnail duy nhất cho TẤT CẢ video (Mẫu 1 — Hồng Kem Pastel Căn Giữa)
- **Lỗi đã gặp:**
  - Thumbnail nền tối lệch trái/phải không đúng gu kênh.
  - Ảnh gói sản phẩm tách nền **còn dính ngón tay** ở góc trên bên trái nhìn rất kỳ.
- **Quy tắc bắt buộc cho MỌI video sau:**
  - **Bố cục:** **Căn giữa hoàn toàn** (chữ + nhân vật + sản phẩm gom gọn vùng trung tâm, đẹp cả khi TikTok crop tỷ lệ 3:4).
  - **Nền:** Hồng kem pastel sáng **`radial-gradient(circle at 50% 48%, #FFFFFF 0%, #FFE6F1 52%, #FFC9E1 100%)`** kèm vòng halo tròn trắng/hồng mảnh.
  - **Chủ thể 1 (Nhân vật):** Cắt nền bằng `rembg` (`bria-rmbg`), đặt giữa-trái.
  - **Chủ thể 2 (Sản phẩm):** **BẮT BUỘC chọn frame 100% KHÔNG dính tay/ngón tay**, cắt nền bằng `rembg` (`bria-rmbg`), nghiêng `9deg` kèm `sparkle_star.svg`.
  - **Text (2 font, căn giữa):**
    - Dòng dẫn: `AlexBrush-Regular.ttf` (`74px`, `#3A1F2C`)
    - Dòng chính 1: `DelaGothicOne-Regular.ttf` (`68px`, `#D92B6B`)
    - Dòng chính 2: `DelaGothicOne-Regular.ttf` (`60px`, `#241419`)
  - **Luôn soi Visual QA thumbnail bằng `read_file` trước khi giao** để chắc chắn không sót mép ngón tay hay vật thừa.

---

> *(Bổ sung đúc kết từ dự án `khan-uot` — Khăn ướt Nano Tissue)*

## 8. Quét toàn bộ file `raw\` & tránh trùng góc quay video cũ khi làm Hook
- **Lỗi đã gặp:** Chỉ lấy mỗi file `HOOK KHĂN ƯỚT.MOV` (đứng trước rèm xám) làm nền cho cả 5 mẫu Hook — khiến góc hình bị trùng lặp, giống hệt video cũ của chủ kênh.
- **Quy tắc bắt buộc:**
  - **LUÔN quét hết tất cả các file `.MOV`/`.mp4` trong `raw\`** ngay từ Bước 1 (cả clip thân, clip flatlay, clip cận cảnh sản phẩm).
  - Khi làm lại sản phẩm đã từng có video cũ, **chủ động chọn góc quay hành động khác hẳn** (macro kéo giãn, flatlay mở nắp trên thảm kem, thử mùi trực tiếp...) — tuyệt đối không dùng lại bối cảnh/góc đứng giống video cũ.

## 9. Phong cách chữ Hook hiện đại (KHÔNG lặp lại chữ vàng viền đen thô)
- **Lỗi đã gặp:** Lặp đi lặp lại kiểu chữ vàng `#FFE44D` có viền đen dày `WebkitTextStroke` trông nặng nề, cũ kỹ ("xấu kinh điển").
- **Quy tắc bắt buộc:**
  - **Loại bỏ kiểu chữ vàng viền đen dày cũ kỹ.**
  - Đa dạng 7 mẫu Hook (tương ứng đủ 7 nhóm câu Hook chuẩn trong `prompts\hook_templates_7_groups.md`) bằng các phong cách hiện đại, sạch, tinh tế hơn:
    - **Korean Soft Dark-Glass (`korean-glass`):** Thẻ kính mờ tối dịu (`rgba(15,23,42,0.68)`, `backdropFilter: blur(16px)`), `AlexBrush` xanh băng + `Montserrat-Bold` trắng + gạch nhấn `#38BDF8`.
    - **Clean Editorial Light / Apple-style:** Chữ navy/xanh dương sạch không viền trên nền tường sáng.
    - **Magazine Frosted Glass Card:** Thẻ kính trắng mờ + `PlayfairDisplay-Black` + chip pastel.
    - **Highlight Marker (Notion-style):** Dải bo góc trắng + xanh dương nổi bật.
    - **Soft Pastel Social Proof:** Thẻ trắng hồng sạch + `ReviewCard` 5★.

## 10. Tiết chế Key Callout — CHỈ hiện chữ ở 5–6 cảnh thông tin cốt lõi
- **Lỗi đã gặp:** Gắn Key Callout lên gần như tất cả 14 cảnh (cả những cảnh hành động như mở nắp, bóc tem, lau tay, kéo vải) → người xem bị rối và có cảm giác giống phụ đề chạy suốt video.
- **Quy tắc bắt buộc:**
  - Trong 1 video ~12–15 cảnh, **CHỈ hiện Key Callout ở 5–6 cảnh thông tin cốt lõi** (Hook, thông số/kích thước, chuẩn an toàn, số lượng/ưu đãi, quà tặng, CTA).
  - Các cảnh hành động/demo trực quan **để trống sạch 100% không chữ** để hình ảnh thở thoáng và tự nhiên.

## 11. Liệt kê ĐẦY ĐỦ thông số đã nêu ở tiêu đề (vd: "4 KHÔNG" phải đủ cả 4)
- **Lỗi đã gặp:** Tiêu đề ghi **`CHUẨN 4 KHÔNG AN TOÀN`** nhưng dòng phụ chỉ viết 3 ý (thiếu mất **`Không Formaldehyde`**).
- **Quy tắc bắt buộc:**
  - Mọi thông số có con số cụ thể trong tiêu đề (vd: `4 KHÔNG`, `3 lớp`, `5 lý do`...) **bắt buộc phải liệt kê đủ đúng số lượng**, không được viết tắt hay bỏ sót.
  - Hỗ trợ `whiteSpace: "pre-line"` trong component callout (`korean-glass`) để chia 2 dòng cân đối, dễ đọc.

## 12. Tách nền nhân vật Thumbnail PHẢI nguyên vẹn (KHÔNG cắt thẳng đứng vào vai/tay)
- **Lỗi đã gặp:** Cắt bỏ phần thùng carton bên trái của `mom_raw.jpg` bằng crop dọc cứng → nhân vật bị **mất một mảng người/cánh tay thẳng đứng** trông lở dở, kỳ cục.
- **Quy tắc bắt buộc:**
  - Khi tách nền nhân vật bằng `rembg` (`bria-rmbg`), **giữ NGUYÊN CHIỀU NGANG khung hình** (hoặc crop thoáng ngoài hẳn tay/vai/sản phẩm cầm trên tay) để tạo đường cắt tự nhiên, đầy đủ như [tam-lot-san-dich_thumbnail.png](file:///E:/PROJECT NEW/VIDEO-AI/thumbnails/tam-lot-san-dich_thumbnail.png).
  - **Không bao giờ** crop sát cắt cụt thân người hay để lại đường cắt dọc thẳng băng trên Thumbnail.

## 13. Bổ sung kho SFX: luôn kiểm tra nhạc nền & ưu tiên nguồn sạch
- **Bài học rút ra:** Video tham khảo SFX trên TikTok thường **có nhạc nền (BGM) chạy xuyên suốt** đè dưới tiếng hiệu ứng — cắt trực tiếp sẽ bị dính nhạc gốc, ghép vào video mới gây rối.
- **Quy tắc bắt buộc:**
  - Luôn nghe kiểm tra video mẫu trước khi cắt. Nếu có BGM, **không cắt thẳng** mà tìm nguồn sạch miễn phí bản quyền (Freesound CC0 / Mixkit), cắt khoảng lặng đầu/cuối bằng `areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse` (tránh cắt cụt giữa tiếng foley), chuẩn hóa **`48kHz / 16-bit / stereo / -16 LUFS`**, nghe kiểm tra lại từng file trước khi đưa vào `sfx_catalog.json`.

---

> *(Bổ sung đúc kết từ dự án `co-rua-binh-sua-zaxion` — Cọ rửa bình sữa Zaxion)*

## 14. KHÔNG ghi chữ `"TEST THỰC TẾ"` trên màn hình
- **Lỗi đã gặp:** Đặt nhãn pill `"TEST THỰC TẾ"` trên Callout cảnh 4 của video cọ rửa bình sữa Zaxion — nghe pha tiếng Anh, chưa đúng gu kênh.
- **Quy tắc bắt buộc:**
  - Tuyệt đối **không dùng từ `"TEST"` / `"TEST THỰC TẾ"`** trên nhãn, Callout hay Hook.
  - Luôn dùng tiếng Việt tự nhiên: **`"THỬ NGHIỆM THỰC TẾ"`** (hoặc `"TRẢI NGHIỆM THỰC TẾ"`).

## 15. Cổng 2 (Storyboard) BẮT BUỘC gửi ít nhất 3 mẫu phong cách để chọn
- **Lỗi đã gặp:** Chỉ xuất và gửi 1 mẫu Storyboard/Callout duy nhất ở Cổng 2 khiến chủ kênh không có lựa chọn so sánh trước khi render `.mp4`.
- **Quy tắc bắt buộc:**
  - Ở **mọi dự án sau**, Cổng 2 bắt buộc gửi tối thiểu **3 mẫu phong cách Storyboard/Callout khác nhau** (vd: thẻ kính trắng mờ, thẻ kính tối Hàn Quốc, chữ thoáng không đóng hộp), đều giữ 100% màu video gốc và đồng bộ với Hook đã chốt, để chủ kênh lựa chọn rồi mới render `.mp4`.

## 16. Soi kỹ `1–2 FPS` mọi cảnh thao tác lắp ráp/mở nắp & căn SFX khớp từng 0.1 giây
- **Lỗi đã gặp (dự án `co-rua-binh-sua-zaxion`):**
  - Lấy trúng đoạn tay **loay hoay gài khớp thân cọ chưa vào** (`27.5s–34s`) chỉ vì quét thô `0.25 FPS`.
  - Cảnh 0 mở bằng hộp đã mở sẵn rồi Cảnh 1 mới cắt ngược lại lúc mở nắp, làm tiếng `unbox_box_open.wav` lệch nhịp và đầu video bị lẻ loi thiếu SFX.
- **Quy tắc bắt buộc:**
  - Mọi cảnh mở hộp, bung nắp, gài khớp, lắp ráp **PHẢI soi kỹ ở `1–2 FPS`** để chọn đúng khoảnh khắc **mượt mà nhất**, cắt bỏ hoàn toàn đoạn vướng/lúng túng.
  - Căn SFX (`unbox_box_open.wav`, `reveal_cute_pyui.wav`, `pop_bloop.wav`) khớp chính xác **từng 0.1 giây** với thời điểm bung nắp / bật hiện sản phẩm.

## 17. Không chồng/spam SFX, không phóng đôi (Double-Zoom) & chuẩn SFX Quạ HD
- **Lỗi đã gặp:**
  - Chồng 2 SFX sát nhau ở đoạn mở hộp (`unbox_box_open.wav` lúc `0.50s` và `reveal_cute_pyui.wav` lúc `0.68s`, cách nhau chỉ `0.18s`) gây nhiễu âm thanh.
  - Bật whoosh tự động trên mọi chuyển cảnh/zoom nhỏ làm rối tai, hoặc hạ SFX quá nhỏ (`0.30–0.34`) bị giọng `-13 LUFS` nuốt mất.
  - Dùng tiếng mô phỏng thô/đục (vd: tiếng mở hộp giấy carton cho hộp nhựa đẹp) thay vì âm sáng, gọn, bắt tai.
  - Ghép `transitionIn: "zoom-blur"` chung với `cameraMotion: "zoom-out-reveal"` ngay tại `3.5s` gây hiệu ứng phóng đôi/giật xấu.
- **Quy tắc bắt buộc:**
  - **Áp dụng 4 nguyên tắc Quạ HD (`@quahd`):**
    1. **Mở đầu (0–3s Hook):** Đặt **1 SFX tần số cao (sáng, sắc, gọn)** như `reveal_cute_pyui.wav`, `ding_message.wav`, `sparkle_magic.wav`, `ui_scifi_click.wav` đúng nhịp hành động đắt nhất.
    2. **Quy tắc 7 giây:** Khoảng **6–7s / 1 SFX điểm nhấn chính** (video 35–40s chỉ cần **5–6 điểm SFX chính**); khoảng cách tối thiểu giữa 2 SFX là `≥ 0.60s` (cấm `< 0.35s` gây chồng nhiễu — đã khóa cứng trong `validate_spec.py`).
    3. **"Đúng nhịp & Bắt tai" hơn "Giống thật 100%":** Chọn SFX sáng, bắt tai đúng nhịp hành động thay vì âm đục/thô.
    4. **`autoTransitionSfx` mặc định tắt (`false`):** Chỉ gắn SFX có chủ đích ở mức nghe rõ chuẩn kênh (`0.48–0.62`), hoặc bật riêng `"transitionSfx"` khi cần.
  - **Không ghép `transitionIn: "zoom-blur"` với `cameraMotion: "zoom-out-reveal"` / `"punch-in"` / `"bounce-pop"`** trên cùng 1 cảnh (đã khóa cứng trong `validate_spec.py`).
  - Giữ biên độ zoom/blur tinh tế như camera thật (`punch-in` `1.0 → 1.08`, `zoom-blur` `1.16 → 1.0`, `blur 4–6px`).

## 18. Không dùng hiệu ứng lướt (`whip-*` / `wipe-*`) giữa 2 cảnh CÙNG góc quay
- **Lỗi đã gặp (bản `co-rua-binh-sua-zaxion_upgraded.mp4` tại giây `3.5s`):** Đặt `transitionIn: "whip-left"` giữa Cảnh 0 và Cảnh 1 dù cả 2 cảnh đều là **cùng 1 nhân vật / cùng 1 góc quay** đứng mở hộp → cảm giác lướt qua màn hình rất dư thừa.
- **Quy tắc bắt buộc:**
  - Khi cắt giữa 2 đoạn của **cùng 1 góc quay / cùng bối cảnh** (jump-cut), chỉ **cắt thẳng (hard cut)** hoặc `punch-in` nhẹ — **KHÔNG** dùng `whip-left`/`whip-right`/`whip-up` hay `wipe-left`.
  - Chỉ dùng `whip-*` / `wipe-*` / `film-burn` khi chuyển sang **góc quay hoặc bối cảnh khác hẳn** (vd: Talking Head → B-roll cận cảnh sản phẩm, hoặc Demo → CTA).

---

> *(Bổ sung đúc kết từ đợt nâng cấp `quan-bau-lysava` & demo `dai-do-bung-bau`)*

## 19. CẤM nối chữ bằng dấu `·`/`•`, CẤM spam thẻ pill `topLine`, BỎ kính lúp & thẻ tích xanh kiểu AI
- **Góp ý đã chốt từ chủ kênh:**
  - Dùng dấu chấm giữa (`·`, `•`) nối 2 vế chữ (vd: `Tự bám theo góc xoay · Tự ẩn khi khuất`) nhìn rất "mùi AI", không tự nhiên.
  - Gắn thẻ pill bo tròn (`topLine`) lên đầu mỗi cảnh (vd: `TRACKING 3D BÁM ĐIỂM`, `THIẾT KẾ ĐẶC BIỆT`...) khiến màn hình nhiều thẻ, rối mắt.
  - Kính lúp zoom số (`magnifier`) từ video 1080p bị mờ hạt; thẻ ưu điểm tích xanh (`compareBadges`) nhìn giống video AI.
- **Quy tắc bắt buộc (đã khóa cứng trong `validate_spec.py`):**
  - **KHÔNG dùng `·` hoặc `•`** trong mọi chữ trên màn hình (`hook`, `callout`, `pointerCallout`) — viết 1 câu/cụm ngắn tự nhiên.
  - **Tối đa 0–2 thẻ pill `topLine` trong cả 1 video ngắn** (ưu tiên bỏ hẳn `topLine`, chỉ giữ `mainLine` + `subLine` thoáng gọn).
  - **KHÔNG dùng `magnifier` và `compareBadges`.** Ưu tiên **`pointerCallout` Motion Tracking 3D** (`scripts\track_point.py`), `colorSwatches`, `dimensionLines`, `reviewCards`.

## 20. Nhấn từ khóa đắt giá kèm SFX cho người xem tắt tiếng (`keywordPops` + `highlightWord`)
- **Mục tiêu đã chốt từ chủ kênh:** Vì kênh không chạy phụ đề đầy đủ toàn video, phải chọn lọc các từ khóa bán hàng quan trọng nhất cho bật nổi bật theo nhịp nói kèm SFX để người xem **tắt tiếng vẫn nắm bắt nội dung cực nhanh**.
- **Quy tắc bắt buộc:**
  - Mỗi video chọn **4–6 từ khóa đắt nhất** (1–4 chữ, không dấu `·`/`•`) khai báo qua `keywordPops` (`style: "clean-minimal"` ưu tiên, hoặc `"pop-bold"` / `"marker-sweep"`), canh chính xác mốc giây `atSec` từ `voice_v2.srt` và ghép kèm 1 tiếng SFX gọn (`pop_bloop`, `ding_message`, `sparkle_magic`).
  - Có thể nhấn thêm 1 từ khóa trong `callout.mainLine` bằng `callout.highlightWord`.

## 21. Gu chữ tối giản 2 font tương phản (`clean-minimal`) & Luật tối đa 1 cụm chữ / khung hình
- **Lỗi đã gặp (bản `dai-do-bung-bau_v2.mp4`):** Chồng 2–3 cụm chữ trong cùng 1 khung hình (Hook + `keywordPop`, hoặc `callout` trên đầu + 2 mũi tên 3D); chữ có hộp dày nghiêng/viền đen thô (`ribbon-kanit`); bản nháp đầu `clean-minimal` chữ hơi nhỏ và chỉ dùng 1 font nên chưa nổi bật ý chính.
- **Quy tắc bắt buộc đã chốt cho TẤT CẢ video sau:**
  - **Mỗi khung hình tối đa 1 cụm chữ duy nhất** (đã có mũi tên 3D thì tắt tiêu đề trên đầu; đang hiện Hook thì không bật thêm `keywordPop` ở dưới).
  - **40–50% thời lượng video để trống sạch không chữ** để hình ảnh thở tự nhiên.
  - **Kiểu chữ mặc định `clean-minimal`:** Chữ nền `BeVietnamPro-SemiBold` (`56px`, `#FFFFFF`, bóng mềm, không hộp/không viền đen), từ khóa chính (`highlightWord`) dùng **font display tương phản cỡ lớn**: `DelaGothicOne-Regular.ttf` (`76px`) hoặc `PlayfairDisplay-Black.ttf` (`78px`), màu `#FFE44D` kèm gạch chân mảnh `4px`.
  - **Mũi tên Tracking 3D (`minimal: true`):** 1 dòng ngắn 2–3 chữ cỡ **`34px`**, nền kính mờ `rgba(15,23,42,0.64)`, đường line `3.5px`, chấm neo `r: 8`, bám điểm bằng `scripts\track_point.py`.
  - **Nút giỏ hàng CTA (`minimal: true`):** Nền kính mờ cỡ **`32px`**, icon vàng ấm, không viền đen hoạt hình.

## 22. Công thức Gradient 3 điểm (`@quahd`), chọn màu theo nền (`@kobe.media79`), 4 Preset chuẩn & Cấm 3 font lỗi VN
- **Nguồn học:** Video `@quahd` (*Công thức phối màu TEXT thêm "bén"*) + Video `@kobe.media79` (*Trắng/vàng & chọn màu theo background*) + Thảo luận 2 vòng với Claude Opus (`nghi/claude-opus-5.6`).
- **Quy tắc bắt buộc đã code vào Remotion (`TEXT_PRESETS` + `<GradientText />` trong `SceneEffects.tsx`):**
  - **Gradient 3 điểm đi theo CUNG màu** (`linear-gradient(0deg, tối 0%, lânCận 48%, kemSáng 100%)` — sáng trên, tối dưới), **CẤM** kéo thẳng 1 màu→trắng bị xám bùn.
  - **Đổ bóng 3 lớp bằng `filter: drop-shadow(...)`**, **CẤM `textShadow` trên chữ gradient** (`background-clip: text` + `color: transparent`).
  - **Giữ `lineHeight ≥ 1.35`, `paddingTop/Bottom ≥ 8px`**, cấm `overflow: hidden` cắt dấu chồng tiếng Việt.
  - **CẤM 3 font lỗi (đã kiểm `cmap` thiếu 92 ký tự tiếng Việt):** `ArchivoBlack-Regular.ttf`, `Jost-Regular.ttf`, `Jost-SemiBold.ttf` (đã gỡ khỏi `fonts_index.json` & khóa chặn trong `validate_spec.py`).
  - **CẤM tự sáng tạo cặp font mới — CHỈ dùng đúng 17 cặp đã chốt trong `prompts\font_and_typography_guide.md`.**
  - **Xoay vòng 4 Preset (`textPreset`, khớp đúng guide):** `honey` (`Anton Regular + Inter SemiBold`), `peach` (`Kanit Black + Be Vietnam Pro Medium`), `rose` (`Playfair Display Black + Georama Regular`), `sky-pop` (`Oswald Bold + Noto Sans Regular`). **Đã loại bỏ cặp `Playfair Display + Inter` (Mẫu 6) theo góp ý chủ kênh.**

---

## 23. Quy tắc đa kênh TikTok & cấu hình kênh 2 `Tân Ròm Beo` (`pastel-pink`)
- **Nguồn cấu hình chuẩn:** `E:\PROJECT NEW\VIDEO-AI\prompts\channels_config.json` (và workspace rule tự động nạp tại `E:\PROJECT NEW\VIDEO-AI\GEMINI.md`).
- **Quy tắc bắt buộc khi bắt đầu dự án mới:** Nếu người dùng chưa nêu rõ video dành cho kênh nào, **PHẢI hỏi ngay** trước khi viết kịch bản, tạo voiceover, làm Hook hay dựng video.
- **2 kênh đã cấu hình:**
  1. **`me-bau` (Kênh 1 — Mẹ Bầu / Mẹ & Bé chính):** Xoay vòng 4 preset (`honey` / `peach` / `rose` / `sky-pop`), prompt giọng `prompts\voice_me_bim_tiktok.txt`.
  2. **`tan-rom-beo` (Kênh 2 — Tân Ròm Beo):** Chủ đề **CỐ ĐỊNH 100% màu Hồng Phấn (`textPreset: "pastel-pink"`, gradient `#E05286` → `#FF85B3` → `#FFE3F0`, hỗ trợ nhấn `#FFB3D1` / `#FFE6F1`)** xuyên suốt Hook, Key Callout, KeywordPops, đồ họa sản phẩm và Thumbnail; **BẮT BUỘC giọng NAM `Puck`** kèm prompt riêng `prompts\voice_tan_rom_beo.txt` (`--channel tan-rom-beo --voice Puck --preset tiktok`, tuyệt đối KHÔNG nhầm sang giọng nữ `Kore`).
- **Kiểm tra tự động:** `validate_spec.py` sẽ cảnh báo (`WARN`) nếu `edit_spec.json` thiếu trường `channel`, và báo lỗi (`FAIL`) nếu kênh `tan-rom-beo` dùng sai `textPreset` khác `pastel-pink`.

---

## 24. KHÔNG dùng mũi tên 3D (`pointerCallout`) cho video Vlog / Nhật ký đời sống
- **Góp ý đã chốt từ chủ kênh (dự án `nhat-ky-cua-tan/tap-01`):** Mũi tên 3D (`pointerCallout`) chỉ hợp cho video **review sản phẩm có chi tiết vật lý hoặc đồ công nghệ** cần chỉ điểm cụ thể. Với video **vlog đời sống / nhật ký hằng ngày**, gắn mũi tên 3D trông cứng và không hợp vibe.
- **Quy tắc bắt buộc:** Với vlog đời sống, **tắt hoàn toàn mũi tên 3D (`pointerCallout`)**, thay bằng **`keywordPops` nhấn nhá đúng từ khóa quan trọng trong lời thoại** + **Callout sạch** đồng bộ màu kênh. Đảm bảo đưa đủ mọi khoảnh khắc chủ kênh kể (vd: cảnh đường sáng sớm lạnh rét `img_9529.mp4`).

---

## 25. Hook ghép 4 khung (`strips-4` / `grid-2x2` / `polaroid-2x2`) trong `.mp4` BẮT BUỘC chạy VIDEO thật
- **Lỗi đã gặp (bản render đầu `nhat-ky-cua-tan-tap-01.mp4`):** Hook 4 khung dùng ảnh tĩnh `collage.frames` khiến 3.6s mở đầu bị đứng hình thay vì chuyển động.
- **Quy tắc bắt buộc:** Trong file `.mp4` xuất ra, mọi Hook ghép 4 khung BẮT BUỘC khai báo **`collage.videos`** (4 `<OffthreadVideo>` chạy đồng thời, `volume: 0`, cắt đúng đoạn đẹp nhất trong thời lượng từng clip). Chỉ dùng `collage.frames` ảnh tĩnh cho bản preview tĩnh `HookGallery` / `StoryboardPreview`.
