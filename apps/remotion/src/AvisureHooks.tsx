import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const CLIPS_DIR = "projects/me-bau/avisure-tap-cuoi/clips";

export const AVISURE_HOOK_FRAMES = 114; // 3.8s @ 30fps
const BUMPER_FRAMES = 18; // 0.6s @ 30fps
export const AVISURE_ALL_7_DURATION = 7 * (BUMPER_FRAMES + AVISURE_HOOK_FRAMES); // 924 frames (30.8s)

const FONT_BLACK = "avisure_Kanit_Black";
const FONT_ITALIC = "avisure_Kanit_ExtraBoldItalic";

const YELLOW = "#FFE44D";
const WHITE = "#FFFFFF";
const SHADOW_3L =
  "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";

// Strict TikTok phone Safe Zone (1080x1920):
// left: 88px, right: 165px -> width: 827px
const SAFE_LEFT = 88;
const SAFE_WIDTH = 827;

const GRID_CLIPS = [
  {
    // Ô 1 (Trên trái): Hộp đỏ Avisure SAFOLI (Sắt hữu cơ)
    file: "6bae0f7f23424498950bfa3b7fa8d293.mp4",
    startFrom: 174, // 5.8s @ 30fps
    pos: "50% 35%",
  },
  {
    // Ô 2 (Trên phải): Hộp xanh Avisure Hi-Cal (Canxi) + vỉ thuốc
    file: "9ec981b59db54c64a1fa4796b2c09746.mp4",
    startFrom: 1440, // 48.0s @ 30fps
    pos: "50% 32%",
  },
  {
    // Ô 3 (Dưới trái): Hộp vàng trắng Avisure DHA + vỉ viên vàng
    file: "a2c25f5a95d745a0998bf40446c9df90.mp4",
    startFrom: 795, // 26.5s @ 30fps
    pos: "50% 32%",
  },
  {
    // Ô 4 (Dưới phải): Thảm lông trắng xếp đủ bộ 3 hộp Avisure DHA + Hi-Cal + SAFOLI
    file: "img_9120.mp4",
    startFrom: 234, // 7.8s @ 30fps
    pos: "50% 55%",
  },
];

const useAvisureFonts = () =>
  useMemo(
    () => `
@font-face {
  font-family: '${FONT_BLACK}';
  src: url('${staticFile("assets/fonts/Kanit-Black.ttf")}') format('truetype');
  font-display: block;
}
@font-face {
  font-family: '${FONT_ITALIC}';
  src: url('${staticFile("assets/fonts/Kanit-ExtraBoldItalic.ttf")}') format('truetype');
  font-display: block;
}`,
    []
  );

const Base4VideoGrid: React.FC<{ staticFrameOffset?: number }> = ({ staticFrameOffset }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale =
    staticFrameOffset !== undefined
      ? 1.02
      : interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.05], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <AbsoluteFill
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: 4,
        backgroundColor: "#14110B",
        overflow: "hidden",
      }}
    >
      {GRID_CLIPS.map((clip, i) => (
        <div
          key={clip.file}
          style={{
            width: "100%",
            height: "100%",
            overflow: "hidden",
            position: "relative",
            backgroundColor: "#14110B",
          }}
        >
          <OffthreadVideo
            src={staticFile(`${CLIPS_DIR}/${clip.file}`)}
            startFrom={clip.startFrom + (staticFrameOffset ?? 0)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: clip.pos,
              transform: `scale(${scale.toFixed(4)})`,
              transformOrigin: clip.pos,
            }}
          />
          <span style={{ display: "none" }}>{i}</span>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const CenterScrim: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 680,
      height: 560,
      background:
        "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.34) 32%, rgba(0,0,0,0.34) 68%, rgba(0,0,0,0) 100%)",
      pointerEvents: "none",
      zIndex: 10,
    }}
  />
);

const HookSfx: React.FC = () => (
  <>
    <Sequence from={0}>
      <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.5} />
    </Sequence>
    <Sequence from={18}>
      <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.54} />
    </Sequence>
    <Sequence from={41}>
      <Audio src={staticFile("assets/sfx/ding_message.wav")} volume={0.52} />
    </Sequence>
  </>
);

const PreviewBadge: React.FC<{ label: string }> = ({ label }) => (
  <div
    style={{
      position: "absolute",
      top: 48,
      left: 48,
      padding: "10px 20px",
      borderRadius: 999,
      backgroundColor: "rgba(0,0,0,0.72)",
      color: WHITE,
      fontFamily: FONT_BLACK,
      fontSize: 26,
      letterSpacing: 0.4,
      zIndex: 50,
    }}
  >
    {label}
  </div>
);

const textBase: React.CSSProperties = {
  lineHeight: 1.25,
  paddingTop: 2,
  paddingBottom: 2,
  textShadow: SHADOW_3L,
  margin: 0,
  wordBreak: "keep-all",
};

