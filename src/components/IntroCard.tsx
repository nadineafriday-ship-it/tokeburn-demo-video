import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { APP_VIGNETTE, FONT, type World } from "../brand/tokens";
import type { VideoConfig } from "../config/types";
import { MonoNumbers } from "./MonoNumbers";
import { Wordmark } from "./Wordmark";

/** Dark intro card: persona world + accent, wordmark, Geist Mono hero number. */
export const IntroCard: React.FC<{ intro: VideoConfig["intro"]; world: World }> =
  ({ intro, world }) => {
    const frame = useCurrentFrame();
    const { fps, width } = useVideoConfig();
    const k = Math.min(width / 1080, 1.78);

    const rise = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 26 });
    const headlineY = interpolate(rise, [0, 1], [26, 0]);
    const fade = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" });
    const heroPop = spring({
      frame: frame - 8,
      fps,
      config: { damping: 14, mass: 0.6 },
    });

    return (
      <AbsoluteFill style={{ background: world.field }}>
        <AbsoluteFill style={{ background: APP_VIGNETTE }} />
        <AbsoluteFill
          style={{
            padding: 90 * k,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <Wordmark world={world} size={34 * k} opacity={fade} />

          <div style={{ transform: `translateY(${headlineY}px)`, opacity: fade }}>
            <div
              style={{
                fontFamily: FONT.sans,
                fontWeight: 600,
                fontSize: 54 * k,
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                color: world.ink,
                maxWidth: 980 * k,
              }}
            >
              <MonoNumbers monoWeight={600} sansWeight={600}>
                {intro.headline}
              </MonoNumbers>
            </div>

            {intro.heroNumber ? (
              <div
                style={{
                  marginTop: 34 * k,
                  display: "flex",
                  alignItems: "baseline",
                  gap: 14 * k,
                  transform: `scale(${interpolate(heroPop, [0, 1], [0.9, 1])})`,
                  transformOrigin: "left bottom",
                }}
              >
                <span
                  style={{
                    fontFamily: FONT.mono,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    fontFeatureSettings: '"tnum" 1',
                    fontSize: 150 * k,
                    lineHeight: 0.9,
                    letterSpacing: "-0.04em",
                    color: world.accent,
                  }}
                >
                  {intro.heroNumber}
                </span>
                {intro.heroUnit ? (
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontWeight: 500,
                      fontSize: 44 * k,
                      color: world.unit,
                    }}
                  >
                    {intro.heroUnit}
                  </span>
                ) : null}
              </div>
            ) : null}

            {intro.subhead ? (
              <div
                style={{
                  marginTop: 24 * k,
                  fontSize: 27 * k,
                  lineHeight: 1.3,
                  color: world.muted,
                  maxWidth: 820 * k,
                }}
              >
                <MonoNumbers>{intro.subhead}</MonoNumbers>
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  };
