export type TextPresetName = "honey" | "peach" | "rose" | "sky-pop" | "pastel-pink";

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface KeyCallout {
  topLine?: string;
  mainLine: string;
  subLine?: string;
  highlightWord?: string;
  baseFont?: string;
  highlightFont?: string;
  mainSize?: number;
  highlightSize?: number;
  textPreset?: TextPresetName;
  accentColor?: string;
  subColor?: string;
  align?: "center" | "right";
  top?: number;
  offsetX?: number;
  sticker?: string;
  preset?: "A" | "B" | "C" | "D";
  styleVariant?: "classic" | "ribbon-kanit" | "korean-glass" | "clean-editorial" | "editorial-nobox" | "clean-minimal";
  showCartBadge?: boolean;
  cartLabel?: string;
}

export interface PrivacyBlurSpec {
  x: number;
  y: number;
  toX?: number;
  toY?: number;
  width: number;
  height: number;
  blurPx?: number;
  rotateDeg?: number;
}

export interface DimensionLinesSpec {
  left: number;
  right: number;
  top: number;
  bottom: number;
  widthLabel: string;
  heightLabel: string;
  color?: string;
}

export interface MagnifierSpec {
  focusX: number;
  focusY: number;
  lensX?: number;
  lensY?: number;
  radius: number;
  zoom?: number;
  handleAngleDeg?: number;
}

export interface TrackPoint {
  t: number;
  x: number;
  y: number;
  v?: number;
}

export interface PointerCalloutSpec {
  label: string;
  subLabel?: string;
  targetX: number;
  targetY: number;
  labelX: number;
  labelY: number;
  color?: string;
  bgColor?: string;
  delayFrames?: number;
  targetTrack?: TrackPoint[];
  followLabelOffset?: [number, number];
  enable3D?: boolean;
  minimal?: boolean;
}

export interface ColorSwatchItem {
  name: string;
  hex: string;
  active?: boolean;
}

export interface ColorSwatchBarSpec {
  title?: string;
  items: ColorSwatchItem[];
  top?: number;
}

export interface CompareBadgeItem {
  text: string;
  type?: "pro" | "con";
}

export interface CompareBadgeSpec {
  items: CompareBadgeItem[];
  top?: number;
  align?: "center" | "left" | "right";
}

export type CameraMotionType =
  | "linear"
  | "punch-in"
  | "zoom-out-reveal"
  | "focus-zoom"
  | "pan-left"
  | "pan-right"
  | "pan-up"
  | "pan-down"
  | "bounce-pop"
  | "breathing";

export type TransitionInType =
  | "none"
  | "whip-left"
  | "whip-right"
  | "whip-up"
  | "zoom-blur"
  | "flash-white"
  | "film-burn"
  | "wipe-left"
  | "cross-dissolve";

export interface SceneCollageVideoItem {
  src: string;
  startSec?: number;
  playbackRate?: number;
  position?: string;
}

export interface SceneCollageSpec {
  layout: "strips-4" | "grid-2x2" | "polaroid-2x2";
  frames?: string[];
  videos?: SceneCollageVideoItem[];
  positions?: string[];
  bgColor?: string;
}

export interface SceneImageOverlaySpec {
  src: string;
  top?: number;
  left?: number;
  width?: number;
  opacity?: number;
}

export interface SceneCue {
  startSec: number;
  endSec: number;
  footageSrc: string;
  footageStartSec: number;
  footageVolume?: number;
  playbackRate?: number;
  zoomFrom?: number;
  zoomTo?: number;
  cameraMotion?: CameraMotionType;
  focusOrigin?: [number, number];
  motionIntensity?: number;
  transitionIn?: TransitionInType;
  transitionFrames?: number;
  transitionSfx?: string | false;
  transitionSfxVolume?: number;
  label?: string;
  collage?: SceneCollageSpec;
  imageOverlay?: SceneImageOverlaySpec;
  callout?: KeyCallout;
  privacyBlur?: PrivacyBlurSpec;
  dimensionLines?: DimensionLinesSpec;
  magnifier?: MagnifierSpec;
  pointerCallout?: PointerCalloutSpec;
  pointerCallouts?: PointerCalloutSpec[];
  colorSwatches?: ColorSwatchBarSpec;
  compareBadges?: CompareBadgeSpec;
  reviewCards?: ReviewCardSpec[];
}

export interface ReviewCardSpec {
  username: string;
  avatarBg?: string;
  avatarColor?: string;
  variantText?: string;
  reviewText: string;
  width?: number;
  rotateDeg?: number;
  top: number;
  left?: number;
  right?: number;
  zIndex?: number;
  atSec?: number;
  compact?: boolean;
  photos?: string[];
}

export interface HookSpec {
  channelTag?: string;
  leadText?: string;
  headlineLines?: string[];
  headline?: string;
  subtitle?: string;
  stickerFile?: string;
  startSec: number;
  endSec: number;
  headlineFont?: string;
  subtitleFont?: string;
  line1Font?: string;
  line2Font?: string;
  preset?: "A" | "B" | "C" | "D";
  styleVariant?: "classic" | "ribbon-kanit" | "review-collage-anton" | "korean-glass" | "clean-editorial" | "kanit-marker" | "clean-minimal";
  layout?: "staggered-center" | "top-left" | "impact-giant-tilt" | "metric-split";
  pipVideo?: {
    src: string;
    startSec: number;
    delaySec?: number;
    left?: number;
    bottom?: number;
    width?: number;
    height?: number;
    rotateDeg?: number;
    borderColor?: string;
    position?: string;
  };
  textPreset?: TextPresetName;
  pill2Bg?: string;
  pill2Color?: string;
  headlineFontSize?: number;
  topLineSize?: number;
  top?: number;
  offsetX?: number;
  line1Size?: number;
  line2Size?: number;
  reviewCards?: ReviewCardSpec[];
}

export interface SfxCue {
  file: string;
  atSec: number;
  volume?: number;
}

export interface StickerCue {
  file: string;
  startSec: number;
  endSec: number;
  x: number;
  y: number;
  size?: number;
}

export interface KeywordPopSpec {
  text: string;
  highlightWord?: string;
  baseFont?: string;
  highlightFont?: string;
  textPreset?: TextPresetName;
  atSec: number;
  durationSec?: number;
  top?: number;
  offsetX?: number;
  fontSize?: number;
  accentColor?: string;
  style?: "pop-bold" | "marker-sweep" | "clean-minimal";
  rotateDeg?: number;
}

export interface EditSpec {
  durationSec: number;
  fps?: number;
  background?: string;
  storyboardDir?: string;
  showSafeZone?: boolean;
  autoTransitionSfx?: boolean;
  channel?: string;
  textPreset?: TextPresetName;
  footage?: {
    src: string;
    volume?: number;
    startFromSec?: number;
  };
  scenes?: SceneCue[];
  voiceover?: {
    src: string;
    volume?: number;
  };
  bgm?: {
    src: string;
    volume?: number;
  };
  hook?: HookSpec;
  words?: WordTiming[];
  keywordPops?: KeywordPopSpec[];
  captionFont?: string;
  sfx?: SfxCue[];
  stickers?: StickerCue[];
}
