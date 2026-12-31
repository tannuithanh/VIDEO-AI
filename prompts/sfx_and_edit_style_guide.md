# Tài Liệu Chuẩn: Kho SFX & Phong Cách Edit Video Ngắn (9:16)

Tài liệu được phân tích trực tiếp từ **7 video mẫu** do người dùng cung cấp:
- **3 Facebook Reels (mẫu âm thanh SFX sạch):** `fb1`, `fb2`, `fb3`
- **4 TikTok (phong cách edit mục tiêu — kênh Mike Like Design):** `tt1`, `tt2`, `tt3`, `tt4`

---

## PHẦN 1: BẢNG PHÂN TÍCH SFX TỪ 3 FACEBOOK REELS

> [!TIP]
> Cả 3 video Facebook đều **không có giọng nói và không có nhạc nền đè lên** — hoàn toàn **đủ sạch để cắt trực tiếp bằng `FFmpeg`** lưu vào `E:\PROJECT NEW\VIDEO-AI\assets\sfx\`, sau đó chuẩn hóa âm lượng và đánh nhãn trong `sfx_catalog.json`.

### FB1 — Viral Sound Effects (15s)
| Mốc thời gian | Tên gốc | Đặc trưng âm thanh | Thời điểm nên dùng | Mức độ hợp review mẹ & bé |
| :--- | :--- | :--- | :--- | :--- |
| `00:00–00:01` | **BLOOP** | Tiếng pop tròn cao, dễ thương | Bật sticker, icon, bong bóng chữ | Rất hợp |
| `00:01–00:02` | **FILM BURN** | Tiếng lạch cạch/xé phim ngắn | Chuyển cảnh nhanh, cắt clip B-roll | Hợp |
| `00:02–00:03` | **MESSAGE** | Tiếng chuông "ting" trong trẻo | Hiện thông báo, nhấn ý hay / mẹo nhỏ | Rất hợp |
| `00:03–00:04` | **BUTTON 1** | Tiếng click/pop mềm kiểu UI | Bật thẻ thông tin, tick xanh, nút bấm | Rất hợp |
| `00:04–00:07` | **DEEP WHOOSH** | Tiếng vút trầm dày, mượt | Mở hook, chuyển phần lớn (A-roll ↔ B-roll) | Hợp (giảm nhẹ dB) |
| `00:07–00:08` | **BUTTON 3** | Tiếng click/pop gọn sắc | Hiện chữ từng ý trong danh sách | Rất hợp |
| `00:08–00:09` | **BUTTON 2** | Tiếng tách cơ học nhẹ | Chuyển tab, chọn mục, hiện card | Rất hợp |
| `00:09–00:10` | **SLICE** | Tiếng vút kim loại sắc | Cắt cảnh mạnh, xoá hiểu lầm | Dùng tiết chế |
| `00:10–00:14` | **MAGIC SPARKLE** | Tiếng lấp lánh phép thuật | Khen sản phẩm "chân ái", hiệu quả bất ngờ | Rất hợp |

### FB2 — Premium Sound Effects (15s)
| Mốc thời gian | Tên gốc | Đặc trưng âm thanh | Thời điểm nên dùng | Mức độ hợp review mẹ & bé |
| :--- | :--- | :--- | :--- | :--- |
| `00:00–00:02` | **Gear** | Tiếng bánh răng/lách cách cơ khí | Hiện quy trình, sơ đồ, thông số | Hợp (video hướng dẫn/workflow) |
| `00:02–00:05` | **Vibrating Low End** | Tiếng rền trầm nhẹ tạo tension | Nêu vấn đề, nỗi lo, sai lầm cần tránh | Dùng tiết chế |
| `00:05–00:07` | **Sci Fi CLICK** | Tiếng click tinh thể cao, hiện đại | Hiện thẻ số liệu, highlight điểm mới | Hợp |
| `00:07–00:10` | **Cinematic Reverse** | Tiếng riser hút ngược vào trong | Dồn cảm xúc 1–2s ngay trước lúc reveal | Rất hợp |
| `00:10–00:12` | **Sci Fi Games** | Tiếng UI game ngắn, tươi | Bật badge "Mẹo hay", điểm cộng, CTA | Rất hợp |
| `00:12–00:14` | **Impact Dark** | Tiếng boom trầm sâu | Nhấn cú chốt mạnh / con số lớn | Dùng tiết chế (giảm dB) |

### FB3 — Clicks Part 5 (15s)
| Mốc thời gian | Tên gốc | Đặc trưng âm thanh | Thời điểm nên dùng |
| :--- | :--- | :--- | :--- |
| `00:00–00:01` | **Click #21** | Tiếng click lướt nhanh | Chuyển từ/cụm chữ nhanh, pop nhẹ |
| `00:02–00:03` | **Click #22** | Tiếng tap gỗ nhỏ gọn | Nhấn từng ý trong danh sách |
| `00:04–00:05` | **Click #23** | Tiếng click/pop đôi | Hiện 2 vật thể/thẻ liên tiếp |
| `00:05–00:07` | **Click #24** | Tiếng click tròn có độ vang | Nổi bật card/nút quan trọng |
| `00:07–00:09` | **Click #25** | Tiếng gõ/click liên hoàn nhỏ | Hiệu ứng gõ chữ, hiện checklist từng dòng |
| `00:10–00:15` | **Demo Whoosh + Typewriter** | Kết hợp vút chuyển cảnh + click chữ | Chuyển sang màn CTA cuối video |

### TikTok Unbox SFX (Ref: `@tharokhuidoxinh1` — 9 hiệu ứng unbox, nguồn sạch Freesound CC0)
> Lưu ý: Video TikTok gốc có nhạc nền đè lên nên **8 âm thanh chưa có** đã được tải từ nguồn sạch **Freesound CC0** (không nhạc nền, chuẩn `48kHz / 16-bit / stereo`). Mục #6 (`Gyoui` — lấy sản phẩm ra khỏi hộp) trùng công dụng với `pop_bloop.wav` / `ui_game_pop.wav` nên không thêm trùng.

| File trong kho | Thời lượng | Tham chiếu CapCut | Thời điểm nên dùng | Mức độ hợp review mẹ & bé |
| :--- | :--- | :--- | :--- | :--- |
| `unbox_plastic_tear.wav` | `0.67s` | *The sound of messing u...* | Xé bọc nilon, mở gói sản phẩm mới | Rất hợp |
| `unbox_cut_box.wav` | `0.49s` | *Open the box.(1243309)* | Rọc thùng carton, khui bọc hàng | Rất hợp |
| `unbox_peel_tape.wav` | `1.78s` | *Open the medicine ...* | Bóc tem dính, lột băng keo niêm phong | Rất hợp |
| `unbox_plastic_slide.wav` | `1.60s` | *The sound of messing up plastic* | Rút / lấy sản phẩm ra khỏi túi nilon | Rất hợp |
| `unbox_box_open.wav` | `0.55s` | *Paper box opening and ...* | Mở nắp hộp giấy, hộp mỹ phẩm/đồ bé | Rất hợp |
| `unbox_zip_open.wav` | `1.26s` | *Plastic tray 10(1205178)* | Kéo mở túi zip, gói khăn ướt có nắp/zip | Rất hợp |
| `reveal_cute_pyui.wav` | `0.34s` | *Cute system Pyui* | Khoe sản phẩm (show product), bật ảnh đẹp | Rất hợp |
| `fx_liquid_bubble.wav` | `0.54s` | *Bubble bubbly foam 01* | Lấy sản phẩm dạng lỏng, bọt, sữa tắm, gel | Rất hợp |

### FB4 — Premium UI & Glitch SFX (10 âm mới, nguồn sạch 100%)
> *(Đã bỏ qua 2 âm trùng công dụng: `Reverb Hit` ≈ `impact_dark.wav` và `Gears` ≈ `ui_gear.wav`.)*

| File trong kho | Tên gốc | Phân loại | Thời điểm nên dùng | Mức độ hợp review mẹ & bé |
| :--- | :--- | :--- | :--- | :--- |
| `ui_switch_snap.wav` | **Switch** | `ui` | Bật/tắt chế độ, bấm nút chuyển góc, đóng/mở khóa chốt sản phẩm | Rất hợp |
| `fx_zap_pop.wav` | **Zap** | `pop` | Jump-cut năng động, bật nhanh chi tiết / đổi trạng thái sản phẩm | Rất hợp |
| `ui_data_loading.wav` | **Data Loading** | `ui` | Đếm thông số kỹ thuật, liệt kê nhanh công dụng, kiểm nghiệm thành phần (high-pitch) | Hợp |
| `transition_glitch_shimmer.wav` | **Glitch Transition** | `transition` | Chuyển cảnh bất ngờ hoặc so sánh công nghệ/chất liệu mới (high-pitch sáng) | Hợp |
| `ui_open_chime.wav` | **Open UI** | `highlight` | Mở đầu Hook, bật thẻ thông tin, mở hộp/khoe sản phẩm sáng dễ thương | Cực hợp |
| `ui_success_chime.wav` | **Success UI** | `highlight` | Xác nhận đạt chuẩn an toàn ("4 KHÔNG", "Đủ 6 món"), tick xanh, chốt đơn CTA | Cực hợp |
| `fx_negative_glitch_1.wav` | **Negative Glitch 1** | `tension` | Cảnh báo sai lầm mẹ bầu/mẹ bỉm hay gặp, dấu gạch chéo đỏ | Rất hợp |
| `fx_negative_glitch_2.wav` | **Negative Glitch 2** | `tension` | Bác bỏ hiểu lầm nhanh, cảnh báo lỗi nhỏ / điểm trừ đồ cũ | Rất hợp |
| `fx_negative_glitch_3.wav` | **Negative Glitch 3** | `tension` | Nêu nỗi đau lớn / tình huống bất tiện (giỏ lộn xộn, đồ cũ nhanh hỏng) | Hợp |
| `fx_macbook_typing.wav` | **Macbook Keyboard** | `click` | Hiệu ứng gõ chữ, hiện bình luận/review 5 sao, liệt kê checklist từng dòng | Rất hợp |

### TikTok `@editwithmim` — Cặp đôi Chuyển cảnh ↔ SFX (7 âm mới, nguồn sạch 100%)
> **Quy tắc đặt âm chuyển cảnh:** Luôn đặt thanh SFX **ôm vắt ngang đường cắt** (bắt đầu **trước điểm chuyển cảnh ~0.10s**) để đỉnh âm rơi đúng khoảnh khắc đổi hình.

| File trong kho | Tên gốc | Cặp chuyển cảnh / hiệu ứng | Thời điểm nên dùng | Mức độ hợp review mẹ & bé |
| :--- | :--- | :--- | :--- | :--- |
| `whoosh_swish_clean.wav` | **swish_whoosh (large)** | `whip-left` / `whip-right` / `whip-up` & mở màn `0.0s` | Tiếng vút gió trung-cao thoáng tai, mượt hơn hẳn `whoosh_deep` | Cực hợp |
| `whoosh_movie_flash.wav` | **Whoosh movie 6** | `flash-white` / `film-burn` | Chói sáng chuyển đoạn lớn (A-roll ↔ B-roll, Hook → Demo) | Rất hợp |
| `fx_double_take_whoosh.wav` | **Double take** | `whip-right` / `whip-left` vui tai | Đẩy cảnh sang trái/phải có độ nảy năng động | Rất hợp |
| `fx_paper_tear.wav` | **Tear the paper 02** | Xé giấy / Reveal | Bóc hộp giấy, chuyển cảnh Before → After | Rất hợp |
| `fx_money_kaching.wav` | **Money Chakin** | Báo giá / Ưu đãi / CTA | Hiện giá hời, combo, quà tặng, chốt đơn giỏ hàng góc trái | Cực hợp |
| `fx_pop_card_flip.wav` | **Hupong!_Attack sound** | Lật thẻ / Pop đôi | Bật liên tiếp thẻ review 5★, icon dễ thương | Rất hợp |
| `ui_beep_tv.wav` | **Printer 02-08 (Beep)** | Chuyển TV / Thông số | Chuyển sang bảng thông số kỹ thuật / cảnh báo điện tử | Hợp |

---

## PHẦN 2: PHÂN TÍCH PHONG CÁCH EDIT & CÁCH DÙNG SFX (4 VIDEO TIKTOK)

### Đặc trưng chung của phong cách **Mike Like Design**
1. **Nhịp hình (Pacing) rất sạch & hiện đại:**
   - **0–3s (Hook):** Vào thẳng mặt nói (Talking Head) hoặc cảnh demo trực diện + **2–3 thẻ/ảnh mẫu pop lên hai bên** hoặc **tiêu đề chữ phối 2 font** (1 serif/sans đậm + 1 script nghiêng màu nhấn).
   - **Giữa video:** Luân phiên liên tục giữa **A-roll full màn** ↔ **A-roll thu nhỏ bo góc ở dưới + card/UI minh họa ở nửa trên** trên **nền kem ấm/gradient sạch** (gần như không có frame chết > 3–4s).
   - **Bố cục an toàn & sạch:** Nền kem/beige hoặc cam nâu mờ, thẻ kính mờ bo góc tròn (`rounded card`), bóng đổ rất nhẹ, icon phẳng + badge đánh số (`01`, `02`, `03`).
2. **Cách phối chữ & Motion Typography (khớp với tài liệu Font chuẩn):**
   - **TT1 & TT3 (Chuyên nghiệp, hướng dẫn):** Phối **Sans/Serif đậm** + **Script/Italic nghiêng có màu nhấn** (cam đất / xanh dương dịu). Phụ đề đặt gọn, không viền đen dày, keytext phóng to nổi bật theo cụm.
   - **TT2 (Vision Board / Aesthetic nhẹ nhàng):** Chữ trắng + vàng kem nhẹ kèm sparkle nhỏ (`*`), **chuyển động Soft Scale / Fade + Rise**, tôn trọn vẻ đẹp màn hình sản phẩm.
   - **TT4 (Năng động, dễ thương, review sản phẩm):** Bong bóng chat bo tròn pastel + **sticker mèo/sao/hoa/tim**, chữ có nền highlight mềm màu vàng kem/hồng pastel, **Pop nhẹ** đúng theo nhịp tay và giọng nói.
3. **Cách lồng SFX theo từng khoảnh khắc:**
   - **Đầu video / Hook (0–3s):** `whoosh` mềm + `pop/bloop` khi ảnh/thẻ mẫu bật lên.
   - **Mỗi khi card/ảnh/sticker mới xuất hiện:** `bloop` / `button` / `click` ngắn, âm lượng **nhẹ** để không lấn giọng nói (dưới giọng khoảng `-12dB` đến `-18dB`).
   - **Mỗi khi chuyển cảnh lớn (A-roll ↔ B-roll hoặc đổi bước `01 → 02 → 03`):** `whoosh` nhẹ hoặc `film burn` ngắn.
   - **Khi hiện thông số / checklist / sơ đồ (TT1, TT3):** `click` liên hoàn (`Click #22/#25`) hoặc `gear`/`sci-fi click` rất mảnh.
   - **Khi khen ưu đãi / khoe điểm "quá hời!" / "chân ái" (TT4):** `magic sparkle` + `message ting` + hiệu ứng burst/tia sáng ngắn.
   - **Nhạc nền (BGM):** Nhạc lo-fi / pop nhẹ không lời (hoặc rất nhỏ), giữ nền ấm và nhịp đều để giọng nói luôn là trung tâm.

