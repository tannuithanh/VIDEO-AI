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

const HOOK_CLIP = "projects/me-bau/dai-bau-pepew/clips/41d6223a28c24d8b8b3ade7b6c2c5a4a.mp4";
const HOOK_START_FRAME = 195; // 6.5s @ 30fps (right as she pulls belt forward to fasten)
export const DBPP_HOOK_FRAMES = 96; // 3.2s @ 30fps
const BUMPER_FRAMES = 18; // 0.6s
export const DBPP_ALL_7_DURATION = 7 * (BUMPER_FRAMES + DBPP_HOOK_FRAMES);

const FONT_BLACK = "dbpp_Kanit_Black";
const FONT_ITALIC = "dbpp_Kanit_ExtraBoldItalic";

const YELLOW = "#FFE44D";
const WHITE = "#FFFFFF";
const SHADOW_3L =
  "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";

// Strict TikTok Safe Zone (1080x1920):
// top >= 270px (status bar + search bar + tabs)
// bottom >= 600px -> max y = 1320px (account name + 3-4 line caption + music + cart)
// left >= 80px, right >= 175px -> max x = 905px (Avatar + Like + Comment + Save + Share)
const SAFE_LEFT = 80;
const SAFE_RIGHT = 175;
const SAFE_WIDTH = 1080 - SAFE_LEFT - SAFE_RIGHT; // 825px

const useDbppFonts = () =>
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

const BaseRoomVideo: React.FC<{ zoomFrom?: number; zoomTo?: number }> = ({
  zoomFrom = 1.0,
  zoomTo = 1.05,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#14110B" }}>
      <OffthreadVideo
        src={staticFile(HOOK_CLIP)}
        startFrom={HOOK_START_FRAME}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 42%",
        }}
      />
    </AbsoluteFill>
  );
};

const HookSfx: React.FC = () => (
  <>
    <Sequence from={0}>
      <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.48} />
    </Sequence>
    <Sequence from={18}>
      <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.52} />
    </Sequence>
    <Sequence from={40}>
      <Audio src={staticFile("assets/sfx/ding_message.wav")} volume={0.48} />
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
      backgroundColor: "rgba(0,0,0,0.68)",
      color: "#FFFFFF",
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
  lineHeight: 1.35,
  paddingTop: 4,
  paddingBottom: 4,
  textShadow: SHADOW_3L,
  margin: 0,
  wordBreak: "keep-all",
};

