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

const CLIPS_DIR = "projects/me-bau/khan-uot-nano-tap-cuoi/clips";
export const KU_HOOK_FRAMES = 120; // 4.0s @ 30fps
const BUMPER_FRAMES = 18; // 0.6s

const FONT_KANIT_BLACK = "ku_Kanit_Black";
const FONT_KANIT_ITALIC = "ku_Kanit_ExtraBoldItalic";
const FONT_INTER = "ku_Inter_SemiBold";

const FLAT_YELLOW = "#FFE44D";
const FLAT_WHITE = "#FFFFFF";
const DEEP_SHADOW_3L =
  "0 4px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.88), 0 2px 12px rgba(0,0,0,0.78)";

const useKuFonts = () =>
  useMemo(
    () => `
@font-face {
  font-family: '${FONT_KANIT_BLACK}';
  src: url('${staticFile("assets/fonts/Kanit-Black.ttf")}') format('truetype');
  font-display: block;
}
@font-face {
  font-family: '${FONT_KANIT_ITALIC}';
  src: url('${staticFile("assets/fonts/Kanit-ExtraBoldItalic.ttf")}') format('truetype');
  font-display: block;
}
@font-face {
  font-family: '${FONT_INTER}';
  src: url('${staticFile("assets/fonts/Inter-SemiBold.ttf")}') format('truetype');
  font-display: block;
}`,
    []
  );

const VideoPane: React.FC<{
  file: string;
  startFrom?: number;
  pos?: string;
  zoomFrom?: number;
  zoomTo?: number;
  revealFrame?: number;
  borderRadius?: number;
  border?: string;
  boxShadow?: string;
}> = ({
  file,
  startFrom = 0,
  pos = "50% 50%",
  zoomFrom = 1.0,
  zoomTo = 1.06,
  revealFrame = 0,
  borderRadius = 0,
  border,
  boxShadow,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rel = frame - revealFrame;
  const op =
    revealFrame > 0
      ? interpolate(rel, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;
  const s =
    revealFrame > 0
      ? spring({ frame: Math.max(0, rel), fps, config: { damping: 14, stiffness: 220 }, from: 0.92, to: 1 })
      : 1;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        borderRadius,
        border,
        boxShadow,
        boxSizing: "border-box",
        opacity: op,
        transform: revealFrame > 0 ? `scale(${s})` : undefined,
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
          transform: `scale(${zoom})`,
        }}
      />
    </div>
  );
};

const HookSfxTrack: React.FC<{ hit2Frame?: number; hit3Frame?: number }> = ({
  hit2Frame = 18,
  hit3Frame = 42,
}) => (
  <>
    <Sequence from={0} durationInFrames={40}>
      <Audio src={staticFile("assets/sfx/whoosh_swish_clean.wav")} volume={0.5} />
    </Sequence>
    <Sequence from={hit2Frame} durationInFrames={36}>
      <Audio src={staticFile("assets/sfx/pop_bloop.wav")} volume={0.54} />
    </Sequence>
    <Sequence from={hit3Frame} durationInFrames={45}>
      <Audio src={staticFile("assets/sfx/ding_message.wav")} volume={0.52} />
    </Sequence>
  </>
);

const PreviewLabel: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      top: 56,
      left: 36,
      right: 36,
      display: "flex",
      justifyContent: "center",
      zIndex: 40,
    }}
  >
    <div
      style={{
        padding: "8px 22px",
        borderRadius: 999,
        backgroundColor: "rgba(18,16,12,0.78)",
        border: `1.5px solid ${FLAT_YELLOW}`,
        color: "#FFFDF5",
        fontFamily: FONT_INTER,
        fontSize: 22,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
      }}
    >
      {text}
    </div>
  </div>
);

/**
 * MẪU 1 — CHIA ĐÔI NGANG 50/50 (Top: Nỗi đau bóc trứng dính tay / Bottom: Lau sạch & kéo khăn Nano)
 * Chữ căn giữa ngay đường chia 50/50, 3 dòng đồng tâm (không so le kiểu 2x2 cũ)
 */
