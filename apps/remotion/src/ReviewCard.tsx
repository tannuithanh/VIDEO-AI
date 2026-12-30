import React from "react";
import { Img, staticFile } from "remotion";

export interface ReviewCardProps {
  username: string;
  avatarInitial?: string;
  avatarBg?: string;
  avatarColor?: string;
  rating?: number;
  variantText?: string;
  reviewText: string;
  verifiedLabel?: string;
  photos?: string[];
  width?: number;
  rotateDeg?: number;
  scale?: number;
  style?: React.CSSProperties;
  fontFamilyRegular?: string;
  fontFamilySemiBold?: string;
  fontFamilyBold?: string;
  compact?: boolean;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  username,
  avatarInitial,
  avatarBg = "#FFE4EC",
  avatarColor = "#C2185B",
  rating = 5,
  variantText,
  reviewText,
  verifiedLabel = "Đã mua",
  photos,
  width = 760,
  rotateDeg = 0,
  scale = 1,
  style,
  fontFamilyRegular = "sans-serif",
  fontFamilySemiBold = "sans-serif",
  fontFamilyBold = "sans-serif",
  compact = false,
}) => {
  const initial = (avatarInitial || username.trim().charAt(0) || "M").toUpperCase();
  const starCount = Math.max(1, Math.min(5, rating));
  const padY = compact ? 14 : 18;
  const padX = compact ? 18 : 22;

  return (
    <div
      style={{
        width,
        backgroundColor: "#FFFFFF",
        borderRadius: compact ? 18 : 22,
        border: "1.5px solid rgba(0,0,0,0.07)",
        boxShadow: "0 14px 34px rgba(0,0,0,0.28), 0 4px 10px rgba(0,0,0,0.14)",
        padding: `${padY}px ${padX}px`,
        boxSizing: "border-box",
        transform: `rotate(${rotateDeg}deg) scale(${scale})`,
        transformOrigin: "center center",
        textAlign: "left",
        ...style,
      }}
    >
      {/* Header row: avatar + masked username + verified pill */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: compact ? 6 : 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: compact ? 36 : 42,
              height: compact ? 36 : 42,
              borderRadius: 999,
              backgroundColor: avatarBg,
              color: avatarColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: fontFamilyBold,
              fontSize: compact ? 18 : 20,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {initial}
          </div>
          <div
            style={{
              fontFamily: fontFamilySemiBold,
              fontSize: compact ? 22 : 25,
              lineHeight: 1.2,
              color: "#1F1F1F",
            }}
          >
            {username}
          </div>
        </div>
        {verifiedLabel ? (
          <div
            style={{
              padding: "3px 10px",
              borderRadius: 999,
              backgroundColor: "#F1F8E9",
              border: "1px solid #C5E1A5",
              fontFamily: fontFamilySemiBold,
              fontSize: compact ? 16 : 18,
              color: "#33691E",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            ✓ {verifiedLabel}
          </div>
        ) : null}
      </div>

      {/* Rating row: 5 gold stars + variant line */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: compact ? 6 : 9,
          flexWrap: "nowrap",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            color: "#FFB800",
            fontSize: compact ? 22 : 25,
            lineHeight: 1,
            letterSpacing: 1,
            flexShrink: 0,
          }}
        >
          {"★".repeat(starCount)}
        </div>
        {variantText ? (
          <div
            style={{
              fontFamily: fontFamilyRegular,
              fontSize: compact ? 18 : 20,
              lineHeight: 1.2,
              color: "#767676",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            · Mặt hàng: {variantText}
          </div>
        ) : null}
      </div>

      {/* Review text */}
      <div
        style={{
          fontFamily: fontFamilyRegular,
          fontSize: compact ? 22 : 26,
          lineHeight: 1.36,
          color: "#222222",
        }}
      >
        {reviewText}
      </div>

      {/* Optional square real buyer photo thumbnails */}
      {photos && photos.length > 0 ? (
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 10,
            marginTop: 12,
          }}
        >
          {photos.slice(0, 2).map((p, idx) => (
            <div
              key={idx}
              style={{
                width: 112,
                height: 112,
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid rgba(0,0,0,0.08)",
                backgroundColor: "#F5F5F5",
                flexShrink: 0,
              }}
            >
              <Img
                src={staticFile(p)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
