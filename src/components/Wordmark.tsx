import React from "react";
import { FONT, WORDMARK, type World } from "../brand/tokens";

/** Lowercase "tokeburn" wordmark with the active persona's accent mark. */
export const Wordmark: React.FC<{
  world: World;
  size?: number;
  opacity?: number;
}> = ({ world, size = 34, opacity = 1 }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: size * 0.34,
        opacity,
      }}
    >
      <div
        style={{
          width: size * 0.5,
          height: size * 0.5,
          borderRadius: size * 0.16,
          background: world.accent,
        }}
      />
      <div
        style={{
          fontFamily: FONT.sans,
          fontWeight: 600,
          fontSize: size,
          letterSpacing: "-0.03em",
          color: world.ink,
        }}
      >
        {WORDMARK}
      </div>
    </div>
  );
};
