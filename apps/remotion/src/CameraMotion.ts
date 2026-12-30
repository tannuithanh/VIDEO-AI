import { Easing, interpolate, spring } from "remotion";
import type { SceneCue } from "./types";

/** CapCut-style easing curves for smooth keyframe motion */
export const EASE_OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT_CUBIC = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT_BACK = Easing.bezier(0.34, 1.56, 0.64, 1);
export const WHIP_CURVE = Easing.bezier(0.76, 0, 0.24, 1);

export interface CameraTransform {
  scale: number;
  translateX: number;
  translateY: number;
  transformOrigin: string;
}

/**
 * Computes per-frame camera transform (scale, translateX/Y, transformOrigin)
 * for a scene using CapCut-style easing curves. Keeps edges covered (no black bars).
 */
export function computeCameraTransform(
  scene: SceneCue,
  frame: number,
  durationFrames: number,
  fps: number
): CameraTransform {
  const originX = scene.focusOrigin?.[0] ?? 50;
  const originY = scene.focusOrigin?.[1] ?? 50;
  const transformOrigin = `${originX}% ${originY}%`;
  const intensity = scene.motionIntensity ?? 1.0;
  const motion = scene.cameraMotion ?? "linear";
  const safeDur = Math.max(1, durationFrames);

  switch (motion) {
    case "punch-in": {
      const punchEnd = Math.min(16, safeDur);
      const punchScale = interpolate(
        frame,
        [0, punchEnd],
        [1.0, 1.0 + 0.08 * intensity],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_OUT_EXPO,
        }
      );
      const drift =
        safeDur > punchEnd
          ? interpolate(frame, [punchEnd, safeDur], [0, 0.02 * intensity], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 0;
      return {
        scale: punchScale + drift,
        translateX: 0,
        translateY: 0,
        transformOrigin,
      };
    }

    case "zoom-out-reveal": {
      const revealEnd = Math.min(22, safeDur);
      const scale = interpolate(
        frame,
        [0, revealEnd],
        [1.0 + 0.10 * intensity, 1.0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_OUT_EXPO,
        }
      );
      return { scale, translateX: 0, translateY: 0, transformOrigin };
    }

    case "focus-zoom": {
      const scale = interpolate(
        frame,
        [0, safeDur],
        [1.0, 1.0 + 0.14 * intensity],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        }
      );
      return { scale, translateX: 0, translateY: 0, transformOrigin };
    }

    case "pan-left": {
      const tx = interpolate(
        frame,
        [0, safeDur],
        [42 * intensity, -42 * intensity],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        }
      );
      return {
        scale: Math.max(1.12, 1.1 + 0.02 * intensity),
        translateX: tx,
        translateY: 0,
        transformOrigin,
      };
    }

    case "pan-right": {
      const tx = interpolate(
        frame,
        [0, safeDur],
        [-42 * intensity, 42 * intensity],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        }
      );
      return {
        scale: Math.max(1.12, 1.1 + 0.02 * intensity),
        translateX: tx,
        translateY: 0,
        transformOrigin,
      };
    }

    case "pan-up": {
      const ty = interpolate(
        frame,
        [0, safeDur],
        [55 * intensity, -55 * intensity],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        }
      );
      return {
        scale: Math.max(1.12, 1.1 + 0.02 * intensity),
        translateX: 0,
        translateY: ty,
        transformOrigin,
      };
    }

    case "pan-down": {
      const ty = interpolate(
        frame,
        [0, safeDur],
        [-55 * intensity, 55 * intensity],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_IN_OUT_CUBIC,
        }
      );
      return {
        scale: Math.max(1.12, 1.1 + 0.02 * intensity),
        translateX: 0,
        translateY: ty,
        transformOrigin,
      };
    }

    case "bounce-pop": {
      const pop = spring({
        frame,
        fps,
        config: { damping: 11, stiffness: 180, mass: 0.7 },
      });
      // Start slightly zoomed in so overshoot never exposes black borders
      const scale = Math.max(
        1.0,
        interpolate(pop, [0, 1], [1.0 + 0.08 * intensity, 1.01])
      );
      return { scale, translateX: 0, translateY: 0, transformOrigin };
    }

    case "breathing": {
      const scale =
        1.03 + 0.025 * intensity * Math.sin((frame / Math.max(1, fps)) * Math.PI * 1.2);
      return {
        scale: Math.max(1.0, scale),
        translateX: 0,
        translateY: 0,
        transformOrigin,
      };
    }

    case "linear":
    default: {
      const zFrom = scene.zoomFrom ?? 1.0;
      const zTo = scene.zoomTo ?? 1.05;
      const scale = interpolate(frame, [0, safeDur], [zFrom, zTo], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return { scale, translateX: 0, translateY: 0, transformOrigin };
    }
  }
}
