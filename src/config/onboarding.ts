import type { SceneConfig } from "./types";
import { EARNER, PRODUCT, fmtTokens, fmtUsd } from "../data/demo-data.ts";

/**
 * DELIVERABLE 2 — onboarding video. ~38s, 16:9, earner persona. The act-first
 * connect flow: what a new user actually does in their first two minutes.
 * Calm and clear, fewer numbers, one step at a time.
 */
export const onboarding: SceneConfig = {
  id: "onboarding",
  persona: "earner",
  aspectRatio: "16:9",
  fps: 30,
  demoTag: true,
  music: false,
  scenes: [
    {
      kind: "title",
      durationInSeconds: 5,
      eyebrow: "first two minutes",
      headline: "connect, then watch the math.",
      sub: "no setup project. you just point tokeburn at the tools you already use.",
    },
    {
      kind: "connect",
      durationInSeconds: 9,
      caption: "connect 5 tools, tokens flow in",
      totalLabel: "raw tokens · 30 days",
      totalValue: fmtTokens(EARNER.rawTokenVolume),
    },
    {
      kind: "title",
      durationInSeconds: 5,
      eyebrow: "one input",
      headline: "add your MRR.",
      sub: `${fmtUsd(EARNER.mrr)}/mo. recurring revenue, not one-off sales.`,
    },
    {
      kind: "stat",
      durationInSeconds: 7,
      eyebrow: "your number, live",
      prefix: "$",
      value: EARNER.dpm,
      unit: "/Mt",
      pill: EARNER.tier,
      sub: `${fmtUsd(EARNER.mrr)} MRR / ${fmtTokens(EARNER.costWeightedTokens)} cost-weighted tokens`,
    },
    {
      kind: "share",
      durationInSeconds: 6,
      caption: "share it, or keep it private",
    },
    {
      kind: "cta",
      durationInSeconds: 5,
      headline: "that's the whole setup.",
      cta: PRODUCT.cta,
    },
  ],
};

export default onboarding;
