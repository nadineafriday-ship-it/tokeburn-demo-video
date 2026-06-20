import type { SceneConfig } from "./types";
import { BURNER, EARNER, PRODUCT, fmtMultiplier, fmtTokens } from "../data/demo-data.ts";

/**
 * DELIVERABLE 4 — teaser reels. 6-12s, 9:16, hook-first, built for X and
 * vertical feeds. iPhone screen-recording format: the real product on screen,
 * one number, one idea, fast cut. Recorded from the live /demo routes; numbers
 * come from the single source of truth.
 */
export const TEASERS: SceneConfig[] = [
  // $/Mt
  {
    id: "teaser-dpm",
    persona: "earner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "phone", durationInSeconds: 7, src: "footage/m-earner-dashboard.mp4", startFromSeconds: 0.4, eyebrow: "what's your $/Mt?", caption: `$${EARNER.dpm}/Mt` },
      { kind: "cta", durationInSeconds: 3, headline: "find your number.", cta: PRODUCT.cta },
    ],
  },

  // Subscription multiplier
  {
    id: "teaser-multiplier",
    persona: "burner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "phone", durationInSeconds: 7, src: "footage/m-burner-dashboard.mp4", startFromSeconds: 0.4, eyebrow: "your subscriptions, scored", caption: `${fmtMultiplier(BURNER.multiplier)} on $${BURNER.totalFees} of plans` },
      { kind: "cta", durationInSeconds: 3, headline: "is your plan worth it?", cta: PRODUCT.cta },
    ],
  },

  // Stack Audit verdict
  {
    id: "teaser-verdict",
    persona: "earner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "phone", durationInSeconds: 7, src: "footage/m-earner-stack-audit.mp4", startFromSeconds: 0.4, eyebrow: "keep / watch / cut", caption: "cut what you don't use" },
      { kind: "cta", durationInSeconds: 3, headline: "audit your stack.", cta: PRODUCT.cta },
    ],
  },

  // Token volume / build as sport
  {
    id: "teaser-volume",
    persona: "burner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "phone", durationInSeconds: 7, src: "footage/m-burner-dashboard.mp4", startFromSeconds: 0.4, eyebrow: "30 days of building", caption: `${fmtTokens(BURNER.rawTokenVolume)} tokens` },
      { kind: "cta", durationInSeconds: 3, headline: "build as sport.", cta: PRODUCT.cta },
    ],
  },
];
