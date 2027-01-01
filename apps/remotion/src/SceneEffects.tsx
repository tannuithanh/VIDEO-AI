import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type {
  ColorSwatchBarSpec,
  CompareBadgeSpec,
  DimensionLinesSpec,
  KeywordPopSpec,
  MagnifierSpec,
  PointerCalloutSpec,
  PrivacyBlurSpec,
  TextPresetName,
  TrackPoint,
} from "./types";

const SHADOW_LIGHT =
  "drop-shadow(0 3px 0 rgba(30,38,52,0.52)) drop-shadow(0 12px 22px rgba(30,38,52,0.42)) drop-shadow(0 24px 44px rgba(30,38,52,0.22))";
const SHADOW_DARK =
  "drop-shadow(0 3px 0 rgba(10,16,28,0.65)) drop-shadow(0 12px 20px rgba(10,16,28,0.48)) drop-shadow(0 0 24px rgba(120,190,255,0.32))";
const SHADOW_PASTEL_PINK =
  "drop-shadow(0 3px 0 rgba(74,20,48,0.50)) drop-shadow(0 12px 22px rgba(74,20,48,0.38)) drop-shadow(0 24px 44px rgba(74,20,48,0.20))";
const BASE_SHADOW_DEFAULT =
  "0 4px 0 rgba(20,26,38,0.42), 0 10px 24px rgba(0,0,0,0.62), 0 2px 8px rgba(0,0,0,0.50)";

export const TEXT_PRESETS: Record<
  TextPresetName,
  {
    label: string;
    stops: [string, string, string];
    shadow: string;
    baseShadow: string;
    baseFont: string;
    highlightFont: string;
  }
> = {
  honey: {
    label: "HONEY",
    stops: ["#A16207", "#F59E0B", "#FDE9A9"],
    shadow: SHADOW_LIGHT,
    baseShadow: BASE_SHADOW_DEFAULT,
    baseFont: "Inter-SemiBold.ttf",
    highlightFont: "Anton-Regular.ttf",
  },
  peach: {
    label: "PEACH",
    stops: ["#C22B33", "#F4735B", "#FFDFC2"],
    shadow: SHADOW_LIGHT,
    baseShadow: BASE_SHADOW_DEFAULT,
    baseFont: "BeVietnamPro-Medium.ttf",
    highlightFont: "Kanit-Black.ttf",
  },
  rose: {
    label: "ROSE",
    stops: ["#A61E4D", "#F06595", "#FFD9E8"],
    shadow: SHADOW_LIGHT,
    baseShadow: BASE_SHADOW_DEFAULT,
    baseFont: "Georama-Regular.ttf",
    highlightFont: "PlayfairDisplay-Black.ttf",
  },
  "sky-pop": {
    label: "SKY POP",
    stops: ["#0B4F8A", "#2E9BD6", "#D6F3FF"],
    shadow: SHADOW_DARK,
    baseShadow: BASE_SHADOW_DEFAULT,
    baseFont: "NotoSans-Regular.ttf",
    highlightFont: "Oswald-Bold.ttf",
  },
  "pastel-pink": {
    label: "PASTEL PINK",
    stops: ["#E05286", "#FF85B3", "#FFE3F0"],
    shadow: SHADOW_PASTEL_PINK,
    baseShadow: BASE_SHADOW_DEFAULT,
    baseFont: "BeVietnamPro-Medium.ttf",
    highlightFont: "Kanit-Black.ttf",
  },
};

/** 3-stop analogous gradient text following @quahd arc formula with 3-layer drop-shadow */
export const GradientText: React.FC<{
  stops: [string, string, string];
  shadow: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ stops, shadow, style, children }) => (
  <span
    style={{
      backgroundImage: `linear-gradient(0deg, ${stops[0]} 0%, ${stops[1]} 48%, ${stops[2]} 100%)`,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      WebkitTextFillColor: "transparent",
      textShadow: "none",
      filter: shadow,
      display: "inline-block",
      lineHeight: 1.35,
      paddingTop: 8,
      paddingBottom: 8,
      ...style,
    }}
  >
    {children}
  </span>
);

/** Soft feathered oval privacy blur overlay (no harsh edges) */
export const PrivacyBlurOverlay: React.FC<{
  spec: PrivacyBlurSpec;
  durationFrames?: number;
  animated?: boolean;
}> = ({ spec, durationFrames = 90, animated = true }) => {
  const frame = useCurrentFrame();
  const t = animated
    ? interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
        extrapolateRight: "clamp",
      })
    : 0.5;

  const cx = spec.x + ((spec.toX ?? spec.x) - spec.x) * t;
  const cy = spec.y + ((spec.toY ?? spec.y) - spec.y) * t;
  const blur = spec.blurPx ?? 28;
  const rot = spec.rotateDeg ?? 0;

  return (
    <div
      style={{
        position: "absolute",
        left: cx - spec.width / 2,
        top: cy - spec.height / 2,
        width: spec.width,
        height: spec.height,
        borderRadius: "50%",
        transform: `rotate(${rot}deg)`,
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        backgroundColor: "rgba(255, 240, 236, 0.08)",
        maskImage: "radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0) 100%)",
        pointerEvents: "none",
        zIndex: 5,
      }}
    />
  );
};