export const KhanUotHook01: React.FC<{ showLabel?: boolean }> = ({ showLabel = true }) => {
  const fontCss = useKuFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const l1Op = interpolate(frame, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1Y = interpolate(frame, [0, 9], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l2S = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 11, stiffness: 250 },
    from: 0.84,
    to: 1,
  });
  const l2Op = interpolate(frame, [10, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l3Op = interpolate(frame, [22, 29], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l3Y = interpolate(frame, [22, 31], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <HookSfxTrack hit2Frame={10} hit3Frame={38} />
      {showLabel && <PreviewLabel text="MẪU 1 · CHIA ĐÔI NGANG 50/50 (NỖI ĐAU TRÊN — GIẢI PHÁP DƯỚI)" />}

      {/* 2 video chia đôi ngang — dùng absolute pixel height để chắc chắn không bị tràn */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 958,
          overflow: "hidden",
        }}
      >
        <VideoPane file="dap_trung.mp4" startFrom={120} pos="50% 72%" zoomFrom={1.08} zoomTo={1.15} />
      </div>
      {/* Đường kẻ vàng mỏng tách đôi */}
      <div style={{ position: "absolute", top: 958, left: 0, right: 0, height: 4, backgroundColor: FLAT_YELLOW, zIndex: 10 }} />
      <div
        style={{
          position: "absolute",
          top: 962,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        <VideoPane file="khan_uot.mp4" startFrom={960} pos="50% 50%" zoomFrom={1.0} zoomTo={1.07} />
      </div>

      {/* Vignette nhẹ ở dải giữa để chữ đọc nét căng mà vẫn giữ màu footage */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "33%",
          height: "34%",
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.46) 35%, rgba(0,0,0,0.46) 65%, rgba(0,0,0,0) 100%)",
          zIndex: 12,
        }}
      />

      {/* Cụm chữ căn giữa ngay ranh giới 50/50 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 96,
          right: 112,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 10,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: FONT_KANIT_ITALIC,
            fontSize: 48,
            lineHeight: 1.15,
            color: FLAT_WHITE,
            textShadow: DEEP_SHADOW_3L,
            opacity: l1Op,
            transform: `translateY(${l1Y}px)`,
          }}
        >
          Đang thèm trứng lộn mà...
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_BLACK,
            fontSize: 66,
            lineHeight: 1.08,
            color: FLAT_YELLOW,
            textShadow: DEEP_SHADOW_3L,
            letterSpacing: 0.5,
            opacity: l2Op,
            transform: `scale(${l2S})`,
          }}
        >
          TAY DÍNH NHỚP NHÁP?
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_ITALIC,
            fontSize: 46,
            lineHeight: 1.15,
            color: FLAT_WHITE,
            textShadow: DEEP_SHADOW_3L,
            opacity: l3Op,
            transform: `translateY(${l3Y}px)`,
          }}
        >
          Xem 1 tờ khăn xử lý gọn nè!
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * MẪU 2 — TOÀN MÀN HÌNH CẮT CHỚP 3 NHỊP + KHUNG PIP NỔI KÉO KHĂN NANO
 * Chữ đặt vùng 1/3 trên (Top-Third Editorial, căn trái sạch, không đè mặt)
 */
export const KhanUotHook02: React.FC<{ showLabel?: boolean }> = ({ showLabel = true }) => {
  const fontCss = useKuFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const l1Op = interpolate(frame, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1X = interpolate(frame, [0, 9], [-24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l2Op = interpolate(frame, [9, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l2X = interpolate(frame, [9, 18], [-20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l3S = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 11, stiffness: 250 },
    from: 0.85,
    to: 1,
  });
  const l3Op = interpolate(frame, [20, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // PIP card bật lên từ frame 36 (1.2s)
  const pipS = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 12, stiffness: 210 },
    from: 0.72,
    to: 1,
  });
  const pipOp = interpolate(frame, [36, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <HookSfxTrack hit2Frame={20} hit3Frame={38} />
      {showLabel && <PreviewLabel text="MẪU 2 · FULL-SCREEN CẮT NHANH + KHUNG PIP KÉO KHĂN" />}

      {/* 3 nhịp cắt nhanh full màn hình */}
      <Sequence from={0} durationInFrames={40}>
        <VideoPane file="an_trung_lon.mp4" startFrom={435} pos="50% 35%" zoomFrom={1.0} zoomTo={1.06} />
      </Sequence>
      <Sequence from={40} durationInFrames={40}>
        <VideoPane file="dap_trung.mp4" startFrom={135} pos="50% 50%" zoomFrom={1.02} zoomTo={1.08} />
      </Sequence>
      <Sequence from={80} durationInFrames={40}>
        <VideoPane file="an_trung_lon.mp4" startFrom={1290} pos="50% 35%" zoomFrom={1.0} zoomTo={1.05} />
      </Sequence>

      {/* Vignette nhẹ phần trên cho chữ nổi */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "36%",
          background: "linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.22) 68%, rgba(0,0,0,0) 100%)",
          zIndex: 10,
        }}
      />

      {/* Cụm chữ vùng 1/3 trên — căn trái sạch, không đè mặt */}
      <div
        style={{
          position: "absolute",
          top: 175,
          left: 88,
          right: 112,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 8,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: FONT_KANIT_BLACK,
            fontSize: 64,
            lineHeight: 1.06,
            color: FLAT_YELLOW,
            textShadow: DEEP_SHADOW_3L,
            opacity: l1Op,
            transform: `translateX(${l1X}px)`,
          }}
        >
          MẸ BẦU ĂN VẶT ĐÊM
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_ITALIC,
            fontSize: 46,
            lineHeight: 1.14,
            color: FLAT_WHITE,
            textShadow: DEEP_SHADOW_3L,
            opacity: l2Op,
            transform: `translateX(${l2X}px)`,
          }}
        >
          Tay dính mùi trứng tanh...
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_BLACK,
            fontSize: 64,
            lineHeight: 1.06,
            color: FLAT_YELLOW,
            textShadow: DEEP_SHADOW_3L,
            opacity: l3Op,
            transform: `scale(${l3S})`,
            transformOrigin: "left center",
          }}
        >
          NHƯNG ĐỪNG RỬA VỘI!
        </div>
      </div>

      {/* Khung PIP nổi góc dưới trái (tránh cụm nút TikTok bên phải & mô tả đáy) */}
      <div
        style={{
          position: "absolute",
          left: 76,
          bottom: 340,
          width: 360,
          height: 460,
          zIndex: 22,
          opacity: pipOp,
          transform: `scale(${pipS}) rotate(-2deg)`,
          transformOrigin: "bottom left",
        }}
      >
        <VideoPane
          file="khan_uot.mp4"
          startFrom={1020}
          pos="50% 48%"
          zoomFrom={1.0}
          zoomTo={1.06}
          borderRadius={26}
          border={`4px solid ${FLAT_YELLOW}`}
          boxShadow="0 18px 42px rgba(0,0,0,0.65)"
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * MẪU 3 — 3 DẢI PHIM DỌC (VERTICAL 3-STRIP TRIPTYCH)
 * 3 cột mở lần lượt: Đập trứng -> Ăn trứng -> Rút & kéo khăn Nano
 * Cụm chữ căn giữa ở 1/3 dưới (Lower-Center)
 */
export const KhanUotHook03: React.FC<{ showLabel?: boolean }> = ({ showLabel = true }) => {
  const fontCss = useKuFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const l1Op = interpolate(frame, [4, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1Y = interpolate(frame, [4, 13], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l2S = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 11, stiffness: 250 },
    from: 0.85,
    to: 1,
  });
  const l2Op = interpolate(frame, [16, 21], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l3Op = interpolate(frame, [28, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l3Y = interpolate(frame, [28, 36], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <HookSfxTrack hit2Frame={16} hit3Frame={40} />
      {showLabel && <PreviewLabel text="MẪU 3 · 3 DẢI PHIM DỌC MỞ LẦN LƯỢT (TRIPTYCH)" />}

      {/* 3 cột dọc chạy song song */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "row",
          gap: 4,
          backgroundColor: "#14110B",
        }}
      >
        <div style={{ flex: 1, minWidth: 0, height: "100%", overflow: "hidden" }}>
          <VideoPane file="dap_trung.mp4" startFrom={130} pos="50% 75%" zoomFrom={1.18} zoomTo={1.25} revealFrame={0} />
        </div>
        <div style={{ flex: 1, minWidth: 0, height: "100%", overflow: "hidden" }}>
          <VideoPane file="an_trung_lon.mp4" startFrom={435} pos="50% 32%" revealFrame={8} />
        </div>
        <div style={{ flex: 1, minWidth: 0, height: "100%", overflow: "hidden" }}>
          <VideoPane file="khan_uot.mp4" startFrom={540} pos="50% 50%" revealFrame={16} />
        </div>
      </div>

      {/* Vignette nhẹ phần giữa-dưới */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 220,
          height: 520,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.52) 45%, rgba(0,0,0,0.52) 72%, rgba(0,0,0,0) 100%)",
          zIndex: 12,
        }}
      />

      {/* Cụm chữ căn giữa ở vùng 1/3 dưới */}
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 112,
          bottom: 360,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 10,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: FONT_KANIT_ITALIC,
            fontSize: 48,
            lineHeight: 1.15,
            color: FLAT_WHITE,
            textShadow: DEEP_SHADOW_3L,
            opacity: l1Op,
            transform: `translateY(${l1Y}px)`,
          }}
        >
          10 mẹ bầu ăn trứng lộn thì...
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_BLACK,
            fontSize: 66,
            lineHeight: 1.06,
            color: FLAT_YELLOW,
            textShadow: DEEP_SHADOW_3L,
            opacity: l2Op,
            transform: `scale(${l2S})`,
          }}
        >
          9 MẸ CẦN THỨ NÀY
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_ITALIC,
            fontSize: 46,
            lineHeight: 1.15,
            color: FLAT_WHITE,
            textShadow: DEEP_SHADOW_3L,
            opacity: l3Op,
            transform: `translateY(${l3Y}px)`,
          }}
        >
          Lau sạch tinh – không mùi cồn!
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * MẪU 4 — BỐ CỤC TẠP CHÍ: 1 HERO TRÊN (58%) + 2 Ô NHỎ DƯỚI (42%)
 * Trên: Mẹ bầu ăn trứng & lau miệng bằng khăn Nano
 * Dưới trái: Tay đập trứng dính ướt | Dưới phải: Kéo căng tờ khăn Nano siêu dai
 * Chữ đặt ngay dải chuyển tiếp giữa Hero và 2 ô nhỏ
 */
