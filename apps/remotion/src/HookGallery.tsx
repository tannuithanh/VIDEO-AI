import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

const FRAMES_DIR = "projects/me-bau/thuoc-tao-bon/hook_frames";

const FONT_FILES = [
  "Anton-Regular.ttf",
  "Carattere-Regular.ttf",
  "DancingScript-Bold.ttf",
  "DelaGothicOne-Regular.ttf",
  "Inter-SemiBold.ttf",
  "Kanit-Black.ttf",
  "Kanit-ExtraBoldItalic.ttf",
  "Montserrat-Bold.ttf",
  "Oswald-Bold.ttf",
  "PlayfairDisplay-Black.ttf",
];

function ff(file: string): string {
  return `hgl5_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

const SHADOW_3L =
  "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";

const CELLS = [
  { file: "f1_pho_bowl.jpg", pos: "50% 48%" },
  { file: "f8_pho_lift.jpg", pos: "50% 24%" },
  { file: "f3_bac_xiu.jpg", pos: "50% 26%" },
  { file: "f7_biogaia_clean_box.jpg", pos: "50% 44%" },
];

interface FontOption {
  badge: string;
  hiFont: string;
  hiSize: number;
  subFont: string;
  subSize: number;
  hiLetterSpacing?: number;
}

const OPTIONS: FontOption[] = [
  {
    badge: "Font 1/5  |  Kanit Black + Kanit ExtraBold Italic (Năng động TikTok)",
    hiFont: "Kanit-Black.ttf",
    hiSize: 64,
    subFont: "Kanit-ExtraBoldItalic.ttf",
    subSize: 48,
    hiLetterSpacing: 0.5,
  },
  {
    badge: "Font 2/5  |  Playfair Black + Carattere (Sang trọng tạp chí + viết tay)",
    hiFont: "PlayfairDisplay-Black.ttf",
    hiSize: 60,
    subFont: "Carattere-Regular.ttf",
    subSize: 76,
    hiLetterSpacing: 0.3,
  },
  {
    badge: "Font 3/5  |  Anton + Dancing Script (Poster cao sắc nét + viết tay)",
    hiFont: "Anton-Regular.ttf",
    hiSize: 76,
    subFont: "DancingScript-Bold.ttf",
    subSize: 66,
    hiLetterSpacing: 1.2,
  },
  {
    badge: "Font 4/5  |  Oswald Bold + Montserrat Bold (Sắc gọn, hiện đại dễ đọc)",
    hiFont: "Oswald-Bold.ttf",
    hiSize: 72,
    subFont: "Montserrat-Bold.ttf",
    subSize: 46,
    hiLetterSpacing: 1.0,
  },
  {
    badge: "Font 5/5  |  Dela Gothic One + Dancing Script (Khối dày bản rộng)",
    hiFont: "DelaGothicOne-Regular.ttf",
    hiSize: 48,
    subFont: "DancingScript-Bold.ttf",
    subSize: 66,
    hiLetterSpacing: 0.2,
  },
];

export const HookGallery: React.FC = () => {
  const frame = useCurrentFrame();
  const opt = OPTIONS[Math.max(0, Math.min(OPTIONS.length - 1, frame))];

  const fontCss = useMemo(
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
    <AbsoluteFill style={{ backgroundColor: "#14110B", overflow: "hidden" }}>
      <style>{fontCss}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#14110B",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 4,
        }}
      >
        {CELLS.map((c, i) => (
          <div key={i} style={{ width: "100%", height: "100%", overflow: "hidden" }}>
            <Img
              src={staticFile(`${FRAMES_DIR}/${c.file}`)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: c.pos }}
            />
          </div>
        ))}
      </div>

      {/* Tiny label pill at top */}
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 32,
          right: 32,
          display: "flex",
          justifyContent: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(18,16,12,0.78)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,228,77,0.55)",
            color: "#FFFDF5",
            fontFamily: ff("Inter-SemiBold.ttf"),
            fontSize: 18,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 20px rgba(0,0,0,0.36)",
          }}
        >
          {opt.badge}
        </div>
      </div>

      {/* Staggered 3-line Hook text */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 96,
          right: 112,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          textAlign: "left",
          zIndex: 20,
          paddingBottom: 60,
        }}
      >
        <div
          style={{
            fontFamily: ff(opt.hiFont),
            fontSize: opt.hiSize,
            lineHeight: 1.18,
            color: "#FFE44D",
            letterSpacing: opt.hiLetterSpacing ?? 0.5,
            textShadow: SHADOW_3L,
            whiteSpace: "nowrap",
          }}
        >
          BẦU 29W TĂNG 20KG
        </div>
        <div
          style={{
            fontFamily: ff(opt.subFont),
            fontSize: opt.subSize,
            lineHeight: 1.22,
            marginTop: 4,
            color: "#FFFFFF",
            textShadow: SHADOW_3L,
            whiteSpace: "nowrap",
          }}
        >
          Không sợ mập chỉ sợ...
        </div>
        <div
          style={{
            alignSelf: "flex-end",
            fontFamily: ff(opt.hiFont),
            fontSize: opt.hiSize,
            lineHeight: 1.18,
            marginTop: 6,
            color: "#FFE44D",
            letterSpacing: opt.hiLetterSpacing ?? 0.5,
            textShadow: SHADOW_3L,
            whiteSpace: "nowrap",
          }}
        >
          CHƯA ĐẺ ĐÃ BỊ TRĨ
        </div>
      </div>
    </AbsoluteFill>
  );
};
