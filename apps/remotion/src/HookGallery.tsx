import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GradientText, TEXT_PRESETS } from "./SceneEffects";
import type { TextPresetName } from "./types";

const FONT_FILES = [
  "AlexBrush-Regular.ttf",
  "Anton-Regular.ttf",
  "BeVietnamPro-Black.ttf",
  "BeVietnamPro-Medium.ttf",
  "Carattere-Regular.ttf",
  "DancingScript-Bold.ttf",
  "DelaGothicOne-Regular.ttf",
  "Georama-Regular.ttf",
  "GreatVibes-Regular.ttf",
  "Inter-Regular.ttf",
  "Italianno-Regular.ttf",
  "Kanit-Black.ttf",
  "Kanit-ExtraBoldItalic.ttf",
  "Montserrat-Bold.ttf",
  "NotoSans-Regular.ttf",
  "Oswald-Bold.ttf",
  "PlayfairDisplay-Black.ttf",
  "PlayfairDisplay-Bold.ttf",
];

function ff(file: string): string {
  return `hgl_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

type GridLayoutType = "single" | "grid-2x2" | "strips-4" | "polaroid-2x2";

interface HookSlideSpec {
  badge: string;
  singleFrame?: string;
  gridFrames?: [string, string, string, string];
  gridPositions?: [string, string, string, string];
  gridLayout: GridLayoutType;
  preset: TextPresetName;
  line1: string;
  line1Font: string;
  line1Size: number;
  line2: string;
  line2Font: string;
  line2Size: number;
  top: number;
}

const SLIDES: HookSlideSpec[] = [
  {
    badge: "Mẫu 1/7  |  Nhóm 1: Giật mình  |  Rose  |  Carattere + Anton Regular",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f1_stairs_smile.jpg",
    gridLayout: "single",
    preset: "rose",
    line1: "Sao giờ em mới biết",
    line1Font: "Carattere-Regular.ttf",
    line1Size: 86,
    line2: "ĐAI BẦU NHẸ BỤNG NÀY?!",
    line2Font: "Anton-Regular.ttf",
    line2Size: 78,
    top: 215,
  },
  {
    badge: "Mẫu 2/7  |  Nhóm 2: Đánh nỗi đau  |  Peach  |  Be Vietnam Pro + Kanit Black",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f2_side_bump.jpg",
    gridLayout: "single",
    preset: "peach",
    line1: "Bụng bị trì xuống, đau lưng?",
    line1Font: "BeVietnamPro-Medium.ttf",
    line1Size: 46,
    line2: "ĐEO NGAY EM ĐAI NÀY!",
    line2Font: "Kanit-Black.ttf",
    line2Size: 64,
    top: 235,
  },
  {
    badge: "Mẫu 3/7  |  Nhóm 3: Đời sống  |  Rose  |  Dancing Script + Dela Gothic One",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f3_stairs_walk.jpg",
    gridLayout: "single",
    preset: "rose",
    line1: "Bầu tháng cuối đi vẫn nhẹ tênh",
    line1Font: "DancingScript-Bold.ttf",
    line1Size: 70,
    line2: "NHỜ TRỢ THỦ NÀY ĐÂY!",
    line2Font: "DelaGothicOne-Regular.ttf",
    line2Size: 50,
    top: 1290,
  },
  {
    badge: "Mẫu 4/7  |  Nhóm 4: Review thực tế  |  Sky Pop  |  Noto Sans + Oswald Bold",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f4_lycra_stretch.jpg",
    gridLayout: "single",
    preset: "sky-pop",
    line1: "Đai bầu Peewees có đáng mua?",
    line1Font: "NotoSans-Regular.ttf",
    line1Size: 46,
    line2: "TRẢI NGHIỆM THỰC TẾ ĐÂY!",
    line2Font: "Oswald-Bold.ttf",
    line2Size: 70,
    top: 1180,
  },
  {
    badge: "Mẫu 5/7  |  Nhóm 5: Deal hời  |  Peach  |  Kanit ExtraBold Italic + Black",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f5_extension_piece.jpg",
    gridLayout: "single",
    preset: "peach",
    line1: "Tặng kèm miếng nối tăng size",
    line1Font: "Kanit-ExtraBoldItalic.ttf",
    line1Size: 48,
    line2: "DÙNG TRỌN THAI KỲ QUÁ HỜI!",
    line2Font: "Kanit-Black.ttf",
    line2Size: 58,
    top: 1280,
  },
  {
    badge: "Mẫu 6/7  |  Nhóm 6: Giải pháp  |  Rose  |  Georama + Playfair Display Black",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f6_back_logo.jpg",
    gridLayout: "single",
    preset: "rose",
    line1: "Giải pháp nhỏ cho mẹ bầu lớn",
    line1Font: "Georama-Regular.ttf",
    line1Size: 46,
    line2: "ĐỠ BỤNG, GIẢM ĐAU LƯNG",
    line2Font: "PlayfairDisplay-Black.ttf",
    line2Size: 58,
    top: 230,
  },
  {
    badge: "Mẫu 7/7  |  Nhóm 7: Cấp bách  |  Rose  |  AlexBrush + Be Vietnam Pro Black",
    singleFrame: "projects/me-bau/dai-bau-peewees/hook_frames/f7_chair_reading.jpg",
    gridLayout: "single",
    preset: "rose",
    line1: "Ước gì biết sớm hơn",
    line1Font: "AlexBrush-Regular.ttf",
    line1Size: 86,
    line2: "CHÂN ÁI CHO MẸ BẦU!",
    line2Font: "BeVietnamPro-Black.ttf",
    line2Size: 56,
    top: 225,
  },
];

export const HookGallery: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, Math.min(SLIDES.length - 1, frame));
  const slide = SLIDES[idx];
  const preset = TEXT_PRESETS[slide.preset];

  const fontFaceCss = useMemo(
    () =>
      FONT_FILES.map(
        (f) => `
@font-face {
  font-family: '${ff(f)}';
  src: url('${staticFile(`assets/fonts/${f}`)}') format('truetype');
  font-display: block;
}`
      ).join("\n"),
    []
  );

  const renderGrid = () => {
    if (slide.gridLayout === "single" && slide.singleFrame) {
      return (
        <div style={{ position: "absolute", inset: 0 }}>
          <Img
            src={staticFile(slide.singleFrame)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      );
    }

    const frames = slide.gridFrames ?? [
      slide.singleFrame ?? "",
      slide.singleFrame ?? "",
      slide.singleFrame ?? "",
      slide.singleFrame ?? "",
    ];
    const positions = slide.gridPositions ?? ["50% 50%", "50% 50%", "50% 50%", "50% 50%"];
    if (slide.gridLayout === "strips-4") {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFFFFF",
            display: "grid",
            gridTemplateColumns: "1fr",
            gridTemplateRows: "repeat(4, 1fr)",
            gap: 6,
          }}
        >
          {frames.map((src, i) => (
            <div key={i} style={{ overflow: "hidden", width: "100%", height: "100%" }}>
              <Img
                src={staticFile(src)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: positions[i],
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    if (slide.gridLayout === "polaroid-2x2") {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: slide.preset === "pastel-pink" ? "#FFF5F9" : "#FFFDF9",
            padding: "210px 28px 180px 28px",
            boxSizing: "border-box",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 18,
          }}
        >
          {frames.map((src, i) => (
            <div
              key={i}
              style={{
                overflow: "hidden",
                width: "100%",
                height: "100%",
                borderRadius: 24,
                boxShadow: "0 10px 26px rgba(0,0,0,0.12)",
                backgroundColor: "#F5F5F4",
              }}
            >
              <Img
                src={staticFile(src)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: positions[i],
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    // Default: grid-2x2 full bleed
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#FFFFFF",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 8,
        }}
      >
        {frames.map((src, i) => (
          <div key={i} style={{ overflow: "hidden", width: "100%", height: "100%" }}>
            <Img
              src={staticFile(src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: positions[i],
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      <style>{fontFaceCss}</style>

      {/* 4-frame vlog layout — 100% original video color, ZERO full-screen dark scrim */}
      {renderGrid()}

      {/* Discreet selection badge at top for Gate 1 review only */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 24,
          right: 24,
          display: "flex",
          justifyContent: "center",
          zIndex: 10,
        }}
      >
        <div
          style={{
            padding: "8px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(15,23,42,0.74)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.28)",
            color: "#FFFFFF",
            fontFamily: ff("Inter-Regular.ttf"),
            fontSize: 19,
            letterSpacing: 0.2,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 20px rgba(0,0,0,0.28)",
          }}
        >
          {slide.badge}
        </div>
      </div>

      {/* Exact guide font pair + 3-stop gradient + 3-layer drop-shadow (localized soft glow only, no full-screen scrim) */}
      <div
        style={{
          position: "absolute",
          top: slide.top,
          left: 72,
          right: 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 8,
          filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.45))",
        }}
      >
        <div
          style={{
            fontFamily: ff(slide.line1Font),
            fontSize: slide.line1Size,
            lineHeight: 1.32,
            color: "#FFFFFF",
            textShadow: `${preset.baseShadow}, 0 4px 18px rgba(0,0,0,0.58)`,
            whiteSpace: "nowrap",
          }}
        >
          {slide.line1}
        </div>
        <div style={{ marginTop: 2 }}>
          <GradientText
            stops={preset.stops}
            shadow={preset.shadow}
            style={{
              fontFamily: ff(slide.line2Font),
              fontSize: slide.line2Size,
              whiteSpace: "nowrap",
            }}
          >
            {slide.line2}
          </GradientText>
        </div>
      </div>
    </AbsoluteFill>
  );
};
