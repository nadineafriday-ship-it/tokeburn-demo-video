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

/** Outro CTA card: config-driven copy, "find your number → tokeburn.app". */
export const OutroCard: React.FC<{ outro: VideoConfig["outro"]; world: World }> =
  ({ outro, world }) => {
    const frame = useCurrentFrame();
    const { fps, width } = useVideoConfig();
    const k = Math.min(width / 1080, 1.78);

    const rise = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 24 });
    const y = interpolate(rise, [0, 1], [24, 0]);
    const fade = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" });
    const ctaPop = spring({ frame: frame - 10, fps, config: { damping: 18 } });

    // Render the CTA so any "→ tokeburn.app" tail is accented.
    const [ctaHead, ctaTail] = splitCta(outro.cta);

    return (
      <AbsoluteFill style={{ background: world.field }}>
        <AbsoluteFill style={{ background: APP_VIGNETTE }} />
        <AbsoluteFill
          style={{
            padding: 90 * k,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Wordmark world={world} size={34 * k} opacity={fade} />

          <div style={{ transform: `translateY(${y}px)`, opacity: fade }}>
            <div
              style={{
                fontFamily: FONT.sans,
                fontWeight: 600,
                fontSize: 58 * k,
                lineHeight: 1.04,
                letterSpacing: "-0.03em",
                color: world.ink,
                maxWidth: 960 * k,
              }}
            >
              <MonoNumbers sansWeight={600} monoWeight={600}>
                {outro.headline}
              </MonoNumbers>
            </div>

            {outro.ask ? (
              <div
                style={{
                  marginTop: 22 * k,
                  fontSize: 28 * k,
                  lineHeight: 1.3,
                  color: world.muted,
                  maxWidth: 840 * k,
                }}
              >
                <MonoNumbers>{outro.ask}</MonoNumbers>
              </div>
            ) : null}
          </div>

          <div
            style={{
              transform: `scale(${interpolate(ctaPop, [0, 1], [0.94, 1])})`,
              transformOrigin: "left center",
              opacity: fade,
              display: "inline-flex",
              alignItems: "center",
              padding: `${20 * k}px ${30 * k}px`,
              borderRadius: 999,
              background: world.badgeBg,
              border: `${1.5 * k}px solid ${world.accent}`,
              fontFamily: FONT.sans,
              fontWeight: 500,
              fontSize: 32 * k,
              letterSpacing: "-0.02em",
              color: world.ink,
            }}
          >
            {ctaHead}
            {ctaTail ? (
              <span style={{ color: world.accent, fontWeight: 600 }}>{ctaTail}</span>
            ) : null}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  };

/** Split "find your number → tokeburn.app" into ["find your number ", "→ tokeburn.app"]. */
function splitCta(cta: string): [string, string | null] {
  const idx = cta.indexOf("→");
  if (idx === -1) return [cta, null];
  return [cta.slice(0, idx), cta.slice(idx)];
}
