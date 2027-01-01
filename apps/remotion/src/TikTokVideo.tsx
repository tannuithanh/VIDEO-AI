import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { computeCameraTransform } from "./CameraMotion";
import { ReviewCard } from "./ReviewCard";
import {
  ColorSwatchBarOverlay,
  CompareBadgeOverlay,
  DimensionLinesOverlay,
  GradientText,
  KeywordPopOverlay,
  MagnifierOverlay,
  PointerCalloutOverlay,
  PrivacyBlurOverlay,
  ShoppingCartBadge,
  TEXT_PRESETS,
} from "./SceneEffects";
import { OVERLAP_TRANSITIONS, SceneTransitionWrapper } from "./SceneTransitions";
import type { EditSpec, KeyCallout, ReviewCardSpec, SceneCue, TextPresetName } from "./types";

function fontFamilyFromFile(fileName: string): string {
  return `font_${fileName.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

function renderHighlightedLine(
  text: string,
  highlightWord?: string,
  highlightColor = "#FFE44D"
): React.ReactNode {
  const hw = (highlightWord ?? "").trim();
  if (!hw) {
    return text;
  }
  const idx = text.toLowerCase().indexOf(hw.toLowerCase());
  if (idx === -1) {
    return text;
  }
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: highlightColor }}>
        {text.slice(idx, idx + hw.length)}
      </span>
      {text.slice(idx + hw.length)}
    </>
  );
}

interface AutoSfxCue {
  file: string;
  volume: number;
  preLapFrames: number;
  maxFrames: number;
}

function resolveAutoTransitionSfx(scene: SceneCue): AutoSfxCue | null {
  if (scene.transitionSfx === false) {
    return null;
  }
  const tFrames = scene.transitionFrames ?? 8;
  if (typeof scene.transitionSfx === "string" && scene.transitionSfx.trim()) {
    return {
      file: scene.transitionSfx.trim(),
      volume: scene.transitionSfxVolume ?? 0.48,
      preLapFrames: 2,
      maxFrames: Math.max(5, tFrames),
    };
  }

  let base: AutoSfxCue | null = null;
  switch (scene.transitionIn) {
    case "zoom-blur":
      base = {
        file: "whoosh_zoom.wav",
        volume: 0.30,
        preLapFrames: 2,
        maxFrames: 11,
      };
      break;
    case "whip-left":
    case "whip-right":
    case "whip-up":
      base = {
        file: "whoosh_whip.wav",
        volume: 0.28,
        preLapFrames: 2,
        maxFrames: 9,
      };
      break;
    case "wipe-left":
      base = {
        file: "whoosh_whip.wav",
        volume: 0.26,
        preLapFrames: 2,
        maxFrames: 9,
      };
      break;
    case "film-burn":
      base = {
        file: "transition_film_burn.wav",
        volume: 0.28,
        preLapFrames: 2,
        maxFrames: 9,
      };
      break;
    case "flash-white":
      base = {
        file: "transition_film_burn.wav",
        volume: 0.26,
        preLapFrames: 1,
        maxFrames: 9,
      };
      break;
    default:
      break;
  }

  // Camera zoom/pan stays silent unless an explicit transitionIn or transitionSfx is set.
  if (!base) {
    return null;
  }
  return {
    ...base,
    volume: scene.transitionSfxVolume ?? base.volume,
  };
}

const SceneVideoLayer: React.FC<{ scene: SceneCue; durationFrames: number }> = ({
  scene,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { scale, translateX, translateY, transformOrigin } = computeCameraTransform(
    scene,
    frame,
    durationFrames,
    fps
  );
  const baseVol = scene.footageVolume ?? 0;

  if (scene.collage && (scene.collage.videos?.length || scene.collage.frames?.length)) {
    const colScale = interpolate(frame, [0, Math.max(1, durationFrames)], [1.0, 1.045], {
      extrapolateRight: "clamp",
    });
    const positions = scene.collage.positions ?? [];
    const layout = scene.collage.layout;
    const containerStyle: React.CSSProperties =
      layout === "strips-4"
        ? {
            position: "absolute",
            inset: 0,
            backgroundColor: scene.collage.bgColor ?? "#FFFFFF",
            display: "grid",
            gridTemplateColumns: "1fr",
            gridTemplateRows: "repeat(4, 1fr)",
            gap: 6,
          }
        : layout === "polaroid-2x2"
          ? {
              position: "absolute",
              inset: 0,
              backgroundColor: scene.collage.bgColor ?? "#FFF5F9",
              padding: "210px 28px 180px 28px",
              boxSizing: "border-box",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: 18,
            }
          : {
              position: "absolute",
              inset: 0,
              backgroundColor: scene.collage.bgColor ?? "#FFFFFF",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap:
                scene.collage.bgColor === "#F59E0B" ||
                scene.collage.bgColor === "#14110B"
                  ? 4
                  : 8,
            };

    const videoItems = scene.collage.videos ?? [];
    const frameItems = scene.collage.frames ?? [];
    const cellStyle: React.CSSProperties = {
      overflow: "hidden",
      width: "100%",
      height: "100%",
      ...(layout === "polaroid-2x2"
        ? {
            borderRadius: 24,
            boxShadow: "0 10px 26px rgba(0,0,0,0.12)",
            backgroundColor: "#F5F5F4",
          }
        : {}),
    };

    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div
          style={{
            ...containerStyle,
            transform: `scale(${colScale.toFixed(4)})`,
            transformOrigin: "50% 50%",
          }}
        >
          {videoItems.length
            ? videoItems.slice(0, 4).map((v, i) => (
                <div key={i} style={cellStyle}>
                  <OffthreadVideo
                    src={staticFile(v.src)}
                    startFrom={Math.max(0, Math.round((v.startSec ?? 0) * fps))}
                    playbackRate={v.playbackRate ?? 1}
                    volume={0}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: v.position ?? positions[i] ?? "50% 50%",
                    }}
                  />
                </div>
              ))
            : frameItems.slice(0, 4).map((src, i) => (
                <div key={i} style={cellStyle}>
                  <Img
                    src={staticFile(src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: positions[i] ?? "50% 50%",
                    }}
                  />
                </div>
              ))}
        </div>
      </AbsoluteFill>
    );
  }

  // 100% original video color — NO filters, NO dark scrim overlays
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile(scene.footageSrc)}
        startFrom={Math.max(0, Math.round(scene.footageStartSec * fps))}
        playbackRate={scene.playbackRate ?? 1}
        volume={(f) => (f < durationFrames ? baseVol : 0)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          transformOrigin,
        }}
      />
    </AbsoluteFill>
  );
};

const SceneCallout: React.FC<{
  callout: KeyCallout;
  durationFrames: number;
  defaultPreset?: TextPresetName;
}> = ({ callout, durationFrames, defaultPreset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const preset = callout.preset ?? "A";

  const mainFont = fontFamilyFromFile("Anton-Regular.ttf");
  const scriptFont = fontFamilyFromFile("Carattere-Regular.ttf");
  const subFont = fontFamilyFromFile("BeVietnamPro-Bold.ttf");
  const kanitBlack = fontFamilyFromFile("Kanit-Black.ttf");
  const kanitItalic = fontFamilyFromFile("Kanit-ExtraBoldItalic.ttf");
  const semiBoldFont = fontFamilyFromFile("BeVietnamPro-SemiBold.ttf");

  let scale = 1;
  let opacity = 1;
  let translateY = 0;

  if (preset === "A") {
    const pop = spring({
      frame,
      fps,
      config: { damping: 13, stiffness: 220, mass: 0.65 },
    });
    scale = interpolate(pop, [0, 1], [0.86, 1]);
    opacity = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  } else {
    opacity = interpolate(frame, [0, 7], [0, 1], { extrapolateRight: "clamp" });
    translateY = interpolate(frame, [0, 7], [16, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  }

  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationFrames - 8), durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const subOpacity = interpolate(frame, [4, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (callout.styleVariant === "clean-minimal") {
    const preset =
      TEXT_PRESETS[callout.textPreset ?? defaultPreset ?? "honey"];
    const baseFont = fontFamilyFromFile(callout.baseFont ?? preset.baseFont);
    const hiFont = fontFamilyFromFile(
      callout.highlightFont ?? preset.highlightFont
    );
    const medFont = fontFamilyFromFile("BeVietnamPro-Medium.ttf");
    return (
      <div
        style={{
          position: "absolute",
          top: callout.top ?? 210,
          left: 44,
          right: 44,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: fadeOut * opacity,
          transform: `translate(${callout.offsetX ?? 0}px, ${translateY}px)`,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: baseFont,
            fontSize: callout.mainSize ?? (callout.accentColor ? 46 : 54),
            lineHeight: 1.35,
            color: "#FFFFFF",
            letterSpacing: 0.2,
            textShadow: preset.baseShadow,
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "baseline",
            justifyContent: "center",
          }}
        >
          {(() => {
            const hw = (callout.highlightWord ?? "").trim();
            if (!hw) {
              return callout.mainLine;
            }
            const idx = callout.mainLine.toLowerCase().indexOf(hw.toLowerCase());
            if (idx === -1) {
              return callout.mainLine;
            }
            return (
              <>
                {callout.mainLine.slice(0, idx)}
                {callout.accentColor ? (
                  <span
                    style={{
                      fontFamily: hiFont,
                      fontSize: callout.highlightSize ?? 76,
                      color: callout.accentColor,
                      margin: "0 10px",
                      textShadow:
                        "0 4px 0 rgba(0,0,0,0.55), 0 10px 24px rgba(0,0,0,0.85), 0 2px 10px rgba(0,0,0,0.75)",
                      display: "inline-block",
                      lineHeight: 1.25,
                    }}
                  >
                    {callout.mainLine.slice(idx, idx + hw.length)}
                  </span>
                ) : (
                  <GradientText
                    stops={preset.stops}
                    shadow={preset.shadow}
                    style={{
                      fontFamily: hiFont,
                      fontSize: callout.highlightSize ?? 78,
                      margin: "0 10px",
                    }}
                  >
                    {callout.mainLine.slice(idx, idx + hw.length)}
                  </GradientText>
                )}
                {callout.mainLine.slice(idx + hw.length)}
              </>
            );
          })()}
        </div>
        {callout.subLine ? (
          <div
            style={{
              marginTop: 8,
              fontFamily: medFont,
              fontSize: 32,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.92)",
              textShadow: "0 3px 14px rgba(0,0,0,0.52)",
              whiteSpace: "nowrap",
            }}
          >
            {callout.subLine}
          </div>
        ) : null}
        {callout.showCartBadge ? (
          <div style={{ opacity: subOpacity }}>
            <ShoppingCartBadge
              label={callout.cartLabel}
              fontFamily={baseFont}
              animated
              minimal
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "editorial-nobox") {
    const blackFont = fontFamilyFromFile("BeVietnamPro-Black.ttf");
    return (
      <div
        style={{
          position: "absolute",
          top: callout.top ?? 175,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: fadeOut * opacity,
          transform: `translateY(${translateY}px)`,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {callout.topLine ? (
          <div
            style={{
              display: "inline-block",
              padding: "7px 22px",
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.94)",
              color: "#7C2D12",
              fontFamily: subFont,
              fontSize: 21,
              letterSpacing: 1.4,
              marginBottom: 12,
              boxShadow: "0 8px 20px rgba(0,0,0,0.16)",
              whiteSpace: "nowrap",
            }}
          >
            {callout.topLine}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: blackFont,
            fontSize: 50,
            lineHeight: 1.16,
            color: "#FFFFFF",
            letterSpacing: 0.2,
            textShadow:
              "0 4px 18px rgba(0,0,0,0.62), 0 2px 6px rgba(0,0,0,0.52)",
            whiteSpace: "nowrap",
          }}
        >
          {callout.mainLine}
        </div>
        {callout.subLine ? (
          <div
            style={{
              marginTop: 12,
              padding: "9px 26px",
              borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.92)",
              boxShadow: "0 10px 24px rgba(0,0,0,0.16)",
              fontFamily: semiBoldFont,
              fontSize: 24,
              lineHeight: 1.42,
              color: "#1F2937",
              whiteSpace: "pre-line",
            }}
          >
            {callout.subLine}
          </div>
        ) : null}
        {callout.showCartBadge ? (
          <div style={{ opacity: subOpacity }}>
            <ShoppingCartBadge
              label={callout.cartLabel}
              fontFamily={subFont}
              animated
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "clean-editorial") {
    const blackFont = fontFamilyFromFile("BeVietnamPro-Black.ttf");
    const isPastelPink = (callout.textPreset ?? defaultPreset) === "pastel-pink";
    return (
      <div
        style={{
          position: "absolute",
          top: callout.top ?? 175,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: fadeOut * opacity,
          transform: `translate(${callout.offsetX ?? 0}px, ${translateY}px)`,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: 910,
            padding: "20px 34px",
            borderRadius: 26,
            backgroundColor: isPastelPink
              ? "rgba(255,248,251,0.93)"
              : "rgba(255,255,255,0.90)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            border: isPastelPink
              ? "2px solid rgba(255,179,209,0.92)"
              : "1.5px solid rgba(255,255,255,0.96)",
            boxShadow: isPastelPink
              ? "0 16px 38px rgba(224,82,134,0.16)"
              : "0 16px 38px rgba(15,23,42,0.16)",
            textAlign: "center",
          }}
        >
          {callout.topLine ? (
            <div
              style={{
                display: "inline-block",
                padding: "6px 20px",
                borderRadius: 999,
                backgroundColor: isPastelPink ? "#FFE3F0" : "#FEF3C7",
                color: isPastelPink ? "#9D174D" : "#7C2D12",
                fontFamily: subFont,
                fontSize: 21,
                letterSpacing: 1.3,
                marginBottom: 10,
                whiteSpace: "nowrap",
              }}
            >
              {callout.topLine}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: blackFont,
              fontSize: 44,
              lineHeight: 1.2,
              color: "#1C1917",
              letterSpacing: 0.2,
              whiteSpace: "nowrap",
            }}
          >
            {isPastelPink
              ? renderHighlightedLine(callout.mainLine, callout.highlightWord, "#E05286")
              : callout.mainLine}
          </div>
          {callout.subLine ? (
            <div
              style={{
                marginTop: 8,
                fontFamily: semiBoldFont,
                fontSize: 25,
                lineHeight: 1.42,
                color: "#44403C",
                whiteSpace: "pre-line",
              }}
            >
              {callout.subLine}
            </div>
          ) : null}
        </div>
        {callout.showCartBadge ? (
          <div style={{ opacity: subOpacity }}>
            <ShoppingCartBadge
              label={callout.cartLabel}
              fontFamily={subFont}
              animated
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "korean-glass") {
    const alexBrush = fontFamilyFromFile("AlexBrush-Regular.ttf");
    const montserratBold = fontFamilyFromFile("Montserrat-Bold.ttf");
    const interSemi = fontFamilyFromFile("Inter-SemiBold.ttf");
    return (
      <div
        style={{
          position: "absolute",
          top: callout.top ?? 185,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: fadeOut * opacity,
          transform: `translate(${callout.offsetX ?? 0}px, ${translateY}px)`,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: 900,
            padding: "20px 36px",
            borderRadius: 26,
            backgroundColor: "rgba(15,23,42,0.66)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            border: "1px solid rgba(255,255,255,0.22)",
            boxShadow: "0 18px 42px rgba(0,0,0,0.28)",
            textAlign: "center",
          }}
        >
          {callout.topLine ? (
            <div
              style={{
                fontFamily: alexBrush,
                fontSize: 48,
                lineHeight: 1.06,
                color: "#BAE6FD",
                marginBottom: 4,
              }}
            >
              {callout.topLine}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: montserratBold,
              fontSize: 46,
              lineHeight: 1.2,
              color: "#FFFFFF",
              letterSpacing: 0.4,
              whiteSpace: "nowrap",
            }}
          >
            {callout.mainLine}
          </div>
          {callout.subLine ? (
            <>
              <div
                style={{
                  width: 72,
                  height: 3.5,
                  backgroundColor: "#38BDF8",
                  borderRadius: 999,
                  margin: "12px auto",
                }}
              />
              <div
                style={{
                  fontFamily: interSemi,
                  fontSize: 25,
                  lineHeight: 1.4,
                  color: "#E2E8F0",
                  whiteSpace: "pre-line",
                }}
              >
                {callout.subLine}
              </div>
            </>
          ) : null}
        </div>
        {callout.showCartBadge ? (
          <div style={{ opacity: subOpacity }}>
            <ShoppingCartBadge
              label={callout.cartLabel}
              fontFamily={subFont}
              animated
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "ribbon-kanit") {
    const isYellowMain = (callout.accentColor ?? "").toUpperCase() === "#FFE44D";
    const shadowPop = "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)";
    return (
      <div
        style={{
          position: "absolute",
          top: callout.top ?? 220,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: fadeOut,
        }}
      >
        {callout.topLine ? (
          <div
            style={{
              padding: "8px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(30,18,22,0.82)",
              border: "2px solid rgba(255,255,255,0.68)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.38)",
              fontFamily: semiBoldFont,
              fontSize: 25,
              letterSpacing: 1.2,
              color: "#FFFDF7",
              marginBottom: 14,
              opacity,
            }}
          >
            {callout.topLine}
          </div>
        ) : null}

        <div
          style={{
            position: "relative",
            display: "inline-block",
            opacity,
            transform: `translateY(${translateY}px) scale(${scale})`,
          }}
        >
          {callout.sticker ? (
            <Img
              src={staticFile(`assets/stickers/${callout.sticker}`)}
              style={{
                position: "absolute",
                top: -32,
                right: -28,
                width: 66,
                height: 66,
                zIndex: 2,
                filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.45))",
              }}
            />
          ) : null}
          {isYellowMain ? (
            <div
              style={{
                fontFamily: kanitBlack,
                fontSize: 64,
                lineHeight: 1.16,
                color: "#FFE44D",
                whiteSpace: "nowrap",
                WebkitTextStroke: "2.5px #241419",
                paintOrder: "stroke fill",
                textShadow: shadowPop,
              }}
            >
              {callout.mainLine}
            </div>
          ) : (
            <div
              style={{
                padding: "10px 30px",
                borderRadius: 18,
                backgroundColor:
                  callout.accentColor && !isYellowMain
                    ? callout.accentColor
                    : "#D92B6B",
                transform: "rotate(-1.2deg)",
                boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
                fontFamily: kanitBlack,
                fontSize: 60,
                lineHeight: 1.16,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              {renderHighlightedLine(
                callout.mainLine,
                callout.highlightWord,
                "#FFE44D"
              )}
            </div>
          )}
        </div>

        {callout.subLine ? (
          <div
            style={{
              marginTop: 12,
              fontFamily: kanitItalic,
              fontSize: 44,
              lineHeight: 1.18,
              color: isYellowMain ? "#FFFFFF" : "#FFE44D",
              whiteSpace: "nowrap",
              WebkitTextStroke: "2px #241419",
              paintOrder: "stroke fill",
              textShadow: shadowPop,
              opacity: subOpacity,
              letterSpacing: 0.3,
            }}
          >
            {callout.subLine}
          </div>
        ) : null}

        {callout.showCartBadge ? (
          <div style={{ opacity: subOpacity }}>
            <ShoppingCartBadge
              label={callout.cartLabel}
              fontFamily={subFont}
              animated
            />
          </div>
        ) : null}
      </div>
    );
  }

  const accent = callout.accentColor ?? "#FFF49C";
  const subColor = callout.subColor ?? "#FFFDF7";
  const isRight = callout.align === "right";
  const isDarkMain = accent.toLowerCase().startsWith("#2");

  return (
    <div
      style={{
        position: "absolute",
        top: callout.top ?? 195,
        left: 72,
        right: 72,
        display: "flex",
        flexDirection: "column",
        alignItems: isRight ? "flex-end" : "center",
        textAlign: isRight ? "right" : "center",
        opacity: fadeOut,
      }}
    >
      {callout.topLine ? (
        <div
          style={{
            fontFamily: scriptFont,
            fontSize: 56,
            lineHeight: 1.12,
            color: subColor,
            opacity,
            marginBottom: 4,
            textShadow: isDarkMain
              ? "0 2px 8px rgba(255,255,255,0.65)"
              : "0 4px 16px rgba(0,0,0,0.68), 0 2px 6px rgba(0,0,0,0.55)",
          }}
        >
          {callout.topLine}
        </div>
      ) : null}

      <div
        style={{
          position: "relative",
          display: "inline-block",
          padding: isRight ? "0 16px 0 44px" : "0 44px",
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        {callout.sticker ? (
          <Img
            src={staticFile(`assets/stickers/${callout.sticker}`)}
            style={{
              position: "absolute",
              top: -28,
              right: isRight ? undefined : -28,
              left: isRight ? -24 : undefined,
              width: 66,
              height: 66,
              filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.28))",
            }}
          />
        ) : null}
        <div
          style={{
            fontFamily: mainFont,
            fontSize: callout.mainLine.length > 18 ? 76 : 86,
            lineHeight: 1.12,
            letterSpacing: 1.2,
            color: accent,
            whiteSpace: "nowrap",
            WebkitTextStroke:
              accent.toUpperCase() === "#FFE44D" ? "2.5px #241419" : undefined,
            paintOrder:
              accent.toUpperCase() === "#FFE44D" ? "stroke fill" : undefined,
            textShadow: isDarkMain
              ? "0 3px 12px rgba(255,255,255,0.55)"
              : "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)",
          }}
        >
          {callout.mainLine}
        </div>
      </div>

      {callout.subLine ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: subFont,
            fontSize: 38,
            lineHeight: 1.2,
            color: subColor,
            opacity: subOpacity,
            letterSpacing: 0.4,
            WebkitTextStroke: isDarkMain ? undefined : "1.2px rgba(36,20,25,0.75)",
            paintOrder: isDarkMain ? undefined : "stroke fill",
            textShadow: isDarkMain
              ? "0 2px 10px rgba(255,255,255,0.7)"
              : "0 4px 14px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.78)",
          }}
        >
          {callout.subLine}
        </div>
      ) : null}

      {callout.showCartBadge ? (
        <div style={{ opacity: subOpacity }}>
          <ShoppingCartBadge
            label={callout.cartLabel}
            fontFamily={subFont}
            animated
          />
        </div>
      ) : null}
    </div>
  );
};

const HookOverlay: React.FC<{
  hook: NonNullable<EditSpec["hook"]>;
  defaultPreset?: TextPresetName;
}> = ({ hook, defaultPreset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const durationFrames = Math.max(1, Math.round((hook.endSec - hook.startSec) * fps));
  const headlineFamily = fontFamilyFromFile(hook.headlineFont ?? "Anton-Regular.ttf");
  const subtitleFamily = fontFamilyFromFile(hook.subtitleFont ?? "Carattere-Regular.ttf");
  const tagFamily = fontFamilyFromFile("BeVietnamPro-SemiBold.ttf");

  let hScale = 1;
  if (frame <= 6) {
    hScale = interpolate(frame, [0, 6], [0.9, 1.05], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  } else {
    hScale = interpolate(frame, [6, 10], [1.05, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  }
  const hOpacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationFrames - 9), durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const lines = hook.headlineLines?.length
    ? hook.headlineLines
    : hook.headline
      ? [hook.headline]
      : [];

  if (hook.styleVariant === "clean-minimal") {
    const preset =
      TEXT_PRESETS[hook.textPreset ?? defaultPreset ?? "honey"];
    const baseFont = fontFamilyFromFile(hook.line1Font ?? preset.baseFont);
    const hiFont = fontFamilyFromFile(hook.line2Font ?? preset.highlightFont);
    const tagFont = fontFamilyFromFile("Montserrat-Bold.ttf");

    if (hook.layout === "metric-split" && lines.length === 4) {
      const f1 = fontFamilyFromFile(hook.line1Font ?? "Kanit-Black.ttf");
      const f2 = fontFamilyFromFile(hook.line2Font ?? "Kanit-ExtraBoldItalic.ttf");
      const SHADOW_3L =
        "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";
      const totalHookFrames = Math.max(40, Math.round((hook.endSec - hook.startSec) * fps));

      // Unified single-block entrance + smooth exit
      const topOp = interpolate(frame, [0, 8], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const topY = interpolate(frame, [0, 10], [18, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const numOp = interpolate(frame, [8, 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const numS = spring({
        frame: Math.max(0, frame - 8),
        fps,
        config: { damping: 11, stiffness: 240 },
        from: 0.84,
        to: 1,
      });
      const rightOp = interpolate(frame, [10, 18], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const rightY = interpolate(frame, [10, 20], [18, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      const outOp = interpolate(frame, [totalHookFrames - 8, totalHookFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const outY = interpolate(frame, [totalHookFrames - 8, totalHookFrames], [0, -20], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const outS = interpolate(frame, [totalHookFrames - 8, totalHookFrames], [1, 0.94], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      return (
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 175,
            top: hook.top ?? 875,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 20,
            pointerEvents: "none",
            opacity: outOp,
            transform: `translate(${hook.offsetX ?? 0}px, ${outY.toFixed(1)}px) scale(${outS.toFixed(4)})`,
          }}
        >
          <div
            style={{
              fontFamily: f1,
              fontSize: hook.topLineSize ?? 54,
              color: "#FFE44D",
              lineHeight: 1.3,
              textAlign: "center",
              textShadow: SHADOW_3L,
              opacity: topOp,
              transform: `translateY(${topY.toFixed(1)}px)`,
              marginBottom: 6,
              whiteSpace: "nowrap",
            }}
          >
            {lines[0]}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
            }}
          >
            <div
              style={{
                fontFamily: f1,
                fontSize: hook.headlineFontSize ?? 108,
                color: "#FFE44D",
                lineHeight: 1.0,
                textShadow: SHADOW_3L,
                opacity: numOp,
                transform: `scale(${numS.toFixed(4)})`,
                flexShrink: 0,
              }}
            >
              {lines[1]}
            </div>
            <div
              style={{
                textAlign: "left",
                opacity: rightOp,
                transform: `translateY(${rightY.toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: f1,
                  fontSize: hook.line1Size ?? 50,
                  color: "#FFFFFF",
                  lineHeight: 1.25,
                  textShadow: SHADOW_3L,
                }}
              >
                {lines[2]}
              </div>
              <div
                style={{
                  fontFamily: f2,
                  fontSize: hook.line2Size ?? 34,
                  color: "#FFE44D",
                  lineHeight: 1.3,
                  textShadow: SHADOW_3L,
                }}
              >
                {lines[3]}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (lines.length === 3) {
      const f1 = fontFamilyFromFile(hook.line1Font ?? "Kanit-Black.ttf");
      const f2 = fontFamilyFromFile(hook.line2Font ?? "Kanit-ExtraBoldItalic.ttf");
      const s1 = hook.line1Size ?? 64;
      const s2 = hook.line2Size ?? 48;
      const SHADOW_3L =
        "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";

      if (hook.layout === "metric-split") {
        const popS = spring({
          frame: Math.max(0, frame - 16),
          fps,
          config: { damping: 11, stiffness: 240 },
          from: 0.84,
          to: 1,
        });
        const opPop = interpolate(frame, [16, 22], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const op2 = interpolate(frame, [8, 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y2 = interpolate(frame, [8, 18], [24, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            style={{
              position: "absolute",
              left: 80,
              right: 175,
              top: hook.top ?? 930,
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
              zIndex: 20,
              pointerEvents: "none",
              transform: hook.offsetX ? `translateX(${hook.offsetX}px)` : undefined,
            }}
          >
            <div
              style={{
                fontFamily: f1,
                fontSize: hook.headlineFontSize ?? 108,
                color: "#FFE44D",
                lineHeight: 1.0,
                textShadow: SHADOW_3L,
                opacity: opPop,
                transform: `scale(${popS.toFixed(4)})`,
                flexShrink: 0,
              }}
            >
              {lines[0]}
            </div>
            <div
              style={{
                textAlign: "left",
                opacity: op2,
                transform: `translateY(${y2.toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: f1,
                  fontSize: hook.line1Size ?? 36,
                  color: "#FFFFFF",
                  lineHeight: 1.35,
                  textShadow: SHADOW_3L,
                }}
              >
                {lines[1]}
              </div>
              <div
                style={{
                  fontFamily: f2,
                  fontSize: hook.line2Size ?? 35,
                  color: "#FFE44D",
                  lineHeight: 1.35,
                  textShadow: SHADOW_3L,
                }}
              >
                {lines[2]}
              </div>
            </div>
          </div>
        );
      }

      if (hook.layout === "top-left") {
        const l1Op = interpolate(frame, [0, 7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l1X = interpolate(frame, [0, 9], [-24, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l2Op = interpolate(frame, [9, 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l2X = interpolate(frame, [9, 18], [-20, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l3S = spring({
          frame: Math.max(0, frame - 20),
          fps,
          config: { damping: 11, stiffness: 250 },
          from: 0.85,
          to: 1,
        });
        const l3Op = interpolate(frame, [20, 25], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const pip = hook.pipVideo;
        const pipDelayFrames = pip ? Math.round((pip.delaySec ?? 1.2) * fps) : 0;
        const pipS = pip
          ? spring({
              frame: Math.max(0, frame - pipDelayFrames),
              fps,
              config: { damping: 12, stiffness: 210 },
              from: 0.72,
              to: 1,
            })
          : 1;
        const pipOp = pip
          ? interpolate(frame, [pipDelayFrames, pipDelayFrames + 6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 0;
        const pipZoom = interpolate(frame, [0, Math.max(1, durationFrames)], [1.0, 1.06], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "36%",
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.22) 68%, rgba(0,0,0,0) 100%)",
                opacity: fadeOut,
                pointerEvents: "none",
                zIndex: 10,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: hook.top ?? 175,
                left: 88,
                right: 112,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
                gap: 8,
                opacity: fadeOut,
                pointerEvents: "none",
                zIndex: 20,
              }}
            >
              <div
                style={{
                  fontFamily: f1,
                  fontSize: s1,
                  lineHeight: 1.06,
                  color: "#FFE44D",
                  textShadow: SHADOW_3L,
                  opacity: l1Op,
                  transform: `translateX(${l1X}px)`,
                }}
              >
                {lines[0]}
              </div>
              <div
                style={{
                  fontFamily: f2,
                  fontSize: s2,
                  lineHeight: 1.14,
                  color: "#FFFFFF",
                  textShadow: SHADOW_3L,
                  opacity: l2Op,
                  transform: `translateX(${l2X}px)`,
                }}
              >
                {lines[1]}
              </div>
              <div
                style={{
                  fontFamily: f1,
                  fontSize: s1,
                  lineHeight: 1.06,
                  color: "#FFE44D",
                  textShadow: SHADOW_3L,
                  opacity: l3Op,
                  transform: `scale(${l3S})`,
                  transformOrigin: "left center",
                }}
              >
                {lines[2]}
              </div>
            </div>
            {pip && (
              <div
                style={{
                  position: "absolute",
                  left: pip.left ?? 76,
                  bottom: pip.bottom ?? 340,
                  width: pip.width ?? 360,
                  height: pip.height ?? 460,
                  zIndex: 22,
                  opacity: pipOp * fadeOut,
                  transform: `scale(${pipS}) rotate(${pip.rotateDeg ?? -2}deg)`,
                  transformOrigin: "bottom left",
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    overflow: "hidden",
                    borderRadius: 26,
                    border: `4px solid ${pip.borderColor ?? "#FFE44D"}`,
                    boxShadow: "0 18px 42px rgba(0,0,0,0.65)",
                    boxSizing: "border-box",
                  }}
                >
                  <OffthreadVideo
                    src={staticFile(pip.src)}
                    muted
                    startFrom={Math.round(pip.startSec * fps)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: pip.position ?? "50% 48%",
                      transform: `scale(${pipZoom})`,
                    }}
                  />
                </div>
              </div>
            )}
          </>
        );
      }

      if (hook.layout === "impact-giant-tilt") {
        const l1Op = interpolate(frame, [0, 7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l1Y = interpolate(frame, [0, 7], [-14, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l2S = spring({
          frame: Math.max(0, frame - 10),
          fps,
          config: { damping: 11, stiffness: 250 },
          from: 0.78,
          to: 1,
        });
        const l2Op = interpolate(frame, [10, 15], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l3Op = interpolate(frame, [18, 25], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const l3Y = interpolate(frame, [18, 25], [14, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "34%",
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.16) 66%, rgba(0,0,0,0) 100%)",
                opacity: fadeOut,
                pointerEvents: "none",
                zIndex: 10,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: hook.top ?? 165,
                left: 56,
                right: 56,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 6,
                transform: "rotate(-2.5deg)",
                opacity: fadeOut,
                pointerEvents: "none",
                zIndex: 20,
              }}
            >
              <div
                style={{
                  fontFamily: f2,
                  fontSize: s2,
                  lineHeight: 1.15,
                  color: "#FFFFFF",
                  textShadow: SHADOW_3L,
                  opacity: l1Op,
                  transform: `translateY(${l1Y}px)`,
                }}
              >
                {lines[0]}
              </div>
              <div
                style={{
                  fontFamily: f1,
                  fontSize: s1,
                  lineHeight: 1.02,
                  color: "#FFE44D",
                  letterSpacing: 1,
                  textShadow: SHADOW_3L,
                  opacity: l2Op,
                  transform: `scale(${l2S})`,
                }}
              >
                {lines[1]}
              </div>
              <div
                style={{
                  fontFamily: f2,
                  fontSize: 48,
                  lineHeight: 1.15,
                  color: "#FFFFFF",
                  textShadow: SHADOW_3L,
                  opacity: l3Op,
                  transform: `translateY(${l3Y}px)`,
                }}
              >
                {lines[2]}
              </div>
            </div>
          </>
        );
      }

      const l1Op = interpolate(frame, [0, 8], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const l1Y = spring({
        frame,
        fps,
        config: { damping: 14, stiffness: 210 },
        from: 14,
        to: 0,
      });
      const l2Op = interpolate(frame, [8, 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const l2Y = spring({
        frame: Math.max(0, frame - 8),
        fps,
        config: { damping: 14, stiffness: 210 },
        from: 14,
        to: 0,
      });
      const l3Op = interpolate(frame, [18, 23], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const l3S = spring({
        frame: Math.max(0, frame - 18),
        fps,
        config: { damping: 11, stiffness: 250 },
        from: 0.86,
        to: 1,
      });

      return (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 96,
            right: 112,
            paddingBottom: 60,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            textAlign: "left",
            opacity: fadeOut,
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontFamily: f1,
              fontSize: s1,
              lineHeight: 1.18,
              color: "#FFE44D",
              letterSpacing: 0.5,
              textShadow: SHADOW_3L,
              whiteSpace: "nowrap",
              opacity: l1Op,
              transform: `translateY(${l1Y}px)`,
            }}
          >
            {lines[0]}
          </div>
          <div
            style={{
              fontFamily: f2,
              fontSize: s2,
              lineHeight: 1.22,
              marginTop: 4,
              color: "#FFFFFF",
              textShadow: SHADOW_3L,
              whiteSpace: "nowrap",
              opacity: l2Op,
              transform: `translateY(${l2Y}px)`,
            }}
          >
            {lines[1]}
          </div>
          <div
            style={{
              alignSelf: "flex-end",
              fontFamily: f1,
              fontSize: s1,
              lineHeight: 1.18,
              marginTop: 6,
              color: "#FFE44D",
              letterSpacing: 0.5,
              textShadow: SHADOW_3L,
              whiteSpace: "nowrap",
              opacity: l3Op,
              transform: `scale(${l3S})`,
            }}
          >
            {lines[2]}
          </div>
        </div>
      );
    }
    const enterOpacity = interpolate(frame, [0, 8], [0, 1], {
      extrapolateRight: "clamp",
    });
    const enterY = interpolate(frame, [0, 9], [16, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const l2Scale = spring({
      frame: Math.max(0, frame - 18),
      fps,
      config: { damping: 11, stiffness: 250 },
      from: 0.84,
      to: 1,
    });
    const l2Opacity = interpolate(frame, [18, 22], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const deepGoldShadow =
      "drop-shadow(0 3px 0 rgba(22,18,10,0.78)) drop-shadow(0 10px 22px rgba(0,0,0,0.68)) drop-shadow(0 20px 34px rgba(0,0,0,0.42))";
    const deepWhiteShadow =
      "0 4px 0 rgba(20,16,8,0.52), 0 8px 22px rgba(0,0,0,0.78), 0 2px 8px rgba(0,0,0,0.65)";

    return (
      <div
        style={{
          position: "absolute",
          top: hook.top ?? 205,
          left: 44,
          right: 44,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: fadeOut,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {hook.channelTag ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginBottom: 10,
              backgroundColor: "rgba(18,15,10,0.72)",
              padding: "8px 24px",
              borderRadius: 999,
              border: "1.5px solid rgba(253,233,169,0.58)",
              boxShadow: "0 8px 22px rgba(0,0,0,0.42)",
              opacity: enterOpacity,
            }}
          >
            <div style={{ width: 28, height: 2, backgroundColor: "#FDE9A9" }} />
            <div
              style={{
                fontFamily: tagFont,
                fontSize: 30,
                letterSpacing: 3,
                color: "#FDE9A9",
                whiteSpace: "nowrap",
              }}
            >
              {hook.channelTag}
            </div>
            <div style={{ width: 28, height: 2, backgroundColor: "#FDE9A9" }} />
          </div>
        ) : null}
        {lines[0] ? (
          <div
            style={{
              fontFamily: baseFont,
              fontSize: hook.line1Size ?? 52,
              lineHeight: hook.channelTag ? 1.15 : 1.35,
              color: "#FFFDF5",
              textShadow: hook.channelTag ? deepWhiteShadow : preset.baseShadow,
              whiteSpace: "nowrap",
              opacity: enterOpacity,
              transform: `translateY(${enterY}px)`,
            }}
          >
            {lines[0]}
          </div>
        ) : null}
        {lines[1] ? (
          <div
            style={{
              marginTop: 2,
              opacity: hook.channelTag ? l2Opacity : enterOpacity,
              transform: hook.channelTag ? `scale(${l2Scale})` : undefined,
            }}
          >
            <GradientText
              stops={preset.stops}
              shadow={hook.channelTag ? deepGoldShadow : preset.shadow}
              style={{
                fontFamily: hiFont,
                fontSize: hook.line2Size ?? 74,
                whiteSpace: "nowrap",
              }}
            >
              {lines[1]}
            </GradientText>
          </div>
        ) : null}
      </div>
    );
  }

  if (hook.styleVariant === "clean-editorial") {
    const blackFont = fontFamilyFromFile("BeVietnamPro-Black.ttf");
    const semiFont = fontFamilyFromFile("BeVietnamPro-SemiBold.ttf");
    const enterOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
    const enterY = interpolate(frame, [0, 9], [14, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    const pillLabel = hook.leadText || hook.channelTag;
    return (
      <>
        <div
          style={{
            position: "absolute",
            top: 155,
            left: 48,
            right: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            opacity: enterOpacity * fadeOut,
            transform: `translateY(${enterY}px)`,
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          {pillLabel ? (
            <div
              style={{
                padding: "8px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.92)",
                boxShadow: "0 8px 20px rgba(0,0,0,0.16)",
                fontFamily: tagFamily,
                fontSize: 22,
                letterSpacing: 1.5,
                color: "#7C2D12",
                marginBottom: 14,
                whiteSpace: "nowrap",
              }}
            >
              {pillLabel}
            </div>
          ) : null}
          {lines[0] ? (
            <div
              style={{
                fontFamily: blackFont,
                fontSize: 58,
                lineHeight: 1.15,
                color: "#FFFFFF",
                textShadow:
                  "0 4px 18px rgba(0,0,0,0.55), 0 2px 5px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              {lines[0]}
            </div>
          ) : null}
          {lines[1] ? (
            <div
              style={{
                fontFamily: blackFont,
                fontSize: 58,
                lineHeight: 1.15,
                color: "#FFE4E6",
                textShadow:
                  "0 4px 18px rgba(0,0,0,0.55), 0 2px 5px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              {lines[1]}
            </div>
          ) : null}
        </div>

        {hook.subtitle ? (
          <div
            style={{
              position: "absolute",
              top: 1480,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              opacity: enterOpacity * fadeOut,
              pointerEvents: "none",
              zIndex: 10,
            }}
          >
            <div
              style={{
                padding: "13px 32px",
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.92)",
                boxShadow: "0 10px 26px rgba(0,0,0,0.20)",
                fontFamily: semiFont,
                fontSize: 26,
                color: "#1F2937",
                whiteSpace: "nowrap",
              }}
            >
              {hook.subtitle}
            </div>
          </div>
        ) : null}
      </>
    );
  }

  if (hook.styleVariant === "kanit-marker") {
    const kanitBlack = fontFamilyFromFile("Kanit-Black.ttf");
    const medFont = fontFamilyFromFile("BeVietnamPro-Medium.ttf");
    const pop1 = spring({
      frame,
      fps,
      config: { damping: 14, stiffness: 220, mass: 0.7 },
    });
    const pop2 = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 14, stiffness: 220, mass: 0.7 },
    });
    const subOpacity = interpolate(frame, [7, 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const lines = hook.headlineLines ?? [];
    return (
      <div
        style={{
          position: "absolute",
          top: 160,
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          opacity: fadeOut,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {lines[0] ? (
          <div
            style={{
              display: "inline-block",
              padding: "6px 36px",
              borderRadius: 18,
              backgroundColor: "#0F172A",
              transform: `rotate(-1.5deg) scale(${interpolate(pop1, [0, 1], [0.85, 1])})`,
              opacity: interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" }),
              boxShadow: "0 14px 30px rgba(15,23,42,0.28)",
              fontFamily: kanitBlack,
              fontSize: hook.headlineFontSize ?? 82,
              lineHeight: 1.12,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            {lines[0]}
          </div>
        ) : null}
        {lines[1] ? (
          <div
            style={{
              display: "inline-block",
              padding: "6px 38px",
              borderRadius: 18,
              backgroundColor: hook.pill2Bg ?? "#38BDF8",
              transform: `rotate(1.2deg) scale(${interpolate(pop2, [0, 1], [0.85, 1])})`,
              opacity: interpolate(frame, [4, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              boxShadow: "0 14px 30px rgba(225,29,72,0.36)",
              fontFamily: kanitBlack,
              fontSize: hook.headlineFontSize ?? 84,
              lineHeight: 1.12,
              color: hook.pill2Color ?? "#0F172A",
              whiteSpace: "nowrap",
            }}
          >
            {lines[1]}
          </div>
        ) : null}
        {hook.subtitle ? (
          <div
            style={{
              marginTop: 8,
              padding: "10px 28px",
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.95)",
              boxShadow: "0 10px 24px rgba(15,23,42,0.16)",
              fontFamily: medFont,
              fontSize: 27,
              color: "#0F172A",
              opacity: subOpacity,
              whiteSpace: "nowrap",
            }}
          >
            {hook.subtitle}
          </div>
        ) : null}
      </div>
    );
  }

  if (hook.styleVariant === "korean-glass") {
    const alexBrush = fontFamilyFromFile("AlexBrush-Regular.ttf");
    const montserratBold = fontFamilyFromFile("Montserrat-Bold.ttf");
    const interSemi = fontFamilyFromFile("Inter-SemiBold.ttf");
    const enterOpacity = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp" });
    const enterY = interpolate(frame, [0, 10], [18, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    return (
      <div
        style={{
          position: "absolute",
          top: 1265,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: enterOpacity * fadeOut,
          transform: `translateY(${enterY}px)`,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: 920,
            backgroundColor: "rgba(15,23,42,0.68)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgba(255,255,255,0.22)",
            borderRadius: 30,
            padding: "30px 36px",
            boxSizing: "border-box",
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
          }}
        >
          {hook.leadText ? (
            <div
              style={{
                fontFamily: alexBrush,
                fontSize: 60,
                lineHeight: 1.05,
                color: "#BAE6FD",
                marginBottom: 8,
              }}
            >
              {hook.leadText}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: montserratBold,
              fontSize: 48,
              lineHeight: 1.22,
              color: "#FFFFFF",
              letterSpacing: 0.5,
            }}
          >
            {lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
          {hook.subtitle ? (
            <>
              <div
                style={{
                  width: 90,
                  height: 4,
                  backgroundColor: "#38BDF8",
                  borderRadius: 999,
                  margin: "16px auto",
                }}
              />
              <div
                style={{
                  fontFamily: interSemi,
                  fontSize: 25,
                  color: "#E2E8F0",
                  whiteSpace: "nowrap",
                }}
              >
                {hook.subtitle}
              </div>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  if (hook.styleVariant === "review-collage-anton") {
    const fReg = fontFamilyFromFile("BeVietnamPro-Regular.ttf");
    const fSemi = fontFamilyFromFile("BeVietnamPro-SemiBold.ttf");
    const fBold = fontFamilyFromFile("BeVietnamPro-Bold.ttf");
    const shadowPop = "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)";
    const shadowLead = "0 4px 14px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.78)";
    const cards = hook.reviewCards ?? [];

    return (
      <AbsoluteFill style={{ opacity: fadeOut, pointerEvents: "none" }}>
        {cards.map((card, i) => {
          const startFrame = Math.max(0, Math.round((card.atSec ?? 0) * fps));
          const localFrame = frame - startFrame;
          if (localFrame < 0) {
            return null;
          }
          const pop = spring({
            frame: localFrame,
            fps,
            config: { damping: 12, stiffness: 240, mass: 0.6 },
          });
          const cardScale = interpolate(pop, [0, 1], [0.72, 1]);
          const cardOpacity = interpolate(localFrame, [0, 4], [0, 1], {
            extrapolateRight: "clamp",
          });
          return (
            <ReviewCard
              key={i}
              username={card.username}
              avatarBg={card.avatarBg}
              avatarColor={card.avatarColor}
              variantText={card.variantText}
              reviewText={card.reviewText}
              width={card.width ?? 730}
              rotateDeg={card.rotateDeg ?? 0}
              scale={cardScale}
              compact={card.compact ?? true}
              photos={card.photos}
              fontFamilyRegular={fReg}
              fontFamilySemiBold={fSemi}
              fontFamilyBold={fBold}
              style={{
                position: "absolute",
                top: card.top,
                left: card.left,
                right: card.right,
                zIndex: card.zIndex ?? i + 1,
                opacity: cardOpacity,
              }}
            />
          );
        })}

        {/* Glued headline right beneath the 3-card cluster */}
        <div
          style={{
            position: "absolute",
            top: 792,
            left: 48,
            right: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            zIndex: 10,
            opacity: hOpacity,
            transform: `scale(${hScale})`,
          }}
        >
          {hook.leadText ? (
            <div
              style={{
                fontFamily: subtitleFamily,
                fontSize: 64,
                lineHeight: 1.1,
                color: "#FFFFFF",
                WebkitTextStroke: "1.5px rgba(36,20,25,0.85)",
                paintOrder: "stroke fill",
                textShadow: shadowLead,
                marginBottom: 8,
              }}
            >
              {hook.leadText}
            </div>
          ) : null}
          <div style={{ position: "relative", display: "inline-block", padding: "0 46px" }}>
            {hook.stickerFile ? (
              <Img
                src={staticFile(`assets/stickers/${hook.stickerFile}`)}
                style={{
                  position: "absolute",
                  top: -26,
                  right: -12,
                  width: 68,
                  height: 68,
                  filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.5))",
                }}
              />
            ) : null}
            <div
              style={{
                fontFamily: headlineFamily,
                fontSize: 78,
                lineHeight: 1.14,
                letterSpacing: 1.0,
                color: "#FFE44D",
                whiteSpace: "nowrap",
                WebkitTextStroke: "2.5px #241419",
                paintOrder: "stroke fill",
                textShadow: shadowPop,
              }}
            >
              {lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (hook.styleVariant === "ribbon-kanit") {
    const kanitBlack = fontFamilyFromFile("Kanit-Black.ttf");
    const kanitItalic = fontFamilyFromFile("Kanit-ExtraBoldItalic.ttf");
    const shadowPop = "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)";
    return (
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 48,
          right: 48,
          transform: "translateY(-54%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: fadeOut,
        }}
      >
        {hook.channelTag ? (
          <div
            style={{
              padding: "10px 30px",
              borderRadius: 999,
              backgroundColor: "rgba(30,18,22,0.84)",
              border: "2px solid rgba(255,255,255,0.7)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.38)",
              fontFamily: tagFamily,
              fontSize: 26,
              letterSpacing: 1.4,
              color: "#FFFDF7",
              marginBottom: 20,
              opacity: hOpacity,
            }}
          >
            {hook.channelTag}
          </div>
        ) : null}

        <div
          style={{
            position: "relative",
            display: "inline-block",
            opacity: hOpacity,
            transform: `scale(${hScale})`,
          }}
        >
          {hook.stickerFile ? (
            <Img
              src={staticFile(`assets/stickers/${hook.stickerFile}`)}
              style={{
                position: "absolute",
                top: -34,
                right: -30,
                width: 70,
                height: 70,
                zIndex: 2,
                filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.45))",
              }}
            />
          ) : null}
          {lines[0] ? (
            <div
              style={{
                padding: "12px 30px",
                borderRadius: 18,
                backgroundColor: "#D92B6B",
                transform: "rotate(-1.2deg)",
                boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
                fontFamily: kanitBlack,
                fontSize: 58,
                lineHeight: 1.16,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              {lines[0]}
            </div>
          ) : null}
        </div>

        {lines[1] ? (
          <div
            style={{
              marginTop: 14,
              fontFamily: kanitItalic,
              fontSize: 70,
              lineHeight: 1.18,
              color: "#FFE44D",
              whiteSpace: "nowrap",
              WebkitTextStroke: "2.5px #241419",
              paintOrder: "stroke fill",
              textShadow: shadowPop,
              letterSpacing: 0.4,
              opacity: hOpacity,
              transform: `scale(${hScale})`,
            }}
          >
            {lines[1]}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 175,
        left: 72,
        right: 72,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        opacity: fadeOut,
      }}
    >
      {hook.channelTag ? (
        <div
          style={{
            padding: "8px 26px",
            borderRadius: 999,
            backgroundColor: "rgba(0,0,0,0.32)",
            border: "1.5px solid rgba(255,247,218,0.65)",
            fontFamily: tagFamily,
            fontSize: 26,
            letterSpacing: 1.5,
            color: "#FFF7DA",
            marginBottom: 14,
            opacity: hOpacity,
            textShadow: "0 2px 8px rgba(0,0,0,0.5)",
          }}
        >
          {hook.channelTag}
        </div>
      ) : null}

      {hook.leadText ? (
        <div
          style={{
            fontFamily: subtitleFamily,
            fontSize: 58,
            lineHeight: 1.15,
            color: "#FFFDF7",
            textShadow: "0 4px 16px rgba(0,0,0,0.7), 0 2px 6px rgba(0,0,0,0.55)",
            marginBottom: 8,
            opacity: hOpacity,
          }}
        >
          {hook.leadText}
        </div>
      ) : null}

      <div
        style={{
          position: "relative",
          display: "inline-block",
          padding: "0 40px",
          opacity: hOpacity,
          transform: `scale(${hScale})`,
        }}
      >
        {hook.stickerFile ? (
          <Img
            src={staticFile(`assets/stickers/${hook.stickerFile}`)}
            style={{
              position: "absolute",
              top: -28,
              right: -32,
              width: 68,
              height: 68,
              filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.4))",
            }}
          />
        ) : null}
        <div
          style={{
            fontFamily: headlineFamily,
            fontSize: 84,
            lineHeight: 1.18,
            letterSpacing: 1.2,
            color: "#FFF49C",
            whiteSpace: "nowrap",
            textShadow:
              "0 8px 28px rgba(0,0,0,0.72), 0 3px 10px rgba(0,0,0,0.6)",
          }}
        >
          {lines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

const TrackedPointerLayer: React.FC<{
  scene: SceneCue;
  durationFrames: number;
}> = ({ scene, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = computeCameraTransform(scene, frame, durationFrames, fps);
  const fBold = fontFamilyFromFile("BeVietnamPro-Bold.ttf");
  const fSemi = fontFamilyFromFile("BeVietnamPro-SemiBold.ttf");
  const items = [
    ...(scene.pointerCallout ? [scene.pointerCallout] : []),
    ...(scene.pointerCallouts ?? []),
  ];
  return (
    <>
      {items.map((ptr, pIdx) => (
        <PointerCalloutOverlay
          key={`tptr-${pIdx}`}
          spec={ptr}
          animated
          cameraTransform={cam}
          fontFamily={fBold}
          subFontFamily={fSemi}
        />
      ))}
    </>
  );
};

const SceneImageOverlay: React.FC<{
  spec: NonNullable<SceneCue["imageOverlay"]>;
}> = ({ spec }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <Img
      src={staticFile(spec.src)}
      style={{
        position: "absolute",
        top: spec.top ?? 360,
        left: spec.left ?? 290,
        width: spec.width ?? 500,
        height: "auto",
        objectFit: "contain",
        opacity: (spec.opacity ?? 0.95) * fade,
        pointerEvents: "none",
        zIndex: 7,
        filter: "drop-shadow(0 12px 28px rgba(0,0,0,0.45))",
      }}
    />
  );
};

const SceneReviewCards: React.FC<{ cards: ReviewCardSpec[] }> = ({ cards }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fReg = fontFamilyFromFile("BeVietnamPro-Regular.ttf");
  const fSemi = fontFamilyFromFile("BeVietnamPro-SemiBold.ttf");
  const fBold = fontFamilyFromFile("BeVietnamPro-Bold.ttf");

  return (
    <>
      {cards.map((card, i) => {
        const startFrame = Math.max(0, Math.round((card.atSec ?? 0) * fps));
        const localFrame = frame - startFrame;
        if (localFrame < 0) {
          return null;
        }
        const pop = spring({
          frame: localFrame,
          fps,
          config: { damping: 12, stiffness: 240, mass: 0.6 },
        });
        const cardScale = interpolate(pop, [0, 1], [0.72, 1]);
        const cardOpacity = interpolate(localFrame, [0, 4], [0, 1], {
          extrapolateRight: "clamp",
        });
        return (
          <ReviewCard
            key={`scene-rc-${i}`}
            username={card.username}
            avatarBg={card.avatarBg}
            avatarColor={card.avatarColor}
            variantText={card.variantText}
            reviewText={card.reviewText}
            width={card.width ?? 730}
            rotateDeg={card.rotateDeg ?? 0}
            scale={cardScale}
            compact={card.compact ?? true}
            photos={card.photos}
            fontFamilyRegular={fReg}
            fontFamilySemiBold={fSemi}
            fontFamilyBold={fBold}
            style={{
              position: "absolute",
              top: card.top,
              left: card.left,
              right: card.right,
              zIndex: card.zIndex ?? i + 8,
              opacity: cardOpacity,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
};

export const TikTokVideo: React.FC<EditSpec> = (props) => {
  const { fps } = useVideoConfig();
  const effectivePreset: TextPresetName =
    props.textPreset ?? (props.channel === "tan-rom-beo" ? "pastel-pink" : "honey");

  const fontFiles = useMemo(
    () => [
      "AlexBrush-Regular.ttf",
      "Anton-Regular.ttf",
      "Carattere-Regular.ttf",
      "DancingScript-Bold.ttf",
      "DelaGothicOne-Regular.ttf",
      "BeVietnamPro-Regular.ttf",
      "BeVietnamPro-Medium.ttf",
      "BeVietnamPro-SemiBold.ttf",
      "BeVietnamPro-Bold.ttf",
      "BeVietnamPro-Black.ttf",
      "Georama-Regular.ttf",
      "Inter-Regular.ttf",
      "Inter-SemiBold.ttf",
      "Inter-Bold.ttf",
      "Kanit-Black.ttf",
      "Kanit-ExtraBoldItalic.ttf",
      "Montserrat-SemiBold.ttf",
      "Montserrat-Bold.ttf",
      "NotoSans-Regular.ttf",
      "NotoSans-Bold.ttf",
      "Oswald-Bold.ttf",
      "PlayfairDisplay-Bold.ttf",
      "PlayfairDisplay-Black.ttf",
      "Quicksand-Bold.ttf",
    ],
    []
  );

  const fontFaceCss = useMemo(
    () =>
      fontFiles
        .map(
          (f) => `
@font-face {
  font-family: '${fontFamilyFromFile(f)}';
  src: url('${staticFile(`assets/fonts/${f}`)}') format('truetype');
  font-display: block;
}`
        )
        .join("\n"),
    [fontFiles]
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        overflow: "hidden",
      }}
    >
      <style>{fontFaceCss}</style>

      {/* Layer 1: Multi-scene footage cuts (100% original color, zero scrim) */}
      {(props.scenes ?? []).map((scene, idx, arr) => {
        const fromFrame = Math.max(0, Math.round(scene.startSec * fps));
        const durFrames = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const nextScene = arr[idx + 1];
        const totalCompFrames = Math.max(30, Math.ceil((props.durationSec || 5) * fps));
        const needsOverlap =
          nextScene?.transitionIn !== undefined &&
          OVERLAP_TRANSITIONS.includes(nextScene.transitionIn);
        const overlapFrames = needsOverlap
          ? Math.min(nextScene?.transitionFrames ?? 12, Math.max(0, totalCompFrames - (fromFrame + durFrames)))
          : 0;
        const seqDurFrames = durFrames + overlapFrames;
        const trackName = scene.label || scene.callout?.mainLine || `Scene ${idx + 1}`;
        return (
          <Sequence
            key={`scene-${idx}`}
            name={`Cảnh ${idx + 1}: ${trackName}`}
            from={fromFrame}
            durationInFrames={seqDurFrames}
          >
            <SceneTransitionWrapper
              transitionIn={scene.transitionIn}
              transitionFrames={scene.transitionFrames}
              nextTransitionIn={nextScene?.transitionIn}
              nextTransitionFrames={nextScene?.transitionFrames}
              baseDurationFrames={durFrames}
            >
              <SceneVideoLayer scene={scene} durationFrames={durFrames} />
            </SceneTransitionWrapper>
            {scene.privacyBlur ? (
              <PrivacyBlurOverlay
                spec={scene.privacyBlur}
                durationFrames={durFrames}
                animated
              />
            ) : null}
            {scene.dimensionLines ? (
              <DimensionLinesOverlay
                spec={scene.dimensionLines}
                animated
                fontFamily={fontFamilyFromFile("BeVietnamPro-Bold.ttf")}
              />
            ) : null}
            {scene.magnifier ? (
              <MagnifierOverlay
                spec={scene.magnifier}
                animated
                mediaNode={
                  <OffthreadVideo
                    src={staticFile(scene.footageSrc)}
                    startFrom={Math.max(0, Math.round(scene.footageStartSec * fps))}
                    playbackRate={scene.playbackRate ?? 1}
                    volume={0}
                    style={{ width: 1080, height: 1920, objectFit: "cover" }}
                  />
                }
              />
            ) : null}
            {scene.pointerCallout || scene.pointerCallouts?.length ? (
              <TrackedPointerLayer scene={scene} durationFrames={durFrames} />
            ) : null}
            {scene.colorSwatches ? (
              <ColorSwatchBarOverlay
                spec={scene.colorSwatches}
                animated
                fontFamily={fontFamilyFromFile("BeVietnamPro-Bold.ttf")}
                titleFontFamily={fontFamilyFromFile("BeVietnamPro-SemiBold.ttf")}
              />
            ) : null}
            {scene.compareBadges ? (
              <CompareBadgeOverlay
                spec={scene.compareBadges}
                animated
                fontFamily={fontFamilyFromFile("BeVietnamPro-Bold.ttf")}
              />
            ) : null}
            {scene.reviewCards?.length ? (
              <SceneReviewCards cards={scene.reviewCards} />
            ) : null}
            {scene.imageOverlay?.src ? (
              <SceneImageOverlay spec={scene.imageOverlay} />
            ) : null}
            {scene.callout ? (
              <SceneCallout
                callout={scene.callout}
                durationFrames={durFrames}
                defaultPreset={effectivePreset}
              />
            ) : null}
          </Sequence>
        );
      })}

      {/* Layer 2: Audio tracks (Energetic voiceover, soft BGM, punchy SFX) */}
      {props.voiceover?.src ? (
        <Audio
          name="Giọng đọc (Kore · upbeat)"
          src={staticFile(props.voiceover.src)}
          volume={props.voiceover.volume ?? 1.0}
        />
      ) : null}

      {props.bgm?.src ? (
        <Audio
          name="Nhạc nền (14%)"
          src={staticFile(props.bgm.src)}
          volume={(f) => {
            const baseVol = props.bgm?.volume ?? 0.14;
            const totalFrames = Math.max(30, Math.ceil((props.durationSec || 5) * fps));
            const fadeFrames = Math.min(45, Math.floor(totalFrames * 0.15));
            return interpolate(f, [totalFrames - fadeFrames, totalFrames], [baseVol, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
          }}
          loop
        />
      ) : null}

      {(props.sfx ?? []).map((cue, idx) => {
        const fromFrame = Math.max(0, Math.round(cue.atSec * fps));
        return (
          <Sequence
            key={`sfx-${idx}-${cue.file}`}
            name={`SFX: ${cue.file}`}
            from={fromFrame}
            layout="none"
          >
            <Audio src={staticFile(`assets/sfx/${cue.file}`)} volume={cue.volume ?? 0.55} />
          </Sequence>
        );
      })}

      {/* Auto-SFX for transitions (opt-in via autoTransitionSfx: true or per-scene transitionSfx) */}
      {(props.scenes ?? []).map((scene, idx) => {
        const shouldAuto =
          props.autoTransitionSfx === true ||
          (typeof scene.transitionSfx === "string" && scene.transitionSfx.trim().length > 0);
        if (!shouldAuto) {
          return null;
        }
        const autoCue = resolveAutoTransitionSfx(scene);
        if (!autoCue) {
          return null;
        }
        const hasManualNearby = (props.sfx ?? []).some(
          (manual) => Math.abs(manual.atSec - scene.startSec) <= 0.8
        );
        if (hasManualNearby) {
          return null;
        }
        const atFrame = Math.max(
          0,
          Math.round(scene.startSec * fps) - autoCue.preLapFrames
        );
        return (
          <Sequence
            key={`auto-sfx-${idx}-${autoCue.file}`}
            name={`Auto SFX: ${autoCue.file}`}
            from={atFrame}
            durationInFrames={autoCue.maxFrames}
            layout="none"
          >
            <Audio
              src={staticFile(`assets/sfx/${autoCue.file}`)}
              volume={(f) => {
                const fadeStart = Math.max(1, autoCue.maxFrames - 2);
                return interpolate(
                  f,
                  [fadeStart, autoCue.maxFrames],
                  [autoCue.volume, 0],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }
                );
              }}
            />
          </Sequence>
        );
      })}

      {/* Layer 2b: Kinetic keyword emphasis pops (mute-friendly, synced to SFX) */}
      {(props.keywordPops ?? []).map((kp, kIdx) => {
        const fromFrame = Math.max(0, Math.round(kp.atSec * fps));
        const durFrames = Math.max(
          12,
          Math.round((kp.durationSec ?? 1.4) * fps)
        );
        const preset =
          TEXT_PRESETS[kp.textPreset ?? effectivePreset];
        return (
          <Sequence
            key={`kwpop-${kIdx}`}
            name={`Từ khóa: ${kp.text}`}
            from={fromFrame}
            durationInFrames={durFrames}
          >
            <KeywordPopOverlay
              spec={kp}
              durationFrames={durFrames}
              defaultPreset={effectivePreset}
              fontFamily={
                kp.style === "clean-minimal"
                  ? fontFamilyFromFile(kp.baseFont ?? preset.baseFont)
                  : fontFamilyFromFile("Kanit-Black.ttf")
              }
              highlightFontFamily={fontFamilyFromFile(
                kp.highlightFont ?? preset.highlightFont
              )}
              animated
            />
          </Sequence>
        );
      })}

      {/* Layer 3: Text Hook (Mẫu 1 — no subtitles anywhere) */}
      {props.hook ? (
        <Sequence
          name="Text Hook (Mẫu 1)"
          from={Math.max(0, Math.round(props.hook.startSec * fps))}
          durationInFrames={Math.max(
            1,
            Math.round((props.hook.endSec - props.hook.startSec) * fps)
          )}
        >
          <HookOverlay hook={props.hook} defaultPreset={effectivePreset} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
