import React from "react";
import { useVideoConfig } from "remotion";
import { FONT, type World } from "../brand/tokens";

/** Small persistent "demo numbers · the math is real" tag overlay. */
export const DemoTag: React.FC<{ world: World }> = ({ world }) => {
  const { width } = useVideoConfig();
  const k = Math.min(width / 1080, 1.78);
  return (
    <div
      style={{
        position: "absolute",
        top: 30 * k,
        right: 30 * k,
        display: "inline-flex",
        alignItems: "center",
        gap: 10 * k,
        padding: `${10 * k}px ${16 * k}px`,
        borderRadius: 999,
        background: "rgba(0,0,0,0.42)",
        border: `${1 * k}px solid ${world.badgeBg}`,
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        style={{
          width: 8 * k,
          height: 8 * k,
          borderRadius: 999,
          background: world.accent,
        }}
      />
      <span
        style={{
          fontFamily: FONT.sans,
          fontWeight: 500,
          fontSize: 17 * k,
          letterSpacing: "0.01em",
          color: world.muted,
        }}
      >
        demo numbers · the math is real
      </span>
    </div>
  );
};
