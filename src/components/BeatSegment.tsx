import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { type World } from "../brand/tokens";
import type { Beat } from "../config/types";
import { Caption } from "./Caption";

/** One beat: a footage clip or an ordered still, full-bleed, + Geist caption. */
export const BeatSegment: React.FC<{
  beat: Beat;
  world: World;
  durationInFrames: number;
}> = ({ beat, world, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle Ken Burns on stills; clips play untouched.
  const kb = interpolate(frame, [0, durationInFrames], [1.06, 1.12]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070a" }}>
      {beat.kind === "clip" ? (
        <OffthreadVideo
          src={staticFile(beat.src)}
          startFrom={Math.round((beat.startFromSeconds ?? 0) * fps)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <Img
          src={staticFile(beat.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${kb})`,
          }}
        />
      )}

      {beat.caption ? (
        <Caption text={beat.caption} world={world} outAt={durationInFrames} />
      ) : null}
    </AbsoluteFill>
  );
};
