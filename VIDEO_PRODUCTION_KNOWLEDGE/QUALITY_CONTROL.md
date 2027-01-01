# Quy Trình Kiểm Duyệt Chất Lượng 4 Lớp (Quality Control)

> Mọi video xuất xưởng từ Autonomous Studio bắt buộc vượt qua đủ **4 lớp QA** trước khi giao cho chủ kênh.

---

## Lớp 1 — Kiểm tra tự động `edit_spec.json` (`validate_spec.py`)

```powershell
python scripts/validate_spec.py projects/<channel>/<slug>/edit_spec.json
```
Yêu cầu: **`0 FAIL`**. Script kiểm tra:
- Kênh & chủ đề màu (`tan-rom-beo` bắt buộc `pastel-pink`).
- Timeline liền mạch từ `0` đến `durationSec`, không khoảng đen/chồng cảnh.
- Tồn tại đủ file footage, voiceover, BGM, SFX và không vượt thời lượng clip gốc.
- Từ cấm (`test`, `bụng trề/trễ`, `·`, `•`), font cấm (`ArchivoBlack`, `Jost`).
- Spam `topLine` (`> 2`), khoảng cách SFX (`< 0.35s`), lỗi Double-Zoom (`zoom-blur` + zoom motion).

## Lớp 2 — Kiểm định thông số kỹ thuật (`ffprobe`)

```powershell
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,codec_name,bit_rate -of default=noprint_wrappers=1 output/<channel>/<slug>.mp4
```
Chuẩn bắt buộc:
- Độ phân giải: **`1080 × 1920`** (9:16).
- Tốc độ khung hình: **`30 fps`**.
- Codec: **`h264` + `aac`** (`yuv420p`, render `--crf=14 --jpeg-quality=95`).
- Bitrate video: **`> 12–15 Mbps`** (không bị nén mờ).
- Thời lượng khớp đúng `durationSec` (`±0.1s`).

## Lớp 3 — Visual QA trực tiếp bằng `read_file`

Trích frame tĩnh tại các điểm nhạy cảm và **mở xem bằng `read_file`**:
- Hook `0.3s`, `1.2s`, `2.5s`: chữ đủ dấu tiếng Việt, đúng Safe Zone, không che mặt, video 4 ô `grid-2x2` đều chạy động.
- Các điểm chuyển cảnh chính (kiểm tra không chớp đen, không giật lùi khi nối cùng clip).
- Cảnh `Hero` / `Product Close-up`: không dính tay che nhãn, không nhắm mắt, không chỉ tay xuống vô nghĩa.
- **3 điểm đầu–giữa–cuối** của mọi cảnh có `targetTrack` (Motion Tracking 3D): mũi tên bám đúng điểm và **tự ẩn (`v: 0`)** khi vật thể biến mất.
- Cảnh `PrivacyBlurOverlay` (nếu có): che đúng vùng, viền feather mềm.
- Cảnh CTA cuối video: nút giỏ hàng rõ, gọn, không bị UI TikTok đè.

## Lớp 4 — Audio & Chính tả QA

- Đọc lại `voice_v2.srt` kiểm tra phát âm tên sản phẩm/thương hiệu tiếng Việt.
- Kiểm tra đồng bộ chính tả giữa **lời thoại** và **text trên màn hình** (vd: `TRĨ`, tên SP).
- Không có 2 SFX chồng `< 0.35s`; BGM ở mức `0.13–0.16` không lấn giọng `-13 LUFS`; foley thật sạch ồn.
