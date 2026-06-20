import React from "react";
import { Composition } from "remotion";
import { MarketingVideo } from "./components/MarketingVideo";
import { PlaceholderWalk } from "./components/PlaceholderWalk";
import {
  DEFAULT_FPS,
  DIMENSIONS,
  totalSeconds,
  type VideoConfig,
} from "./config/types";
import { earnerTweet } from "./config/earner-tweet";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/*
        Single config-driven composition. Width/height/duration are all derived
        from the config via calculateMetadata, so one composition renders every
        variation — just pass a different `config` as input props.
      */}
      <Composition
        id="MarketingVideo"
        component={MarketingVideo}
        // Sensible placeholder; overridden per-render by inputProps + metadata.
        durationInFrames={900}
        fps={DEFAULT_FPS}
        width={1080}
        height={1080}
        defaultProps={{ config: earnerTweet }}
        calculateMetadata={({ props }) => {
          const config = props.config as VideoConfig;
          const fps = config.fps ?? DEFAULT_FPS;
          const { width, height } = DIMENSIONS[config.aspectRatio];
          return {
            durationInFrames: Math.round(totalSeconds(config) * fps),
            fps,
            width,
            height,
          };
        }}
      />

      {/* Asset helper: generates stand-in product-walk footage (Stage 1 output). */}
      <Composition
        id="PlaceholderWalk"
        component={PlaceholderWalk}
        durationInFrames={240}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
        defaultProps={{ persona: "earner" as const }}
      />
    </>
  );
};
