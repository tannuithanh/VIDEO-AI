import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GradientText, TEXT_PRESETS } from "./SceneEffects";
import type { TextPresetName } from "./types";

function ff(file: string): string {
  return `fp_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

const FONT_FILES = [
  "AlexBrush-Regular.ttf",
  "Anton-Regular.ttf",
  "Bangers-Regular.ttf",
  "BeVietnamPro-Black.ttf",
  "BeVietnamPro-Bold.ttf",
  "BeVietnamPro-Medium.ttf",
  "BeVietnamPro-Regular.ttf",
  "BeVietnamPro-SemiBold.ttf",
  "Birthstone-Regular.ttf",
  "Carattere-Regular.ttf",
  "DancingScript-Bold.ttf",
  "DelaGothicOne-Regular.ttf",
  "Georama-Bold.ttf",
  "Georama-Regular.ttf",
  "GreatVibes-Regular.ttf",
  "Inter-Regular.ttf",
  "Inter-SemiBold.ttf",
  "Italianno-Regular.ttf",
  "Kanit-Black.ttf",
  "Kanit-ExtraBoldItalic.ttf",
  "Montserrat-Bold.ttf",
  "NotoSans-Regular.ttf",
  "Oswald-Bold.ttf",
  "PlayfairDisplay-Black.ttf",
  "PlayfairDisplay-Bold.ttf",
  "Prata-Regular.ttf",
];

interface PairSpec {
  label: string;
  preset: TextPresetName;
  line1: string;
  line1Font: string;
  line1Size: number;
  line2: string;
  line2Font: string;
  line2Size: number;
  line2Gradient?: boolean;
}

const PAIRS: PairSpec[] = [
  {
    label: "1/17  |  P1 #1: Kanit Black + Kanit ExtraBold Italic",
    preset: "honey",
    line1: "Vải lưới đục lỗ",
    line1Font: "Kanit-ExtraBoldItalic.ttf",
    line1Size: 54,
    line2: "THOÁNG KHÍ CỰC MÁT",
    line2Font: "Kanit-Black.ttf",
    line2Size: 70,
  },
  {
    label: "2/17  |  P1 #2: Anton Regular + Inter SemiBold",
    preset: "honey",
    line1: "Mẹ bầu 28 tuần tăng 18kg",
    line1Font: "Inter-SemiBold.ttf",
    line1Size: 48,
    line2: "ĐAI ĐỠ BỤNG BẦU",
    line2Font: "Anton-Regular.ttf",
    line2Size: 88,
  },
  {
    label: "3/17  |  P1 #3: Kanit Black + Be Vietnam Pro Medium",
    preset: "peach",
    line1: "Thiết kế dây vai chữ X",
    line1Font: "BeVietnamPro-Medium.ttf",
    line1Size: 48,
    line2: "CHIA LỰC ĐỀU VAI",
    line2Font: "Kanit-Black.ttf",
    line2Size: 74,
  },
  {
    label: "4/17  |  P1 #4: Playfair Display Black + Georama",
    preset: "rose",
    line1: "Êm ái nhẹ nhàng mỗi ngày",
    line1Font: "Georama-Regular.ttf",
    line1Size: 50,
    line2: "Đỡ bụng nhẹ tênh",
    line2Font: "PlayfairDisplay-Black.ttf",
    line2Size: 74,
  },
  {
    label: "5/17  |  P1 #5: Dela Gothic One + Kanit Black",
    preset: "honey",
    line1: "ĐI ĐỨNG NHẸ TÊNH",
    line1Font: "Kanit-Black.ttf",
    line1Size: 52,
    line2: "KHÔNG TRÌ BỤNG",
    line2Font: "DelaGothicOne-Regular.ttf",
    line2Size: 68,
  },
  {
    label: "6/17  |  P1 #6: Italianno + Playfair Display Bold",
    preset: "rose",
    line1: "nhẹ nhàng nâng đỡ",
    line1Font: "Italianno-Regular.ttf",
    line1Size: 92,
    line2: "Mẹ bầu thoải mái",
    line2Font: "PlayfairDisplay-Bold.ttf",
    line2Size: 72,
  },
  {
    label: "7/17  |  P1 #7: Georama Bold + Carattere Regular",
    preset: "peach",
    line1: "dịu dàng suốt thai kỳ",
    line1Font: "Carattere-Regular.ttf",
    line1Size: 82,
    line2: "CHẤT VẢI LƯỚI MÁT",
    line2Font: "Georama-Bold.ttf",
    line2Size: 66,
  },
  {
    label: "8/17  |  P1 #8 & P2: Carattere + Anton Regular",
    preset: "peach",
    line1: "sợ nhất cảnh bụng trì",
    line1Font: "Carattere-Regular.ttf",
    line1Size: 82,
    line2: "THỬ NGAY ĐAI NÀY!",
    line2Font: "Anton-Regular.ttf",
    line2Size: 84,
  },
  {
    label: "9/17  |  P1 #10: Bangers + Prata Regular",
    preset: "honey",
    line1: "THẬT SỰ NHẸ TÊNH!",
    line1Font: "Bangers-Regular.ttf",
    line1Size: 76,
    line2: "Đai đỡ bụng bầu",
    line2Font: "Prata-Regular.ttf",
    line2Size: 68,
  },
  {
    label: "10/17  |  P2: Dancing Script Bold + Dela Gothic One",
    preset: "honey",
    line1: "Sao giờ em mới biết",
    line1Font: "DancingScript-Bold.ttf",
    line1Size: 78,
    line2: "ĐAI NÂNG CHỮ X",
    line2Font: "DelaGothicOne-Regular.ttf",
    line2Size: 66,
  },
  {
    label: "11/17  |  P2: Anton Regular + Be Vietnam Pro Black",
    preset: "sky-pop",
    line1: "VẢI LƯỚI ĐỤC LỖ",
    line1Font: "BeVietnamPro-Black.ttf",
    line1Size: 52,
    line2: "THOÁNG KHÍ CỰC ÊM",
    line2Font: "Anton-Regular.ttf",
    line2Size: 82,
  },
  {
    label: "12/17  |  P2: AlexBrush + Be Vietnam Pro SemiBold",
    preset: "honey",
    line1: "mềm mát lắm luôn",
    line1Font: "AlexBrush-Regular.ttf",
    line1Size: 84,
    line2: "Dán gọn dưới bụng",
    line2Font: "BeVietnamPro-SemiBold.ttf",
    line2Size: 66,
  },
  {
    label: "13/17  |  P2: Be Vietnam Pro Bold + Regular",
    preset: "sky-pop",
    line1: "Review thật sau 1 tuần đeo",
    line1Font: "BeVietnamPro-Regular.ttf",
    line1Size: 48,
    line2: "Đỡ mỏi lưng hẳn",
    line2Font: "BeVietnamPro-Bold.ttf",
    line2Size: 72,
  },
  {
    label: "14/17  |  P2: Playfair Display Bold + Inter Regular",
    preset: "rose",
    line1: "Đi cầu thang hay ngồi nghỉ",
    line1Font: "Inter-Regular.ttf",
    line1Size: 48,
    line2: "Nhẹ tênh thoải mái",
    line2Font: "PlayfairDisplay-Bold.ttf",
    line2Size: 72,
  },
  {
    label: "15/17  |  P2: Oswald Bold + Noto Sans Regular",
    preset: "sky-pop",
    line1: "Miếng dán siêu chắc chắn",
    line1Font: "NotoSans-Regular.ttf",
    line1Size: 48,
    line2: "ĐEO CẢ NGÀY AN TÂM",
    line2Font: "Oswald-Bold.ttf",
    line2Size: 80,
  },
  {
    label: "16/17  |  P3 #4: Great Vibes + Montserrat Bold",
    preset: "rose",
    line1: "Một chút yêu chiều",
    line1Font: "GreatVibes-Regular.ttf",
    line1Size: 88,
    line2: "CHO MẸ BẦU 28 TUẦN",
    line2Font: "Montserrat-Bold.ttf",
    line2Size: 60,
  },
  {
    label: "17/17  |  P3 #5: Playfair Display + Birthstone",
    preset: "rose",
    line1: "ĐAI ĐỠ BỤNG BẦU",
    line1Font: "PlayfairDisplay-Black.ttf",
    line1Size: 64,
    line2: "nhẹ nhàng mỗi ngày",
    line2Font: "Birthstone-Regular.ttf",
    line2Size: 96,
  },
];

export const FontPairingGallery: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, Math.min(PAIRS.length - 1, frame));
  const pair = PAIRS[idx];
  const preset = TEXT_PRESETS[pair.preset];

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

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <style>{fontFaceCss}</style>

      {/* 100% original video color — zero scrim */}
      <Img
        src={staticFile("projects/me-bau/dai-do-bung-bau/storyboard/bg_5.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />

      {/* Discreet catalog badge at top */}
      <div
        style={{
          position: "absolute",
          top: 84,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            padding: "9px 26px",
            borderRadius: 999,
            backgroundColor: "rgba(15,23,42,0.74)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.28)",
            color: "#FFFFFF",
            fontFamily: ff("Inter-SemiBold.ttf"),
            fontSize: 23,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
          }}
        >
          {pair.label}
        </div>
      </div>

      {/* Exact 2-line pairing sample */}
      <div
        style={{
          position: "absolute",
          top: 1290,
          left: 36,
          right: 36,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: ff(pair.line1Font),
            fontSize: pair.line1Size,
            lineHeight: 1.32,
            color: "#FFFFFF",
            textShadow: preset.baseShadow,
            whiteSpace: "nowrap",
          }}
        >
          {pair.line1}
        </div>
        <div style={{ marginTop: 2 }}>
          <GradientText
            stops={preset.stops}
            shadow={preset.shadow}
            style={{
              fontFamily: ff(pair.line2Font),
              fontSize: pair.line2Size,
              whiteSpace: "nowrap",
            }}
          >
            {pair.line2}
          </GradientText>
        </div>
      </div>
    </AbsoluteFill>
  );
};
