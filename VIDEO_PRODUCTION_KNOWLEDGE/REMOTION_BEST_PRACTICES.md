# Chuẩn Lập Trình Remotion 4.x (`apps/remotion`)

> Được đối chiếu với source code thực tế tại `d:\ai-remotion\apps\remotion` (Remotion `4.0.551`, React `18.3.1`, TypeScript `5.6.0`) và nguyên lý chính thức từ Remotion Official Skills (`remotion-dev/skills`).

---

## 1. Nguyên tắc render bắt buộc

- **100% Headless:** Không khởi động Remotion Studio (port 3000) khi dựng tự động.
- **Chất lượng xuất cao:**
  ```powershell
  npx remotion render src/index.ts TikTokVideo <out.mp4> --props="<edit_spec.json>" --crf=14 --jpeg-quality=95 --concurrency=4
  ```
- **Lưu ý Windows sandbox symlink:** Nếu gặp `EPERM` do symlink trong `public/`, stage bản copy `--public-dir` không symlink rồi dọn sau khi render xong.
- **Preview theo lượt `--sequence`:** Render `HookGallery`, `StoryboardPreview`, `ThumbnailGallery` bằng `--sequence --image-format=png` trong 1 lượt để tiết kiệm thời gian.

## 2. Best practices khi viết / mở rộng component Remotion

1. **Deterministic animation:** Mọi chuyển động phải là hàm thuần của `frame = useCurrentFrame()` và `fps = useVideoConfig().fps` qua `interpolate` / `spring` — **cấm** dùng `CSS transition`, `setTimeout`, `Math.random()`.
2. **Dùng `<OffthreadVideo>` thay cho `<video>` HTML:** Đảm bảo chính xác từng frame khi render headless và đồng bộ audio.
3. **Dùng `staticFile()` cho mọi tài nguyên local:** Không hardcode đường dẫn tuyệt đối `C:\` hoặc `D:\` trong component JSX.
4. **Hàm clamp an toàn:** Luôn truyền `extrapolateLeft: "clamp", extrapolateRight: "clamp"` vào `interpolate`.
5. **Chống mất dấu tiếng Việt:** Font gradient (`<GradientText />`) phải dùng `filter: drop-shadow(...)`, `lineHeight >= 1.35`, `paddingTop/Bottom >= 8px`.
6. **Tương thích ngược tuyệt đối:** Không sửa phá vỡ props mặc định của các composition cũ (`TikTokVideo`, `StoryboardPreview`, `HookGallery`, `Tap02ScrapbookVideo`, v.v.).

## 3. Remotion Official Skills (tài liệu tham khảo khuyến nghị)

Thay vì MCP server cũ đã ngừng (retired), Remotion phát hành bộ skill chính thức tại `remotion-dev/skills` (`npx remotion skills add`): `/remotion-best-practices`, `/remotion-markup`, `/remotion-render`, `/remotion-docs`. Chỉ cài thêm khi cần nâng cấp component sâu.

## 4. Ghi nhận kỹ thuật tồn tại sẵn (Baseline Audit)

Trong `apps/remotion` hiện có 4 lỗi TypeScript cũ không chặn bundler (`Root.tsx` dòng 47/64/76 `TS2558` và `StoryboardPreview.tsx` dòng 686 `TS18048`). Giữ nguyên hiện trạng cho đến khi chủ kênh yêu cầu refactor để không làm gián đoạn các dự án đang ổn định.
