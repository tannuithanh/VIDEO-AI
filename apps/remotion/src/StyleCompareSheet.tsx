import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GradientText, TEXT_PRESETS } from "./SceneEffects";

const FRAMES_DIR = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-02/hook_frames";
const PINK = TEXT_PRESETS["pastel-pink"];

const FONT_FILES = [
  "AlexBrush-Regular.ttf",
  "BeVietnamPro-Black.ttf",
  "BeVietnamPro-Bold.ttf",
  "BeVietnamPro-Medium.ttf",
  "BeVietnamPro-SemiBold.ttf",
  "Inter-Regular.ttf",
  "Kanit-Black.ttf",
];

function ff(file: string): string {
  return `scs2_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

type ConceptId = "callouts" | "quest-bars" | "scrapbook-pip" | "vertical-timeline" | "split-poll";

interface ConceptConfig {
  id: ConceptId;
  headerTitle: string;
  headerSub: string;
}

const CONCEPTS: ConceptConfig[] = [
  {
    id: "callouts",
    headerTitle: "MẪU 1 — NHÃN CHỈ ĐIỂM TRỰC TIẾP (CALLOUT + ĐƯỜNG DẪN)",
    headerSub: "Dùng chấm neo & đường cong hồng phấn chỉ thẳng vào từng món (cháo, bạc xỉu, bánh mỳ) + thanh hành trình",
  },
  {
    id: "quest-bars",
    headerTitle: "MẪU 2 — DAILY QUEST & THANH NĂNG LƯỢNG",
    headerSub: "Chip tick hoàn thành trên từng món, thanh độ no của bé, tiến độ quãng đường và thanh pin 100% khi uống đen đá",
  },
  {
    id: "scrapbook-pip",
    headerTitle: "MẪU 3 — NHẬT KÝ SCRAPBOOK + ẢNH LỒNG PiP",
    headerSub: "Nhãn giấy dán băng keo nghiêng nhẹ trên từng món + ảnh lồng PiP góc phải (đồng bộ Hook 7 Polaroid)",
  },
  {
    id: "vertical-timeline",
    headerTitle: "MẪU 4 — TRỤC TIMELINE DỌC (06:00 → 08:30)",
    headerSub: "Thanh trục thời gian hồng phấn chạy dọc mép trái nối liền mạch cả buổi sáng, hình ảnh bên phải thoáng rộng",
  },
  {
    id: "split-poll",
    headerTitle: "MẪU 5 — CHIA KHUNG TRÊN/DƯỚI & STICKER POLL TIKTOK",
    headerSub: "2 thẻ số tách rõ cháo/cafe, chia đôi khung bánh mỳ + đen đá và kết bằng bình chọn tương tác kiểu TikTok",
  },
];

interface PanelDef {
  id: number;
  tag: string;
  img?: string;
}

const PANELS: PanelDef[] = [
  { id: 1, tag: "1. HOOK 7 (0.0–3.8s)" },
  { id: 2, tag: "2. CHÁO & BẠC XỈU VỢ", img: `${FRAMES_DIR}/f3_chao.jpg` },
  { id: 3, tag: "3. CHO CON ĂN", img: `${FRAMES_DIR}/f4_baby.jpg` },
  { id: 4, tag: "4. LÁI XE NẮNG SỚM", img: `${FRAMES_DIR}/f5_road.jpg` },
  { id: 5, tag: "5. BÁNH MỲ + ĐEN ĐÁ", img: `${FRAMES_DIR}/f6_banhmi.jpg` },
  { id: 6, tag: "6. CTA LÀM VIỆC", img: `${FRAMES_DIR}/f7_work.jpg` },
];

const Hook7Mini: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFF5F9" }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: "92px 16px 80px 16px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: 10,
      }}
    >
      {[
        `${FRAMES_DIR}/f3_chao.jpg`,
        `${FRAMES_DIR}/f4_baby.jpg`,
        `${FRAMES_DIR}/f6_banhmi.jpg`,
        `${FRAMES_DIR}/f7_work.jpg`,
      ].map((src, i) => (
        <div
          key={i}
          style={{
            overflow: "hidden",
            borderRadius: 12,
            boxShadow: "0 4px 12px rgba(224,82,134,0.18)",
          }}
        >
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
    </div>
    <div
      style={{
        position: "absolute",
        top: "43%",
        left: 20,
        right: 20,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.45))",
      }}
    >
      <div
        style={{
          fontFamily: ff("AlexBrush-Regular.ttf"),
          fontSize: 38,
          lineHeight: 1.25,
          color: "#FFFFFF",
          textShadow: PINK.baseShadow,
          whiteSpace: "nowrap",
        }}
      >
        Từ bố bỉm sang dân công sở
      </div>
      <GradientText
        stops={PINK.stops}
        shadow={PINK.shadow}
        style={{ fontFamily: ff("BeVietnamPro-Black.ttf"), fontSize: 31, whiteSpace: "nowrap" }}
      >
        CHỈ TRONG 2 TIẾNG!
      </GradientText>
    </div>
  </div>
);

/* --- Shared micro pill helper --- */
const PinkChip: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({
  children,
  dark = false,
  style,
}) => (
  <div
    style={{
      backgroundColor: dark ? "rgba(58,31,44,0.88)" : "rgba(255,245,249,0.92)",
      color: dark ? "#FFFFFF" : "#3A1F2C",
      border: `2px solid ${dark ? "#FF85B3" : "#E05286"}`,
      borderRadius: 12,
      padding: "7px 14px",
      fontFamily: ff("BeVietnamPro-Bold.ttf"),
      fontSize: 20,
      lineHeight: 1.2,
      boxShadow: "0 6px 16px rgba(0,0,0,0.22)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/* =====================================================================
 * CONCEPT 1: NHÃN CHỈ ĐIỂM TRỰC TIẾP (OBJECT CALLOUTS + POINTER LINES)
 * ===================================================================== */
const Concept1Overlay: React.FC<{ panelId: number }> = ({ panelId }) => {
  if (panelId === 2) {
    // f3_chao.jpg: Cháo cup on LEFT (~x=22%, y=68%), Bạc xỉu cup on RIGHT (~x=72%, y=65%)
    return (
      <>
        <svg viewBox="0 0 520 920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {/* Left pointer to Cháo nóng */}
          <circle cx="115" cy="605" r="10" fill="#FF85B3" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 115 605 Q 95 495 140 430" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 115 605 Q 95 495 140 430" fill="none" stroke="#E05286" strokeWidth="2.5" strokeLinecap="round" />

          {/* Right pointer to Bạc xỉu */}
          <circle cx="385" cy="590" r="10" fill="#FF85B3" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 385 590 Q 410 470 365 370" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 385 590 Q 410 470 365 370" fill="none" stroke="#E05286" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <PinkChip style={{ position: "absolute", top: 382, left: 26 }}>🥣 Cháo nóng</PinkChip>
        <PinkChip style={{ position: "absolute", top: 318, right: 26 }}>🧋 Bạc xỉu</PinkChip>
      </>
    );
  }
  if (panelId === 3) {
    // f4_baby.jpg: cháo bowl / spoon near center (~x=55%, y=37%)
    return (
      <>
        <svg viewBox="0 0 520 920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <circle cx="295" cy="355" r="10" fill="#FF85B3" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 295 355 Q 350 410 345 480" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 295 355 Q 350 410 345 480" fill="none" stroke="#E05286" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <PinkChip style={{ position: "absolute", top: 472, right: 24 }}>🥄 Cháo bé ăn</PinkChip>
      </>
    );
  }
  if (panelId === 4) {
    return (
      <div
        style={{
          position: "absolute",
          bottom: 92,
          left: 28,
          right: 28,
          backgroundColor: "rgba(255,245,249,0.9)",
          border: "2px solid #E05286",
          borderRadius: 16,
          padding: "14px 20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontSize: 19,
            color: "#3A1F2C",
            marginBottom: 10,
          }}
        >
          <span>🏠 Nhà</span>
          <span style={{ color: "#E05286" }}>07:30</span>
          <span>🏢 Công ty</span>
        </div>
        <div style={{ position: "relative", height: 8, backgroundColor: "#FFE3F0", borderRadius: 999 }}>
          <div style={{ width: "62%", height: "100%", backgroundColor: "#E05286", borderRadius: 999 }} />
          <div
            style={{
              position: "absolute",
              left: "60%",
              top: -7,
              width: 22,
              height: 22,
              borderRadius: "50%",
              backgroundColor: "#FF85B3",
              border: "3px solid #FFFFFF",
              boxShadow: "0 2px 8px rgba(224,82,134,0.6)",
            }}
          />
        </div>
      </div>
    );
  }
  if (panelId === 5) {
    // f6_banhmi.jpg: bánh mỳ near right-center (~x=70%, y=38%)
    return (
      <>
        <svg viewBox="0 0 520 920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <circle cx="345" cy="360" r="10" fill="#FF85B3" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 345 360 Q 250 300 205 250" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 345 360 Q 250 300 205 250" fill="none" stroke="#E05286" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <PinkChip style={{ position: "absolute", top: 200, left: 26 }}>🥖 Bánh mỳ sáng</PinkChip>
        <PinkChip dark style={{ position: "absolute", bottom: 96, right: 26 }}>
          + Đen đá không đường
        </PinkChip>
      </>
    );
  }
  // panel 6: TikTok comment bubble
  return (
    <div
      style={{
        position: "absolute",
        bottom: 92,
        left: 28,
        right: 28,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: "16px 20px",
        border: "2px solid #FF85B3",
        boxShadow: "0 10px 26px rgba(58,31,44,0.22)",
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          backgroundColor: "#FFE3F0",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 22,
          flexShrink: 0,
        }}
      >
        💬
      </div>
      <div>
        <div style={{ fontFamily: ff("BeVietnamPro-Bold.ttf"), fontSize: 19, color: "#E05286" }}>
          Sáng mấy ông ăn gì?
        </div>
        <div style={{ fontFamily: ff("BeVietnamPro-Medium.ttf"), fontSize: 17, color: "#4A2A3A", marginTop: 2 }}>
          Bình luận bên dưới cho tui biết nha
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * CONCEPT 2: DAILY QUEST & THANH NĂNG LƯỢNG
 * ===================================================================== */
const Concept2Overlay: React.FC<{ panelId: number }> = ({ panelId }) => {
  if (panelId === 2) {
    return (
      <>
        <PinkChip style={{ position: "absolute", top: 470, left: 18, backgroundColor: "#FFE3F0" }}>
          ☑ Cháo nóng
        </PinkChip>
        <PinkChip style={{ position: "absolute", top: 470, right: 18, backgroundColor: "#FFE3F0" }}>
          ☑ Bạc xỉu
        </PinkChip>
        <PinkChip dark style={{ position: "absolute", bottom: 92, left: "50%", transform: "translateX(-50%)" }}>
          Nhiệm vụ 1/4: Mua cho vợ
        </PinkChip>
      </>
    );
  }
  if (panelId === 3) {
    return (
      <div
        style={{
          position: "absolute",
          bottom: 92,
          left: 28,
          right: 28,
          backgroundColor: "rgba(255,245,249,0.92)",
          border: "2px solid #E05286",
          borderRadius: 16,
          padding: "12px 18px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: ff("BeVietnamPro-Bold.ttf"), fontSize: 18, color: "#3A1F2C", marginBottom: 8 }}>
          <span>Độ no của bé</span>
          <span style={{ color: "#E05286" }}>100%</span>
        </div>
        <div style={{ height: 14, backgroundColor: "#FFE3F0", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: "100%", height: "100%", background: "linear-gradient(90deg, #E05286, #FF85B3)" }} />
        </div>
      </div>
    );
  }
  if (panelId === 4) {
    return (
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 28,
          right: 28,
          backgroundColor: "rgba(255,245,249,0.92)",
          border: "2px solid #E05286",
          borderRadius: 16,
          padding: "12px 18px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: ff("BeVietnamPro-Bold.ttf"), fontSize: 18, color: "#3A1F2C", marginBottom: 8 }}>
          <span>Quãng đường tới công ty</span>
          <span style={{ color: "#E05286" }}>75%</span>
        </div>
        <div style={{ height: 12, backgroundColor: "#FFE3F0", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: "75%", height: "100%", background: "linear-gradient(90deg, #E05286, #FF85B3)" }} />
        </div>
      </div>
    );
  }
  if (panelId === 5) {
    return (
      <div
        style={{
          position: "absolute",
          bottom: 92,
          left: 34,
          right: 34,
          backgroundColor: "rgba(58,31,44,0.88)",
          border: "2px solid #FF85B3",
          borderRadius: 18,
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 22, color: "#FFE3F0", whiteSpace: "nowrap" }}>
          ⚡ PIN 100%
        </div>
        <div style={{ flex: 1, height: 18, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 6, padding: 3, display: "flex", gap: 4 }}>
          {[1, 2, 3, 4].map((b) => (
            <div key={b} style={{ flex: 1, backgroundColor: "#FF85B3", borderRadius: 3 }} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div
      style={{
        position: "absolute",
        bottom: 92,
        left: 28,
        right: 28,
        backgroundColor: "rgba(255,245,249,0.94)",
        border: "2px solid #E05286",
        borderRadius: 18,
        padding: "14px 18px",
        textAlign: "center",
      }}
    >
      <div style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 22, color: "#E05286" }}>
        ✓ HOÀN THÀNH 4/4 NHIỆM VỤ SÁNG
      </div>
      <div style={{ fontFamily: ff("BeVietnamPro-SemiBold.ttf"), fontSize: 18, color: "#3A1F2C", marginTop: 4 }}>
        Sáng mấy ông thường bắt đầu bằng món gì?
      </div>
    </div>
  );
};

/* =====================================================================
 * CONCEPT 3: NHẬT KÝ SCRAPBOOK + ẢNH LỒNG PiP (ĐỒNG BỘ HOOK 7 POLAROID)
 * ===================================================================== */
const TapeNote: React.FC<{ text: string; rotate: number; style: React.CSSProperties }> = ({
  text,
  rotate,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      transform: `rotate(${rotate}deg)`,
      backgroundColor: "#FFF5F9",
      border: "1.5px solid rgba(224,82,134,0.45)",
      borderRadius: 8,
      padding: "10px 16px 8px",
      boxShadow: "0 6px 16px rgba(58,31,44,0.22)",
      fontFamily: ff("BeVietnamPro-Bold.ttf"),
      fontSize: 20,
      color: "#3A1F2C",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        top: -8,
        left: "50%",
        transform: "translateX(-50%)",
        width: 44,
        height: 14,
        backgroundColor: "rgba(255,179,209,0.8)",
        borderRadius: 2,
      }}
    />
    {text}
  </div>
);

const Concept3Overlay: React.FC<{ panelId: number }> = ({ panelId }) => {
  if (panelId === 2) {
    return (
      <>
        <TapeNote text="Cháo nóng" rotate={-4} style={{ top: 455, left: 20 }} />
        <TapeNote text="Bạc xỉu" rotate={3.5} style={{ top: 400, right: 20 }} />
      </>
    );
  }
  if (panelId === 3) {
    return <TapeNote text="06:45 — Đút con ăn no nê" rotate={-1.5} style={{ bottom: 96, left: 48 }} />;
  }
  if (panelId === 4) {
    return (
      <>
        {/* PiP of sleepy morning face */}
        <div
          style={{
            position: "absolute",
            top: 90,
            right: 22,
            width: 146,
            height: 206,
            borderRadius: 14,
            border: "4px solid #FFFFFF",
            overflow: "hidden",
            transform: "rotate(4deg)",
            boxShadow: "0 10px 24px rgba(0,0,0,0.3)",
          }}
        >
          <Img src={staticFile(`${FRAMES_DIR}/f1_yawn.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <TapeNote text="Vẫn hơi buồn ngủ haha" rotate={-2} style={{ bottom: 96, left: 32 }} />
      </>
    );
  }
  if (panelId === 5) {
    return (
      <>
        {/* PiP of black iced coffee right next to bánh mỳ */}
        <div
          style={{
            position: "absolute",
            top: 86,
            right: 20,
            width: 152,
            height: 214,
            borderRadius: 14,
            border: "4px solid #FFFFFF",
            overflow: "hidden",
            transform: "rotate(3.5deg)",
            boxShadow: "0 10px 24px rgba(0,0,0,0.3)",
          }}
        >
          <Img src={staticFile(`${FRAMES_DIR}/f2_coffee.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <TapeNote text="Combo sáng của tui" rotate={-2} style={{ bottom: 96, left: 42 }} />
      </>
    );
  }
  return <TapeNote text="Sáng mấy ông ăn gì?" rotate={-1.5} style={{ bottom: 96, left: 74 }} />;
};

/* =====================================================================
 * CONCEPT 4: TRỤC TIMELINE DỌC (06:00 -> 08:30)
 * ===================================================================== */
const Concept4Overlay: React.FC<{ panelId: number }> = ({ panelId }) => {
  const meta: Record<number, { time: string; title: string; sub: string; dotY: number }> = {
    2: { time: "06:00", title: "Mua cho vợ", sub: "Cháo nóng và bạc xỉu", dotY: 180 },
    3: { time: "06:45", title: "Ở nhà", sub: "Đút cho con ăn sáng", dotY: 310 },
    4: { time: "07:30", title: "Lên xe đi làm", sub: "Nắng sáng chiếu thẳng mặt", dotY: 440 },
    5: { time: "08:00", title: "Tới công ty", sub: "Bánh mỳ và đen đá không đường", dotY: 570 },
    6: { time: "08:30", title: "Bắt đầu làm việc", sub: "Sáng ông ăn món gì?", dotY: 700 },
  };
  const m = meta[panelId];
  if (!m) return null;

  return (
    <>
      {/* Continuous vertical pink axis on the left */}
      <div
        style={{
          position: "absolute",
          top: 90,
          bottom: 90,
          left: 34,
          width: 4,
          backgroundColor: "rgba(255,227,240,0.85)",
          borderRadius: 999,
          boxShadow: "0 0 10px rgba(224,82,134,0.45)",
        }}
      />
      {/* Active milestone dot */}
      <div
        style={{
          position: "absolute",
          top: m.dotY - 12,
          left: 24,
          width: 24,
          height: 24,
          borderRadius: "50%",
          backgroundColor: "#E05286",
          border: "4px solid #FFFFFF",
          boxShadow: "0 0 16px rgba(224,82,134,0.85)",
        }}
      />
      {/* Attached compact card */}
      <div
        style={{
          position: "absolute",
          top: m.dotY - 38,
          left: 62,
          backgroundColor: "rgba(255,245,249,0.9)",
          border: "2px solid #E05286",
          borderRadius: 14,
          padding: "10px 18px",
          maxWidth: 340,
          boxShadow: "0 8px 20px rgba(0,0,0,0.22)",
        }}
      >
        <div style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 18, color: "#E05286", letterSpacing: 1 }}>
          {m.time} — {m.title}
        </div>
        <div style={{ fontFamily: ff("BeVietnamPro-SemiBold.ttf"), fontSize: 19, color: "#3A1F2C", marginTop: 2 }}>
          {m.sub}
        </div>
      </div>
    </>
  );
};

/* =====================================================================
 * CONCEPT 5: CHIA KHUNG TRÊN/DƯỚI & STICKER POLL TIKTOK
 * ===================================================================== */
const Concept5Overlay: React.FC<{ panelId: number }> = ({ panelId }) => {
  if (panelId === 2) {
    return (
      <>
        <div
          style={{
            position: "absolute",
            bottom: 92,
            left: 18,
            right: 18,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
          }}
        >
          <PinkChip style={{ textAlign: "center" }}>01 Cháo nóng</PinkChip>
          <PinkChip style={{ textAlign: "center" }}>02 Bạc xỉu</PinkChip>
        </div>
      </>
    );
  }
  if (panelId === 3) {
    return (
      <PinkChip style={{ position: "absolute", top: 78, left: 20, fontSize: 18 }}>
        06:45 Bố bỉm
      </PinkChip>
    );
  }
  if (panelId === 4) {
    return (
      <div
        style={{
          position: "absolute",
          top: 78,
          left: 20,
          right: 20,
          backgroundColor: "rgba(255,245,249,0.88)",
          border: "2px solid #E05286",
          borderRadius: 12,
          padding: "8px 14px",
          textAlign: "center",
          fontFamily: ff("BeVietnamPro-Bold.ttf"),
          fontSize: 19,
          color: "#3A1F2C",
        }}
      >
        07:30 Lên xe tới công ty
      </div>
    );
  }
  if (panelId === 5) {
    // True 50/50 split-screen showing BOTH bánh mỳ AND đen đá clearly!
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
          backgroundColor: "#FFF5F9",
        }}
      >
        <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
          <Img src={staticFile(`${FRAMES_DIR}/f6_banhmi.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <PinkChip style={{ position: "absolute", bottom: 14, left: 16 }}>🥖 Bánh mỳ sáng</PinkChip>
        </div>
        <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
          <Img src={staticFile(`${FRAMES_DIR}/f2_coffee.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <PinkChip dark style={{ position: "absolute", bottom: 18, right: 16 }}>
            ☕ Đen đá không đường
          </PinkChip>
        </div>
      </div>
    );
  }
  // panel 6: TikTok Poll Sticker
  return (
    <div
      style={{
        position: "absolute",
        bottom: 88,
        left: 24,
        right: 24,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: "16px 18px",
        border: "2px solid #E05286",
        boxShadow: "0 10px 26px rgba(58,31,44,0.28)",
        textAlign: "center",
      }}
    >
      <div style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 21, color: "#3A1F2C", marginBottom: 12 }}>
        SÁNG MẤY ÔNG CHỌN?
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div
          style={{
            backgroundColor: "#E05286",
            color: "#FFFFFF",
            borderRadius: 12,
            padding: "10px 8px",
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontSize: 19,
          }}
        >
          Cà phê đen
        </div>
        <div
          style={{
            backgroundColor: "#FFE3F0",
            color: "#B8295E",
            border: "2px solid #FF85B3",
            borderRadius: 12,
            padding: "10px 8px",
            fontFamily: ff("BeVietnamPro-Bold.ttf"),
            fontSize: 19,
          }}
        >
          Ăn sáng trước
        </div>
      </div>
    </div>
  );
};

export const StyleCompareSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, Math.min(CONCEPTS.length - 1, frame));
  const concept = CONCEPTS[idx];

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
    <AbsoluteFill
      style={{
        backgroundColor: "#FFF5F9",
        padding: "28px 30px 30px 30px",
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      <style>{fontFaceCss}</style>

      {/* Header */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          border: "2px solid rgba(224,82,134,0.34)",
          borderRadius: 18,
          padding: "18px 26px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 6px 20px rgba(224,82,134,0.1)",
        }}
      >
        <div>
          <div style={{ fontFamily: ff("Kanit-Black.ttf"), fontSize: 32, color: "#E05286" }}>
            {concept.headerTitle}
          </div>
          <div style={{ fontFamily: ff("BeVietnamPro-Medium.ttf"), fontSize: 21, color: "#4A2A3A", marginTop: 4 }}>
            {concept.headerSub}
          </div>
        </div>
        <div
          style={{
            backgroundColor: "#FFE3F0",
            color: "#C22B6B",
            fontFamily: ff("Kanit-Black.ttf"),
            fontSize: 26,
            padding: "10px 22px",
            borderRadius: 999,
            whiteSpace: "nowrap",
          }}
        >
          TẬP 02 • HOOK 7
        </div>
      </div>

      {/* Tight 3x2 Panel Grid */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(2, 1fr)",
          gap: 14,
        }}
      >
        {PANELS.map((panel) => (
          <div
            key={panel.id}
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 18,
              border: "2px solid rgba(224,82,134,0.28)",
              backgroundColor: "#111",
              boxShadow: "0 8px 20px rgba(58,31,44,0.14)",
            }}
          >
            {panel.id === 1 ? (
              <Hook7Mini />
            ) : (
              <Img
                src={staticFile(panel.img ?? "")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}

            {/* Concept visual overlay */}
            {panel.id !== 1 && concept.id === "callouts" && <Concept1Overlay panelId={panel.id} />}
            {panel.id !== 1 && concept.id === "quest-bars" && <Concept2Overlay panelId={panel.id} />}
            {panel.id !== 1 && concept.id === "scrapbook-pip" && <Concept3Overlay panelId={panel.id} />}
            {panel.id !== 1 && concept.id === "vertical-timeline" && <Concept4Overlay panelId={panel.id} />}
            {panel.id !== 1 && concept.id === "split-poll" && <Concept5Overlay panelId={panel.id} />}

            {/* Discreet scene label pill on top */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                right: 12,
                display: "flex",
                justifyContent: "center",
                zIndex: 10,
              }}
            >
              <div
                style={{
                  backgroundColor: "rgba(15,23,42,0.74)",
                  color: "#FFFFFF",
                  fontFamily: ff("Inter-Regular.ttf"),
                  fontSize: 18,
                  padding: "6px 14px",
                  borderRadius: 999,
                  whiteSpace: "nowrap",
                }}
              >
                {panel.tag}
              </div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
