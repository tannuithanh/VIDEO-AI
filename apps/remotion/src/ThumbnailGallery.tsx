import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { GradientText, TEXT_PRESETS } from "./SceneEffects";

const FONT_FILES = [
  "AlexBrush-Regular.ttf",
  "BeVietnamPro-Black.ttf",
  "BeVietnamPro-Bold.ttf",
  "BeVietnamPro-Medium.ttf",
  "BeVietnamPro-SemiBold.ttf",
  "DancingScript-Bold.ttf",
  "DelaGothicOne-Regular.ttf",
  "GreatVibes-Regular.ttf",
  "Inter-Regular.ttf",
  "Kanit-Black.ttf",
  "Kanit-ExtraBoldItalic.ttf",
  "PlayfairDisplay-Black.ttf",
];

function ff(file: string): string {
  return `tg_${file.replace(/[^a-zA-Z0-9]/g, "_")}`;
}

const F1 = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-01/hook_frames/f1.jpg"; // Cháo Win Win
const F2 = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-01/hook_frames/f2.jpg"; // Đan Cà Phê
const F3 = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-01/hook_frames/f3.jpg"; // Bánh mì heo quay
const F4 = "projects/tan-rom-beo/nhat-ky-cua-tan/tap-01/hook_frames/f4.jpg"; // Tân áo polo hồng phấn

const PINK_PRESET = TEXT_PRESETS["pastel-pink"];

const SelectionBadge: React.FC<{ label: string }> = ({ label }) => (
  <div
    style={{
      position: "absolute",
      top: 62,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      zIndex: 30,
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        padding: "8px 24px",
        borderRadius: 999,
        backgroundColor: "rgba(36,20,25,0.78)",
        backdropFilter: "blur(8px)",
        border: "1px solid rgba(255,255,255,0.28)",
        color: "#FFFFFF",
        fontFamily: ff("Inter-Regular.ttf"),
        fontSize: 21,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 20px rgba(0,0,0,0.24)",
      }}
    >
      {label}
    </div>
  </div>
);

