import type { SceneConfig } from "./types";
import { BURNER, EARNER, PRODUCT, fmtMultiplier } from "../data/demo-data.ts";

/**
 * DELIVERABLE 3 (vertical) — feature snippets in the iPhone reel format, the
 * style that performs on X: a clean phone showing the REAL product (recorded
 * from the live /demo walk routes) on a tier-coloured field, with a short hook
 * caption. One per hero feature. These are the 9:16 cuts; the 16:9 cuts are the
 * motion versions in snippets.ts. Numbers come from the single source of truth.
 */
export const REELS: SceneConfig[] = [
  // $/Mt score (earner dashboard)
  {
    id: "snippet-dpm",
    persona: "earner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "title", durationInSeconds: 3, eyebrow: "$/Mt", headline: "revenue per million tokens." },
      { kind: "phone", durationInSeconds: 7, src: "footage/m-earner-dashboard.mp4", startFromSeconds: 0.4, eyebrow: "your live dashboard", caption: `$${EARNER.dpm}/Mt · ${EARNER.tier}` },
      { kind: "cta", durationInSeconds: 4, headline: "what's your $/Mt?", cta: PRODUCT.cta },
    ],
  },

  // Subscription multiplier (burner dashboard)
  {
    id: "snippet-multiplier",
    persona: "burner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "title", durationInSeconds: 3, eyebrow: "subscription multiplier", headline: "is your plan worth it?" },
      { kind: "phone", durationInSeconds: 7, src: "footage/m-burner-dashboard.mp4", startFromSeconds: 0.4, eyebrow: "no revenue needed", caption: `${fmtMultiplier(BURNER.multiplier)} · ${BURNER.tier}` },
      { kind: "cta", durationInSeconds: 4, headline: "score your subscriptions.", cta: PRODUCT.cta },
    ],
  },

  // Stack Audit (earner stack audit)
  {
    id: "snippet-stack-audit",
    persona: "earner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "title", durationInSeconds: 3, eyebrow: "stack audit", headline: "keep what pays. cut what doesn't." },
      { kind: "phone", durationInSeconds: 7, src: "footage/m-earner-stack-audit.mp4", startFromSeconds: 0.4, eyebrow: "keep / watch / cut", caption: "every plan, judged on usage" },
      { kind: "cta", durationInSeconds: 4, headline: "audit your stack.", cta: PRODUCT.cta },
    ],
  },

  // Leaderboards and ranks (earner leaderboard)
  {
    id: "snippet-leaderboard",
    persona: "earner",
    aspectRatio: "9:16",
    fps: 30,
    demoTag: true,
    music: false,
    scenes: [
      { kind: "title", durationInSeconds: 3, eyebrow: "leaderboard · ranks", headline: "where do you land?" },
      { kind: "phone", durationInSeconds: 7, src: "footage/m-earner-leaderboard.mp4", startFromSeconds: 0.4, eyebrow: "ranked by $/Mt", caption: "real builders, real numbers" },
      { kind: "cta", durationInSeconds: 4, headline: "climb the board.", cta: PRODUCT.cta },
    ],
  },
];
