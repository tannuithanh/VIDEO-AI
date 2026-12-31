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

const CLIPS = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-02/clips";
const VOICE = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-02/voice_v2.wav";
const BGM = "assets/bgm/bgm_warm_cute.mp3";
const PINK = TEXT_PRESETS["pastel-pink"];

export const TAP02_DURATION_FRAMES = 840; // 28.0s @ 30fps

const FONT_FILES = [
  "AlexBrush-Regular.ttf",
  "BeVietnamPro-Black.ttf",
  "BeVietnamPro-Bold.ttf",
  "BeVietnamPro-Medium.ttf",
  "BeVietnamPro-SemiBold.ttf",
  "Kanit-Black.ttf",
];

function ff(file: string): string {
  return `t02_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

const Clip: React.FC<{
  src: string;
  startFrom?: number;
  zoomFrom?: number;
  zoomTo?: number;
  position?: string;
}> = ({ src, startFrom = 0, zoomFrom = 1.0, zoomTo = 1.06, position = "50% 50%" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <OffthreadVideo
      src={staticFile(src)}
      muted
      startFrom={startFrom}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: position,
        transform: `scale(${scale})`,
      }}
    />
  );
};

const TapeNote: React.FC<{
  text: string;
  sub?: string;
  rotate?: number;
  style: React.CSSProperties;
  fontSize?: number;
}> = ({ text, sub, rotate = -2, style, fontSize = 44 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 11, stiffness: 250 }, from: 0.72, to: 1 });
  const opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        transform: `rotate(${rotate}deg) scale(${scale})`,
        opacity,
        backgroundColor: "#FFF5F9",
        border: "3px solid rgba(224,82,134,0.48)",
        borderRadius: 16,
        padding: sub ? "26px 36px 22px" : "24px 34px 18px",
        boxShadow: "0 14px 36px rgba(58,31,44,0.28)",
        textAlign: "center",
        zIndex: 8,
        ...style,
      }}
    >
      {/* Translucent pink washi tape strip */}
      <div
        style={{
          position: "absolute",
          top: -16,
          left: "50%",
          transform: "translateX(-50%) rotate(1.5deg)",
          width: 108,
          height: 30,
          backgroundColor: "rgba(255,179,209,0.86)",
          borderRadius: 4,
          boxShadow: "0 3px 8px rgba(0,0,0,0.12)",
        }}
      />
      <div
        style={{
          fontFamily: ff("BeVietnamPro-Bold.ttf"),
          fontSize,
          lineHeight: 1.24,
          color: "#3A1F2C",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 12,
            display: "inline-block",
            backgroundColor: "#E05286",
            color: "#FFFFFF",
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontSize: 30,
            padding: "10px 26px",
            borderRadius: 999,
            boxShadow: "0 6px 18px rgba(224,82,134,0.38)",
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

const PipVideoCard: React.FC<{
  src: string;
  startFrom?: number;
  rotate?: number;
  top?: number;
  right?: number;
  width?: number;
  height?: number;
  position?: string;
}> = ({
  src,
  startFrom = 0,
  rotate = 4,
  top = 148,
  right = 46,
  width = 300,
  height = 420,
  position = "50% 40%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 11, stiffness: 230 }, from: 0.65, to: 1 });
  const opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top,
        right,
        width,
        height,
        borderRadius: 26,
        border: "8px solid #FFFFFF",
        overflow: "hidden",
        transform: `rotate(${rotate}deg) scale(${scale})`,
        opacity,
        boxShadow: "0 20px 48px rgba(58,31,44,0.36)",
        backgroundColor: "#FFF5F9",
        zIndex: 7,
      }}
    >
      <Clip src={src} startFrom={startFrom} zoomFrom={1.02} zoomTo={1.08} position={position} />
    </div>
  );
};

const SoftFlash: React.FC<{ atFrame: number; duration?: number; peak?: number }> = ({
  atFrame,
  duration = 7,
  peak = 0.55,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - atFrame;
  if (rel < 0 || rel > duration) return null;
  const opacity = interpolate(rel, [0, 1, duration], [peak, peak * 0.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        opacity,
        pointerEvents: "none",
        zIndex: 12,
      }}
    />
  );
};

const AnimatedHook7: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    { src: `${CLIPS}/img_9565.mp4`, start: 10, pos: "50% 55%", delay: 0, rot: -1.6 },
    { src: `${CLIPS}/img_9568.mp4`, start: 240, pos: "50% 45%", delay: 4, rot: 1.6 },
    { src: `${CLIPS}/img_9572.mp4`, start: 0, pos: "50% 50%", delay: 8, rot: -1.2 },
    { src: `${CLIPS}/img_9579.mp4`, start: 90, pos: "50% 35%", delay: 12, rot: 1.4 },
  ];

  // Line 1 (f10): spring rise + white luminous glow
  const l1Rel = Math.max(0, frame - 10);
  const l1Opacity = interpolate(frame, [10, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1Y = spring({ frame: l1Rel, fps, config: { damping: 12, stiffness: 210 }, from: 36, to: 0 });
  const l1Scale = spring({ frame: l1Rel, fps, config: { damping: 12, stiffness: 220 }, from: 0.85, to: 1 });

  // Line 2 (f18): high-energy slam-pop + pulsing pastel-pink neon bloom
  const l2Rel = Math.max(0, frame - 18);
  const l2Opacity = interpolate(frame, [18, 21], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l2Scale = spring({ frame: l2Rel, fps, config: { damping: 9, stiffness: 260, mass: 0.75 }, from: 1.75, to: 1 });
  const glowPulse = frame >= 18 ? 0.85 + 0.35 * Math.sin((frame - 18) * 0.22) : 0;

  // Expanding pastel-pink shockwave ring at f18
  const swRel = frame - 18;
  const swProgress = interpolate(swRel, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const swEased = 1 - Math.pow(1 - swProgress, 3);
  const swSize = interpolate(swEased, [0, 1], [140, 1280]);
  const swOpacity = interpolate(swProgress, [0, 0.14, 1], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Two diagonal shimmer light sweeps (f24-54 and f76-104)
  const sweep1 = frame >= 24 && frame <= 54 ? interpolate(frame, [24, 54], [-55, 155]) : null;
  const sweep2 = frame >= 76 && frame <= 104 ? interpolate(frame, [76, 104], [-55, 155]) : null;

  // Floating pastel-pink/white bokeh sparkles (deterministic)
  const sparkles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const s1 = Math.sin(i * 17.31) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const s2 = Math.sin(i * 63.17 + 1.2) * 43758.5453;
        const r2 = s2 - Math.floor(s2);
        return {
          x: 6 + r1 * 88,
          yStart: 12 + r2 * 82,
          size: 8 + (i % 4) * 5,
          speed: 0.7 + r2 * 1.1,
          phase: r1 * Math.PI * 2,
          isWhite: i % 3 === 0,
        };
      }),
    []
  );

  // Subtle camera bounce on slam frame
  const camScale = frame >= 18 && frame <= 32
    ? interpolate(frame, [18, 21, 32], [1.03, 1.0, 1.0], { extrapolateRight: "clamp" })
    : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF5F9", overflow: "hidden", transform: `scale(${camScale})` }}>
      {/* Staggered Polaroid 2x2 live video cards */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "210px 28px 180px 28px",
          boxSizing: "border-box",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 18,
        }}
      >
        {cards.map((v, i) => {
          const rel = Math.max(0, frame - v.delay);
          const cardScale = spring({ frame: rel, fps, config: { damping: 12, stiffness: 210 }, from: 0.78, to: 1 });
          const cardOp = interpolate(frame, [v.delay, v.delay + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const cardRot = spring({ frame: rel, fps, config: { damping: 14, stiffness: 160 }, from: v.rot, to: 0 });
          return (
            <div
              key={i}
              style={{
                overflow: "hidden",
                width: "100%",
                height: "100%",
                borderRadius: 24,
                opacity: cardOp,
                transform: `scale(${cardScale}) rotate(${cardRot}deg)`,
                boxShadow: "0 12px 30px rgba(224,82,134,0.22)",
                backgroundColor: "#FFFFFF",
                border: "4px solid rgba(255,255,255,0.92)",
              }}
            >
              <Clip src={v.src} startFrom={v.start} zoomFrom={1.0} zoomTo={1.07} position={v.pos} />
            </div>
          );
        })}
      </div>

      {/* Floating bokeh sparkles */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {sparkles.map((sp, i) => {
          const y = ((sp.yStart - frame * sp.speed * 0.45) % 100 + 100) % 100;
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.16 + sp.phase));
          const col = sp.isWhite ? "#FFFFFF" : "#FF85B3";
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${sp.x}%`,
                top: `${y}%`,
                width: sp.size,
                height: sp.size,
                borderRadius: "50%",
                backgroundColor: col,
                boxShadow: `0 0 ${sp.size * 2.5}px ${col}`,
                opacity: tw * 0.78,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Expanding pastel-pink shockwave ring on Line 2 slam (f18) */}
      {swRel >= 0 && swRel <= 26 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "49%",
            width: swSize,
            height: swSize,
            borderRadius: "50%",
            border: `${interpolate(swProgress, [0, 1], [12, 2])}px solid #FF85B3`,
            boxShadow: "0 0 42px rgba(255,133,179,0.85), inset 0 0 28px rgba(255,227,240,0.65)",
            transform: "translate(-50%, -50%)",
            opacity: swOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Animated Glowing Hook Text */}
      <div
        style={{
          position: "absolute",
          top: 845,
          left: 58,
          right: 58,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 8,
        }}
      >
        <div
          style={{
            opacity: l1Opacity,
            transform: `translateY(${l1Y}px) scale(${l1Scale})`,
            fontFamily: ff("AlexBrush-Regular.ttf"),
            fontSize: 80,
            lineHeight: 1.32,
            color: "#FFFFFF",
            textShadow: "0 0 18px rgba(255,255,255,0.92), 0 0 36px rgba(255,133,179,0.75), 0 6px 20px rgba(58,31,44,0.65)",
            whiteSpace: "nowrap",
          }}
        >
          Từ bố bỉm sang dân công sở
        </div>

        <div
          style={{
            opacity: l2Opacity,
            transform: `scale(${l2Scale})`,
            marginTop: 2,
            filter: `drop-shadow(0 0 ${14 * glowPulse}px rgba(255,133,179,0.95)) drop-shadow(0 0 ${32 * glowPulse}px rgba(224,82,134,0.72)) drop-shadow(0 8px 20px rgba(58,31,44,0.55))`,
          }}
        >
          <GradientText
            stops={PINK.stops}
            shadow={PINK.shadow}
            style={{
              fontFamily: ff("BeVietnamPro-Black.ttf"),
              fontSize: 66,
              whiteSpace: "nowrap",
            }}
          >
            CHỈ TRONG 2 TIẾNG!
          </GradientText>
        </div>
      </div>

      {/* Diagonal shimmering light sweeps across the Hook */}
      {[sweep1, sweep2].map((pos, idx) =>
        pos === null ? null : (
          <div
            key={idx}
            style={{
              position: "absolute",
              inset: -80,
              pointerEvents: "none",
              overflow: "hidden",
              zIndex: 9,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "-30%",
                bottom: "-30%",
                left: `${pos}%`,
                width: "26%",
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,240,248,0.65) 50%, rgba(255,255,255,0) 100%)",
                transform: "rotate(-22deg)",
                filter: "blur(8px)",
                mixBlendMode: "screen",
              }}
            />
          </div>
        )
      )}

      {/* Soft blush-white flash burst at Line 2 slam (f18) */}
      <SoftFlash atFrame={18} duration={11} peak={0.62} />
    </AbsoluteFill>
  );
};

