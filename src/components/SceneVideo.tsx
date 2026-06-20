import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import "../brand/fonts";
import { worldForPersona } from "../brand/tokens";
import type { SceneConfig } from "../config/types";
import { BeatSegment } from "./BeatSegment";
import { DemoTag } from "./DemoTag";
import { SceneRenderer } from "../scenes/Scenes";

const sec = (s: number, fps: number) => Math.max(1, Math.round(s * fps));

/**
 * Scene-driven composition behind the product demo, onboarding, snippets and
 * teasers. Every scene reads its numbers from the single source of truth
 * (src/data/demo-data.ts) and renders in the active persona's tier world, so
 * the four deliverables stay perfectly consistent. Footage/still scenes reuse
 * the existing BeatSegment so real Stage 1 recordings drop straight in.
 */
export const SceneVideo: React.FC<{ config: SceneConfig }> = ({ config }) => {
  const { fps } = useVideoConfig();
  const world = worldForPersona(config.persona);
  const demoTag = config.demoTag ?? true;

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070a" }}>
      <Series>
        {config.scenes.map((scene, i) => {
          const d = sec(scene.durationInSeconds, fps);
          return (
            <Series.Sequence key={i} durationInFrames={d}>
              {scene.kind === "footage" || scene.kind === "still" ? (
                <BeatSegment
                  beat={
                    scene.kind === "footage"
                      ? { kind: "clip", src: scene.src, caption: scene.caption, durationInSeconds: scene.durationInSeconds, startFromSeconds: scene.startFromSeconds }
                      : { kind: "still", src: scene.src, caption: scene.caption, durationInSeconds: scene.durationInSeconds }
                  }
                  world={world}
                  durationInFrames={d}
                />
              ) : (
                <SceneRenderer scene={scene} world={world} persona={config.persona} />
              )}
            </Series.Sequence>
          );
        })}
      </Series>

      {demoTag ? <DemoTag world={world} /> : null}

      {config.music ? (
        <Audio src={staticFile(config.musicSrc ?? "music/bed.wav")} volume={config.musicVolume ?? 0.18} />
      ) : null}
    </AbsoluteFill>
  );
};
