import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { type World } from "../brand/tokens";
import { MonoNumbers } from "./MonoNumbers";

/** Lower-third Geist caption with a subtle scrim + accent rule. */
export const Caption: React.FC<{
  text: string;
  world: World;
  /** Frames remaining at end of the beat, for the exit fade. */
  outAt: number;
}> = ({ text, world, outAt }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = Math.min(width / 1080, 1.78);

  const inAnim = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20 });
  const y = interpolate(inAnim, [0, 1], [22, 0]);
  const opIn = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const opOut = interpolate(frame, [outAt - 12, outAt], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = Math.min(opIn, opOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        padding: `${120 * k}px ${64 * k}px ${56 * k}px`,
        background:
          "linear-gradient(to top, rgba(0,0,0,0.72), rgba(0,0,0,0.32) 55%, transparent)",
        opacity: op,
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px)`,
          display: "flex",
          alignItems: "center",
          gap: 18 * k,
        }}
      >
        <div
          style={{
            width: 6 * k,
            alignSelf: "stretch",
            minHeight: 30 * k,
            borderRadius: 3 * k,
            background: world.accent,
          }}
        />
        <div
          style={{
            fontSize: 36 * k,
            lineHeight: 1.18,
            letterSpacing: "-0.02em",
            color: world.ink,
            textShadow: "0 1px 18px rgba(0,0,0,0.5)",
            maxWidth: 940 * k,
          }}
        >
          <MonoNumbers sansWeight={500} monoWeight={600}>
            {text}
          </MonoNumbers>
        </div>
      </div>
    </div>
  );
};