export const Tap02ScrapbookVideo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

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
    <AbsoluteFill style={{ backgroundColor: "#FFF5F9", overflow: "hidden" }}>
      <style>{fontFaceCss}</style>

      {/* ============ SCENE 1: HOOK 7 POLAROID 2x2 LIVE VIDEO + ANIMATIONS (0.00–4.12s | f0–124) ============ */}
      <Sequence from={0} durationInFrames={124}>
        <AnimatedHook7 />
      </Sequence>

      {/* ============ SCENE 2: MỞ CỔNG -> CHÁO NÓNG & BẠC XỈU VỢ (4.12–7.88s | f124–236) ============ */}
      <Sequence from={124} durationInFrames={36}>
        <Clip src={`${CLIPS}/img_9566.mp4`} startFrom={0} zoomFrom={1.0} zoomTo={1.05} />
      </Sequence>
      <Sequence from={160} durationInFrames={76}>
        <Clip src={`${CLIPS}/img_9565.mp4`} startFrom={10} zoomFrom={1.0} zoomTo={1.08} />
        <Sequence from={8}>
          <TapeNote text="Cháo nóng" rotate={-4} style={{ top: 820, left: 48 }} />
        </Sequence>
        <Sequence from={26}>
          <TapeNote text="Bạc xỉu" rotate={3.5} style={{ top: 720, right: 48 }} />
        </Sequence>
      </Sequence>

      {/* ============ SCENE 3: ĐÚT CHO CON ĂN (7.88–12.34s | f236–370) ============ */}
      <Sequence from={236} durationInFrames={67}>
        <Clip src={`${CLIPS}/img_9568.mp4`} startFrom={210} zoomFrom={1.0} zoomTo={1.06} />
      </Sequence>
      <Sequence from={303} durationInFrames={67}>
        <Clip src={`${CLIPS}/img_9568.mp4`} startFrom={480} zoomFrom={1.02} zoomTo={1.08} />
      </Sequence>
      <Sequence from={248} durationInFrames={112}>
        <TapeNote text="06:45 — Đút con ăn no nê" rotate={-1.5} style={{ bottom: 290, left: 96 }} fontSize={40} />
      </Sequence>

      {/* ============ SCENE 4: LÁI XE NẮNG SỚM + PiP MẶT NGÁP NGỦ (12.34–16.90s | f370–507) ============ */}
      <Sequence from={370} durationInFrames={83}>
        <Clip src={`${CLIPS}/img_9569.mp4`} startFrom={0} zoomFrom={1.0} zoomTo={1.07} />
      </Sequence>
      <Sequence from={453} durationInFrames={54}>
        <Clip src={`${CLIPS}/img_9570.mp4`} startFrom={90} zoomFrom={1.0} zoomTo={1.06} />
      </Sequence>
      <Sequence from={396} durationInFrames={111}>
        <PipVideoCard src={`${CLIPS}/img_9571.mp4`} startFrom={80} rotate={4} top={156} right={44} width={300} height={420} />
      </Sequence>
      <Sequence from={382} durationInFrames={118}>
        <TapeNote text="Vẫn hơi buồn ngủ haha" rotate={-2} style={{ bottom: 290, left: 66 }} fontSize={40} />
      </Sequence>

      {/* ============ SCENE 5: BÁNH MỲ SÁNG + PiP LY ĐEN ĐÁ (16.90–21.50s | f507–645) ============ */}
      <Sequence from={507} durationInFrames={96}>
        <Clip src={`${CLIPS}/img_9572.mp4`} startFrom={0} zoomFrom={1.0} zoomTo={1.07} />
        <Sequence from={42}>
          <PipVideoCard src={`${CLIPS}/img_9577.mp4`} startFrom={0} rotate={3.5} top={148} right={44} width={310} height={430} position="50% 42%" />
        </Sequence>
        <Sequence from={14}>
          <TapeNote text="Combo sáng của tui" rotate={-2} style={{ bottom: 290, left: 74 }} fontSize={42} />
        </Sequence>
      </Sequence>
      <Sequence from={603} durationInFrames={42}>
        <Clip src={`${CLIPS}/img_9577.mp4`} startFrom={0} zoomFrom={1.02} zoomTo={1.09} />
        <TapeNote text="Đen đá không đường" rotate={1.8} style={{ bottom: 290, left: 108 }} fontSize={42} />
      </Sequence>

      {/* ============ SCENE 6: LÀM VIỆC (THỞ SẠCH) -> CTA NOTE (21.50–28.00s | f645–840) ============ */}
      <Sequence from={645} durationInFrames={73}>
        <Clip src={`${CLIPS}/img_9578.mp4`} startFrom={180} zoomFrom={1.0} zoomTo={1.06} />
      </Sequence>
      <Sequence from={718} durationInFrames={122}>
        <Clip src={`${CLIPS}/img_9579.mp4`} startFrom={90} zoomFrom={1.0} zoomTo={1.07} />
        <Sequence from={8}>
          <TapeNote
            text="Sáng mấy ông ăn gì?"
            sub="Bình luận bên dưới nha"
            rotate={-1.5}
            style={{ bottom: 280, left: 120, right: 120 }}
            fontSize={44}
          />
        </Sequence>
      </Sequence>

      {/* Crisp scene transition flashes on major context switches */}
      <SoftFlash atFrame={124} duration={7} peak={0.55} />
      <SoftFlash atFrame={370} duration={7} peak={0.52} />

      {/* ============ 3-LAYER AUDIO MIX ============ */}
      {/* 1. Voiceover: Genuine Gemini TTS Puck (27.40s) */}
      <Sequence from={0}>
        <Audio src={staticFile(VOICE)} volume={1.0} />
      </Sequence>

      {/* 2. Ducked BGM: bgm_warm_cute.mp3 at 0.14 */}
      <Audio
        src={staticFile(BGM)}
        loop
        volume={(f) =>
          interpolate(
            f,
            [0, 10, durationInFrames - 45, durationInFrames],
            [0, 0.14, 0.14, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          )
        }
      />

      {/* 3. Clean SFX (frame-locked Hook animations + Quạ HD spacing >= 0.9s) */}
      <Sequence from={0} durationInFrames={28}>
        <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={18} durationInFrames={24}>
        <Audio src={staticFile("assets/sfx/reveal_cute_pyui.wav")} volume={0.55} />
      </Sequence>
      <Sequence from={52} durationInFrames={36}>
        <Audio src={staticFile("assets/sfx/sparkle_magic.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={121} durationInFrames={26}>
        <Audio src={staticFile("assets/sfx/whoosh_fast_clean.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={168} durationInFrames={24}>
        <Audio src={staticFile("assets/sfx/fx_pop_card_flip.wav")} volume={0.46} />
      </Sequence>
      <Sequence from={367} durationInFrames={28}>
        <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={396} durationInFrames={18}>
        <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={549} durationInFrames={26}>
        <Audio src={staticFile("assets/sfx/ding_message.wav")} volume={0.48} />
      </Sequence>
      <Sequence from={726} durationInFrames={24}>
        <Audio src={staticFile("assets/sfx/fx_pop_card_flip.wav")} volume={0.48} />
      </Sequence>
    </AbsoluteFill>
  );
};