/** Technical dimension lines hugging the horizontal (60 CM) and vertical (90 CM) edges of the pad */
export const DimensionLinesOverlay: React.FC<{
  spec: DimensionLinesSpec;
  animated?: boolean;
  fontFamily?: string;
}> = ({ spec, animated = true, fontFamily = "sans-serif" }) => {
  const frame = useCurrentFrame();
  const drawProgress = animated
    ? interpolate(frame, [0, 22], [0, 1], {
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const badgeOpacity = animated
    ? interpolate(frame, [10, 20], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const color = spec.color ?? "#FFE44D";
  const hY = Math.min(1820, spec.bottom + 30);
  const vX = Math.max(40, spec.left - 24);
  const hLen = Math.max(1, spec.right - spec.left);
  const vLen = Math.max(1, spec.bottom - spec.top);
  const hMidX = (spec.left + spec.right) / 2;
  const vMidY = (spec.top + spec.bottom) / 2;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 6 }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.48))",
        }}
      >
        {/* Subtle dashed guide outline hugging the pad edges */}
        <rect
          x={spec.left}
          y={spec.top}
          width={hLen}
          height={vLen}
          rx={6}
          fill="none"
          stroke={color}
          strokeWidth={3.5}
          strokeDasharray="16 12"
          opacity={0.78 * drawProgress}
        />

        {/* Horizontal width dimension line (below pad) */}
        <line
          x1={spec.left}
          y1={hY}
          x2={spec.right}
          y2={hY}
          stroke="#241419"
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={hLen}
          strokeDashoffset={hLen * (1 - drawProgress)}
        />
        <line
          x1={spec.left}
          y1={hY}
          x2={spec.right}
          y2={hY}
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeDasharray={hLen}
          strokeDashoffset={hLen * (1 - drawProgress)}
        />
        {/* End ticks horizontal */}
        <line
          x1={spec.left}
          y1={hY - 18}
          x2={spec.left}
          y2={hY + 18}
          stroke="#241419"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        <line
          x1={spec.left}
          y1={hY - 18}
          x2={spec.left}
          y2={hY + 18}
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        <line
          x1={spec.right}
          y1={hY - 18}
          x2={spec.right}
          y2={hY + 18}
          stroke="#241419"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        <line
          x1={spec.right}
          y1={hY - 18}
          x2={spec.right}
          y2={hY + 18}
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        {/* Arrowheads horizontal */}
        <polyline
          points={`${spec.left + 20},${hY - 11} ${spec.left + 4},${hY} ${spec.left + 20},${hY + 11}`}
          fill="none"
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={drawProgress}
        />
        <polyline
          points={`${spec.right - 20},${hY - 11} ${spec.right - 4},${hY} ${spec.right - 20},${hY + 11}`}
          fill="none"
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={drawProgress}
        />

        {/* Vertical height dimension line (left edge — clear of TikTok right UI) */}
        <line
          x1={vX}
          y1={spec.top}
          x2={vX}
          y2={spec.bottom}
          stroke="#241419"
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={vLen}
          strokeDashoffset={vLen * (1 - drawProgress)}
        />
        <line
          x1={vX}
          y1={spec.top}
          x2={vX}
          y2={spec.bottom}
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeDasharray={vLen}
          strokeDashoffset={vLen * (1 - drawProgress)}
        />
        {/* End ticks vertical */}
        <line
          x1={vX - 18}
          y1={spec.top}
          x2={vX + 18}
          y2={spec.top}
          stroke="#241419"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        <line
          x1={vX - 18}
          y1={spec.top}
          x2={vX + 18}
          y2={spec.top}
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        <line
          x1={vX - 18}
          y1={spec.bottom}
          x2={vX + 18}
          y2={spec.bottom}
          stroke="#241419"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        <line
          x1={vX - 18}
          y1={spec.bottom}
          x2={vX + 18}
          y2={spec.bottom}
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={drawProgress}
        />
        {/* Arrowheads vertical */}
        <polyline
          points={`${vX - 11},${spec.top + 20} ${vX},${spec.top + 4} ${vX + 11},${spec.top + 20}`}
          fill="none"
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={drawProgress}
        />
        <polyline
          points={`${vX - 11},${spec.bottom - 20} ${vX},${spec.bottom - 4} ${vX + 11},${spec.bottom - 20}`}
          fill="none"
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={drawProgress}
        />
      </svg>

      {/* Width Pill Badge (60 CM) */}
      <div
        style={{
          position: "absolute",
          left: hMidX,
          top: hY,
          transform: "translate(-50%, -50%)",
          padding: "8px 26px",
          borderRadius: 999,
          backgroundColor: "#241419",
          border: `3.5px solid ${color}`,
          boxShadow: "0 8px 20px rgba(0,0,0,0.42)",
          color,
          fontFamily,
          fontSize: 34,
          letterSpacing: 1.0,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          opacity: badgeOpacity,
        }}
      >
        {spec.widthLabel}
      </div>

      {/* Height Pill Badge (90 CM) */}
      <div
        style={{
          position: "absolute",
          left: vX + 14,
          top: vMidY,
          transform: "translate(0%, -50%)",
          padding: "8px 22px",
          borderRadius: 999,
          backgroundColor: "#241419",
          border: `3.5px solid ${color}`,
          boxShadow: "0 8px 20px rgba(0,0,0,0.42)",
          color,
          fontFamily,
          fontSize: 34,
          letterSpacing: 1.0,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          opacity: badgeOpacity,
        }}
      >
        {spec.heightLabel}
      </div>
    </AbsoluteFill>
  );
};

