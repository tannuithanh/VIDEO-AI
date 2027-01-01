import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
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
  TikTokSafeZoneOverlay,
} from "./SceneEffects";
import type { EditSpec, KeyCallout, TextPresetName } from "./types";

function ff(file: string): string {
  return `sb_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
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

const StaticCallout: React.FC<{
  callout: KeyCallout;
  defaultPreset?: TextPresetName;
}> = ({ callout, defaultPreset }) => {
  if (callout.styleVariant === "clean-minimal") {
    const preset =
      TEXT_PRESETS[callout.textPreset ?? defaultPreset ?? "honey"];
    const baseFont = ff(callout.baseFont ?? preset.baseFont);
    const hiFont = ff(callout.highlightFont ?? preset.highlightFont);
    const hw = (callout.highlightWord ?? "").trim();
    const idx = hw
      ? callout.mainLine.toLowerCase().indexOf(hw.toLowerCase())
      : -1;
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
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: baseFont,
            fontSize: 54,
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
          {idx === -1 ? (
            callout.mainLine
          ) : (
            <>
              {callout.mainLine.slice(0, idx)}
              <GradientText
                stops={preset.stops}
                shadow={preset.shadow}
                style={{
                  fontFamily: hiFont,
                  fontSize: 78,
                  margin: "0 10px",
                }}
              >
                {callout.mainLine.slice(idx, idx + hw.length)}
              </GradientText>
              {callout.mainLine.slice(idx + hw.length)}
            </>
          )}
        </div>
        {callout.subLine ? (
          <div
            style={{
              marginTop: 8,
              fontFamily: ff("BeVietnamPro-Medium.ttf"),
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
          <ShoppingCartBadge
            label={callout.cartLabel}
            fontFamily={baseFont}
            animated={false}
            minimal
          />
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "editorial-nobox") {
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
              fontFamily: ff("BeVietnamPro-Bold.ttf"),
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
            fontFamily: ff("BeVietnamPro-Black.ttf"),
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
              fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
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
          <ShoppingCartBadge
            label={callout.cartLabel}
            fontFamily={ff("BeVietnamPro-Bold.ttf")}
            animated={false}
          />
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "clean-editorial") {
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
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: 910,
            padding: "20px 34px",
            borderRadius: 26,
            backgroundColor: "rgba(255,255,255,0.90)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            border: "1.5px solid rgba(255,255,255,0.96)",
            boxShadow: "0 16px 38px rgba(15,23,42,0.16)",
            textAlign: "center",
          }}
        >
          {callout.topLine ? (
            <div
              style={{
                display: "inline-block",
                padding: "6px 20px",
                borderRadius: 999,
                backgroundColor: "#FEF3C7",
                color: "#7C2D12",
                fontFamily: ff("BeVietnamPro-Bold.ttf"),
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
              fontFamily: ff("BeVietnamPro-Black.ttf"),
              fontSize: 44,
              lineHeight: 1.2,
              color: "#1C1917",
              letterSpacing: 0.2,
              whiteSpace: "nowrap",
            }}
          >
            {callout.mainLine}
          </div>
          {callout.subLine ? (
            <div
              style={{
                marginTop: 8,
                fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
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
          <ShoppingCartBadge
            label={callout.cartLabel}
            fontFamily={ff("BeVietnamPro-Bold.ttf")}
            animated={false}
          />
        ) : null}
      </div>
    );
  }

  if (callout.styleVariant === "korean-glass") {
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
                fontFamily: ff("AlexBrush-Regular.ttf"),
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
              fontFamily: ff("Montserrat-Bold.ttf"),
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
                  fontFamily: ff("Inter-SemiBold.ttf"),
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
          <ShoppingCartBadge
            label={callout.cartLabel}
            fontFamily={ff("BeVietnamPro-Bold.ttf")}
            animated={false}
          />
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
              fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
              fontSize: 25,
              letterSpacing: 1.2,
              color: "#FFFDF7",
              marginBottom: 14,
            }}
          >
            {callout.topLine}
          </div>
        ) : null}

        <div style={{ position: "relative", display: "inline-block" }}>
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
                fontFamily: ff("Kanit-Black.ttf"),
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
                fontFamily: ff("Kanit-Black.ttf"),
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
              fontFamily: ff("Kanit-ExtraBoldItalic.ttf"),
              fontSize: 44,
              lineHeight: 1.18,
              color: isYellowMain ? "#FFFFFF" : "#FFE44D",
              whiteSpace: "nowrap",
              WebkitTextStroke: "2px #241419",
              paintOrder: "stroke fill",
              textShadow: shadowPop,
              letterSpacing: 0.3,
            }}
          >
            {callout.subLine}
          </div>
        ) : null}
        {callout.showCartBadge ? (
          <ShoppingCartBadge
            label={callout.cartLabel}
            fontFamily={ff("BeVietnamPro-Bold.ttf")}
            animated={false}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        top: callout.top ?? 195,
        left: 72,
        right: 72,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      {callout.topLine ? (
        <div
          style={{
            fontFamily: ff("Carattere-Regular.ttf"),
            fontSize: 56,
            lineHeight: 1.12,
            color: "#FFFDF7",
            marginBottom: 4,
            textShadow: "0 4px 16px rgba(0,0,0,0.68), 0 2px 6px rgba(0,0,0,0.55)",
          }}
        >
          {callout.topLine}
        </div>
      ) : null}
      <div style={{ position: "relative", display: "inline-block", padding: "0 44px" }}>
        {callout.sticker ? (
          <Img
            src={staticFile(`assets/stickers/${callout.sticker}`)}
            style={{
              position: "absolute",
              top: -28,
              right: -28,
              width: 66,
              height: 66,
              filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.4))",
            }}
          />
        ) : null}
        <div
          style={{
            fontFamily: ff("Anton-Regular.ttf"),
            fontSize: callout.mainLine.length > 18 ? 76 : 86,
            lineHeight: 1.12,
            letterSpacing: 1.2,
            color: callout.accentColor ?? "#FFE44D",
            whiteSpace: "nowrap",
            WebkitTextStroke:
              (callout.accentColor ?? "").toUpperCase() === "#FFE44D"
                ? "2.5px #241419"
                : undefined,
            paintOrder:
              (callout.accentColor ?? "").toUpperCase() === "#FFE44D"
                ? "stroke fill"
                : undefined,
            textShadow: "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)",
          }}
        >
          {callout.mainLine}
        </div>
      </div>
      {callout.subLine ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontSize: 38,
            lineHeight: 1.2,
            color: "#FFFDF7",
            letterSpacing: 0.4,
            WebkitTextStroke: "1.2px rgba(36,20,25,0.75)",
            paintOrder: "stroke fill",
            textShadow: "0 4px 14px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.78)",
          }}
        >
          {callout.subLine}
        </div>
      ) : null}
      {callout.showCartBadge ? (
        <ShoppingCartBadge
          label={callout.cartLabel}
          fontFamily={ff("BeVietnamPro-Bold.ttf")}
          animated={false}
        />
      ) : null}
    </div>
  );
};

export const StoryboardPreview: React.FC<EditSpec> = (props) => {
  const idx = useCurrentFrame();
  const scenes = props.scenes ?? [];
  const scene = scenes[Math.min(idx, Math.max(0, scenes.length - 1))];
  const effectivePreset: TextPresetName =
    props.textPreset ?? (props.channel === "tan-rom-beo" ? "pastel-pink" : "honey");

  const fontFiles = [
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
  ];
  const fontFaceCss = fontFiles
    .map(
      (f) => `
@font-face {
  font-family: '${ff(f)}';
  src: url('${staticFile(`assets/fonts/${f}`)}') format('truetype');
  font-display: block;
}`
    )
    .join("\n");

  const hook = props.hook;
  const storyboardDir =
    props.storyboardDir ||
    `${props.scenes?.[0]?.footageSrc?.replace(/\/[^/]+$/, "") || "episodes/dai-do-bung-bau"}/storyboard`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <style>{fontFaceCss}</style>

      {/* Real background frame from footage (100% original color) or 4-frame collage */}
      {scene?.collage?.frames?.length ? (() => {
        const col = scene.collage;
        const positions = col.positions ?? [];
        const containerStyle: React.CSSProperties =
          col.layout === "strips-4"
            ? {
                position: "absolute",
                inset: 0,
                backgroundColor: col.bgColor ?? "#FFFFFF",
                display: "grid",
                gridTemplateColumns: "1fr",
                gridTemplateRows: "repeat(4, 1fr)",
                gap: 6,
              }
            : col.layout === "polaroid-2x2"
              ? {
                  position: "absolute",
                  inset: 0,
                  backgroundColor: col.bgColor ?? "#FFF5F9",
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
                  backgroundColor: col.bgColor ?? "#FFFFFF",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gridTemplateRows: "1fr 1fr",
                  gap: 8,
                };
        return (
          <div style={containerStyle}>
            {col.frames.slice(0, 4).map((src, i) => (
              <div
                key={i}
                style={{
                  overflow: "hidden",
                  width: "100%",
                  height: "100%",
                  ...(col.layout === "polaroid-2x2"
                    ? {
                        borderRadius: 24,
                        boxShadow: "0 10px 26px rgba(0,0,0,0.12)",
                        backgroundColor: "#F5F5F4",
                      }
                    : {}),
                }}
              >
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
        );
      })() : (
        <Img
          src={staticFile(`${storyboardDir}/bg_${idx}.jpg`)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      )}

      {scene?.imageOverlay?.src ? (
        <Img
          src={staticFile(scene.imageOverlay.src)}
          style={{
            position: "absolute",
            top: scene.imageOverlay.top ?? 360,
            left: scene.imageOverlay.left ?? 290,
            width: scene.imageOverlay.width ?? 500,
            height: "auto",
            objectFit: "contain",
            opacity: scene.imageOverlay.opacity ?? 0.95,
            pointerEvents: "none",
            zIndex: 7,
            filter: "drop-shadow(0 12px 28px rgba(0,0,0,0.45))",
          }}
        />
      ) : null}

      {scene?.privacyBlur ? (
        <PrivacyBlurOverlay spec={scene.privacyBlur} animated={false} />
      ) : null}
      {scene?.dimensionLines ? (
        <DimensionLinesOverlay
          spec={scene.dimensionLines}
          animated={false}
          fontFamily={ff("BeVietnamPro-Bold.ttf")}
        />
      ) : null}
      {scene?.magnifier ? (
        <MagnifierOverlay
          spec={scene.magnifier}
          animated={false}
          mediaNode={
            <Img
              src={staticFile(`${storyboardDir}/bg_${idx}.jpg`)}
              style={{ width: 1080, height: 1920, objectFit: "cover" }}
            />
          }
        />
      ) : null}
      {scene?.pointerCallout ? (
        <PointerCalloutOverlay
          spec={scene.pointerCallout}
          animated={false}
          fontFamily={ff("BeVietnamPro-Bold.ttf")}
          subFontFamily={ff("BeVietnamPro-SemiBold.ttf")}
        />
      ) : null}
      {(scene?.pointerCallouts ?? []).map((ptr, pIdx) => (
        <PointerCalloutOverlay
          key={`sb-ptr-${idx}-${pIdx}`}
          spec={ptr}
          animated={false}
          fontFamily={ff("BeVietnamPro-Bold.ttf")}
          subFontFamily={ff("BeVietnamPro-SemiBold.ttf")}
        />
      ))}
      {scene?.colorSwatches ? (
        <ColorSwatchBarOverlay
          spec={scene.colorSwatches}
          animated={false}
          fontFamily={ff("BeVietnamPro-Bold.ttf")}
          titleFontFamily={ff("BeVietnamPro-SemiBold.ttf")}
        />
      ) : null}
      {scene?.compareBadges ? (
        <CompareBadgeOverlay
          spec={scene.compareBadges}
          animated={false}
          fontFamily={ff("BeVietnamPro-Bold.ttf")}
        />
      ) : null}
      {(scene?.reviewCards ?? []).map((card, rIdx) => (
        <ReviewCard
          key={`sb-rc-${idx}-${rIdx}`}
          username={card.username}
          avatarBg={card.avatarBg}
          avatarColor={card.avatarColor}
          variantText={card.variantText}
          reviewText={card.reviewText}
          width={card.width ?? 730}
          rotateDeg={card.rotateDeg ?? 0}
          compact={card.compact ?? true}
          photos={card.photos}
          fontFamilyRegular={ff("BeVietnamPro-Regular.ttf")}
          fontFamilySemiBold={ff("BeVietnamPro-SemiBold.ttf")}
          fontFamilyBold={ff("BeVietnamPro-Bold.ttf")}
          style={{
            position: "absolute",
            top: card.top,
            left: card.left,
            right: card.right,
            zIndex: card.zIndex ?? rIdx + 1,
          }}
        />
      ))}

      {/* Active keywordPops matching scene time window */}
      {(props.keywordPops ?? [])
        .filter((kp) => scene && kp.atSec >= scene.startSec - 0.05 && kp.atSec < scene.endSec)
        .map((kp, kIdx) => {
          const preset =
            TEXT_PRESETS[kp.textPreset ?? effectivePreset];
          const durFrames = Math.max(
            12,
            Math.round((kp.durationSec ?? 1.4) * (props.fps ?? 30))
          );
          return (
            <KeywordPopOverlay
              key={`sb-kw-${idx}-${kIdx}`}
              spec={kp}
              durationFrames={durFrames}
              defaultPreset={effectivePreset}
              fontFamily={
                kp.style === "clean-minimal"
                  ? ff(kp.baseFont ?? preset.baseFont)
                  : ff("Kanit-Black.ttf")
              }
              highlightFontFamily={ff(kp.highlightFont ?? preset.highlightFont)}
              animated={false}
            />
          );
        })}

      {/* Scene 0: Hook */}
      {idx === 0 && hook ? (
        hook.styleVariant === "clean-minimal" ? (() => {
          const preset =
            TEXT_PRESETS[hook.textPreset ?? effectivePreset];
          const l1Font = ff(hook.line1Font ?? preset.baseFont);
          const l2Font = ff(hook.line2Font ?? preset.highlightFont);
          const lines = hook.headlineLines ?? [];
          if (hook.layout === "metric-split" && lines.length === 3) {
            const f1 = ff(hook.line1Font ?? "Kanit-Black.ttf");
            const f2 = ff(hook.line2Font ?? "Kanit-ExtraBoldItalic.ttf");
            const SHADOW_3L =
              "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";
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
                }}
              >
                <div
                  style={{
                    fontFamily: f1,
                    fontSize: hook.headlineFontSize ?? 108,
                    color: "#FFE44D",
                    lineHeight: 1.0,
                    textShadow: SHADOW_3L,
                    flexShrink: 0,
                  }}
                >
                  {lines[0]}
                </div>
                <div style={{ textAlign: "left" }}>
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
          return (
            <div
              style={{
                position: "absolute",
                top: hook.top ?? 195,
                left: 40,
                right: 40,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                zIndex: 10,
              }}
            >
              {lines[0] ? (
                <div
                  style={{
                    fontFamily: l1Font,
                    fontSize: hook.line1Size ?? 52,
                    lineHeight: 1.35,
                    color: "#FFFFFF",
                    textShadow: preset.baseShadow,
                    whiteSpace: "nowrap",
                  }}
                >
                  {lines[0]}
                </div>
              ) : null}
              {lines[1] ? (
                <div style={{ marginTop: 2 }}>
                  <GradientText
                    stops={preset.stops}
                    shadow={preset.shadow}
                    style={{
                      fontFamily: l2Font,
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
        })() : hook.styleVariant === "kanit-marker" ? (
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
              zIndex: 10,
            }}
          >
            {hook.headlineLines?.[0] ? (
              <div
                style={{
                  display: "inline-block",
                  padding: "6px 36px",
                  borderRadius: 18,
                  backgroundColor: "#0F172A",
                  transform: "rotate(-1.5deg)",
                  boxShadow: "0 14px 30px rgba(15,23,42,0.28)",
                  fontFamily: ff("Kanit-Black.ttf"),
                  fontSize: hook.headlineFontSize ?? 82,
                  lineHeight: 1.12,
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                {hook.headlineLines[0]}
              </div>
            ) : null}
            {hook.headlineLines?.[1] ? (
              <div
                style={{
                  display: "inline-block",
                  padding: "6px 38px",
                  borderRadius: 18,
                  backgroundColor: hook.pill2Bg ?? "#38BDF8",
                  transform: "rotate(1.2deg)",
                  boxShadow: "0 14px 30px rgba(225,29,72,0.36)",
                  fontFamily: ff("Kanit-Black.ttf"),
                  fontSize: hook.headlineFontSize ?? 84,
                  lineHeight: 1.12,
                  color: hook.pill2Color ?? "#0F172A",
                  whiteSpace: "nowrap",
                }}
              >
                {hook.headlineLines[1]}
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
                  fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
                  fontSize: 27,
                  color: "#0F172A",
                  whiteSpace: "nowrap",
                }}
              >
                {hook.subtitle}
              </div>
            ) : null}
          </div>
        ) : hook.styleVariant === "clean-editorial" ? (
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
                zIndex: 10,
              }}
            >
              {(hook.leadText || hook.channelTag) ? (
                <div
                  style={{
                    padding: "8px 24px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255,255,255,0.92)",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.16)",
                    fontFamily: ff("BeVietnamPro-Bold.ttf"),
                    fontSize: 22,
                    letterSpacing: 1.5,
                    color: "#7C2D12",
                    marginBottom: 14,
                    whiteSpace: "nowrap",
                  }}
                >
                  {hook.leadText || hook.channelTag}
                </div>
              ) : null}
              {hook.headlineLines?.[0] ? (
                <div
                  style={{
                    fontFamily: ff("BeVietnamPro-Black.ttf"),
                    fontSize: 58,
                    lineHeight: 1.15,
                    color: "#FFFFFF",
                    textShadow:
                      "0 4px 18px rgba(0,0,0,0.55), 0 2px 5px rgba(0,0,0,0.45)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {hook.headlineLines[0]}
                </div>
              ) : null}
              {hook.headlineLines?.[1] ? (
                <div
                  style={{
                    fontFamily: ff("BeVietnamPro-Black.ttf"),
                    fontSize: 58,
                    lineHeight: 1.15,
                    color: "#FFE4E6",
                    textShadow:
                      "0 4px 18px rgba(0,0,0,0.55), 0 2px 5px rgba(0,0,0,0.45)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {hook.headlineLines[1]}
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
                  zIndex: 10,
                }}
              >
                <div
                  style={{
                    padding: "13px 32px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255,255,255,0.92)",
                    boxShadow: "0 10px 26px rgba(0,0,0,0.20)",
                    fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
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
        ) : hook.styleVariant === "korean-glass" ? (
          <div
            style={{
              position: "absolute",
              top: 1265,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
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
                    fontFamily: ff("AlexBrush-Regular.ttf"),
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
                  fontFamily: ff("Montserrat-Bold.ttf"),
                  fontSize: 48,
                  lineHeight: 1.22,
                  color: "#FFFFFF",
                  letterSpacing: 0.5,
                }}
              >
                {(hook.headlineLines ?? []).map((line, i) => (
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
                      fontFamily: ff("Inter-SemiBold.ttf"),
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
        ) : hook.styleVariant === "review-collage-anton" ? (
          <>
            {(hook.reviewCards ?? []).map((card, i) => (
              <ReviewCard
                key={i}
                username={card.username}
                avatarBg={card.avatarBg}
                avatarColor={card.avatarColor}
                variantText={card.variantText}
                reviewText={card.reviewText}
                width={card.width ?? 730}
                rotateDeg={card.rotateDeg ?? 0}
                compact={card.compact ?? true}
                photos={card.photos}
                fontFamilyRegular={ff("BeVietnamPro-Regular.ttf")}
                fontFamilySemiBold={ff("BeVietnamPro-SemiBold.ttf")}
                fontFamilyBold={ff("BeVietnamPro-Bold.ttf")}
                style={{
                  position: "absolute",
                  top: card.top,
                  left: card.left,
                  right: card.right,
                  zIndex: card.zIndex ?? i + 1,
                }}
              />
            ))}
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
              }}
            >
              {hook.leadText ? (
                <div
                  style={{
                    fontFamily: ff("Carattere-Regular.ttf"),
                    fontSize: 64,
                    lineHeight: 1.1,
                    color: "#FFFFFF",
                    WebkitTextStroke: "1.5px rgba(36,20,25,0.85)",
                    paintOrder: "stroke fill",
                    textShadow: "0 4px 14px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.78)",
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
                    fontFamily: ff("Anton-Regular.ttf"),
                    fontSize: 78,
                    lineHeight: 1.14,
                    letterSpacing: 1.0,
                    color: "#FFE44D",
                    whiteSpace: "nowrap",
                    WebkitTextStroke: "2.5px #241419",
                    paintOrder: "stroke fill",
                    textShadow: "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)",
                  }}
                >
                  {(hook.headlineLines ?? []).map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : hook.styleVariant === "ribbon-kanit" ? (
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
                  fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
                  fontSize: 26,
                  letterSpacing: 1.4,
                  color: "#FFFDF7",
                  marginBottom: 20,
                }}
              >
                {hook.channelTag}
              </div>
            ) : null}
            <div style={{ position: "relative", display: "inline-block" }}>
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
              {hook.headlineLines?.[0] ? (
                <div
                  style={{
                    padding: "12px 30px",
                    borderRadius: 18,
                    backgroundColor: "#D92B6B",
                    transform: "rotate(-1.2deg)",
                    boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
                    fontFamily: ff("Kanit-Black.ttf"),
                    fontSize: 58,
                    lineHeight: 1.16,
                    color: "#FFFFFF",
                    whiteSpace: "nowrap",
                  }}
                >
                  {hook.headlineLines[0]}
                </div>
              ) : null}
            </div>
            {hook.headlineLines?.[1] ? (
              <div
                style={{
                  marginTop: 14,
                  fontFamily: ff("Kanit-ExtraBoldItalic.ttf"),
                  fontSize: 70,
                  lineHeight: 1.18,
                  color: "#FFE44D",
                  whiteSpace: "nowrap",
                  WebkitTextStroke: "2.5px #241419",
                  paintOrder: "stroke fill",
                  textShadow: "0 6px 0 rgba(28,16,20,0.45), 0 12px 30px rgba(0,0,0,0.72)",
                  letterSpacing: 0.4,
                }}
              >
                {hook.headlineLines[1]}
              </div>
            ) : null}
          </div>
        ) : (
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
            }}
          >
            {hook.channelTag ? (
              <div
                style={{
                  padding: "8px 26px",
                  borderRadius: 999,
                  backgroundColor: "rgba(0,0,0,0.32)",
                  border: "1.5px solid rgba(255,247,218,0.65)",
                  fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
                  fontSize: 26,
                  letterSpacing: 1.5,
                  color: "#FFF7DA",
                  marginBottom: 14,
                }}
              >
                {hook.channelTag}
              </div>
            ) : null}
            {hook.leadText ? (
              <div
                style={{
                  fontFamily: ff("Carattere-Regular.ttf"),
                  fontSize: 58,
                  lineHeight: 1.15,
                  color: "#FFFDF7",
                  textShadow: "0 4px 16px rgba(0,0,0,0.7), 0 2px 6px rgba(0,0,0,0.55)",
                  marginBottom: 8,
                }}
              >
                {hook.leadText}
              </div>
            ) : null}
            <div style={{ position: "relative", display: "inline-block", padding: "0 40px" }}>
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
                  fontFamily: ff("Anton-Regular.ttf"),
                  fontSize: 84,
                  lineHeight: 1.18,
                  letterSpacing: 1.2,
                  color: "#FFF49C",
                  whiteSpace: "nowrap",
                  textShadow: "0 8px 28px rgba(0,0,0,0.72), 0 3px 10px rgba(0,0,0,0.6)",
                }}
              >
                {(hook.headlineLines ?? []).map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            </div>
          </div>
        )
      ) : scene?.callout ? (
        <StaticCallout callout={scene.callout} defaultPreset={effectivePreset} />
      ) : null}

      {/* Optional TikTok UI safe-zone guides for Gate 2 QA */}
      {props.showSafeZone ? (
        <TikTokSafeZoneOverlay fontFamily={ff("BeVietnamPro-Bold.ttf")} />
      ) : null}

      {/* Small bottom corner scene badge (only for storyboard review, NOT in final video!) */}
      {scene ? (
        <div
          style={{
            position: "absolute",
            bottom: 56,
            left: 56,
            padding: "10px 22px",
            borderRadius: 12,
            backgroundColor: "rgba(0,0,0,0.62)",
            color: "#FFFDF7",
            fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
            fontSize: 26,
            letterSpacing: 0.4,
          }}
        >
          Cảnh {idx + 1}/{scenes.length} · {scene.startSec.toFixed(1)}s–{scene.endSec.toFixed(1)}s ·{" "}
          {scene.label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