---

## PHẦN 3: QUY TẮC ÁP DỤNG CHO HỆ THỐNG `E:\PROJECT NEW\VIDEO-AI`

### Bộ SFX cốt lõi nên trích xuất ngay vào `E:\PROJECT NEW\VIDEO-AI\assets\sfx\`
Đề xuất cắt từ 3 video FB (đã kiểm chứng sạch) thành các file đặt tên **theo công dụng** + lưu vào `sfx_catalog.json`:
1. `pop_bloop.wav` *(từ FB1 — BLOOP)* → Bật sticker, icon, bong bóng chat
2. `transition_film_burn.wav` *(từ FB1 — FILM BURN)* → Cắt nhanh B-roll
3. `ding_message.wav` *(từ FB1 — MESSAGE)* → Nhấn mẹo hay, ưu điểm, lưu ý
4. `ui_button_soft.wav` *(từ FB1 — BUTTON 1)* → Hiện thẻ thông tin, tick xanh
5. `whoosh_deep.wav` *(từ FB1 — DEEP WHOOSH)* → Chuyển cảnh lớn, mở đầu hook
6. `ui_button_crisp.wav` *(từ FB1 — BUTTON 3)* → Hiện gạch đầu dòng, so sánh
7. `ui_button_mech.wav` *(từ FB1 — BUTTON 2)* → Chuyển tab/mục nhỏ
8. `transition_slice.wav` *(từ FB1 — SLICE)* → Chém chữ, chuyển cảnh mạnh
9. `sparkle_magic.wav` *(từ FB1 — MAGIC SPARKLE)* → Khen sản phẩm "chân ái", ưu đãi
10. `ui_gear.wav` *(từ FB2 — Gear)* → Hiện quy trình, thành phần, cơ chế
11. `tension_low_end.wav` *(từ FB2 — Vibrating Low End)* → Nhấn vấn đề / nỗi lo
12. `ui_scifi_click.wav` *(từ FB2 — Sci Fi CLICK)* → Hiện con số, nhãn nổi bật
13. `riser_reverse.wav` *(từ FB2 — Cinematic Reverse)* → Hút cảm xúc trước câu reveal
14. `ui_game_pop.wav` *(từ FB2 — Sci Fi Games)* → Badge điểm cộng / CTA
15. `impact_dark.wav` *(từ FB2 — Impact Dark)* → Cú chốt mạnh cuối câu quan trọng
16. `click_21.wav` → `click_25.wav` *(từ FB3 — Clicks Part 5)* → Đa dạng tiếng click chữ, checklist, pop liên hoàn
17. `unbox_plastic_tear.wav`, `unbox_cut_box.wav`, `unbox_peel_tape.wav`, `unbox_plastic_slide.wav`, `unbox_box_open.wav`, `unbox_zip_open.wav`, `reveal_cute_pyui.wav`, `fx_liquid_bubble.wav` *(nguồn sạch Freesound CC0, ref TikTok `@tharokhuidoxinh1`)* → Bộ âm thanh foley unbox, xé bọc, mở hộp/zip, show sản phẩm dễ thương & bọt/dạng lỏng

