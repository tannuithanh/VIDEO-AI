import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { OVERLAP_TRANSITIONS, SceneTransitionWrapper } from "./SceneTransitions";
import type { TransitionInType } from "./types";

interface SlideSpec {
  title: string;
  subtitle: string;
  badge: string;
  bg: string;
  accent: string;
  shape: "circle" | "grid" | "diamond" | "bars" | "triangle" | "stripes" | "rings" | "hex";
  transitionIn: TransitionInType;
  transitionFrames: number;
  sfxFile?: string;
  sfxOffset?: number; // frames relative to slide start
}

const SLIDE_DUR = 60; // 2.0s @ 30fps

const SLIDES: SlideSpec[] = [
  {
    title: "DEMO CHUYỂN CẢNH",
    subtitle: "7 hiệu ứng mượt trong SceneTransitions.tsx",
    badge: "00 / 07",
    bg: "linear-gradient(155deg, #0F172A 0%, #1E293B 100%)",
    accent: "#38BDF8",
    shape: "rings",
    transitionIn: "none",
    transitionFrames: 12,
    sfxFile: "whoosh_swish_clean.wav",
    sfxOffset: 0,
  },
  {
    title: "1. CROSS-DISSOLVE",
    subtitle: "Mờ chồng êm ái (12 frame · 0.40s)",
    badge: "01 / 07",
    bg: "linear-gradient(155deg, #E11D48 0%, #FB7185 100%)",
    accent: "#FFF1F2",
    shape: "circle",
    transitionIn: "cross-dissolve",
    transitionFrames: 12,
  },
  {
    title: "2. FLASH-WHITE",
    subtitle: "Lóe sáng đối xứng 2 phía (12 frame)",
    badge: "02 / 07",
    bg: "linear-gradient(155deg, #0284C7 0%, #38BDF8 100%)",
    accent: "#E0F2FE",
    shape: "diamond",
    transitionIn: "flash-white",
    transitionFrames: 12,
    sfxFile: "whoosh_movie_flash.wav",
    sfxOffset: -3,
  },
  {
    title: "3. FILM-BURN",
    subtitle: "Cháy phim vàng ấm đối xứng (14 frame)",
    badge: "03 / 07",
    bg: "linear-gradient(155deg, #B45309 0%, #F59E0B 100%)",
    accent: "#FEF3C7",
    shape: "grid",
    transitionIn: "film-burn",
    transitionFrames: 14,
    sfxFile: "transition_film_burn.wav",
    sfxOffset: -2,
  },
  {
    title: "4. WHIP-LEFT",
    subtitle: "Đẩy cảnh liền mép mượt (12 frame)",
    badge: "04 / 07",
    bg: "linear-gradient(155deg, #059669 0%, #34D399 100%)",
    accent: "#ECFDF5",
    shape: "bars",
    transitionIn: "whip-left",
    transitionFrames: 12,
    sfxFile: "whoosh_swish_clean.wav",
    sfxOffset: -3,
  },
  {
    title: "5. WHIP-UP",
    subtitle: "Đẩy cảnh lên liền mép (12 frame)",
    badge: "05 / 07",
    bg: "linear-gradient(155deg, #6D28D9 0%, #A78BFA 100%)",
    accent: "#F5F3FF",
    shape: "triangle",
    transitionIn: "whip-up",
    transitionFrames: 12,
    sfxFile: "fx_double_take_whoosh.wav",
    sfxOffset: -3,
  },
  {
    title: "6. WIPE-LEFT",
    subtitle: "Mặt nạ gradient mềm (12 frame)",
    badge: "06 / 07",
    bg: "linear-gradient(155deg, #BE185D 0%, #F472B6 100%)",
    accent: "#FCE7F3",
    shape: "stripes",
    transitionIn: "wipe-left",
    transitionFrames: 12,
    sfxFile: "fx_paper_tear.wav",
    sfxOffset: -2,
  },
  {
    title: "7. ZOOM-BLUR",
    subtitle: "Phóng nhẹ 1.10→1.0 + blur 4px (12 frame)",
    badge: "07 / 07",
    bg: "linear-gradient(155deg, #0F766E 0%, #2DD4BF 100%)",
    accent: "#CCFBF1",
    shape: "hex",
    transitionIn: "zoom-blur",
    transitionFrames: 12,
    sfxFile: "whoosh_zoom.wav",
    sfxOffset: -3,
  },
];