/** Circular optical magnifying lens zooming into a key detail on the 1080×1920 frame */
export const MagnifierOverlay: React.FC<{
  spec: MagnifierSpec;
  mediaNode: React.ReactNode;
  animated?: boolean;
}> = ({ spec, mediaNode, animated = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoom = spec.zoom ?? 2.0;
  const r = spec.radius;
  const lensX = spec.lensX ?? spec.focusX;
  const lensY = spec.lensY ?? spec.focusY;
  const handleAngle = spec.handleAngleDeg ?? 42;

  let popScale = 1;
  let popOpacity = 1;
  if (animated) {
    const sp = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 13, stiffness: 210, mass: 0.65 },
    });
    popScale = interpolate(sp, [0, 1], [0.55, 1]);
    popOpacity = interpolate(frame, [4, 9], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  return (
    <div
      style={{
        position: "absolute",
        left: lensX - r,
        top: lensY - r,
        width: r * 2,
        height: r * 2,
        transform: `scale(${popScale})`,
        transformOrigin: "center center",
        opacity: popOpacity,
        pointerEvents: "none",
        zIndex: 7,
      }}
    >
      {/* Magnifier handle behind the rim */}
      <div
        style={{
          position: "absolute",
          left: r,
          top: r - 18,
          width: r + 150,
          height: 36,
          transformOrigin: "0% 50%",
          transform: `rotate(${handleAngle}deg)`,
          borderRadius: 999,
          background: "linear-gradient(180deg, #4B2B36 0%, #241419 60%, #160C0F 100%)",
          border: "3px solid #FFE44D",
          boxShadow: "0 12px 24px rgba(0,0,0,0.48)",
          zIndex: 0,
        }}
      />

      {/* Circular optical lens */}
      <div
        style={{
          position: "relative",
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          overflow: "hidden",
          border: "9px solid #FFFFFF",
          boxSizing: "border-box",
          boxShadow: "0 0 0 4.5px #FFE44D, 0 20px 46px rgba(0,0,0,0.52)",
          backgroundColor: "#111",
          zIndex: 1,
        }}
      >
        {/* True zoomed media layer */}
        <div
          style={{
            position: "absolute",
            width: 1080,
            height: 1920,
            left: r - 9 - spec.focusX * zoom,
            top: r - 9 - spec.focusY * zoom,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          {mediaNode}
        </div>

        {/* Subtle glass specular reflection highlight */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 32%, rgba(255,255,255,0) 60%)",
            boxShadow: "inset 0 0 26px rgba(0,0,0,0.18)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

/** Gently rocking TikTok Shop shopping cart CTA badge */
export const ShoppingCartBadge: React.FC<{
  label?: string;
  fontFamily?: string;
  animated?: boolean;
  minimal?: boolean;
}> = ({
  label = "Bấm giỏ hàng góc trái ↙",
  fontFamily = "sans-serif",
  animated = true,
  minimal = false,
}) => {
  const frame = useCurrentFrame();
  const rot = animated && !minimal ? Math.sin(frame * 0.34) * 5.5 : minimal ? 0 : -2.5;
  const sc = animated
    ? 1 + Math.sin(frame * (minimal ? 0.16 : 0.24)) * (minimal ? 0.025 : 0.045)
    : 1;

  if (minimal) {
    return (
      <div
        style={{
          marginTop: 22,
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 32px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.72)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1.5px solid rgba(255,255,255,0.34)",
          boxShadow: "0 10px 26px rgba(0,0,0,0.30)",
          transform: `scale(${sc.toFixed(3)})`,
          transformOrigin: "center center",
        }}
      >
        <svg width={32} height={32} viewBox="0 0 24 24" fill="none">
          <path
            d="M3 4H5.2L7.4 14.2C7.58 15.05 8.33 15.65 9.2 15.65H17.8C18.64 15.65 19.37 15.08 19.58 14.27L21 8.5H6.2"
            stroke="#FFE44D"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={9.5} cy={19.5} r={1.8} fill="#FFE44D" />
          <circle cx={17.5} cy={19.5} r={1.8} fill="#FFE44D" />
        </svg>
        <span
          style={{
            fontFamily,
            fontSize: 32,
            lineHeight: 1.15,
            color: "#FFFFFF",
            letterSpacing: 0.2,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: 18,
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "11px 28px",
        borderRadius: 999,
        backgroundColor: "#FFE44D",
        border: "3.5px solid #241419",
        boxShadow: "0 10px 24px rgba(0,0,0,0.44)",
        transform: `rotate(${rot}deg) scale(${sc})`,
        transformOrigin: "center center",
      }}
    >
      {/* Crisp inline SVG shopping cart icon */}
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none">
        <path
          d="M3 4H5.2L7.4 14.2C7.58 15.05 8.33 15.65 9.2 15.65H17.8C18.64 15.65 19.37 15.08 19.58 14.27L21 8.5H6.2"
          stroke="#241419"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="#FF5C8D"
          fillOpacity={0.22}
        />
        <circle cx={9.5} cy={19.5} r={1.8} fill="#D92B6B" stroke="#241419" strokeWidth={1.2} />
        <circle cx={17.5} cy={19.5} r={1.8} fill="#D92B6B" stroke="#241419" strokeWidth={1.2} />
      </svg>
      <span
        style={{
          fontFamily,
          fontSize: 30,
          lineHeight: 1.15,
          color: "#241419",
          letterSpacing: 0.3,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/** Translucent TikTok UI safe-zone overlay for StoryboardPreview QA */
export const TikTokSafeZoneOverlay: React.FC<{ fontFamily?: string }> = ({
  fontFamily = "sans-serif",
}) => {
  const zoneStyle: React.CSSProperties = {
    position: "absolute",
    backgroundColor: "rgba(239, 68, 68, 0.22)",
    border: "2px dashed rgba(248, 113, 113, 0.85)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#FFFFFF",
    fontFamily,
    fontSize: 22,
    letterSpacing: 1.2,
    textShadow: "0 2px 6px rgba(0,0,0,0.8)",
    pointerEvents: "none",
    boxSizing: "border-box",
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 99 }}>
      {/* Top status / search bar */}
      <div style={{ ...zoneStyle, top: 0, left: 0, right: 0, height: 150 }}>
        TOP SAFE ZONE (0–150px)
      </div>

      {/* Right action column (Like / Comment / Share / Sound) */}
      <div
        style={{
          ...zoneStyle,
          top: 820,
          left: 910,
          width: 170,
          height: 760,
          writingMode: "vertical-rl",
          textOrientation: "mixed",
        }}
      >
        TIKTOK BUTTONS
      </div>

      {/* Bottom caption / TikTok Shop cart zone */}
      <div style={{ ...zoneStyle, top: 1520, left: 0, right: 0, bottom: 0 }}>
        CAPTION &amp; GIỎ HÀNG (1520–1920px)
      </div>
    </AbsoluteFill>
  );
};

interface CameraTransformLike {
  scale: number;
  translateX: number;
  translateY: number;
  transformOrigin: string;
}

function projectPointThroughCamera(
  x: number,
  y: number,
  cam?: CameraTransformLike
): { x: number; y: number } {
  if (!cam) {
    return { x, y };
  }
  const parts = cam.transformOrigin.trim().split(/\s+/);
  const oxPct = parseFloat(parts[0] ?? "50") || 50;
  const oyPct = parseFloat(parts[1] ?? "50") || 50;
  const ox = (oxPct / 100) * 1080;
  const oy = (oyPct / 100) * 1920;
  return {
    x: ox + (x - ox) * cam.scale + cam.translateX,
    y: oy + (y - oy) * cam.scale + cam.translateY,
  };
}

function sampleTrack(
  track: TrackPoint[],
  tSec: number
): { x: number; y: number; v: number; vx: number } {
  if (track.length === 1) {
    return { x: track[0].x, y: track[0].y, v: track[0].v ?? 1, vx: 0 };
  }
  if (tSec <= track[0].t) {
    const dt = Math.max(0.01, track[1].t - track[0].t);
    return {
      x: track[0].x,
      y: track[0].y,
      v: track[0].v ?? 1,
      vx: (track[1].x - track[0].x) / dt,
    };
  }
  const last = track[track.length - 1];
  if (tSec >= last.t) {
    const prev = track[track.length - 2];
    const dt = Math.max(0.01, last.t - prev.t);
    return {
      x: last.x,
      y: last.y,
      v: last.v ?? 1,
      vx: (last.x - prev.x) / dt,
    };
  }
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i];
    const b = track[i + 1];
    if (tSec >= a.t && tSec <= b.t) {
      const dt = Math.max(0.0001, b.t - a.t);
      const u = (tSec - a.t) / dt;
      const va = a.v ?? 1;
      const vb = b.v ?? 1;
      return {
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        v: va + (vb - va) * u,
        vx: (b.x - a.x) / dt,
      };
    }
  }
  return { x: last.x, y: last.y, v: last.v ?? 1, vx: 0 };
}

/** Annotated pointer arrow + pill badge pointing directly at a product detail (supports 3D motion tracking) */
export const PointerCalloutOverlay: React.FC<{
  spec: PointerCalloutSpec;
  animated?: boolean;
  cameraTransform?: CameraTransformLike;
  fontFamily?: string;
  subFontFamily?: string;
}> = ({
  spec,
  animated = true,
  cameraTransform,
  fontFamily = "sans-serif",
  subFontFamily = "sans-serif",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delay = spec.delayFrames ?? 5;
  const localFrame = Math.max(0, frame - delay);
  const isMinimal = spec.minimal ?? true;
  const color = spec.color ?? (isMinimal ? "#FFFFFF" : "#FFE44D");
  const bgColor = spec.bgColor ?? (isMinimal ? "rgba(15, 23, 42, 0.64)" : "rgba(24, 16, 20, 0.88)");
  const use3D = spec.enable3D ?? Boolean(spec.targetTrack?.length);

  const drawProgress = animated
    ? interpolate(localFrame, [0, 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;

  const badgePop = animated
    ? spring({
        frame: localFrame,
        fps,
        config: { damping: 13, stiffness: 220, mass: 0.6 },
      })
    : 1;

  const badgeScale = animated ? interpolate(badgePop, [0, 1], [0.7, 1]) : 1;
  const badgeOpacity = animated
    ? interpolate(localFrame, [0, 5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const tSec = animated ? frame / Math.max(1, fps) : 0;
  let rawTargetX = spec.targetX;
  let rawTargetY = spec.targetY;
  let trackVis = 1;
  let trackVx = 0;

  if (spec.targetTrack && spec.targetTrack.length > 0) {
    const sampled = sampleTrack(spec.targetTrack, tSec);
    rawTargetX = sampled.x;
    rawTargetY = sampled.y;
    trackVis = Math.max(0, Math.min(1, sampled.v));
    trackVx = sampled.vx;
  }

  const projected = projectPointThroughCamera(rawTargetX, rawTargetY, cameraTransform);
  const targetX = projected.x;
  const targetY = projected.y;

  let labelX = spec.labelX;
  let labelY = spec.labelY;
  if (spec.followLabelOffset) {
    labelX = Math.max(180, Math.min(900, targetX + spec.followLabelOffset[0]));
    labelY = Math.max(320, Math.min(1520, targetY + spec.followLabelOffset[1]));
  }

  const pulse = animated ? 1 + 0.18 * Math.sin(frame * 0.28) : 1;
  const pulseOpacity = animated ? 0.55 + 0.25 * Math.sin(frame * 0.28) : 0.65;

  // Compute a clean elbow point between label and target
  const dx = targetX - labelX;
  const dy = targetY - labelY;
  const elbowX =
    Math.abs(dx) >= Math.abs(dy)
      ? labelX + dx * 0.45
      : targetX;
  const elbowY =
    Math.abs(dx) >= Math.abs(dy)
      ? labelY
      : labelY + dy * 0.55;

  const seg1 = Math.hypot(elbowX - labelX, elbowY - labelY);
  const seg2 = Math.hypot(targetX - elbowX, targetY - elbowY);
  const totalLen = Math.max(1, seg1 + seg2);

  const pathD = `M ${labelX.toFixed(1)} ${labelY.toFixed(1)} L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} L ${targetX.toFixed(1)} ${targetY.toFixed(1)}`;

  // Subtle 3D perspective tilt driven by target offset + horizontal velocity
  const baseSideTilt = dx < 0 ? -8 : 8;
  const velTilt = Math.max(-6, Math.min(6, trackVx * 0.045));
  const tiltY = use3D ? Math.max(-14, Math.min(14, baseSideTilt + velTilt)) : 0;
  const tiltX = use3D ? Math.max(-8, Math.min(8, dy * -0.025)) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 8, opacity: trackVis }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.48))",
        }}
      >
        {!isMinimal ? (
          <path
            d={pathD}
            fill="none"
            stroke="#241419"
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={totalLen}
            strokeDashoffset={totalLen * (1 - drawProgress)}
          />
        ) : null}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={isMinimal ? 3.5 : 4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - drawProgress)}
          opacity={isMinimal ? 0.94 : 1}
        />

        {/* Target pulsing ring + solid dot */}
        <circle
          cx={targetX}
          cy={targetY}
          r={(isMinimal ? 17 : 22) * pulse}
          fill="none"
          stroke={color}
          strokeWidth={isMinimal ? 2.5 : 3.5}
          opacity={(isMinimal ? 0.5 : pulseOpacity) * drawProgress}
        />
        {!isMinimal ? (
          <circle
            cx={targetX}
            cy={targetY}
            r={11}
            fill="#241419"
            opacity={drawProgress}
          />
        ) : null}
        <circle
          cx={targetX}
          cy={targetY}
          r={isMinimal ? 8 : 7.5}
          fill={color}
          opacity={drawProgress}
        />
      </svg>

      {/* Pill badge (sleek frosted minimal or bold 3D) */}
      <div
        style={{
          position: "absolute",
          left: labelX,
          top: labelY,
          transform: use3D && !isMinimal
            ? `translate(-50%, -50%) perspective(900px) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${badgeScale.toFixed(3)})`
            : isMinimal && use3D
              ? `translate(-50%, -50%) perspective(900px) rotateY(${(tiltY * 0.5).toFixed(2)}deg) scale(${badgeScale.toFixed(3)})`
              : `translate(-50%, -50%) scale(${badgeScale.toFixed(3)})`,
          transformOrigin: "center center",
          opacity: badgeOpacity,
          padding: isMinimal
            ? "12px 28px"
            : spec.subLabel
              ? "10px 24px"
              : "10px 26px",
          borderRadius: 999,
          backgroundColor: bgColor,
          backdropFilter: isMinimal ? "blur(10px)" : undefined,
          WebkitBackdropFilter: isMinimal ? "blur(10px)" : undefined,
          border: isMinimal
            ? "1.5px solid rgba(255,255,255,0.45)"
            : `2.5px solid ${color}`,
          boxShadow: isMinimal
            ? "0 10px 26px rgba(0,0,0,0.28)"
            : use3D
              ? "0 4px 0 rgba(12,8,10,0.68), 0 16px 32px rgba(0,0,0,0.48), inset 0 1.5px 0 rgba(255,255,255,0.28)"
              : "0 12px 28px rgba(0,0,0,0.42)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            fontFamily,
            fontSize: isMinimal ? 34 : 28,
            lineHeight: 1.15,
            color: "#FFFFFF",
            letterSpacing: isMinimal ? 0.25 : 0.3,
          }}
        >
          {spec.label}
        </div>
        {!isMinimal && spec.subLabel ? (
          <div
            style={{
              marginTop: 3,
              fontFamily: subFontFamily,
              fontSize: 21,
              lineHeight: 1.18,
              color,
            }}
          >
            {spec.subLabel}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Horizontal row of product color swatch chips popping in sequentially */
export const ColorSwatchBarOverlay: React.FC<{
  spec: ColorSwatchBarSpec;
  animated?: boolean;
  fontFamily?: string;
  titleFontFamily?: string;
}> = ({
  spec,
  animated = true,
  fontFamily = "sans-serif",
  titleFontFamily = "sans-serif",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = animated
    ? interpolate(frame, [0, 7], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  return (
    <div
      style={{
        position: "absolute",
        top: spec.top ?? 1290,
        left: 44,
        right: 44,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        pointerEvents: "none",
        zIndex: 8,
      }}
    >
      {spec.title ? (
        <div
          style={{
            padding: "6px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(24,16,20,0.82)",
            border: "1.5px solid rgba(255,228,77,0.7)",
            color: "#FFE44D",
            fontFamily: titleFontFamily,
            fontSize: 20,
            letterSpacing: 1.2,
            boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
            opacity: titleOpacity,
            whiteSpace: "nowrap",
          }}
        >
          {spec.title}
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {(spec.items ?? []).map((item, idx) => {
          const itemFrame = Math.max(0, frame - idx * 4);
          const pop = animated
            ? spring({
                frame: itemFrame,
                fps,
                config: { damping: 13, stiffness: 230, mass: 0.6 },
              })
            : 1;
          const sc = animated ? interpolate(pop, [0, 1], [0.65, 1]) : 1;
          const op = animated
            ? interpolate(itemFrame, [0, 4], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;

          return (
            <div
              key={`${item.name}-${idx}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 22px 10px 14px",
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.94)",
                border: item.active
                  ? "2.5px solid #E11D48"
                  : "1.5px solid rgba(15,23,42,0.12)",
                boxShadow: "0 10px 24px rgba(0,0,0,0.28)",
                opacity: op,
                transform: `scale(${sc.toFixed(3)})`,
                transformOrigin: "center center",
              }}
            >
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  backgroundColor: item.hex,
                  border: item.active
                    ? "3.5px solid #E11D48"
                    : "2.5px solid rgba(0,0,0,0.16)",
                  boxShadow: "inset 0 2px 5px rgba(255,255,255,0.45)",
                  flexShrink: 0,
                  boxSizing: "border-box",
                }}
              />
              <span
                style={{
                  fontFamily,
                  fontSize: 24,
                  lineHeight: 1.15,
                  color: "#1F2937",
                  whiteSpace: "nowrap",
                }}
              >
                {item.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Vertical stack of high-contrast pro/con compare pills (✓ / ✗) */
export const CompareBadgeOverlay: React.FC<{
  spec: CompareBadgeSpec;
  animated?: boolean;
  fontFamily?: string;
}> = ({ spec, animated = true, fontFamily = "sans-serif" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const alignItems =
    spec.align === "left"
      ? "flex-start"
      : spec.align === "right"
        ? "flex-end"
        : "center";

  return (
    <div
      style={{
        position: "absolute",
        top: spec.top ?? 1180,
        left: 56,
        right: 56,
        display: "flex",
        flexDirection: "column",
        alignItems,
        gap: 12,
        pointerEvents: "none",
        zIndex: 8,
      }}
    >
      {(spec.items ?? []).map((item, idx) => {
        const isCon = item.type === "con";
        const borderColor = isCon ? "#FB7185" : "#34D399";
        const iconBg = isCon ? "#EF4444" : "#10B981";
        const itemFrame = Math.max(0, frame - idx * 5);

        const pop = animated
          ? spring({
              frame: itemFrame,
              fps,
              config: { damping: 14, stiffness: 220, mass: 0.65 },
            })
          : 1;
        const sc = animated ? interpolate(pop, [0, 1], [0.8, 1]) : 1;
        const ty = animated ? interpolate(pop, [0, 1], [20, 0]) : 0;
        const op = animated
          ? interpolate(itemFrame, [0, 5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

        return (
          <div
            key={`${item.text}-${idx}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 26px 10px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: `2px solid ${borderColor}`,
              boxShadow: "0 10px 24px rgba(0,0,0,0.34)",
              opacity: op,
              transform: `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`,
              transformOrigin: "center center",
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                backgroundColor: iconBg,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {isCon ? (
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    stroke="#FFFFFF"
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12.5L10 17.5L19 7"
                    stroke="#FFFFFF"
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span
              style={{
                fontFamily,
                fontSize: 26,
                lineHeight: 1.15,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              {item.text}
            </span>
          </div>
        );
      })}
    </div>
  );
};

function splitHighlight(
  text: string,
  highlightWord?: string
): Array<{ part: string; match: boolean }> {
  const hw = (highlightWord ?? "").trim();
  if (!hw) {
    return [{ part: text, match: false }];
  }
  const lowerText = text.toLowerCase();
  const lowerHw = hw.toLowerCase();
  const idx = lowerText.indexOf(lowerHw);
  if (idx === -1) {
    return [{ part: text, match: false }];
  }
  const parts: Array<{ part: string; match: boolean }> = [];
  if (idx > 0) {
    parts.push({ part: text.slice(0, idx), match: false });
  }
  parts.push({ part: text.slice(idx, idx + hw.length), match: true });
  if (idx + hw.length < text.length) {
    parts.push({ part: text.slice(idx + hw.length), match: false });
  }
  return parts;
}

/** Kinetic keyword emphasis pop synced with voiceover + SFX (for mute viewers) */
export const KeywordPopOverlay: React.FC<{
  spec: KeywordPopSpec;
  durationFrames: number;
  fontFamily?: string;
  highlightFontFamily?: string;
  defaultPreset?: TextPresetName;
  animated?: boolean;
}> = ({
  spec,
  durationFrames,
  fontFamily = "sans-serif",
  highlightFontFamily,
  defaultPreset,
  animated = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const accent = spec.accentColor ?? "#FFE44D";
  const style = spec.style ?? "pop-bold";
  const rotate = spec.rotateDeg ?? -2;

  const pop = animated
    ? spring({
        frame,
        fps,
        config: { damping: 11, stiffness: 280, mass: 0.55 },
      })
    : 1;
  const scale = animated ? interpolate(pop, [0, 1], [0.55, 1.0]) : 1.0;

  const fadeIn = animated
    ? interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" })
    : 1;
  const fadeOut = animated
    ? interpolate(
        frame,
        [Math.max(0, durationFrames - 6), durationFrames],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 1;

  const sweepPct = animated
    ? interpolate(frame, [0, 8], [0, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 100;

  const segments = splitHighlight(spec.text, spec.highlightWord);
  const accentUpper = accent.toUpperCase();
  const isPastelPinkAccent =
    accentUpper === "#FFB3D1" ||
    accentUpper === "#FFE3F0" ||
    accentUpper === "#FFD9E8" ||
    accentUpper === "#FFC9E1";
  const isLightAccent =
    accentUpper === "#FFE44D" ||
    accentUpper === "#FFF49C" ||
    accentUpper === "#38BDF8" ||
    isPastelPinkAccent;
  const sweepTextColor = isPastelPinkAccent
    ? "#3A1F2C"
    : isLightAccent
      ? "#1C1917"
      : "#FFFFFF";

  return (
    <div
      style={{
        position: "absolute",
        top: spec.top ?? 1320,
        left: 48,
        right: 48,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 12,
        opacity: fadeIn * fadeOut,
        transform: spec.offsetX ? `translateX(${spec.offsetX}px)` : undefined,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-block",
          transform: `rotate(${style === "clean-minimal" ? 0 : rotate}deg) scale(${(style === "clean-minimal" ? (animated ? interpolate(pop, [0, 1], [0.92, 1.0]) : 1.0) : scale).toFixed(3)})`,
          transformOrigin: "center center",
        }}
      >
        {style === "clean-minimal" ? (() => {
          const preset =
            TEXT_PRESETS[spec.textPreset ?? defaultPreset ?? "honey"];
          return (
            <div
              style={{
                fontFamily,
                fontSize: spec.fontSize ?? 54,
                lineHeight: 1.35,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
                letterSpacing: 0.2,
                textShadow: preset.baseShadow,
                display: "flex",
                alignItems: "baseline",
                justifyContent: "center",
                flexWrap: "nowrap",
              }}
            >
              {segments.map((seg, i) =>
                seg.match ? (
                  spec.accentColor ? (
                    <span
                      key={i}
                      style={{
                        fontFamily: highlightFontFamily || fontFamily,
                        fontSize: spec.fontSize
                          ? Math.round(spec.fontSize * 1.4)
                          : 76,
                        color: spec.accentColor,
                        margin: "0 10px",
                        textShadow:
                          "0 4px 0 rgba(0,0,0,0.55), 0 10px 24px rgba(0,0,0,0.85), 0 2px 10px rgba(0,0,0,0.75)",
                        display: "inline-block",
                        lineHeight: 1.25,
                      }}
                    >
                      {seg.part}
                    </span>
                  ) : (
                    <GradientText
                      key={i}
                      stops={preset.stops}
                      shadow={preset.shadow}
                      style={{
                        fontFamily: highlightFontFamily || fontFamily,
                        fontSize: 76,
                        margin: "0 10px",
                      }}
                    >
                      {seg.part}
                    </GradientText>
                  )
                ) : (
                  <span key={i}>{seg.part}</span>
                )
              )}
            </div>
          );
        })() : style === "marker-sweep" ? (
          <div
            style={{
              position: "relative",
              display: "inline-block",
              padding: "8px 32px",
              overflow: "hidden",
              borderRadius: 14,
              boxShadow: "0 12px 28px rgba(0,0,0,0.34)",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                bottom: 0,
                width: `${sweepPct.toFixed(1)}%`,
                backgroundColor: accent,
                borderRadius: 14,
                zIndex: 0,
              }}
            />
            <div
              style={{
                position: "relative",
                zIndex: 1,
                fontFamily,
                fontSize: 64,
                lineHeight: 1.14,
                color: sweepTextColor,
                whiteSpace: "nowrap",
                letterSpacing: 0.4,
              }}
            >
              {spec.text}
            </div>
          </div>
        ) : (
          <div
            style={{
              fontFamily,
              fontSize: 72,
              lineHeight: 1.14,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
              letterSpacing: 0.5,
              WebkitTextStroke: "2.5px #241419",
              paintOrder: "stroke fill",
              textShadow:
                "0 6px 0 rgba(28,16,20,0.48), 0 14px 32px rgba(0,0,0,0.72)",
            }}
          >
            {segments.map((seg, i) => (
              <span
                key={i}
                style={
                  seg.match
                    ? { color: accent }
                    : undefined
                }
              >
                {seg.part}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