### Quy tắc vàng khi AI tự chèn SFX vào video
- **4 Nguyên tắc SFX (đúc kết từ Quạ HD `@quahd`):**
  1. **Mở đầu (0–3s Hook) có lực ngay frame đầu:** Mở màn tại `0.0s` luôn đặt **1 tiếng vút vào gọn** (`whoosh_zoom.wav`, `volume: 0.55–0.58`) để kéo nhịp, sau đó cách `≥ 0.60s` mới đặt **1 SFX tần số cao (High Pitch — sáng, sắc, gọn)** như `reveal_cute_pyui.wav`, `ding_message.wav`, `sparkle_magic.wav`, `ui_scifi_click.wav` đúng nhịp hành động đắt nhất — không dùng âm trầm đục làm mở đầu và không chồng 2 tiếng sát nhau.
  2. **Quy tắc 7 giây (Chống nhức đầu):** Khoảng **6–7 giây mới đặt 1 SFX điểm nhấn chính** (video 35–40s chỉ cần **5–6 điểm SFX chính** xen kẽ tinh tế, cấm spam liên tục).
  3. **Ưu tiên "Đúng nhịp & Bắt tai" hơn "Giống thật 100%":** SFX sinh ra để tạo cảm giác cuốn hút; cảnh nào tiếng foley gốc của camera đã hay thì dùng tiếng camera (`footageVolume`), còn SFX chèn thêm hãy chọn tiếng sáng, gọn, bắt tai đúng nhịp thay vì tiếng mô phỏng thô/đục (vd: tiếng hộp giấy carton đặt vào hộp nhựa đẹp).
  4. **Không bật Auto-SFX rải đều mọi chuyển cảnh:** `autoTransitionSfx` mặc định tắt (`false`). Chỉ gắn SFX có chủ đích trong mảng `sfx` (mức `0.48–0.62`) hoặc chỉ định riêng `"transitionSfx": "<file.wav>"` cho từng cảnh đặc biệt.