export const KhanUotHook04: React.FC<{ showLabel?: boolean }> = ({ showLabel = true }) => {
  const fontCss = useKuFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const l1Op = interpolate(frame, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l1Y = interpolate(frame, [0, 9], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l2Op = interpolate(frame, [9, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const l2Y = interpolate(frame, [9, 18], [14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const l3S = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 11, stiffness: 250 },
    from: 0.85,
    to: 1,
  });
  const l3Op = interpolate(frame, [20, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      <style>{fontCss}</style>
      <HookSfxTrack hit2Frame={20} hit3Frame={42} />
      {showLabel && <PreviewLabel text="MẪU 4 · 1 HERO TRÊN + 2 Ô CẬN CẢNH DƯỚI" />}

      {/* Hero trên 1040px (~54%) + đường kẻ vàng 4px + 2 ô cận cảnh dưới 876px */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1040,
          overflow: "hidden",
        }}
      >
        <VideoPane file="an_trung_lon.mp4" startFrom={1260} pos="50% 18%" zoomFrom={1.0} zoomTo={1.06} />
      </div>
      <div style={{ position: "absolute", top: 1040, left: 0, right: 0, height: 4, backgroundColor: FLAT_YELLOW, zIndex: 10 }} />
      <div
        style={{
          position: "absolute",
          top: 1044,
          left: 0,
          width: 538,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        <VideoPane file="dap_trung.mp4" startFrom={140} pos="50% 72%" zoomFrom={1.12} zoomTo={1.18} />
      </div>
      <div style={{ position: "absolute", top: 1044, left: 538, width: 4, bottom: 0, backgroundColor: "#14110B", zIndex: 10 }} />
      <div
        style={{
          position: "absolute",
          top: 1044,
          left: 542,
          right: 0,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        <VideoPane file="khan_uot.mp4" startFrom={1040} pos="50% 50%" zoomFrom={1.0} zoomTo={1.07} />
      </div>

      {/* Vignette nhẹ quanh ranh giới 1040px */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 800,
          height: 480,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.52) 40%, rgba(0,0,0,0.52) 64%, rgba(0,0,0,0) 100%)",
          zIndex: 12,
        }}
      />

      {/* Cụm chữ ngay ranh giới giữa Hero và 2 ô nhỏ */}
      <div
        style={{
          position: "absolute",
          top: 905,
          left: 96,
          right: 112,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 8,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: FONT_KANIT_BLACK,
            fontSize: 64,
            lineHeight: 1.06,
            color: FLAT_YELLOW,
            textShadow: DEEP_SHADOW_3L,
            opacity: l1Op,
            transform: `translateY(${l1Y}px)`,
          }}
        >
          ĂN ĐỒ TANH DÍNH TAY
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_ITALIC,
            fontSize: 45,
            lineHeight: 1.14,
            color: FLAT_WHITE,
            textShadow: DEEP_SHADOW_3L,
            opacity: l2Op,
            transform: `translateY(${l2Y}px)`,
          }}
        >
          Khăn mỏng lau rách bực muốn xỉu
        </div>
        <div
          style={{
            fontFamily: FONT_KANIT_BLACK,
            fontSize: 64,
            lineHeight: 1.06,
            color: FLAT_YELLOW,
            textShadow: DEEP_SHADOW_3L,
            opacity: l3Op,
            transform: `scale(${l3S})`,
          }}
        >
          XEM TỜ NÀY KÉO CĂNG!
        </div>
      </div>
    </AbsoluteFill>
  );
};

const BumperCard: React.FC<{ num: string; title: string }> = ({ num, title }) => {
  const fontCss = useKuFonts();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#14110B",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
      }}
    >
      <style>{fontCss}</style>
      <div style={{ fontFamily: FONT_KANIT_BLACK, fontSize: 92, color: FLAT_YELLOW }}>{num}</div>
      <div
        style={{
          fontFamily: FONT_KANIT_ITALIC,
          fontSize: 44,
          color: FLAT_WHITE,
          textAlign: "center",
          padding: "0 80px",
        }}
      >
        {title}
      </div>
    </AbsoluteFill>
  );
};

