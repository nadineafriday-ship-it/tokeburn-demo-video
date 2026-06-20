import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { APP_VIGNETTE, FONT, worldForPersona, type Persona } from "../brand/tokens";

/**
 * Stand-in "product walk" footage so the clip-beat path can be exercised
 * end-to-end without the live app. Stage 1 (the Playwright recorder) replaces
 * these MP4s with the real demo walks; nothing else in the pipeline changes.
 */
export const PlaceholderWalk: React.FC<{ persona: Persona }> = ({ persona }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const world = worldForPersona(persona);

  const count = interpolate(frame, [0, durationInFrames * 0.8], [0, 157.7], {
    extrapolateRight: "clamp",
  });
  const rise = spring({ frame, fps, config: { damping: 200 } });

  const bars = [38, 64, 52, 88, 71, 96];

  return (
    <AbsoluteFill style={{ background: world.field }}>
      <AbsoluteFill style={{ background: APP_VIGNETTE }} />
      {/* faux app chrome */}
      <div
        style={{
          position: "absolute",
          inset: 64,
          borderRadius: 28,
          border: "1.5px solid rgba(255,255,255,0.08)",
          background: "rgba(0,0,0,0.28)",
          padding: 56,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", gap: 12 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 16, height: 16, borderRadius: 999, background: c, opacity: 0.7 }} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span
            style={{
              fontFamily: FONT.mono,
              fontWeight: 600,
              fontVariantNumeric: "tabular-nums",
              fontSize: 180,
              letterSpacing: "-0.04em",
              color: world.accent,
              transform: `translateY(${interpolate(rise, [0, 1], [20, 0])}px)`,
            }}
          >
            ${count.toFixed(1)}K
          </span>
          <span style={{ fontFamily: FONT.mono, fontSize: 48, color: world.unit }}>$/Mt</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 22, flex: 1, paddingTop: 24 }}>
          {bars.map((h, i) => {
            const g = spring({ frame: frame - i * 6, fps, config: { damping: 200 } });
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * g}%`,
                  borderRadius: 12,
                  background: i === bars.length - 1 ? world.accent : world.badgeBg,
                  border: `1.5px solid ${world.accent}`,
                  opacity: i === bars.length - 1 ? 1 : 0.5,
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