const ShapeArtwork: React.FC<{ shape: SlideSpec["shape"]; color: string }> = ({
  shape,
  color,
}) => {
  switch (shape) {
    case "circle":
      return (
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: "50%",
            border: `18px solid ${color}`,
            opacity: 0.9,
          }}
        />
      );
    case "diamond":
      return (
        <div
          style={{
            width: 240,
            height: 240,
            border: `18px solid ${color}`,
            transform: "rotate(45deg)",
            borderRadius: 28,
            opacity: 0.9,
          }}
        />
      );
    case "grid":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
          {[0, 1, 2, 3].map((k) => (
            <div
              key={k}
              style={{
                width: 120,
                height: 120,
                borderRadius: 26,
                backgroundColor: color,
                opacity: k % 2 === 0 ? 0.92 : 0.45,
              }}
            />
          ))}
        </div>
      );
    case "bars":
      return (
        <div style={{ display: "flex", gap: 26, alignItems: "flex-end", height: 260 }}>
          {[130, 210, 260, 175].map((h, k) => (
            <div
              key={k}
              style={{
                width: 56,
                height: h,
                borderRadius: 28,
                backgroundColor: color,
                opacity: 0.9,
              }}
            />
          ))}
        </div>
      );
    case "triangle":
      return (
        <svg width={290} height={260} viewBox="0 0 290 260">
          <polygon
            points="145,16 274,244 16,244"
            fill="none"
            stroke={color}
            strokeWidth={18}
            strokeLinejoin="round"
            opacity={0.92}
          />
        </svg>
      );
    case "stripes":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 320 }}>
          {[1, 0.72, 0.88, 0.56].map((w, k) => (
            <div
              key={k}
              style={{
                width: `${w * 100}%`,
                height: 36,
                borderRadius: 999,
                backgroundColor: color,
                opacity: 0.92,
              }}
            />
          ))}
        </div>
      );
    case "hex":
      return (
        <svg width={290} height={290} viewBox="0 0 290 290">
          <polygon
            points="145,18 258,82 258,208 145,272 32,208 32,82"
            fill="none"
            stroke={color}
            strokeWidth={18}
            strokeLinejoin="round"
            opacity={0.92}
          />
        </svg>
      );
    case "rings":
    default:
      return (
        <div style={{ position: "relative", width: 300, height: 300 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: `12px solid ${color}`,
              opacity: 0.9,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 52,
              borderRadius: "50%",
              border: `12px solid ${color}`,
              opacity: 0.55,
            }}
          />
        </div>
      );
  }
};

export const TransitionShowcase: React.FC = () => {
  const fontFaceCss = `
@font-face {
  font-family: 'ts_Black';
  src: url('${staticFile("assets/fonts/BeVietnamPro-Black.ttf")}') format('truetype');
  font-display: block;
}
@font-face {
  font-family: 'ts_Semi';
  src: url('${staticFile("assets/fonts/BeVietnamPro-SemiBold.ttf")}') format('truetype');
  font-display: block;
}`;

  const totalFrames = SLIDES.length * SLIDE_DUR;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
      <style>{fontFaceCss}</style>

      {SLIDES.map((slide, idx) => {
        const fromFrame = idx * SLIDE_DUR;
        const nextSlide = SLIDES[idx + 1];
        const needsOverlap =
          nextSlide !== undefined && OVERLAP_TRANSITIONS.includes(nextSlide.transitionIn);
        const overlapFrames = needsOverlap
          ? Math.min(nextSlide.transitionFrames, Math.max(0, totalFrames - (fromFrame + SLIDE_DUR)))
          : 0;

        return (
          <Sequence
            key={`slide-${idx}`}
            name={`Slide ${idx}: ${slide.title}`}
            from={fromFrame}
            durationInFrames={SLIDE_DUR + overlapFrames}
          >
            <SceneTransitionWrapper
              transitionIn={slide.transitionIn}
              transitionFrames={slide.transitionFrames}
              nextTransitionIn={nextSlide?.transitionIn}
              nextTransitionFrames={nextSlide?.transitionFrames}
              baseDurationFrames={SLIDE_DUR}
            >
              <AbsoluteFill
                style={{
                  background: slide.bg,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 80,
                }}
              >
                {/* Mock card frame so motion/wipe/dissolve edges are unmistakable */}
                <div
                  style={{
                    width: 820,
                    height: 1120,
                    borderRadius: 56,
                    backgroundColor: "rgba(255,255,255,0.12)",
                    border: "3px solid rgba(255,255,255,0.34)",
                    boxShadow: "0 30px 70px rgba(0,0,0,0.28)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "76px 56px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      padding: "12px 34px",
                      borderRadius: 999,
                      backgroundColor: "rgba(255,255,255,0.22)",
                      color: "#FFFFFF",
                      fontFamily: "ts_Semi",
                      fontSize: 32,
                      letterSpacing: 3,
                    }}
                  >
                    {slide.badge}
                  </div>

                  <ShapeArtwork shape={slide.shape} color={slide.accent} />

                  <div>
                    <div
                      style={{
                        fontFamily: "ts_Black",
                        fontSize: 64,
                        lineHeight: 1.15,
                        color: "#FFFFFF",
                        textShadow: "0 6px 18px rgba(0,0,0,0.28)",
                        marginBottom: 20,
                      }}
                    >
                      {slide.title}
                    </div>
                    <div
                      style={{
                        fontFamily: "ts_Semi",
                        fontSize: 34,
                        lineHeight: 1.35,
                        color: "rgba(255,255,255,0.92)",
                      }}
                    >
                      {slide.subtitle}
                    </div>
                  </div>
                </div>
              </AbsoluteFill>
            </SceneTransitionWrapper>
          </Sequence>
        );
      })}

      {/* Matching SFX cues */}
      {SLIDES.map((slide, idx) => {
        if (!slide.sfxFile) return null;
        const atFrame = Math.max(0, idx * SLIDE_DUR + (slide.sfxOffset ?? 0));
        return (
          <Sequence
            key={`sfx-${idx}`}
            name={`SFX: ${slide.sfxFile}`}
            from={atFrame}
            layout="none"
          >
            <Audio src={staticFile(`assets/sfx/${slide.sfxFile}`)} volume={0.55} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
