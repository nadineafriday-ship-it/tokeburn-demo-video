import type { SceneConfig } from "./types";
import { BURNER, EARNER, PRODUCT, fmtTokens, fmtUsd } from "../data/demo-data.ts";

/**
 * DELIVERABLE 3 — feature snippets. 10-20s each, one per hero feature, each
 * self-contained so it can be posted standalone. Defined once here without an
 * aspect ratio; the renderer produces every snippet in BOTH 16:9 and 9:16.
 * Numbers come from the single source of truth.
 */
export type SnippetDef = Omit<SceneConfig, "aspectRatio">;

export const SNIPPETS: SnippetDef[] = [
  // 1) $/Mt score
  {
    id: "snippet-dpm",
    persona: "earner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      {
        kind: "stat",
        durationInSeconds: 9,
        eyebrow: "$/Mt · revenue per million tokens",
        prefix: "$",
        value: EARNER.dpm,
        unit: "/Mt",
        pill: EARNER.tier,
        sub: `${fmtUsd(EARNER.mrr)} MRR / ${fmtTokens(EARNER.costWeightedTokens)} cost-weighted tokens`,
      },
      { kind: "cta", durationInSeconds: 5, headline: "what's your $/Mt?", cta: PRODUCT.cta },
    ],
  },

  // 2) Subscription multiplier
  {
    id: "snippet-multiplier",
    persona: "burner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      {
        kind: "stat",
        durationInSeconds: 9,
        eyebrow: "subscription multiplier · last 30 days",
        value: BURNER.multiplier,
        unit: "×",
        decimals: 1,
        pill: BURNER.tier,
        sub: `${fmtUsd(BURNER.totalApiEquiv)} of work on ${fmtUsd(BURNER.totalFees)} of plans`,
      },
      { kind: "cta", durationInSeconds: 5, headline: "is your plan worth it?", cta: PRODUCT.cta },
    ],
  },

  // 3) Stack Audit
  {
    id: "snippet-stack-audit",
    persona: "earner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "title", durationInSeconds: 3, eyebrow: "stack audit", headline: "keep what pays. cut what doesn't." },
      { kind: "audit", durationInSeconds: 10 },
      { kind: "cta", durationInSeconds: 4, headline: "audit your stack.", cta: PRODUCT.cta },
    ],
  },

  // 4) Leaderboards and ranks
  {
    id: "snippet-leaderboard",
    persona: "earner",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "title", durationInSeconds: 3, eyebrow: "leaderboard · ranks", headline: "where do you land?" },
      { kind: "leaderboard", durationInSeconds: 10, board: "dpm" },
      { kind: "cta", durationInSeconds: 4, headline: "climb the board.", cta: PRODUCT.cta },
    ],
  },
];
