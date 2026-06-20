import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useVideoConfig } from "remotion";
import "../brand/fonts";
import { worldForPersona } from "../brand/tokens";
import type { VideoConfig } from "../config/types";
import { BeatSegment } from "./BeatSegment";
import { DemoTag } from "./DemoTag";
import { IntroCard } from "./IntroCard";
import { OutroCard } from "./OutroCard";
import { ShareCardBeat } from "./ShareCardBeat";

const sec = (s: number, fps: number) => Math.max(1, Math.round(s * fps));

/**
 * The whole template, driven entirely by `config`:
 *   intro card -> beats -> share card -> outro CTA, with optional demo tag and
 *   music overlays. Persona auto-selects the tier colour world.
 */
export const MarketingVideo: React.FC<{ config: VideoConfig }> = ({ config }) => {
  const { fps } = useVideoConfig();
  const world = worldForPersona(config.persona);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070a" }}>
      <Series>
        <Series.Sequence durationInFrames={sec(config.intro.durationInSeconds, fps)}>
          <IntroCard intro={config.intro} world={world} />
        </Series.Sequence>

        {config.beats.map((beat, i) => {
          const d = sec(beat.durationInSeconds, fps);
          return (
            <Series.Sequence key={i} durationInFrames={d}>
              <BeatSegment beat={beat} world={world} durationInFrames={d} />
            </Series.Sequence>
          );
        })}

        <Series.Sequence
          durationInFrames={sec(config.shareCard.durationInSeconds, fps)}
        >
          <ShareCardBeat
            shareCard={config.shareCard}
            world={world}
            durationInFrames={sec(config.shareCard.durationInSeconds, fps)}
          />
        </Series.Sequence>

        <Series.Sequence durationInFrames={sec(config.outro.durationInSeconds, fps)}>
          <OutroCard outro={config.outro} world={world} />
        </Series.Sequence>
      </Series>

      {config.demoTag ? <DemoTag world={world} /> : null}

      {config.music ? (
        <Audio
          src={staticFile(config.musicSrc ?? "music/bed.wav")}
          volume={config.musicVolume ?? 0.18}
        />
      ) : null}
    </AbsoluteFill>
  );
};