const HookLayout: React.FC<{
  index: number;
  frameOverride?: number;
  showBadge?: boolean;
}> = ({ index, frameOverride, showBadge = false }) => {
  const curFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frameOverride ?? curFrame;

  const op1 = interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y1 = interpolate(f, [0, 10], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op2 = interpolate(f, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y2 = interpolate(f, [8, 18], [22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op3 = interpolate(f, [18, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const popScale = spring({
    frame: Math.max(0, f - 18),
    fps,
    config: { damping: 11, stiffness: 250 },
    from: 0.86,
    to: 1,
  });
  const slideX = interpolate(f, [0, 12], [-40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineGrowV = interpolate(f, [10, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineGrowH = interpolate(f, [8, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const containerBox: React.CSSProperties = {
    position: "absolute",
    left: SAFE_LEFT,
    width: SAFE_WIDTH,
    top: 830,
    zIndex: 20,
    boxSizing: "border-box",
  };

  let content: React.ReactNode = null;
  let badgeLabel = "";

  switch (index) {
    case 1: {
      // Mẫu 1: Chuẩn 3 dòng so le (thuoc-tao-bon chuẩn 100%)
      badgeLabel = "MẪU 1/7 | Chuẩn 3 dòng so le";
      content = (
        <div style={{ ...containerBox, top: 825, display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              textAlign: "left",
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            MẸ BẦU 30 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 42,
              color: WHITE,
              textAlign: "left",
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
            }}
          >
            Mỗi ngày uống gì cho đủ chất?
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              textAlign: "right",
              opacity: op3,
              transform: `scale(${popScale.toFixed(4)})`,
              transformOrigin: "right center",
            }}
          >
            BỘ 3 SẮT, DHA &amp; CANXI
          </div>
        </div>
      );
      break;
    }

    case 2: {
      // Mẫu 2: Tối giản 2 dòng cực gọn (Căn giữa)
      badgeLabel = "MẪU 2/7 | Tối giản 2 dòng";
      content = (
        <div style={{ ...containerBox, top: 855, display: "flex", flexDirection: "column", gap: 14, textAlign: "center" }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 56,
              color: YELLOW,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            MẸ BẦU 30 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 44,
              color: WHITE,
              opacity: op3,
              transform: `scale(${popScale.toFixed(4)})`,
              transformOrigin: "center center",
            }}
          >
            Đều đặn mỗi ngày bộ 3
            <br />
            <span style={{ color: YELLOW, fontFamily: FONT_BLACK, fontSize: 52 }}>
              SẮT, DHA &amp; CANXI
            </span>
          </div>
        </div>
      );
      break;
    }

    case 3: {
      // Mẫu 3: Nỗi đau mẹ bầu (Thanh dọc vàng trái)
      badgeLabel = "MẪU 3/7 | Thanh dọc vàng trái";
      content = (
        <div
          style={{
            ...containerBox,
            top: 825,
            display: "flex",
            flexDirection: "row",
            alignItems: "stretch",
            gap: 20,
            textAlign: "left",
            transform: `translateX(${slideX.toFixed(1)}px)`,
            opacity: op1,
          }}
        >
          <div
            style={{
              width: 8,
              borderRadius: 99,
              backgroundColor: YELLOW,
              boxShadow: "0 6px 18px rgba(0,0,0,0.65)",
              flexShrink: 0,
              transform: `scaleY(${lineGrowV.toFixed(3)})`,
              transformOrigin: "top center",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
            <div style={{ ...textBase, fontFamily: FONT_BLACK, fontSize: 52, color: YELLOW }}>
              MẸ BẦU 30 TUẦN TĂNG 20KG
            </div>
            <div
              style={{
                ...textBase,
                fontFamily: FONT_ITALIC,
                fontSize: 42,
                color: WHITE,
                opacity: op2,
                transform: `translateY(${y2.toFixed(1)}px)`,
              }}
            >
              Tránh táo bón, chuột rút nhờ
            </div>
            <div
              style={{
                ...textBase,
                fontFamily: FONT_BLACK,
                fontSize: 54,
                color: YELLOW,
                opacity: op3,
                transform: `scale(${popScale.toFixed(4)})`,
                transformOrigin: "left center",
              }}
            >
              BỘ 3 SẮT, DHA &amp; CANXI
            </div>
          </div>
        </div>
      );
      break;
    }

    case 4: {
      // Mẫu 4: Đời sống hóm hỉnh (3 dòng so le trái–phải)
      badgeLabel = "MẪU 4/7 | Hóm hỉnh so le";
      content = (
        <div style={{ ...containerBox, top: 820, display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              textAlign: "left",
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            MẸ BẦU 30 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 42,
              color: WHITE,
              textAlign: "left",
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
            }}
          >
            Ăn gì cũng được nhưng không quên
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              textAlign: "right",
              opacity: op3,
              transform: `scale(${popScale.toFixed(4)})`,
              transformOrigin: "right center",
            }}
          >
            BỘ 3 SẮT, DHA, CANXI
          </div>
        </div>
      );
      break;
    }

    case 5: {
      // Mẫu 5: Gạch nhấn vàng tối giản (2 dòng căn trái)
      badgeLabel = "MẪU 5/7 | Gạch nhấn vàng";
      content = (
        <div style={{ ...containerBox, top: 845, display: "flex", flexDirection: "column", gap: 14, textAlign: "left" }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 56,
              color: YELLOW,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            MẸ BẦU 30 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              width: 140,
              height: 6,
              borderRadius: 99,
              backgroundColor: YELLOW,
              boxShadow: "0 4px 14px rgba(0,0,0,0.7)",
              transform: `scaleX(${lineGrowH.toFixed(3)})`,
              transformOrigin: "left center",
            }}
          />
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 42,
              color: WHITE,
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
            }}
          >
            Cứ đúng giờ uống đủ
            <br />
            Sắt, DHA bầu và Canxi
          </div>
        </div>
      );
      break;
    }

    case 6: {
      // Mẫu 6: Góc nhìn vào con khỏe (3 dòng căn giữa phân tầng)
      badgeLabel = "MẪU 6/7 | Căn giữa phân tầng";
      content = (
        <div style={{ ...containerBox, top: 825, display: "flex", flexDirection: "column", gap: 6, textAlign: "center" }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            MẸ BẦU 30 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 42,
              color: WHITE,
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
            }}
          >
            Trộm vía con khỏe nhờ đều đặn
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              opacity: op3,
              transform: `scale(${popScale.toFixed(4)})`,
              transformOrigin: "center center",
            }}
          >
            SẮT, DHA &amp; CANXI AVISURE
          </div>
        </div>
      );
      break;
    }

    case 7:
    default: {
      // Mẫu 7: Tập cuối / Chốt hạ chân thành (Chéo trái–phải)
      badgeLabel = "MẪU 7/7 | Chéo trái phải";
      content = (
        <div style={{ ...containerBox, top: 825, display: "flex", flexDirection: "column", gap: 6 }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              textAlign: "left",
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            MẸ BẦU 30 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 42,
              color: WHITE,
              textAlign: "right",
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
            }}
          >
            Gần về đích vẫn trung thành
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 54,
              color: YELLOW,
              textAlign: "right",
              opacity: op3,
              transform: `scale(${popScale.toFixed(4)})`,
              transformOrigin: "right center",
            }}
          >
            BỘ 3 SẮT, DHA &amp; CANXI
          </div>
        </div>
      );
      break;
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {content}
      {showBadge ? <PreviewBadge label={badgeLabel} /> : null}
    </AbsoluteFill>
  );
};

export const AvisureHookSingle: React.FC<{ index: number }> = ({ index }) => {
  const fontCss = useAvisureFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <Base4VideoGrid />
      <CenterScrim />
      <HookLayout index={index} showBadge={false} />
      <HookSfx />
    </AbsoluteFill>
  );
};

