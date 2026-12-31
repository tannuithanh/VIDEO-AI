import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

const FONT_FILES = [
  "BeVietnamPro-Bold.ttf",
  "GreatVibes-Regular.ttf",
  "PlayfairDisplay-Black.ttf",
];

function ff(file: string): string {
  return `t02th_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

const F_PORTRAIT = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-02/hook_frames/f2_coffee.jpg";
const F_CHAO = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-02/hook_frames/f3_chao.jpg";
const F_BANHMI = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-02/hook_frames/f6_banhmi.jpg";

export const Tap02Thumbnail: React.FC = () => {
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
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #FFF5F9 0%, #FFE3F0 55%, #FFD1E6 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 52px",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <style>{fontFaceCss}</style>

      <div
        style={{
          fontFamily: ff("GreatVibes-Regular.ttf"),
          fontSize: 92,
          lineHeight: 1.12,
          color: "#3A1F2C",
          marginBottom: 4,
        }}
      >
        Nhật ký của Tân
      </div>
      <div
        style={{
          fontFamily: ff("PlayfairDisplay-Black.ttf"),
          fontSize: 66,
          lineHeight: 1.14,
          color: "#E05286",
          whiteSpace: "nowrap",
          marginBottom: 44,
          textShadow: "0 4px 16px rgba(224,82,134,0.16)",
        }}
      >
        2 TIẾNG BUỔI SÁNG
      </div>

      <div
        style={{
          position: "relative",
          width: 860,
          height: 820,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        {/* Main portrait frame */}
        <div
          style={{
            width: 660,
            height: 700,
            padding: 16,
            borderRadius: 34,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 24px 56px rgba(224,82,134,0.22)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 24,
              overflow: "hidden",
            }}
          >
            <Img
              src={staticFile(F_PORTRAIT)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 24%",
              }}
            />
          </div>
        </div>

        {/* Round episode stamp */}
        <div
          style={{
            position: "absolute",
            top: -28,
            right: 36,
            width: 146,
            height: 146,
            borderRadius: 999,
            backgroundColor: "#E05286",
            border: "7px solid #FFFFFF",
            boxShadow: "0 14px 30px rgba(224,82,134,0.34)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: "rotate(10deg)",
            color: "#FFFFFF",
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
          }}
        >
          <span style={{ fontSize: 22, letterSpacing: 1.5, lineHeight: 1.1 }}>TẬP</span>
          <span style={{ fontSize: 52, lineHeight: 1.0 }}>02</span>
        </div>

        {/* Left mini snapshot: cháo + bạc xỉu */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 6,
            width: 270,
            height: 300,
            padding: 12,
            borderRadius: 24,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 18px 38px rgba(0,0,0,0.18)",
            transform: "rotate(-6deg)",
            boxSizing: "border-box",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 16, overflow: "hidden" }}>
            <Img
              src={staticFile(F_CHAO)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 55%" }}
            />
          </div>
        </div>

        {/* Right mini snapshot: bánh mỳ */}
        <div
          style={{
            position: "absolute",
            bottom: -6,
            right: 6,
            width: 270,
            height: 300,
            padding: 12,
            borderRadius: 24,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 18px 38px rgba(0,0,0,0.18)",
            transform: "rotate(6deg)",
            boxSizing: "border-box",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 16, overflow: "hidden" }}>
            <Img
              src={staticFile(F_BANHMI)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
