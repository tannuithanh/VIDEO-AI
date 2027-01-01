# Thư Viện Typography & Hệ Thống Chữ (Typography Library)

> Tài liệu chuẩn hóa từ `prompts/font_and_typography_guide.md`, `apps/remotion/src/SceneEffects.tsx` và các quy tắc đã duyệt. Mọi font bắt buộc **100% đủ dấu tiếng Việt**.

---

## 1. Quy tắc nền tảng & font bị cấm

- **CẤM 3 font lỗi tiếng Việt (thiếu 92 ký tự dấu):** `ArchivoBlack-Regular.ttf`, `Jost-Regular.ttf`, `Jost-SemiBold.ttf`. *(Đã khóa chặn trong `validate_spec.py`).*
- **Tối đa 2 font / 1 cụm Hook hoặc Callout:** 1 font Display nổi trội + 1 font Sans/Script bổ trợ.
- **Chống cắt dấu chồng tiếng Việt:** Luôn giữ `lineHeight >= 1.35`, `paddingTop/Bottom >= 8px`, **cấm** `overflow: hidden` sát dòng chữ.
- **Cấm dấu phân cách "mùi AI":** Không dùng `·` hoặc `•` để nối 2 vế chữ.

## 2. 5 Preset màu chữ chuẩn (`TEXT_PRESETS` trong `SceneEffects.tsx`)

| Preset | Kênh áp dụng | Gradient 3 điểm (`0% → 48% → 100%`) | Cặp Font chuẩn (Display + Base) | Nền phù hợp |
| :--- | :--- | :--- | :--- | :--- |
| **`honey`** | `me-bau` (xoay vòng) | `#A16207 → #F59E0B → #FDE9A9` | `Anton Regular` + `Inter SemiBold` | Rèm xám xanh, nền trung tính/tối |
| **`peach`** | `me-bau` (xoay vòng) | `#C22B33 → #F4735B → #FFDFC2` | `Kanit Black` + `Be Vietnam Pro Medium` | Cảnh bé, áo hồng pastel, phòng ấm |
| **`rose`** | `me-bau` (xoay vòng) | `#A61E4D → #F06595 → #FFD9E8` | `Playfair Display Black` + `Georama Regular` | Skincare, mẹ bầu nhẹ nhàng |
| **`sky-pop`** | `me-bau` (xoay vòng) | `#0B4F8A → #2E9BD6 → #D6F3FF` | `Oswald Bold` + `Noto Sans Regular` | Nổi bật trên nền tường ấm/gỗ |
| **`pastel-pink`** | **`tan-rom-beo` (CỐ ĐỊNH 100%)** | `#E05286 → #FF85B3 → #FFE3F0` | `Kanit Black` + `Be Vietnam Pro Medium` | Nhận diện cố định kênh Tân Ròm Beo |

> **Công thức vàng phẳng (Hook `grid-2x2` & Storytelling-to-Sell):** Vàng phẳng `#FFE44D` + trắng `#FFFFFF`, không viền chữ (`WebkitTextStroke`), không hộp pill, bóng 3 lớp sâu mềm `0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)`.

## 3. Công thức Gradient 3 điểm & Đổ bóng

- **Đi theo cung màu** (`linear-gradient(0deg, tối 0%, lânCận 48%, kemSáng 100%)` — sáng trên, tối dưới). **Cấm** kéo thẳng 1 màu sang trắng (bị xám bùn).
- **Cấm `textShadow` trên chữ gradient** (`background-clip: text` + `color: transparent`). Phải dùng `filter: drop-shadow(...)` 3 lớp qua component `<GradientText />`.

## 4. Phân cấp kích thước (`1080 × 1920`)

- **Hook `grid-2x2` (3 dòng so le `Kanit`):** Dòng 1 (`64px` `Kanit-Black`, căn trái) · Dòng 2 (`48px` `Kanit-ExtraBoldItalic`, căn trái) · Dòng 3 (`64px` `Kanit-Black`, căn phải).
- **Thân video `clean-minimal`:** Chữ nền trắng `46–56px` (`BeVietnamPro-Bold` / `SemiBold`), từ khóa nhấn **`76–78px`** (`~1.5–1.65×` so với chữ nền).
- **Tracking 3D (`minimal: true`):** `34px`, 1 dòng 2–3 chữ.
- **CTA giỏ hàng (`minimal: true`):** `32px`.

## 5. Chiến lược không chạy phụ đề đầy đủ

- **Không** chạy phụ đề karaoke toàn bộ lời thoại (`words: []`).
- Thay bằng: **5–6 Key Callout** ở các cảnh thông tin cốt lõi + **4–6 `keywordPops`** (1–4 chữ đắt nhất, canh mốc từ `voice_v2.srt`, kèm 1 SFX gọn) để người xem tắt tiếng vẫn hiểu trọn nội dung.

## 6. 4 Preset Motion Typography cơ bản

- **Preset A — Pop nhẹ:** Scale `90% → 105% → 100%` (`0–0.32s`, ease-out). Subtitle trễ `0.12–0.18s`. Hợp review nhanh, energy cao.
- **Preset B — Fade + Rise:** Opacity `0 → 100%`, trượt `Y +12px → 0` (`0.25s`). Hợp serif/script, skincare, storytelling.
- **Preset C — Keyword Cut:** Thay cụm chữ trên cùng trục căn, cắt thẳng hoặc fade `0.08–0.12s`. Hợp liệt kê thông số.
- **Preset D — Soft Scale:** Scale `96% → 100%` (`0.30s`). Hợp phong cách nhẹ nhàng, tinh tế.

## 7. Danh mục cặp font an toàn (chi tiết tại `prompts/font_and_typography_guide.md`)

1. `Kanit Black + Kanit ExtraBold Italic` (năng động, tốc độ, storytelling)
2. `Anton Regular + Inter SemiBold` (poster rõ nét, đáng tin — preset `honey`)
3. `Kanit Black + Be Vietnam Pro Medium` (hiện đại, cân bằng — preset `peach`/`pastel-pink`)
4. `Playfair Display Black + Georama Regular` (editorial sang trọng — preset `rose`)
5. `Dela Gothic One + Kanit Black` (siêu dày bản rộng, gây sốc)
6. `Italianno Regular + Playfair Display Bold` (lãng mạn, mỹ phẩm cao cấp)
7. `Georama + Italianno/Carattere` (lifestyle tối giản)
8. `Carattere Regular + Anton Regular` (tương phản cứng–mềm, mẹ & bé)
9. `Bangers + Prata Regular` (hài hước, giải trí)
10. `Dancing Script + Dela Gothic One` (sạch chữ, podcast review)
11. `AlexBrush Regular + Be Vietnam Pro SemiBold/Black` (talking head)
12. `Be Vietnam Pro Bold + Be Vietnam Pro Regular` (tối giản hiện đại)
13. `Oswald Bold + Noto Sans Regular` (thương mại, affiliate — preset `sky-pop`)
*(Không dùng `Playfair Display Bold + Inter Regular` — đã loại bỏ theo yêu cầu chủ kênh).*