const HookLayout: React.FC<{
  index: number; // 1..7
  frameOverride?: number;
  showBadge?: boolean;
}> = ({ index, frameOverride, showBadge = false }) => {
  const curFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frameOverride ?? curFrame;

  // Shared clean animation helpers
  const op1 = interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y1 = interpolate(f, [0, 10], [22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op2 = interpolate(f, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y2 = interpolate(f, [8, 18], [26, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const popScale = spring({
    frame: Math.max(0, f - 16),
    fps,
    config: { damping: 11, stiffness: 240 },
    from: 0.84,
    to: 1,
  });
  const opPop = interpolate(f, [16, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideX = interpolate(f, [0, 12], [-44, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineGrow = interpolate(f, [18, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Safe zone positioning helper: chest/upper-belly clean region (y: 555..875px)
  // Clears face (y: 260..460px), belt hands (y: 1020..1300px), and all TikTok UI!
  const chestBox: React.CSSProperties = {
    position: "absolute",
    left: SAFE_LEFT,
    width: SAFE_WIDTH,
    top: 560,
    zIndex: 20,
    boxSizing: "border-box",
  };

  let content: React.ReactNode = null;
  let badgeLabel = "";

  switch (index) {
    case 1: {
      // Nhóm 1: Giật mình – Sốc nhẹ | Layout: Center Kinetic Stack
      badgeLabel = "MẪU 1/7 | Sốc nhẹ (Căn giữa)";
      content = (
        <div style={{ ...chestBox, top: 890, textAlign: "center" }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 40,
              color: WHITE,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            BẦU 29 TUẦN TĂNG 20KG
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 56,
              color: YELLOW,
              opacity: opPop,
              transform: `scale(${popScale.toFixed(4)})`,
              marginTop: 6,
            }}
          >
            GIẢI PHÓNG 98%
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 56,
              color: YELLOW,
              opacity: opPop,
              transform: `scale(${popScale.toFixed(4)})`,
              marginTop: -6,
            }}
          >
            CÔNG LỰC
          </div>
        </div>
      );
      break;
    }

    case 2: {
      // Nhóm 2: Bán lợi ích – Nỗi đau | Layout: Left Editorial Accent Bar
      badgeLabel = "MẪU 2/7 | Nỗi đau (Thanh dọc trái)";
      content = (
        <div
          style={{
            ...chestBox,
            top: 930,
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
              transform: `scaleY(${lineGrow.toFixed(3)})`,
              transformOrigin: "top center",
            }}
          />
          <div>
            <div style={{ ...textBase, fontFamily: FONT_ITALIC, fontSize: 38, color: WHITE }}>
              ĐAU LƯNG TỨC BỤNG DƯỚI
            </div>
            <div
              style={{
                ...textBase,
                fontFamily: FONT_BLACK,
                fontSize: 54,
                color: YELLOW,
                opacity: op2,
                transform: `translateY(${y2.toFixed(1)}px)`,
                marginTop: 2,
              }}
            >
              GÀI ĐAI LÀ NHẸ TÊNH
            </div>
          </div>
        </div>
      );
      break;
    }

    case 3: {
      // Nhóm 3: Đời sống – Tự nhiên – Thật | Layout: Two-Tier Question + Answer with Yellow Underline
      badgeLabel = "MẪU 3/7 | Đời sống (Hỏi đáp gạch nhấn)";
      content = (
        <div style={{ ...chestBox, top: 920, textAlign: "center" }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 42,
              color: WHITE,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            Ai nói đai bầu vẽ chuyện?
          </div>
          <div
            style={{
              display: "inline-block",
              marginTop: 10,
              opacity: opPop,
              transform: `scale(${popScale.toFixed(4)})`,
            }}
          >
            <div style={{ ...textBase, fontFamily: FONT_BLACK, fontSize: 50, color: YELLOW }}>
              BẦU 20KG MỚI THẤY CHÂN ÁI
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 99,
                backgroundColor: YELLOW,
                marginTop: 2,
                boxShadow: "0 4px 12px rgba(0,0,0,0.6)",
                transform: `scaleX(${lineGrow.toFixed(3)})`,
                transformOrigin: "center center",
              }}
            />
          </div>
        </div>
      );
      break;
    }

    case 4: {
      // Nhóm 4: Review thực tế | Layout: Giant Metric Split (98% Left + 2 lines Right)
      badgeLabel = "MẪU 4/7 | Review thật (Số lớn 98%)";
      content = (
        <div
          style={{
            ...chestBox,
            top: 930,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 108,
              color: YELLOW,
              lineHeight: 1.0,
              opacity: opPop,
              transform: `scale(${popScale.toFixed(4)})`,
              flexShrink: 0,
            }}
          >
            98%
          </div>
          <div
            style={{
              textAlign: "left",
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
            }}
          >
            <div style={{ ...textBase, fontFamily: FONT_BLACK, fontSize: 36, color: WHITE }}>
              NHẸ BỤNG ĐỠ ĐAU LƯNG
            </div>
            <div style={{ ...textBase, fontFamily: FONT_ITALIC, fontSize: 35, color: YELLOW }}>
              Đeo đi cả ngày luôn
            </div>
          </div>
        </div>
      );
      break;
    }

    case 5: {
      // Nhóm 5: Deal hời / Quà tặng thật | Layout: Minimal Kicker + Bold Center Block
      badgeLabel = "MẪU 5/7 | Quà tặng thật (Kicker tối giản)";
      content = (
        <div style={{ ...chestBox, top: 895, textAlign: "center" }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 34,
              color: YELLOW,
              letterSpacing: 2.5,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            TẶNG KÈM THANH NỐI
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 52,
              color: WHITE,
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
              marginTop: 4,
            }}
          >
            BẦU THÁNG CUỐI
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 50,
              color: YELLOW,
              opacity: opPop,
              transform: `scale(${popScale.toFixed(4)})`,
              marginTop: 2,
            }}
          >
            VẪN VỪA VẶN THOẢI MÁI
          </div>
        </div>
      );
      break;
    }

    case 6: {
      // Nhóm 6: Kiến thức – Giải pháp | Layout: Clean Left-Aligned 3-Step Benefit Stack
      badgeLabel = "MẪU 6/7 | Kiến thức (Danh sách gọn)";
      content = (
        <div style={{ ...chestBox, top: 900, textAlign: "left", paddingLeft: 16 }}>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 56,
              color: YELLOW,
              opacity: op1,
              transform: `translateX(${slideX.toFixed(1)}px)`,
            }}
          >
            ĐEO ĐAI TỪ SỚM
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_BLACK,
              fontSize: 39,
              color: WHITE,
              opacity: op2,
              transform: `translateY(${y2.toFixed(1)}px)`,
              marginTop: 8,
            }}
          >
            — Giảm áp lực xương chậu
          </div>
          <div
            style={{
              ...textBase,
              fontFamily: FONT_ITALIC,
              fontSize: 39,
              color: WHITE,
              opacity: opPop,
              transform: `translateY(${y2.toFixed(1)}px)`,
              marginTop: 2,
            }}
          >
            — Hạn chế rạn da bầu
          </div>
        </div>
      );
      break;
    }

    case 7:
    default: {
      // Nhóm 7: Cấp bách | Layout: Asymmetric Top-Left + Mid-Right Diagonal (STRICT Safe Zone)
      badgeLabel = "MẪU 7/7 | Cấp bách (Chéo trái phải)";
      content = (
        <>
          <div
            style={{
              position: "absolute",
              left: SAFE_LEFT,
              top: 290,
              maxWidth: 340,
              textAlign: "left",
              zIndex: 20,
              opacity: op1,
              transform: `translateY(${y1.toFixed(1)}px)`,
            }}
          >
            <div style={{ ...textBase, fontFamily: FONT_ITALIC, fontSize: 37, color: WHITE }}>
              Đừng để đau lưng
              <br />
              mới tìm...
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              right: SAFE_RIGHT,
              top: 940,
              maxWidth: 680,
              textAlign: "right",
              zIndex: 20,
            }}
          >
            <div
              style={{
                ...textBase,
                fontFamily: FONT_BLACK,
                fontSize: 58,
                color: YELLOW,
                opacity: opPop,
                transform: `scale(${popScale.toFixed(4)})`,
                transformOrigin: "right center",
              }}
            >
              ĐAI BẦU PEEWEES
            </div>
            <div
              style={{
                ...textBase,
                fontFamily: FONT_ITALIC,
                fontSize: 40,
                color: WHITE,
                opacity: op2,
                transform: `translateY(${y2.toFixed(1)}px)`,
                marginTop: 2,
              }}
            >
              Đi đâu cũng nhẹ tênh
            </div>
          </div>
        </>
      );
      break;
    }
  }

  return (
    <AbsoluteFill>
      {content}
      {showBadge ? <PreviewBadge label={badgeLabel} /> : null}
    </AbsoluteFill>
  );
};

