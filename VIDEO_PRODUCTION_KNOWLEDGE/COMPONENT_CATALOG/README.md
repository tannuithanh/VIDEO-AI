# Component Catalog — Danh Mục Component Remotion (`apps/remotion/src/`)

Đã đối chiếu trực tiếp với mã nguồn `d:\ai-remotion\apps\remotion\src\`.

| File | Vai trò & Exports chính | Ghi chú sử dụng |
| :--- | :--- | :--- |
| [Root.tsx](file:///d:/ai-remotion/apps/remotion/src/Root.tsx) | Đăng ký toàn bộ Composition & Still | Không sửa phá vỡ ID cũ |
| [types.ts](file:///d:/ai-remotion/apps/remotion/src/types.ts) | Schema `EditSpec`, `SceneCue`, `HookSpec`, `KeyCallout`, `KeywordPopSpec`, `PointerCalloutSpec`, `TextPresetName` | Hợp đồng dữ liệu chuẩn của studio |
| [TikTokVideo.tsx](file:///d:/ai-remotion/apps/remotion/src/TikTokVideo.tsx) | Engine dựng video chính (`1080×1920`, `30fps`), hỗ trợ `collage.videos`, `callout`, `keywordPops`, SFX, BGM, overlays | Render bằng `--crf=14 --jpeg-quality=95` |
| [CameraMotion.ts](file:///d:/ai-remotion/apps/remotion/src/CameraMotion.ts) | 10 `CameraMotionType` (`linear`, `punch-in`, `zoom-out-reveal`, `focus-zoom`, `pan-*`, `bounce-pop`, `breathing`) | Dùng easing CapCut-style (`EASE_OUT_EXPO`, `EASE_IN_OUT_CUBIC`) |
| [SceneTransitions.tsx](file:///d:/ai-remotion/apps/remotion/src/SceneTransitions.tsx) | `SceneTransitionWrapper` + 9 `TransitionInType` (6 overlap transitions) | Cấm double-zoom & `whip-*` cùng góc |
| [SceneEffects.tsx](file:///d:/ai-remotion/apps/remotion/src/SceneEffects.tsx) | `TEXT_PRESETS`, `GradientText`, `PrivacyBlurOverlay`, `DimensionLinesOverlay`, `PointerCalloutOverlay`, `ColorSwatchBarOverlay`, `ShoppingCartBadge`, `KeywordPopOverlay` | **`MagnifierOverlay` & `CompareBadgeOverlay` đã cấm dùng cho dự án mới** |
| [ReviewCard.tsx](file:///d:/ai-remotion/apps/remotion/src/ReviewCard.tsx) | Thẻ đánh giá khách hàng 5★ | Gom sát cụm chữ Hook (`16–24px`) |
| [StoryboardPreview.tsx](file:///d:/ai-remotion/apps/remotion/src/StoryboardPreview.tsx) | Xuất ảnh preview từng cảnh theo `--sequence` | Cổng 2 (tối thiểu 3 mẫu) |
| [HookGallery.tsx](file:///d:/ai-remotion/apps/remotion/src/HookGallery.tsx) | Xuất 7 ảnh mẫu Hook | Cổng 1 (tĩnh) |
| [HookVideoGallery.tsx](file:///d:/ai-remotion/apps/remotion/src/HookVideoGallery.tsx) | Xuất 7 video Hook chuyển động (`HookVideo01..07`, `All7HooksVideo`) | Cổng 1 (động) |
| [ThumbnailGallery.tsx](file:///d:/ai-remotion/apps/remotion/src/ThumbnailGallery.tsx) | Xuất 5 mẫu Thumbnail dự phòng khi không dùng Canva | Cổng 4 |
| [Tap02ScrapbookVideo.tsx](file:///d:/ai-remotion/apps/remotion/src/Tap02ScrapbookVideo.tsx) | Composition chuyên biệt series *Nhật Ký Của Tân* tập 2 | Kênh `tan-rom-beo` |
| [Tap02Thumbnail.tsx](file:///d:/ai-remotion/apps/remotion/src/Tap02Thumbnail.tsx) | Thumbnail Mẫu 5 Hồng Phấn Nhật Ký | Kênh `tan-rom-beo` |
