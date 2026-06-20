import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

/**
 * A clean iPhone frame for the vertical reel deliverables. Renders a rounded
 * bezel with a dynamic-island pill and a soft shadow; children fill the screen.
 * Sized from a target screen height so the phone fits a 9:16 canvas with room
 * for a caption. The whole frame floats gently for that hand-held reel feel.
 */
export const PhoneFrame: React.FC<{
  /** Screen (content) height in canvas px. Width is derived from the aspect. */
  screenHeight: number;
  /** Content aspect ratio (width / height). Matches the recorded footage. */
  aspect: number;
  children: React.ReactNode;
}> = ({ screenHeight, aspect, children }) => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 26) * 6;

  const screenW = screenHeight * aspect;
  const bezel = Math.round(screenHeight * 0.012); // thin bezel
  const radius = Math.round(screenHeight * 0.06);
  const islandW = Math.round(screenW * 0.34);
  const islandH = Math.round(screenHeight * 0.026);

  return (
    <div
      style={{
        transform: `translateY(${float}px)`,
        width: screenW + bezel * 2,
        height: screenHeight + bezel * 2,
        borderRadius: radius + bezel,
        background: "#000",
        padding: bezel,
        boxShadow:
          "0 50px 140px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.06), inset 0 0 0 1px rgba(255,255,255,0.04)",
        position: "relative",
      }}
    >
      <div
        style={{
          width: screenW,
          height: screenHeight,
          borderRadius: radius,
          overflow: "hidden",
          position: "relative",
          background: "#05070a",
        }}
      >
        {children}
        {/* Dynamic island */}
        <div
          style={{
            position: "absolute",
            top: islandH * 0.6,
            left: "50%",
            transform: "translateX(-50%)",
            width: islandW,
            height: islandH,
            borderRadius: 999,
            background: "#000",
            zIndex: 5,
          }}
        />
      </div>
    </div>
  );
};

/** Fade/scale entrance for the phone, reused across reel scenes. */
export function usePhoneEnter() {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const scale = interpolate(frame, [0, 18], [0.94, 1], { extrapolateRight: "clamp" });
  return { op, scale };
}