export const AvisureHook01: React.FC = () => <AvisureHookSingle index={1} />;
export const AvisureHook02: React.FC = () => <AvisureHookSingle index={2} />;
export const AvisureHook03: React.FC = () => <AvisureHookSingle index={3} />;
export const AvisureHook04: React.FC = () => <AvisureHookSingle index={4} />;
export const AvisureHook05: React.FC = () => <AvisureHookSingle index={5} />;
export const AvisureHook06: React.FC = () => <AvisureHookSingle index={6} />;
export const AvisureHook07: React.FC = () => <AvisureHookSingle index={7} />;

export const AvisureHookStills: React.FC = () => {
  const fontCss = useAvisureFonts();
  const frame = useCurrentFrame(); // 0..6 -> index 1..7
  const idx = Math.min(7, Math.max(1, frame + 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <Base4VideoGrid staticFrameOffset={54} />
      <CenterScrim />
      <HookLayout index={idx} frameOverride={54} showBadge={true} />
    </AbsoluteFill>
  );
};

const BumperCard: React.FC<{ num: number; label: string }> = ({ num, label }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "#14110B",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
    }}
  >
    <div style={{ fontFamily: FONT_BLACK, fontSize: 92, color: YELLOW, lineHeight: 1.1 }}>
      MẪU {num}/7
    </div>
    <div style={{ fontFamily: FONT_ITALIC, fontSize: 40, color: WHITE, marginTop: 12 }}>
      {label}
    </div>
  </AbsoluteFill>
);

const BUMPER_LABELS = [
  "Chuẩn 3 dòng so le",
  "Tối giản 2 dòng căn giữa",
  "Thanh dọc vàng trái",
  "Đời sống hóm hỉnh so le",
  "Gạch nhấn vàng tối giản",
  "Vào con khỏe căn giữa",
  "Tập cuối chéo trái phải",
];

export const AvisureAll7Hooks: React.FC = () => {
  const fontCss = useAvisureFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      {[1, 2, 3, 4, 5, 6, 7].map((num, i) => {
        const start = i * (BUMPER_FRAMES + AVISURE_HOOK_FRAMES);
        return (
          <React.Fragment key={num}>
            <Sequence from={start} durationInFrames={BUMPER_FRAMES}>
              <BumperCard num={num} label={BUMPER_LABELS[i]} />
            </Sequence>
            <Sequence from={start + BUMPER_FRAMES} durationInFrames={AVISURE_HOOK_FRAMES}>
              <Base4VideoGrid />
              <CenterScrim />
              <HookLayout index={num} showBadge={true} />
              <HookSfx />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