export const ThumbnailGallery: React.FC = () => {
  const frame = useCurrentFrame();

  const fontFaceCss = FONT_FILES.map(
    (f) => `
@font-face {
  font-family: '${ff(f)}';
  src: url('${staticFile(`assets/fonts/${f}`)}') format('truetype');
  font-display: block;
}`
  ).join("\n");

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#FFF5F9" }}>
      <style>{fontFaceCss}</style>

      {/* MẪU 1: Hồng Kem Pastel Căn Giữa — Đai bầu PEEWEES (me-bau) */}
      {frame === 0 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 48%, #FFFFFF 0%, #FFE6F1 52%, #FFC9E1 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "0 52px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontFamily: ff("AlexBrush-Regular.ttf"),
              fontSize: 74,
              lineHeight: 1.14,
              color: "#3A1F2C",
              marginBottom: 8,
            }}
          >
            đai nâng đỡ bụng bầu
          </div>
          <div
            style={{
              fontFamily: ff("DelaGothicOne-Regular.ttf"),
              fontSize: 68,
              lineHeight: 1.18,
              color: "#D92B6B",
              whiteSpace: "nowrap",
              textShadow: "0 4px 16px rgba(217,43,107,0.18)",
            }}
          >
            PEEWEES SIÊU ÊM
          </div>
          <div
            style={{
              fontFamily: ff("DelaGothicOne-Regular.ttf"),
              fontSize: 60,
              lineHeight: 1.2,
              color: "#241419",
              whiteSpace: "nowrap",
            }}
          >
            ĐI LẠI NHẸ TÊNH
          </div>

          <div
            style={{
              position: "relative",
              width: 920,
              height: 760,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              marginTop: 28,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "52%",
                width: 680,
                height: 680,
                transform: "translate(-50%, -50%)",
                borderRadius: 999,
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.22) 60%, transparent 74%)",
                border: "4px solid rgba(217,43,107,0.28)",
              }}
            />
            <Img
              src={staticFile("projects/me-bau/dai-bau-peewees/thumbnails/subject_mom.png")}
              style={{
                position: "relative",
                zIndex: 2,
                height: 710,
                width: "auto",
                objectFit: "contain",
                marginRight: -55,
                filter: "drop-shadow(0 18px 34px rgba(0,0,0,0.18))",
              }}
            />
            <div
              style={{
                position: "relative",
                zIndex: 3,
                marginBottom: 80,
                marginLeft: -25,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Img
                src={staticFile("assets/stickers/icons/sparkle_star.svg")}
                style={{
                  position: "absolute",
                  top: -36,
                  right: -18,
                  width: 78,
                  height: 78,
                  zIndex: 4,
                  filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.16))",
                }}
              />
              <Img
                src={staticFile("projects/me-bau/dai-bau-peewees/thumbnails/product_pack.png")}
                style={{
                  width: 320,
                  height: "auto",
                  objectFit: "contain",
                  transform: "rotate(9deg)",
                  filter: "drop-shadow(0 20px 34px rgba(0,0,0,0.22))",
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* MẪU 1 CŨ (tan-rom-beo): lưu ở frame 99 */}
      {frame === 99 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 48%, #FFFFFF 0%, #FFEBF4 54%, #FFD6E8 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 60px",
            boxSizing: "border-box",
          }}
        >
          <SelectionBadge label="Mẫu 1/5  |  Sổ Tay Polaroid 4 Ảnh (Đồng bộ lưới cực đẹp)" />

          <div
            style={{
              padding: "10px 30px",
              borderRadius: 999,
              backgroundColor: "#E05286",
              color: "#FFFFFF",
              fontFamily: ff("BeVietnamPro-Bold.ttf"),
              fontSize: 26,
              letterSpacing: 2,
              marginBottom: 14,
              boxShadow: "0 10px 22px rgba(224,82,134,0.28)",
            }}
          >
            TẬP 01
          </div>

          <div
            style={{
              fontFamily: ff("AlexBrush-Regular.ttf"),
              fontSize: 78,
              lineHeight: 1.12,
              color: "#3A1F2C",
              marginBottom: 4,
            }}
          >
            nhật ký của Tân
          </div>

          <div
            style={{
              fontFamily: ff("Kanit-Black.ttf"),
              fontSize: 70,
              lineHeight: 1.08,
              color: "#E05286",
              whiteSpace: "nowrap",
              textShadow: "0 4px 16px rgba(224,82,134,0.18)",
            }}
          >
            DẬY SỚM 4H40
          </div>
          <div
            style={{
              fontFamily: ff("Kanit-Black.ttf"),
              fontSize: 52,
              lineHeight: 1.18,
              color: "#241419",
              whiteSpace: "nowrap",
              marginBottom: 38,
            }}
          >
            LỜI NGUYÊN BUỔI SÁNG
          </div>

          <div
            style={{
              width: 920,
              height: 780,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: 22,
            }}
          >
            {[
              { src: F1, pos: "50% 62%" },
              { src: F2, pos: "50% 45%" },
              { src: F3, pos: "50% 48%" },
              { src: F4, pos: "50% 26%" },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: "#FFFFFF",
                  padding: 12,
                  borderRadius: 24,
                  boxShadow: "0 16px 34px rgba(224,82,134,0.18)",
                  boxSizing: "border-box",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: 16,
                    overflow: "hidden",
                  }}
                >
                  <Img
                    src={staticFile(item.src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: item.pos,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* MẪU 2: Bìa Tạp Chí Đời Thường (Editorial Diary Cover) */}
      {frame === 1 && (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img
            src={staticFile(F4)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 22%",
            }}
          />
          <SelectionBadge label="Mẫu 2/5  |  Bìa Tạp Chí Đời Thường (Có dải 3 ảnh nhỏ)" />

          {/* Top pill duo inside 3:4 safe zone */}
          <div
            style={{
              position: "absolute",
              top: 295,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                padding: "10px 28px",
                borderRadius: 999,
                backgroundColor: "rgba(255,245,249,0.95)",
                border: "2px solid #FFB3D1",
                color: "#3A1F2C",
                fontFamily: ff("BeVietnamPro-Bold.ttf"),
                fontSize: 25,
                letterSpacing: 1.5,
                boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
              }}
            >
              NHẬT KÝ CỦA TÂN
            </div>
            <div
              style={{
                padding: "10px 24px",
                borderRadius: 999,
                backgroundColor: "#E05286",
                color: "#FFFFFF",
                fontFamily: ff("BeVietnamPro-Bold.ttf"),
                fontSize: 25,
                letterSpacing: 1.5,
                boxShadow: "0 10px 24px rgba(224,82,134,0.34)",
              }}
            >
              TẬP 01
            </div>
          </div>

          {/* Bottom title + 3 mini frames inside 3:4 safe zone */}
          <div
            style={{
              position: "absolute",
              top: 1090,
              left: 44,
              right: 44,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: ff("Kanit-ExtraBoldItalic.ttf"),
                fontSize: 52,
                lineHeight: 1.25,
                color: "#FFFFFF",
                textShadow: PINK_PRESET.baseShadow,
                whiteSpace: "nowrap",
              }}
            >
              Dậy sớm trước 5 giờ
            </div>
            <GradientText
              stops={PINK_PRESET.stops}
              shadow={PINK_PRESET.shadow}
              style={{
                fontFamily: ff("Kanit-Black.ttf"),
                fontSize: 66,
                whiteSpace: "nowrap",
                marginBottom: 26,
              }}
            >
              LỜI NGUYÊN BUỔI SÁNG!
            </GradientText>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 20,
              }}
            >
              {[
                { src: F1, pos: "50% 62%" },
                { src: F2, pos: "50% 45%" },
                { src: F3, pos: "50% 48%" },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    width: 248,
                    height: 248,
                    padding: 8,
                    borderRadius: 24,
                    backgroundColor: "#FFFFFF",
                    boxShadow: "0 14px 30px rgba(0,0,0,0.22)",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 18,
                      overflow: "hidden",
                    }}
                  >
                    <Img
                      src={staticFile(item.src)}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: item.pos,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* MẪU 3: Cuộn Phim 4 Dải Ngang (Đồng bộ 100% Hook Mẫu 5) */}
      {frame === 2 && (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateColumns: "1fr",
              gridTemplateRows: "repeat(4, 1fr)",
              gap: 6,
            }}
          >
            {[
              { src: F1, pos: "50% 72%" },
              { src: F2, pos: "50% 45%" },
              { src: F3, pos: "50% 50%" },
              { src: F4, pos: "50% 35%" },
            ].map((item, i) => (
              <div key={i} style={{ overflow: "hidden", width: "100%", height: "100%" }}>
                <Img
                  src={staticFile(item.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: item.pos,
                  }}
                />
              </div>
            ))}
          </div>

          <SelectionBadge label="Mẫu 3/5  |  4 Dải Ngang (Đồng bộ 100% Hook Mẫu 5)" />

          <div
            style={{
              position: "absolute",
              top: 760,
              left: 36,
              right: 36,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              zIndex: 10,
            }}
          >
            <div
              style={{
                padding: "8px 28px",
                borderRadius: 999,
                backgroundColor: "#E05286",
                color: "#FFFFFF",
                fontFamily: ff("BeVietnamPro-Bold.ttf"),
                fontSize: 25,
                letterSpacing: 2,
                marginBottom: 12,
                boxShadow: "0 10px 22px rgba(224,82,134,0.34)",
              }}
            >
              TẬP 01
            </div>
            <div
              style={{
                fontFamily: ff("DancingScript-Bold.ttf"),
                fontSize: 78,
                lineHeight: 1.24,
                color: "#FFFFFF",
                textShadow: `${PINK_PRESET.baseShadow}, 0 4px 18px rgba(0,0,0,0.58)`,
                whiteSpace: "nowrap",
              }}
            >
              Nhật ký của Tân
            </div>
            <GradientText
              stops={PINK_PRESET.stops}
              shadow={PINK_PRESET.shadow}
              style={{
                fontFamily: ff("Kanit-Black.ttf"),
                fontSize: 64,
                whiteSpace: "nowrap",
              }}
            >
              SÁNG 4H40 LỜI CẢ NGÀY!
            </GradientText>
          </div>
        </AbsoluteFill>
      )}

      {/* MẪU 4: Thẻ Nhật Ký Tối Giản (Đồng bộ 100% Mẫu C trong video) */}
      {frame === 3 && (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img
            src={staticFile(F4)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 24%",
            }}
          />
          <SelectionBadge label="Mẫu 4/5  |  Thẻ Nhật Ký Tối Giản (Đồng bộ Mẫu C trong video)" />

          <div
            style={{
              position: "absolute",
              top: 1090,
              left: 56,
              right: 56,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                padding: "42px 44px",
                borderRadius: 36,
                backgroundColor: "rgba(255,248,251,0.95)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                border: "3px solid #FFB3D1",
                boxShadow: "0 22px 54px rgba(224,82,134,0.22)",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  marginBottom: 18,
                }}
              >
                <span
                  style={{
                    fontFamily: ff("BeVietnamPro-Bold.ttf"),
                    fontSize: 25,
                    letterSpacing: 1.8,
                    color: "#E05286",
                  }}
                >
                  NHẬT KÝ CỦA TÂN
                </span>
                <span
                  style={{
                    padding: "6px 18px",
                    borderRadius: 999,
                    backgroundColor: "#E05286",
                    color: "#FFFFFF",
                    fontFamily: ff("BeVietnamPro-Bold.ttf"),
                    fontSize: 21,
                    letterSpacing: 1.2,
                  }}
                >
                  TẬP 01
                </span>
              </div>

              <div
                style={{
                  fontFamily: ff("BeVietnamPro-Black.ttf"),
                  fontSize: 66,
                  lineHeight: 1.12,
                  color: "#E05286",
                  whiteSpace: "nowrap",
                  marginBottom: 6,
                }}
              >
                DẬY SỚM 4H40
              </div>
              <div
                style={{
                  fontFamily: ff("BeVietnamPro-Black.ttf"),
                  fontSize: 48,
                  lineHeight: 1.18,
                  color: "#241419",
                  whiteSpace: "nowrap",
                  marginBottom: 16,
                }}
              >
                LỜI NGUYÊN BUỔI SÁNG
              </div>
              <div
                style={{
                  width: 120,
                  height: 5,
                  borderRadius: 99,
                  backgroundColor: "#FFB3D1",
                  marginBottom: 16,
                }}
              />
              <div
                style={{
                  fontFamily: ff("BeVietnamPro-SemiBold.ttf"),
                  fontSize: 28,
                  lineHeight: 1.38,
                  color: "#57534E",
                }}
              >
                Chạy bộ, mua cháo cho con và cà phê cho vợ
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* MẪU 5: Trang Nhật Ký Dán Ảnh (Pastel Journal Collage) */}
      {frame === 4 && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, #FFF5F9 0%, #FFE3F0 55%, #FFD1E6 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 52px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontFamily: ff("GreatVibes-Regular.ttf"),
              fontSize: 92,
              lineHeight: 1.12,
              color: "#3A1F2C",
              marginBottom: 4,
            }}
          >
            Nhật ký của Tân
          </div>
          <div
            style={{
              fontFamily: ff("PlayfairDisplay-Black.ttf"),
              fontSize: 66,
              lineHeight: 1.14,
              color: "#E05286",
              whiteSpace: "nowrap",
              marginBottom: 44,
              textShadow: "0 4px 16px rgba(224,82,134,0.16)",
            }}
          >
            BUỔI SÁNG 4H40
          </div>

          <div
            style={{
              position: "relative",
              width: 860,
              height: 820,
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-start",
            }}
          >
            {/* Main portrait frame */}
            <div
              style={{
                width: 660,
                height: 700,
                padding: 16,
                borderRadius: 34,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 24px 56px rgba(224,82,134,0.22)",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 24,
                  overflow: "hidden",
                }}
              >
                <Img
                  src={staticFile(F4)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "50% 24%",
                  }}
                />
              </div>
            </div>

            {/* Round episode stamp */}
            <div
              style={{
                position: "absolute",
                top: -28,
                right: 36,
                width: 146,
                height: 146,
                borderRadius: 999,
                backgroundColor: "#E05286",
                border: "7px solid #FFFFFF",
                boxShadow: "0 14px 30px rgba(224,82,134,0.34)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: "rotate(10deg)",
                color: "#FFFFFF",
                fontFamily: ff("BeVietnamPro-Bold.ttf"),
              }}
            >
              <span style={{ fontSize: 22, letterSpacing: 1.5, lineHeight: 1.1 }}>TẬP</span>
              <span style={{ fontSize: 52, lineHeight: 1.0 }}>01</span>
            </div>

            {/* Left mini snapshot: coffee */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 6,
                width: 270,
                height: 300,
                padding: 12,
                borderRadius: 24,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 18px 38px rgba(0,0,0,0.18)",
                transform: "rotate(-6deg)",
                boxSizing: "border-box",
              }}
            >
              <div style={{ width: "100%", height: "100%", borderRadius: 16, overflow: "hidden" }}>
                <Img
                  src={staticFile(F2)}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%" }}
                />
              </div>
            </div>

            {/* Right mini snapshot: banh mi */}
            <div
              style={{
                position: "absolute",
                bottom: -6,
                right: 6,
                width: 270,
                height: 300,
                padding: 12,
                borderRadius: 24,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 18px 38px rgba(0,0,0,0.18)",
                transform: "rotate(6deg)",
                boxSizing: "border-box",
              }}
            >
              <div style={{ width: "100%", height: "100%", borderRadius: 16, overflow: "hidden" }}>
                <Img
                  src={staticFile(F3)}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }}
                />
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