export const KU_ALL_4_HOOKS_DURATION = 4 * (BUMPER_FRAMES + KU_HOOK_FRAMES);

export const KhanUotAll4Hooks: React.FC = () => {
  const items = [
    { num: "MẪU 1", title: "Chia đôi ngang 50/50 · Nỗi đau trên / Giải pháp dưới", Comp: KhanUotHook01 },
    { num: "MẪU 2", title: "Full-screen cắt nhanh 3 nhịp + Khung PIP kéo khăn", Comp: KhanUotHook02 },
    { num: "MẪU 3", title: "3 dải phim dọc mở lần lượt (Triptych)", Comp: KhanUotHook03 },
    { num: "MẪU 4", title: "1 Hero trên + 2 ô cận cảnh dưới", Comp: KhanUotHook04 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#14110B" }}>
      {items.map((item, idx) => {
        const start = idx * (BUMPER_FRAMES + KU_HOOK_FRAMES);
        const Comp = item.Comp;
        return (
          <React.Fragment key={item.num}>
            <Sequence from={start} durationInFrames={BUMPER_FRAMES}>
              <BumperCard num={item.num} title={item.title} />
            </Sequence>
            <Sequence from={start + BUMPER_FRAMES} durationInFrames={KU_HOOK_FRAMES}>
              <Comp showLabel />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
