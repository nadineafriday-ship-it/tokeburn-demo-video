import type { SceneConfig } from "./types";
import { BURNER, EARNER, PRODUCT, fmtTokens } from "../data/demo-data.ts";

/**
 * DELIVERABLE 4 — teaser reels. 6-12s, 9:16, hook-first, built for X and
 * vertical feeds. One number on screen, one idea, fast cut. The renderer
 * outputs these in 9:16 only. Numbers come from the single source of truth.
 */
export type TeaserDef = Omit<SceneConfig, "aspectRatio">;

export const TEASERS: TeaserDef[] = [
  // $/Mt
  {
    id: "teaser-dpm",
    persona: "earner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "stat", durationInSeconds: 5, eyebrow: "dollars back per million tokens", prefix: "$", value: EARNER.dpm, unit: "/Mt" },
      { kind: "cta", durationInSeconds: 4, headline: "what's your $/Mt?", cta: PRODUCT.cta },
    ],
  },

  // Subscription multiplier
  {
    id: "teaser-multiplier",
    persona: "burner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "stat", durationInSeconds: 5, eyebrow: "your subscription, scored", value: BURNER.multiplier, unit: "×", decimals: 1 },
      { kind: "cta", durationInSeconds: 4, headline: "is your plan worth it?", cta: PRODUCT.cta },
    ],
  },

  // Stack Audit verdict
  {
    id: "teaser-verdict",
    persona: "earner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      {
        kind: "stat",
        durationInSeconds: 6,
        eyebrow: "claude code max",
        value: EARNER.audit[0].multiplier,
        unit: "×",
        decimals: 1,
        pill: EARNER.audit[0].verdict,
        sub: "audit every tool you pay for",
      },
      { kind: "cta", durationInSeconds: 4, headline: "keep / watch / cut.", cta: PRODUCT.cta },
    ],
  },

  // Token volume / build-as-sport
  {
    id: "teaser-volume",
    persona: "burner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "stat", durationInSeconds: 5, eyebrow: "30 days of building", value: fmtTokens(BURNER.rawTokenVolume), unit: "tokens", countUp: false },
      { kind: "cta", durationInSeconds: 4, headline: "build as sport.", cta: PRODUCT.cta },
    ],
  },
];
