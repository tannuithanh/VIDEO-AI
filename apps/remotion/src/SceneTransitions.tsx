import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { EASE_IN_OUT_CUBIC } from "./CameraMotion";
import type { TransitionInType } from "./types";

const PUSH_CURVE = Easing.bezier(0.76, 0, 0.24, 1);

/**
 * Transitions that overlap with the outgoing clip underneath (so there is zero
 * black flash and outgoing/incoming stay locked edge-to-edge).
 */
export const OVERLAP_TRANSITIONS: TransitionInType[] = [
  "wipe-left",
  "cross-dissolve",
  "whip-left",
  "whip-right",
  "whip-up",
  "zoom-blur",
];

export const SceneTransitionWrapper: React.FC<{
  transitionIn?: TransitionInType;
  transitionFrames?: number;
  nextTransitionIn?: TransitionInType;
  nextTransitionFrames?: number;
  baseDurationFrames: number;
  children: React.ReactNode;
}> = ({
  transitionIn = "none",
  transitionFrames = 12,
  nextTransitionIn = "none",
  nextTransitionFrames = 12,
  baseDurationFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const T = Math.max(1, transitionFrames);
  const nextT = Math.max(1, nextTransitionFrames);

  let translateX = 0; // percent
  let translateY = 0; // percent
  let scale = 1;
  let blurPx = 0;
  let opacity = 1;
  let maskImage: string | undefined = undefined;
  let flashOpacity = 0;
  let filmBurnOpacity = 0;

  // 1. Incoming transition (0..T)
  if (transitionIn !== "none" && frame < T) {
    switch (transitionIn) {
      case "whip-left": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: PUSH_CURVE,
        });
        translateX += (1 - p) * 100;
        blurPx = Math.max(blurPx, Math.sin(p * Math.PI) * 3.5);
        break;
      }
      case "whip-right": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: PUSH_CURVE,
        });
        translateX += -(1 - p) * 100;
        blurPx = Math.max(blurPx, Math.sin(p * Math.PI) * 3.5);
        break;
      }
      case "whip-up": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: PUSH_CURVE,
        });
        translateY += (1 - p) * 100;
        blurPx = Math.max(blurPx, Math.sin(p * Math.PI) * 3.5);
        break;
      }
      case "zoom-blur": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        });
        scale *= interpolate(p, [0, 1], [1.14, 1.0]);
        opacity *= p;
        blurPx = Math.max(blurPx, (1 - p) * 6);
        break;
      }
      case "flash-white": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        });
        flashOpacity = Math.max(flashOpacity, (1 - p) * 0.85);
        break;
      }
      case "film-burn": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        });
        filmBurnOpacity = Math.max(filmBurnOpacity, (1 - p) * 0.85);
        break;
      }
      case "wipe-left": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        });
        const edge = p * 120;
        const start = Math.max(0, edge - 20);
        const end = Math.min(100, edge);
        maskImage = `linear-gradient(to right, rgba(0,0,0,1) ${start.toFixed(1)}%, rgba(0,0,0,0) ${end.toFixed(1)}%)`;
        break;
      }
      case "cross-dissolve": {
        const p = interpolate(frame, [0, T], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        });
        opacity *= p;
        break;
      }
      default:
        break;
    }
  }

  // 2. Outgoing transition — synchronized with incoming overlap window
  if (
    (nextTransitionIn === "whip-left" ||
      nextTransitionIn === "whip-right" ||
      nextTransitionIn === "whip-up") &&
    frame >= baseDurationFrames
  ) {
    const outP = interpolate(
      frame,
      [baseDurationFrames, baseDurationFrames + nextT],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: PUSH_CURVE,
      }
    );
    if (nextTransitionIn === "whip-left") {
      translateX += -outP * 100;
    } else if (nextTransitionIn === "whip-right") {
      translateX += outP * 100;
    } else if (nextTransitionIn === "whip-up") {
      translateY += -outP * 100;
    }
    blurPx = Math.max(blurPx, Math.sin(outP * Math.PI) * 3.5);
  } else if (nextTransitionIn === "zoom-blur" && frame >= baseDurationFrames) {
    const outP = interpolate(
      frame,
      [baseDurationFrames, baseDurationFrames + nextT],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASE_IN_OUT_CUBIC,
      }
    );
    scale *= interpolate(outP, [0, 1], [1.0, 1.18]);
    opacity *= 1 - outP;
    blurPx = Math.max(blurPx, outP * 6);
  } else if (
    (nextTransitionIn === "flash-white" || nextTransitionIn === "film-burn") &&
    frame >= Math.max(0, baseDurationFrames - 5)
  ) {
    const rampStart = Math.max(0, baseDurationFrames - 5);
    const outP = interpolate(
      frame,
      [rampStart, Math.max(rampStart + 1, baseDurationFrames)],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASE_IN_OUT_CUBIC,
      }
    );
    if (nextTransitionIn === "flash-white") {
      flashOpacity = Math.max(flashOpacity, outP * 0.85);
    } else {
      filmBurnOpacity = Math.max(filmBurnOpacity, outP * 0.85);
    }
  }

  const transformStyle =
    translateX !== 0 || translateY !== 0 || scale !== 1
      ? `translate3d(${translateX.toFixed(2)}%, ${translateY.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`
      : undefined;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: transformStyle,
          filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          opacity,
          maskImage,
          WebkitMaskImage: maskImage,
          willChange: "transform, filter, opacity",
        }}
      >
        {children}
      </AbsoluteFill>

      {flashOpacity > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {filmBurnOpacity > 0.01 ? (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 60% 40%, rgba(255,220,145,0.92), rgba(255,140,75,0.62), transparent 78%)",
            mixBlendMode: "screen",
            opacity: filmBurnOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
