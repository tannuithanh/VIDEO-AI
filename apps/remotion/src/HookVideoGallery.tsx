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
import { GradientText, TEXT_PRESETS } from "./SceneEffects";

const CLIPS_DIR = "projects/me-bau/thuoc-tao-bon/clips";
export const HOOK_VIDEO_FRAMES = 114; // 3.8s @ 30fps
const BUMPER_FRAMES = 18; // 0.6s

const FONT_FILES = [
  "Anton-Regular.ttf",
  "BeVietnamPro-Bold.ttf",
  "BeVietnamPro-Medium.ttf",
  "BeVietnamPro-SemiBold.ttf",
  "Carattere-Regular.ttf",
  "DancingScript-Bold.ttf",
  "DelaGothicOne-Regular.ttf",
  "Georama-Regular.ttf",
  "Inter-SemiBold.ttf",
  "Kanit-Black.ttf",
  "Kanit-ExtraBoldItalic.ttf",
  "Montserrat-Bold.ttf",
  "NotoSans-Regular.ttf",
  "Oswald-Bold.ttf",
  "PlayfairDisplay-Black.ttf",
];

function ff(file: string): string {
  return `hvg4_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

const useHookFontCss = () =>
  useMemo(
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

const HONEY = TEXT_PRESETS["honey"];
const GOLD_DEEP_SHADOW =
  "drop-shadow(0 3px 0 rgba(22,18,10,0.78)) drop-shadow(0 10px 22px rgba(0,0,0,0.68)) drop-shadow(0 20px 34px rgba(0,0,0,0.42))";
const WHITE_DEEP_SHADOW =
  "0 4px 0 rgba(20,16,8,0.52), 0 8px 22px rgba(0,0,0,0.78), 0 2px 8px rgba(0,0,0,0.65)";

const CLIPS_4 = [
  { file: "img_8972.mp4", start: 0, pos: "50% 48%" },
  { file: "b144d34162514996b22d6e6c2d05ea25.mp4", start: 570, pos: "50% 24%" },
  { file: "66e9d207d2cc4ee2a9d619027ef6cd49.mp4", start: 15, pos: "50% 26%" },
  { file: "b86016d4c316477cac3ecbc45f91e9fa.mp4", start: 315, pos: "50% 42%" },
];

const VideoCell: React.FC<{
  file: string;
  startFrom?: number;
  pos?: string;
  borderRadius?: number;
  border?: string;
  zoomFrom?: number;
  zoomTo?: number;
  revealFrame?: number;
}> = ({
  file,
  startFrom = 0,
  pos = "50% 50%",
  borderRadius = 0,
  border,
  zoomFrom = 1.0,
  zoomTo = 1.07,
  revealFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const scaleZoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rel = frame - revealFrame;
  const revealOp =
    revealFrame > 0
      ? interpolate(rel, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;
  const revealS =
    revealFrame > 0
      ? spring({ frame: Math.max(0, rel), fps, config: { damping: 14, stiffness: 220 }, from: 0.9, to: 1 })
      : 1;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        borderRadius,
        border,
        boxSizing: "border-box",
        opacity: revealOp,
        transform: revealFrame > 0 ? `scale(${revealS})` : undefined,
      }}
    >
      <OffthreadVideo
        src={staticFile(`${CLIPS_DIR}/${file}`)}
        muted
        startFrom={startFrom}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: pos,
          transform: `scale(${scaleZoom})`,
        }}
      />
    </div>
  );
};

const BadgePill: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      top: 64,
      left: 36,
      right: 36,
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
        border: "1px solid rgba(253,233,169,0.55)",
        color: "#FFFDF5",
        fontFamily: ff("Inter-SemiBold.ttf"),
        fontSize: 18,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 20px rgba(0,0,0,0.36)",
      }}
    >
      {text}
    </div>
  </div>
);

const CenterSafeBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      bottom: 0,
      left: 110,
      right: 110,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      zIndex: 20,
      paddingBottom: 60,
    }}
  >
    {children}
  </div>
);

const SoftFlash: React.FC<{ atFrame: number; duration?: number; peak?: number }> = ({
  atFrame,
  duration = 8,
  peak = 0.48,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - atFrame;
  if (rel < 0 || rel > duration) return null;
  const opacity = interpolate(rel, [0, 1, duration], [peak, peak * 0.78, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFDF0",
        opacity,
        pointerEvents: "none",
        zIndex: 18,
      }}
    />
  );
};

const DuckedBgm: React.FC<{ src: string; volume?: number }> = ({ src, volume = 0.14 }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Audio
      src={staticFile(src)}
      volume={(f) =>
        interpolate(
          f,
          [0, 6, Math.max(8, durationInFrames - 12), durationInFrames],
          [0, volume, volume, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      }
    />
  );
};

/* ---------- HOOK 01: Grid 2×2 Viền Kem + Split-Beat Anton ---------- */
export const HookVideo01: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hitFrame = 36;

  const introIn = spring({ frame, fps, config: { damping: 14, stiffness: 220 }, from: 0.9, to: 1 });
  const introOp = interpolate(frame, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pRel = Math.max(0, frame - hitFrame);
  const pS = spring({ frame: pRel, fps, config: { damping: 10, stiffness: 260 }, from: 0.74, to: 1 });
  const pOp = interpolate(pRel, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineW = interpolate(pRel, [2, 16], [0, 380], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFDF5", overflow: "hidden" }}>
      <style>{css}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#FFFDF5",
          padding: 8,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 8,
        }}
      >
        {CLIPS_4.map((c, i) => (
          <VideoCell key={i} file={c.file} startFrom={c.start} pos={c.pos} />
        ))}
      </div>
      <SoftFlash atFrame={hitFrame} duration={8} peak={0.44} />
      <BadgePill text="Mẫu 1/7  |  Grid 2×2 Viền Kem  |  Split-Beat Anton" />
      <CenterSafeBox>
        <div
          style={{
            opacity: introOp,
            transform: `scale(${introIn})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: ff("Montserrat-Bold.ttf"),
              fontSize: 26,
              letterSpacing: 3,
              color: "#FDE9A9",
              backgroundColor: "rgba(20,16,10,0.78)",
              padding: "7px 22px",
              borderRadius: 999,
              border: "1.5px solid rgba(253,233,169,0.75)",
              marginBottom: 14,
              boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
            }}
          >
            BẦU 29W TĂNG 20KG
          </div>
          <div
            style={{
              fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
              fontSize: 44,
              lineHeight: 1.3,
              color: "#FFFDF5",
              textShadow: WHITE_DEEP_SHADOW,
              marginBottom: 4,
            }}
          >
            Không sợ mập, chỉ sợ...
          </div>
        </div>
        {frame >= hitFrame && (
          <div style={{ opacity: pOp, transform: `scale(${pS})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <GradientText
              stops={HONEY.stops}
              shadow={GOLD_DEEP_SHADOW}
              style={{
                fontFamily: ff("Anton-Regular.ttf"),
                fontSize: 82,
                letterSpacing: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              CHƯA ĐẺ ĐÃ BỊ TRĨ
            </GradientText>
            <div
              style={{
                width: lineW,
                height: 6,
                borderRadius: 99,
                background: "linear-gradient(90deg, transparent, #FDE047, #F59E0B, transparent)",
                marginTop: 2,
                boxShadow: "0 4px 18px rgba(245,158,11,0.7)",
              }}
            />
          </div>
        )}
      </CenterSafeBox>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={0} durationInFrames={26}>
        <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={hitFrame} durationInFrames={36}>
        <Audio src={staticFile("assets/sfx/impact_dramatic.wav")} volume={0.56} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- HOOK 02: Grid 2×2 Bo Góc + Thẻ Kính Tối Viền Vàng ---------- */
export const HookVideo02: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardS = spring({ frame, fps, config: { damping: 14, stiffness: 200 }, from: 0.9, to: 1 });
  const cardOp = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineW = interpolate(frame, [6, 22], [0, 84], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B", overflow: "hidden" }}>
      <style>{css}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#14110B",
          padding: 14,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 12,
        }}
      >
        {CLIPS_4.map((c, i) => (
          <VideoCell
            key={i}
            file={c.file}
            startFrom={c.start}
            pos={c.pos}
            borderRadius={26}
            border="2px solid rgba(253,233,169,0.28)"
          />
        ))}
      </div>
      <BadgePill text="Mẫu 2/7  |  Grid 2×2 Bo Góc  |  Thẻ Kính Tối Viền Vàng" />
      <CenterSafeBox>
        <div
          style={{
            width: "100%",
            padding: "32px 30px 28px",
            borderRadius: 28,
            backgroundColor: "rgba(18, 15, 10, 0.70)",
            backdropFilter: "blur(16px)",
            border: "1.5px solid rgba(253, 233, 169, 0.65)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: cardOp,
            transform: `scale(${cardS})`,
          }}
        >
          <div
            style={{
              fontFamily: ff("Oswald-Bold.ttf"),
              fontSize: 28,
              letterSpacing: 3.5,
              color: "#FDE9A9",
              marginBottom: 8,
            }}
          >
            BẦU 29W TĂNG 20KG
          </div>
          <div
            style={{
              width: lineW,
              height: 3,
              backgroundColor: "#F59E0B",
              borderRadius: 99,
              marginBottom: 14,
            }}
          />
          <div
            style={{
              fontFamily: ff("NotoSans-Regular.ttf"),
              fontSize: 42,
              lineHeight: 1.35,
              color: "#FFFDF5",
              marginBottom: 4,
            }}
          >
            Không sợ mập, chỉ sợ...
          </div>
          <GradientText
            stops={HONEY.stops}
            shadow={GOLD_DEEP_SHADOW}
            style={{
              fontFamily: ff("Oswald-Bold.ttf"),
              fontSize: 74,
              letterSpacing: 1,
              whiteSpace: "nowrap",
            }}
          >
            CHƯA ĐẺ ĐÃ BỊ TRĨ
          </GradientText>
        </div>
      </CenterSafeBox>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={0} durationInFrames={28}>
        <Audio src={staticFile("assets/sfx/reveal_cute_pyui.wav")} volume={0.52} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- HOOK 03: 4 Dải Ngang (strips-4) + Kanit Black ---------- */
export const HookVideo03: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tagS = spring({ frame, fps, config: { damping: 12, stiffness: 240 }, from: 0.85, to: 1 });
  const l1Op = interpolate(frame, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1Y = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 220 }, from: 18, to: 0 });
  const w1S = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 11, stiffness: 260 }, from: 0.78, to: 1 });
  const w1Op = interpolate(frame, [20, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w2S = spring({ frame: Math.max(0, frame - 40), fps, config: { damping: 10, stiffness: 280 }, from: 0.74, to: 1 });
  const w2Op = interpolate(frame, [40, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFDF5", overflow: "hidden" }}>
      <style>{css}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#FFFDF5",
          display: "grid",
          gridTemplateColumns: "1fr",
          gridTemplateRows: "repeat(4, 1fr)",
          gap: 6,
          padding: "6px 0",
        }}
      >
        <VideoCell file="img_8972.mp4" startFrom={0} pos="50% 50%" />
        <VideoCell file="b144d34162514996b22d6e6c2d05ea25.mp4" startFrom={570} pos="50% 28%" />
        <VideoCell file="66e9d207d2cc4ee2a9d619027ef6cd49.mp4" startFrom={15} pos="50% 28%" />
        <VideoCell file="b86016d4c316477cac3ecbc45f91e9fa.mp4" startFrom={1350} pos="50% 34%" />
      </div>
      <BadgePill text="Mẫu 3/7  |  4 Dải Ngang (strips-4)  |  Kanit Black" />
      <CenterSafeBox>
        <div
          style={{
            fontFamily: ff("Kanit-Black.ttf"),
            fontSize: 26,
            letterSpacing: 2,
            color: "#1C1917",
            background: "linear-gradient(90deg, #FDE9A9, #F59E0B)",
            padding: "6px 24px",
            borderRadius: 10,
            boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
            marginBottom: 14,
            transform: `scale(${tagS})`,
          }}
        >
          BẦU 29W TĂNG 20KG
        </div>
        <div
          style={{
            fontFamily: ff("Kanit-ExtraBoldItalic.ttf"),
            fontSize: 48,
            lineHeight: 1.25,
            color: "#FFFFFF",
            textShadow: WHITE_DEEP_SHADOW,
            marginBottom: 2,
            opacity: l1Op,
            transform: `translateY(${l1Y}px)`,
          }}
        >
          Không sợ mập, chỉ sợ...
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
          <div style={{ opacity: w1Op, transform: `scale(${w1S})` }}>
            <GradientText
              stops={HONEY.stops}
              shadow={GOLD_DEEP_SHADOW}
              style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 68, whiteSpace: "nowrap" }}
            >
              CHƯA ĐẺ
            </GradientText>
          </div>
          <div style={{ opacity: w2Op, transform: `scale(${w2S})` }}>
            <GradientText
              stops={HONEY.stops}
              shadow={GOLD_DEEP_SHADOW}
              style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 68, whiteSpace: "nowrap" }}
            >
              ĐÃ BỊ TRĨ
            </GradientText>
          </div>
        </div>
      </CenterSafeBox>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={20} durationInFrames={20}>
        <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.54} />
      </Sequence>
      <Sequence from={40} durationInFrames={30}>
        <Audio src={staticFile("assets/sfx/ding_message.wav")} volume={0.56} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- HOOK 04: Bento 4 Ô + Quét Bút Dạ Vàng ---------- */
export const HookVideo04: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introOp = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const introY = spring({ frame, fps, config: { damping: 14, stiffness: 200 }, from: 16, to: 0 });
  const sweepPct = interpolate(frame, [14, 30], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFDF5", overflow: "hidden" }}>
      <style>{css}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#FFFDF5",
          padding: 10,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "56fr 44fr", gap: 10 }}>
          <VideoCell file="b144d34162514996b22d6e6c2d05ea25.mp4" startFrom={570} pos="50% 24%" borderRadius={20} />
          <VideoCell file="img_8972.mp4" startFrom={0} pos="50% 50%" borderRadius={20} />
        </div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "44fr 56fr", gap: 10 }}>
          <VideoCell file="66e9d207d2cc4ee2a9d619027ef6cd49.mp4" startFrom={15} pos="50% 26%" borderRadius={20} />
          <VideoCell file="b86016d4c316477cac3ecbc45f91e9fa.mp4" startFrom={315} pos="50% 42%" borderRadius={20} />
        </div>
      </div>
      <BadgePill text="Mẫu 4/7  |  Bento 4 Ô  |  Quét Bút Dạ Vàng" />
      <CenterSafeBox>
        <div
          style={{
            opacity: introOp,
            transform: `translateY(${introY}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: ff("BeVietnamPro-Bold.ttf"),
              fontSize: 25,
              letterSpacing: 2.5,
              color: "#FDE9A9",
              backgroundColor: "rgba(22,18,12,0.78)",
              padding: "6px 20px",
              borderRadius: 999,
              border: "1px solid rgba(253,233,169,0.6)",
              marginBottom: 12,
              boxShadow: "0 6px 18px rgba(0,0,0,0.42)",
            }}
          >
            BẦU 29W TĂNG 20KG
          </div>
          <div
            style={{
              fontFamily: ff("BeVietnamPro-Bold.ttf"),
              fontSize: 44,
              lineHeight: 1.3,
              color: "#FFFFFF",
              textShadow: WHITE_DEEP_SHADOW,
              marginBottom: 14,
            }}
          >
            Không sợ mập, chỉ sợ...
          </div>
        </div>
        <div
          style={{
            clipPath: `inset(0 ${Math.max(0, 100 - sweepPct)}% 0 0 round 16px)`,
            background: "linear-gradient(90deg, #F59E0B 0%, #FDE047 100%)",
            padding: "14px 30px",
            borderRadius: 16,
            boxShadow: "0 14px 34px rgba(0,0,0,0.48)",
            transform: "rotate(-1deg)",
          }}
        >
          <div
            style={{
              fontFamily: ff("BeVietnamPro-Bold.ttf"),
              fontSize: 54,
              lineHeight: 1.15,
              color: "#1C1917",
              letterSpacing: -0.5,
              whiteSpace: "nowrap",
            }}
          >
            CHƯA ĐẺ ĐÃ BỊ TRĨ
          </div>
        </div>
      </CenterSafeBox>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={12} durationInFrames={28}>
        <Audio src={staticFile("assets/sfx/whoosh_fast_clean.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={30} durationInFrames={24}>
        <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- HOOK 05: Grid 2×2 — 3 dòng so le Vàng & Trắng phẳng đổ bóng (v5) ---------- */
export const HookVideo05: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const l1Op = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1Y = spring({ frame, fps, config: { damping: 14, stiffness: 210 }, from: 14, to: 0 });
  const l2Op = interpolate(frame, [8, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l2Y = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 210 }, from: 14, to: 0 });
  const l3Op = interpolate(frame, [18, 23], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l3S = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 11, stiffness: 250 }, from: 0.86, to: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B", overflow: "hidden" }}>
      <style>{css}</style>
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
        <VideoCell file="img_8972.mp4" startFrom={0} pos="50% 48%" />
        <VideoCell file="b144d34162514996b22d6e6c2d05ea25.mp4" startFrom={570} pos="50% 24%" />
        <VideoCell file="66e9d207d2cc4ee2a9d619027ef6cd49.mp4" startFrom={15} pos="50% 26%" />
        <VideoCell file="b86016d4c316477cac3ecbc45f91e9fa.mp4" startFrom={315} pos="50% 44%" />
      </div>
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
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontWeight: 900,
            fontSize: 62,
            lineHeight: 1.18,
            color: "#FFE44D",
            letterSpacing: 0.5,
            textShadow: "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)",
            whiteSpace: "nowrap",
            opacity: l1Op,
            transform: `translateY(${l1Y}px)`,
          }}
        >
          BẦU 29W TĂNG 20KG
        </div>
        <div
          style={{
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontSize: 46,
            lineHeight: 1.25,
            marginTop: 4,
            color: "#FFFFFF",
            textShadow: "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)",
            whiteSpace: "nowrap",
            opacity: l2Op,
            transform: `translateY(${l2Y}px)`,
          }}
        >
          Không sợ mập chỉ sợ...
        </div>
        <div
          style={{
            alignSelf: "flex-end",
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontWeight: 900,
            fontSize: 62,
            lineHeight: 1.18,
            marginTop: 6,
            color: "#FFE44D",
            letterSpacing: 0.5,
            textShadow: "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)",
            whiteSpace: "nowrap",
            opacity: l3Op,
            transform: `scale(${l3S})`,
          }}
        >
          CHƯA ĐẺ ĐÃ BỊ TRĨ
        </div>
      </div>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={0} durationInFrames={24}>
        <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={18} durationInFrames={20}>
        <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.54} />
      </Sequence>
      <Sequence from={40} durationInFrames={28}>
        <Audio src={staticFile("assets/sfx/ding_message.wav")} volume={0.52} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- HOOK 06: Safe-Frame 2×2 Chuẩn TikTok + DelaGothicOne ---------- */
export const HookVideo06: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frameS = spring({ frame, fps, config: { damping: 16, stiffness: 180 }, from: 0.95, to: 1 });
  const textS = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 12, stiffness: 220 }, from: 0.88, to: 1 });
  const textOp = interpolate(frame, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 44%, #2B2418 0%, #14110B 100%)",
        overflow: "hidden",
      }}
    >
      <style>{css}</style>
      <BadgePill text="Mẫu 6/7  |  Safe-Frame 2×2 Chuẩn TikTok  |  DelaGothicOne" />
      <div
        style={{
          position: "absolute",
          top: 205,
          bottom: 295,
          left: 54,
          right: 54,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 14,
          padding: 14,
          borderRadius: 30,
          backgroundColor: "rgba(255,253,245,0.96)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
          transform: `scale(${frameS})`,
        }}
      >
        {CLIPS_4.map((c, i) => (
          <VideoCell key={i} file={c.file} startFrom={c.start} pos={c.pos} borderRadius={18} />
        ))}
      </div>
      <CenterSafeBox>
        <div
          style={{
            opacity: textOp,
            transform: `scale(${textS})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: ff("Montserrat-Bold.ttf"),
              fontSize: 25,
              letterSpacing: 3,
              color: "#FFFDF5",
              backgroundColor: "rgba(161, 98, 7, 0.92)",
              padding: "6px 22px",
              borderRadius: 8,
              marginBottom: 10,
              boxShadow: "0 6px 18px rgba(0,0,0,0.4)",
            }}
          >
            BẦU 29W TĂNG 20KG
          </div>
          <div
            style={{
              fontFamily: ff("DancingScript-Bold.ttf"),
              fontSize: 66,
              lineHeight: 1.25,
              color: "#FFFDF5",
              textShadow: WHITE_DEEP_SHADOW,
            }}
          >
            Không sợ mập, chỉ sợ...
          </div>
          <GradientText
            stops={HONEY.stops}
            shadow={GOLD_DEEP_SHADOW}
            style={{ fontFamily: ff("DelaGothicOne-Regular.ttf"), fontSize: 48, whiteSpace: "nowrap" }}
          >
            CHƯA ĐẺ ĐÃ BỊ TRĨ
          </GradientText>
        </div>
      </CenterSafeBox>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={6} durationInFrames={28}>
        <Audio src={staticFile("assets/sfx/reveal_cute_pyui.wav")} volume={0.54} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- HOOK 07: Grid 2×2 Reveal Lần Lượt Theo Beat + Cinematic Anton ---------- */
export const HookVideo07: React.FC = () => {
  const css = useHookFontCss();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textStart = 36;
  const rel = Math.max(0, frame - textStart);
  const textOp = interpolate(rel, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textS = spring({ frame: rel, fps, config: { damping: 12, stiffness: 230 }, from: 0.85, to: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B", overflow: "hidden" }}>
      <style>{css}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#14110B",
          padding: 8,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 8,
        }}
      >
        <VideoCell file="img_8972.mp4" startFrom={0} pos="50% 48%" borderRadius={14} border="2px solid rgba(253,233,169,0.5)" revealFrame={0} />
        <VideoCell file="b144d34162514996b22d6e6c2d05ea25.mp4" startFrom={570} pos="50% 24%" borderRadius={14} border="2px solid rgba(253,233,169,0.5)" revealFrame={10} />
        <VideoCell file="66e9d207d2cc4ee2a9d619027ef6cd49.mp4" startFrom={15} pos="50% 26%" borderRadius={14} border="2px solid rgba(253,233,169,0.5)" revealFrame={20} />
        <VideoCell file="b86016d4c316477cac3ecbc45f91e9fa.mp4" startFrom={1485} pos="50% 34%" borderRadius={14} border="2px solid rgba(253,233,169,0.5)" revealFrame={30} />
      </div>
      <BadgePill text="Mẫu 7/7  |  Grid 2×2 Reveal Theo Beat  |  Cinematic Anton" />
      <CenterSafeBox>
        {frame >= textStart && (
          <div
            style={{
              opacity: textOp,
              transform: `scale(${textS})`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontFamily: ff("Georama-Regular.ttf"),
                fontSize: 25,
                letterSpacing: 4.5,
                color: "#FDE9A9",
                backgroundColor: "rgba(18,15,10,0.72)",
                padding: "6px 22px",
                borderRadius: 999,
                marginBottom: 10,
                boxShadow: "0 6px 18px rgba(0,0,0,0.4)",
              }}
            >
              BẦU 29W TĂNG 20KG
            </div>
            <div
              style={{
                fontFamily: ff("BeVietnamPro-Medium.ttf"),
                fontSize: 44,
                lineHeight: 1.3,
                color: "#FFFFFF",
                textShadow: WHITE_DEEP_SHADOW,
              }}
            >
              Không sợ mập, chỉ sợ...
            </div>
            <GradientText
              stops={HONEY.stops}
              shadow={GOLD_DEEP_SHADOW}
              style={{
                fontFamily: ff("Anton-Regular.ttf"),
                fontSize: 82,
                letterSpacing: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              CHƯA ĐẺ ĐÃ BỊ TRĨ
            </GradientText>
          </div>
        )}
      </CenterSafeBox>
      <DuckedBgm src="assets/bgm/bgm_upbeat_unbox.mp3" volume={0.14} />
      <Sequence from={0} durationInFrames={18}>
        <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={20} durationInFrames={18}>
        <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={36} durationInFrames={36}>
        <Audio src={staticFile("assets/sfx/impact_dramatic.wav")} volume={0.56} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------- ALL 7 HOOKS COMPILATION VIDEO ---------- */
const HOOK_ITEMS: { num: string; title: string; Comp: React.FC }[] = [
  { num: "MẪU 1/7", title: "Grid 2×2 Viền Kem + Split-Beat Anton", Comp: HookVideo01 },
  { num: "MẪU 2/7", title: "Grid 2×2 Bo Góc + Thẻ Kính Tối Viền Vàng", Comp: HookVideo02 },
  { num: "MẪU 3/7", title: "4 Dải Ngang (strips-4) + Kanit Black", Comp: HookVideo03 },
  { num: "MẪU 4/7", title: "Bento 4 Ô + Quét Bút Dạ Vàng", Comp: HookVideo04 },
  { num: "MẪU 5/7", title: "Grid 2×2 Line Vàng + Editorial Playfair", Comp: HookVideo05 },
  { num: "MẪU 6/7", title: "Safe-Frame 2×2 Chuẩn TikTok + DelaGothicOne", Comp: HookVideo06 },
  { num: "MẪU 7/7", title: "Grid 2×2 Reveal Theo Beat + Cinematic Anton", Comp: HookVideo07 },
];

export const ALL_7_HOOKS_VIDEO_DURATION = HOOK_ITEMS.length * (HOOK_VIDEO_FRAMES + BUMPER_FRAMES);

export const All7HooksVideo: React.FC = () => {
  const css = useHookFontCss();
  return (
    <AbsoluteFill style={{ backgroundColor: "#11100C" }}>
      <style>{css}</style>
      {HOOK_ITEMS.map((item, i) => {
        const start = i * (HOOK_VIDEO_FRAMES + BUMPER_FRAMES);
        const Comp = item.Comp;
        return (
          <React.Fragment key={i}>
            <Sequence from={start} durationInFrames={BUMPER_FRAMES}>
              <AbsoluteFill
                style={{
                  background: "radial-gradient(circle at 50% 45%, #2D2414 0%, #11100C 100%)",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  padding: 60,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: ff("Montserrat-Bold.ttf"),
                    fontSize: 34,
                    letterSpacing: 6,
                    color: "#FDE9A9",
                    marginBottom: 16,
                  }}
                >
                  {item.num}
                </div>
                <GradientText
                  stops={HONEY.stops}
                  shadow={GOLD_DEEP_SHADOW}
                  style={{
                    fontFamily: ff("BeVietnamPro-Bold.ttf"),
                    fontSize: 44,
                  }}
                >
                  {item.title}
                </GradientText>
              </AbsoluteFill>
            </Sequence>
            <Sequence from={start + BUMPER_FRAMES} durationInFrames={HOOK_VIDEO_FRAMES}>
              <Comp />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
