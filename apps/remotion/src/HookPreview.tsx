import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

export interface HookPreviewProps {
  variant: 1 | 2 | 3;
  bgSrc: string;
}

const FONT_FILES = [
  "Anton-Regular.ttf",
  "Carattere-Regular.ttf",
  "DancingScript-Bold.ttf",
  "DelaGothicOne-Regular.ttf",
  "AlexBrush-Regular.ttf",
  "BeVietnamPro-Black.ttf",
  "BeVietnamPro-SemiBold.ttf",
];

function fontFamily(file: string): string {
  return `hp_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

export const HookPreview: React.FC<HookPreviewProps> = ({ variant, bgSrc }) => {
  const fontFaceCss = FONT_FILES.map(
    (f) => `
@font-face {
  font-family: '${fontFamily(f)}';
  src: url('${staticFile(`assets/fonts/${f}`)}') format('truetype');
  font-display: block;
}`
  ).join("\n");

  return (
    <AbsoluteFill style={{ backgroundColor: "#111", overflow: "hidden" }}>
      <style>{fontFaceCss}</style>

      <Img
        src={staticFile(bgSrc)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />

      {/* Soft top scrim for crisp readability without darkening the subject */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(16,20,28,0.72) 0%, rgba(16,20,28,0.44) 32%, rgba(16,20,28,0.0) 54%)",
        }}
      />

      {variant === 1 && (
        <div
          style={{
            position: "absolute",
            top: 205,
            left: 88,
            right: 88,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: fontFamily("Carattere-Regular.ttf"),
              fontSize: 64,
              lineHeight: 1.15,
              color: "#FFF7DA",
              textShadow: "0 4px 16px rgba(0,0,0,0.48)",
              marginBottom: 12,
            }}
          >
            Bụng nặng trề xuống mà vẫn nhẹ tênh...
          </div>
          <div style={{ position: "relative", display: "inline-block", padding: "0 60px" }}>
            <Img
              src={staticFile("assets/stickers/icons/sparkle_star.svg")}
              style={{
                position: "absolute",
                top: -32,
                right: -28,
                width: 84,
                height: 84,
                filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.32))",
              }}
            />
            <div
              style={{
                fontFamily: fontFamily("Anton-Regular.ttf"),
                fontSize: 124,
                lineHeight: 1.08,
                letterSpacing: 2,
                color: "#FFF49C",
                textShadow: "0 8px 26px rgba(0,0,0,0.5)",
              }}
            >
              BẦU 28 TUẦN
              <br />
              TĂNG 18KG
            </div>
          </div>
        </div>
      )}

      {variant === 2 && (
        <div
          style={{
            position: "absolute",
            top: 205,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: fontFamily("DancingScript-Bold.ttf"),
              fontSize: 62,
              lineHeight: 1.15,
              color: "#FFE066",
              textShadow: "0 4px 14px rgba(0,0,0,0.5)",
              marginBottom: 18,
            }}
          >
            bí kíp đỡ nặng bụng dưới
          </div>
          <div
            style={{
              fontFamily: fontFamily("DelaGothicOne-Regular.ttf"),
              fontSize: 88,
              lineHeight: 1.18,
              color: "#FFFDF7",
              textShadow: "0 8px 26px rgba(0,0,0,0.52)",
              letterSpacing: 1,
            }}
          >
            BẦU 28 TUẦN
            <br />
            TĂNG 18KG
          </div>
          <div
            style={{
              marginTop: 30,
              padding: "16px 36px",
              borderRadius: 999,
              backgroundColor: "rgba(255,253,247,0.20)",
              border: "2px solid rgba(255,253,247,0.45)",
              backdropFilter: "blur(10px)",
              fontFamily: fontFamily("BeVietnamPro-SemiBold.ttf"),
              fontSize: 36,
              color: "#FFFDF7",
              textShadow: "0 2px 10px rgba(0,0,0,0.35)",
            }}
          >
            Đeo đai này nhẹ hẳn luôn á mấy mẹ!
          </div>
        </div>
      )}

      {variant === 3 && (
        <div
          style={{
            position: "absolute",
            top: 195,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: fontFamily("AlexBrush-Regular.ttf"),
              fontSize: 74,
              lineHeight: 1.12,
              color: "#FFFDF7",
              textShadow: "0 4px 16px rgba(0,0,0,0.5)",
              marginBottom: 10,
            }}
          >
            Cứu tinh của mấy mẹ bầu...
          </div>
          <div
            style={{
              fontFamily: fontFamily("BeVietnamPro-Black.ttf"),
              fontSize: 96,
              lineHeight: 1.14,
              color: "#FFE066",
              textShadow: "0 8px 28px rgba(0,0,0,0.52)",
              letterSpacing: 0.5,
            }}
          >
            BẦU 28 TUẦN
            <br />
            TĂNG 18KG
          </div>
          <div
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              marginTop: 30,
              padding: "16px 40px",
              borderRadius: 999,
              backgroundColor: "#FFFDF7",
              border: "4px solid #FF7AA2",
              boxShadow: "0 10px 28px rgba(0,0,0,0.28)",
            }}
          >
            <span
              style={{
                fontFamily: fontFamily("BeVietnamPro-SemiBold.ttf"),
                fontSize: 36,
                color: "#2B2118",
              }}
            >
              Hết cảnh bụng trề, đau lưng luôn!
            </span>
            <Img
              src={staticFile("assets/stickers/icons/heart_cute.svg")}
              style={{
                position: "absolute",
                top: -26,
                right: -28,
                width: 58,
                height: 58,
                filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.2))",
              }}
            />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