export const DaiBauPepewHookSingle: React.FC<{ index: number }> = ({ index }) => {
  const fontCss = useDbppFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <BaseRoomVideo />
      <HookLayout index={index} showBadge={false} />
      <HookSfx />
    </AbsoluteFill>
  );
};

export const DaiBauPepewHook01: React.FC = () => <DaiBauPepewHookSingle index={1} />;
export const DaiBauPepewHook02: React.FC = () => <DaiBauPepewHookSingle index={2} />;
export const DaiBauPepewHook03: React.FC = () => <DaiBauPepewHookSingle index={3} />;
export const DaiBauPepewHook04: React.FC = () => <DaiBauPepewHookSingle index={4} />;
export const DaiBauPepewHook05: React.FC = () => <DaiBauPepewHookSingle index={5} />;
export const DaiBauPepewHook06: React.FC = () => <DaiBauPepewHookSingle index={6} />;
export const DaiBauPepewHook07: React.FC = () => <DaiBauPepewHookSingle index={7} />;

export const DaiBauPepewHookStills: React.FC = () => {
  const fontCss = useDbppFonts();
  const frame = useCurrentFrame(); // 0..6 -> index 1..7
  const idx = Math.min(7, Math.max(1, frame + 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <OffthreadVideo
        src={staticFile(HOOK_CLIP)}
        startFrom={HOOK_START_FRAME + 48} // crisp mid-fastening frame at ~8.1s
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <HookLayout index={idx} frameOverride={48} showBadge={true} />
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
  "Sốc nhẹ | Căn giữa",
  "Nỗi đau | Thanh dọc trái",
  "Đời sống | Hỏi đáp gạch nhấn",
  "Review thật | Số lớn 98%",
  "Quà tặng thật | Kicker tối giản",
  "Kiến thức | Danh sách gọn",
  "Cấp bách | Chéo trái phải",
];

export const DaiBauPepewAll7Hooks: React.FC = () => {
  const fontCss = useDbppFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      {[1, 2, 3, 4, 5, 6, 7].map((num, i) => {
        const start = i * (BUMPER_FRAMES + DBPP_HOOK_FRAMES);
        return (
          <React.Fragment key={num}>
            <Sequence from={start} durationInFrames={BUMPER_FRAMES}>
              <BumperCard num={num} label={BUMPER_LABELS[i]} />
            </Sequence>
            <Sequence from={start + BUMPER_FRAMES} durationInFrames={DBPP_HOOK_FRAMES}>
              <BaseRoomVideo />
              <HookLayout index={num} showBadge={true} />
              <HookSfx />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
