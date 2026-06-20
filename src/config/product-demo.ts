import type { SceneConfig } from "./types";
import { EARNER, PRODUCT, fmtTokens, fmtUsd } from "../data/demo-data.ts";

/**
 * DELIVERABLE 1 — the flagship product demo. ~63s, 16:9, earner persona
 * (Converter green, the $/Mt story). Walks the core loop: connect platforms ->
 * unified spend -> $/Mt score with rank and verdict -> the per-plan multiplier
 * moment -> Stack Audit. Numbers come from the single source of truth so they
 * match every other video and the live product. Minimal text, numbers lead.
 */
export const productDemo: SceneConfig = {
  id: "product-demo",
  persona: "earner",
  aspectRatio: "16:9",
  fps: 30,
  demoTag: true,
  music: false,
  scenes: [
    {
      kind: "title",
      durationInSeconds: 5,
      eyebrow: PRODUCT.domain,
      headline: PRODUCT.oneLiner,
      sub: "one number for every dollar of AI spend.",
    },
    {
      kind: "connect",
      durationInSeconds: 8,
      caption: "every token, counted and priced",
      totalLabel: "raw tokens · 30 days",
      totalValue: fmtTokens(EARNER.rawTokenVolume),
    },
    {
      kind: "stat",
      durationInSeconds: 7,
      eyebrow: "your $/Mt · last 30 days",
      prefix: "$",
      value: EARNER.dpm,
      unit: "/Mt",
      pill: EARNER.tier,
      sub: `${fmtUsd(EARNER.mrr)} MRR / ${fmtTokens(EARNER.costWeightedTokens)} cost-weighted tokens`,
    },
    {
      kind: "title",
      durationInSeconds: 5,
      eyebrow: "why the score holds",
      headline: "cache reads count as 10%.",
      sub: "so your number does not swing with how much you cache.",
    },
    {
      kind: "leaderboard",
      durationInSeconds: 7,
      board: "dpm",
      caption: "then see where you land",
    },
    {
      kind: "stat",
      durationInSeconds: 6,
      eyebrow: "is this plan worth it?",
      value: EARNER.audit[0].multiplier,
      unit: "×",
      decimals: 1,
      pill: EARNER.audit[0].verdict,
      sub: `${EARNER.audit[0].plan}: ${fmtUsd(EARNER.audit[0].monthlyFee)}/mo, ${fmtUsd(EARNER.audit[0].apiEquivalentValue)} of usage`,
    },
    {
      kind: "audit",
      durationInSeconds: 8,
      caption: "every subscription, judged against what you actually use",
    },
    {
      kind: "share",
      durationInSeconds: 6,
      caption: "share your number",
    },
    {
      kind: "cta",
      durationInSeconds: 5,
      headline: "find your number.",
      cta: PRODUCT.cta,
      ask: "built for solo founders who ship.",
    },
  ],
};

export default productDemo;
