import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { APP_VIGNETTE, type World } from "../brand/tokens";
import type { VideoConfig } from "../config/types";
import { Caption } from "./Caption";

/**
 * Drops in the 1080x1080 Wrapped share card. The card already carries the
 * full-bleed tier-coloured look, so we just frame it in the same world and let
 * it land. On 1:1 it fills; on 16:9 / 9:16 it sits centred on the field.
 */
export const ShareCardBeat: React.FC<{
  shareCard: VideoConfig["shareCard"];
  world: World;
  durationInFrames: number;
}> = ({ shareCard, world, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 16, mass: 0.7 } });
  const scale = interpolate(pop, [0, 1], [0.86, 1]);
  const op = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const square = Math.min(width, height);

  return (
    <AbsoluteFill style={{ background: world.field }}>
      <AbsoluteFill style={{ background: APP_VIGNETTE }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: square,
            height: square,
            transform: `scale(${scale})`,
            opacity: op,
            borderRadius: width === height ? 0 : 26,
            overflow: "hidden",
            boxShadow:
              width === height ? "none" : "0 40px 120px rgba(0,0,0,0.55)",
          }}
        >
          <Img
            src={staticFile(shareCard.src)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </AbsoluteFill>
      {shareCard.caption ? (
        <Caption text={shareCard.caption} world={world} outAt={durationInFrames} />
      ) : null}
    </AbsoluteFill>
  );
};