- **Không spam:** Chỉ chèn SFX khi có **chuyển động thị giác thật** (card bật, sticker hiện, đổi cảnh, đổi bước, nhấn từ khóa).
- **Âm lượng chuẩn:** Giọng nói luôn `-13 LUFS` đến `-14 LUFS`; SFX trong Remotion giữ ở mức **`volume: 0.48–0.62`** để nghe rõ sống động dưới giọng đọc.
- **Đúng cá tính kênh:** Video **mẹ & bé / đời sống** ưu tiên nhóm âm ấm & sáng dễ thương (`reveal_cute_pyui`, `pop_bloop`, `ding_message`, `sparkle_magic`, `ui_button_soft`, `ui_scifi_click`) — hạn chế lạm dụng `impact_dark` và `transition_slice`.


---

## PHẦN 4: QUY TẮC BẮT BUỘC CỦA KÊNH (ĐÃ CHỐT VỚI CHỦ KÊNH)

1. **Giữ nguyên 100% màu video gốc:** TUYỆT ĐỐI KHÔNG phủ lớp scrim tối toàn màn hình, KHÔNG chỉnh màu/filter làm thay đổi tone da hay màu áo/nền của footage gốc. Chỉ dùng `textShadow` gọn phía sau chữ để chữ rõ nét.
2. **KHÔNG chạy phụ đề đầy đủ:** Không chèn dòng phụ đề karaoke chạy toàn bộ lời thoại. Chỉ hiển thị **Key Callout Typography lớn, sạch, không đóng hộp pill nhỏ** cho những ý chính quan trọng nhất (dùng cặp font chuẩn `Anton` + `Carattere` / `Be Vietnam Pro Black`).
3. **Giọng đọc năng lượng, nhịp review bán hàng rõ ràng:** Ưu tiên giọng nữ sáng rõ (`Kore`), cắt khoảng lặng dài (`silenceremove`), tốc độ tự nhiên dễ nghe (`atempo=1.04` — không quá nhanh), chuẩn hóa âm lượng `-13 LUFS`.
4. **SFX rõ ràng & sống động:** Nhóm tiếng *click / pop / button / ding / sparkle / whoosh* đặt ở mức nghe rõ ràng (`volume: 0.48–0.65` trong Remotion), xuất hiện đúng mỗi nhịp chuyển cảnh và bật từ khóa. Giữ nhạc nền (BGM) ở mức **`volume: 0.13–0.16` (mặc định `0.14`)** để nghe rõ êm dịu dưới giọng đọc (chọn đúng mood trong 5 bài ở `assets\bgm\bgm_catalog.json`, không để `0.07` quá nhỏ).
5. **Dùng đúng từ ngữ:** Luôn dùng **`bụng bị trì xuống`** (không dùng `trề` hay `trễ`).
6. **KHÔNG chạy Remotion Studio (port 3000) — luôn gửi Storyboard & Timeline bằng hình ảnh để duyệt trước khi render:** Trước khi xuất bất kỳ video `.mp4` nào, luôn render nhanh ảnh xem trước từng cảnh (có đầy đủ chữ, sticker, bố cục thật) kèm bảng timeline (mốc giây, lời thoại, text, sticker, SFX) để chủ kênh duyệt và góp ý trước.
7. **Nhịp cắt nhanh (2.0s–4.0s/cảnh) — cấm shot thao tác chậm > 4s:** Không bao giờ giữ 1 shot chậm kéo dài 5–7s chỉ để bỏ 1 món đồ hay xếp khăn. Tách thành nhiều cú cắt ngắn (`2.0s–4.0s`) và dùng `playbackRate` (`1.4x–2.0x`) cho các cảnh đóng gói/chuẩn bị để video luôn cuốn và giữ chân người xem.
