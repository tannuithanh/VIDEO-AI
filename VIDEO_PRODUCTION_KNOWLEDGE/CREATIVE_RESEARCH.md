# Quy Trình Nghiên Cứu Sáng Tạo Tự Động (Creative Research — Phase 03)

> Mục tiêu: Khi người dùng chỉ cung cấp **chủ đề video**, Agent tự động nghiên cứu Internet để thu thập **10–30 video tham khảo chất lượng cao**, phù hợp sản phẩm, đối tượng người xem và footage thực tế — tuyệt đối **không bịa URL, lượt xem hay xu hướng**.

---

## 1. Nguồn nghiên cứu ưu tiên

1. **Video ngắn (Primary):** TikTok, Instagram Reels, YouTube Shorts.
2. **Quảng cáo & thẩm mỹ cao cấp (Secondary):** YouTube, Vimeo, Behance, Pinterest, TikTok Creative Center.
3. **Trang chuyên ngành:** Thư viện quảng cáo thương hiệu mỹ phẩm/mẹ & bé, blog editing/motion design.

## 2. Chiến lược mở rộng từ khóa đa ngôn ngữ

Không tìm 1 từ khóa đơn lẻ. Với mỗi chủ đề, sinh tối thiểu **10 nhóm góc nhìn sáng tạo** bằng tiếng Việt, tiếng Anh và (nếu hợp ngành) tiếng Hàn / tiếng Nhật:

Ví dụ cho *"Review serum dưỡng da dành cho mẹ bầu"*:
1. **Product Review:** `review serum cho mẹ bầu`, `safe pregnancy skincare serum review`
2. **Beauty UGC:** `beauty UGC skincare honest review`, `mẹ bầu skincare hàng ngày`
3. **Pregnancy / Mom Niche:** `pregnancy safe skincare routine`, `dưỡng da an toàn cho bà bầu`
4. **Cinematic Product Commercial:** `cinematic skincare commercial macro`, `skincare texture b-roll`
5. **Korean Minimalist / K-Beauty:** `korean skincare aesthetic reel`, `스킨케어 루틴 릴스`
6. **Luxury Skincare Ad:** `luxury serum commercial lighting`, `high-end beauty ad editing`
7. **Aesthetic Beauty Reels:** `aesthetic beauty reels transition`, `soft pastel beauty edit`
8. **Minimalist Product Review:** `minimalist product review typography`, `clean edit review`
9. **High-Retention TikTok Editing:** `high retention tiktok skincare hook`, `tiktok beauty editing pacing`
10. **Premium Motion Graphics:** `beauty product callout motion graphics`, `clean kinetic typography skincare`

## 3. Tiêu chí chấm chọn video tham khảo (không chạy theo mỗi view)

Ưu tiên video đạt **≥ 4/5 tiêu chí**:
- **Chất lượng dựng & thẩm mỹ:** Nhịp cắt sạch, ánh sáng tốt, chữ rõ không rác.
- **Khớp định dạng & thời lượng:** 9:16 dọc, 15–60s (hoặc quảng cáo ngắn dễ chuyển thể).
- **Khớp sản phẩm & footage thực tế của chủ kênh:** Có thể tái tạo **100% bằng cảnh quay thật**, không phụ thuộc CGI/AI hay studio hàng trăm triệu.
- **Khả năng giữ chân (Retention):** Hook 0–3s rõ ràng, không mở đầu lan man.
- **Độ tin cậy nguồn:** URL công khai truy cập được, không bịa metadata.

## 4. Dữ liệu bắt buộc ghi nhận cho mỗi video tham khảo

- `url` (URL nguồn thật)
- `title` (tên video)
- `platform` (`tiktok`, `instagram-reels`, `youtube-shorts`, `youtube`, `vimeo`, `pinterest`, `behance`)
- `published_date` (nếu xác minh được, nếu không để `null`)
- `duration_sec` (nếu xác minh được)
- `views_or_engagement` (chỉ ghi khi truy cập/xác minh được, nếu không để `null`)
- `editing_style` (mô tả ngắn phong cách dựng)
- `selection_reason` (lý do chọn)
- `applicability` (áp dụng phần nào vào dự án hiện tại)
- `verified` (`true`/`false` — chỉ video đã kiểm chứng mới đánh dấu `true`)
- `actually_analyzed` (`true`/`false` — **cấm** ghi `true` nếu mới đọc tiêu đề/thumbnail)

## 5. Cách chạy script tự động

```powershell
# Tạo ma trận truy vấn + manifest nghiên cứu
python scripts/research_references.py --topic "Review serum dưỡng da dành cho mẹ bầu" --out "projects/me-bau/<slug>/research"

# Tự động tìm thêm URL YouTube/Shorts THẬT qua yt-dlp
python scripts/research_references.py --topic "Review serum dưỡng da dành cho mẹ bầu" --discover-yt --limit 20 --out "projects/me-bau/<slug>/research"
```

## 6. Nguyên tắc liêm chính & bảo mật nền tảng

- **Không vượt rào:** Nếu TikTok/Instagram yêu cầu đăng nhập, chặn bot hoặc CAPTCHA → dừng lại, ghi nhận giới hạn và chuyển sang nguồn công khai hợp pháp (YouTube Shorts, Vimeo, TikTok Creative Center, `yt-dlp` công khai).
- **Không sao chép tài sản bên thứ ba:** Chỉ học **nguyên lý, nhịp, bố cục, cách xử lý chữ & âm thanh** — tuyệt đối không bê nguyên logo, nhạc bản quyền, footage hoặc copy nguyên văn kịch bản video mẫu.
- **Phân biệt rõ "tìm thấy" và "đã phân tích":** Video tìm được từ search chỉ là *candidate*; muốn học sâu phải đưa qua `scripts/analyze_reference.py` (Phase 04).
