/**
 * SINGLE SOURCE OF TRUTH for every number, label and string in every Tokeburn
 * video. If a figure appears on screen, it comes from here, so the demo,
 * onboarding, snippets and teasers can never disagree with each other.
 *
 * These values are mirrored from the locked canonical facts in Notion
 * ("Tokeburn — Project Overview", "Metrics: Locked Definitions v1.0",
 * "Share Card Logic v1.0") and from the live product's own demo fixtures
 * (fidelity-snapshot-project/src/lib/demo-fixtures.ts), which already reconcile
 * exactly. Notion is the source of truth; if any of these drift from Notion,
 * Notion wins.
 *
 * Brand voice rules baked into the copy here: numbers over adjectives, short
 * lines, no em dashes, and never the banned filler words (empower, streamline,
 * unlock, seamless, leverage, optimize). The figures are illustrative
 * product-demo data, framed as a demo, never as personal traction.
 */

import type { Persona } from "../brand/tokens";

/* ------------------------------------------------------------------ */
/* Product facts (locked)                                             */
/* ------------------------------------------------------------------ */

export const PRODUCT = {
  name: "tokeburn",
  domain: "tokeburn.app",
  /** Canonical one-liner, locked 18 Jun. */
  oneLiner: "tokeburn tells you if your AI spend is worth it.",
  /** Footer CTA used app-wide and on every card. */
  cta: "find your number → tokeburn.app",
  pricing: { monthly: 29, yearly: 290, currency: "$" },
} as const;

/** The five launch platforms (Cursor + Copilot were cut from launch). */
export const PLATFORMS = [
  "Claude Code",
  "Codex",
  "Anthropic API",
  "OpenAI API",
  "OpenRouter",
] as const;

/**
 * $/Mt cost-weighting (the denominator). Display token VOLUME stays RAW;
 * only the $/Mt score uses these weights. Kept here for reference and for any
 * scene that explains the cache discount.
 */
export const COST_WEIGHTS = {
  input: 1.0,
  output: 1.0,
  cache_read: 0.1,
  cache_creation: 1.25,
} as const;

/** Stack Audit verdict thresholds (labels v2, locked 20 Jun). */
export const VERDICT = {
  keep: { label: "Keep", min: 1.5 },
  watch: { label: "Watch", min: 1.0 },
  cut: { label: "Cut", min: 0 },
} as const;

export type Verdict = "Keep" | "Watch" | "Cut";

export function verdictFor(multiplier: number): Verdict {
  if (multiplier >= VERDICT.keep.min) return "Keep";
  if (multiplier >= VERDICT.watch.min) return "Watch";
  return "Cut";
}

/* ------------------------------------------------------------------ */
/* Shared shapes                                                      */
/* ------------------------------------------------------------------ */

export type PlatformRow = {
  name: string;
  topModel: string;
  rawTokens: number;
  weightedTokens: number;
  /** Only meaningful for usage-based API providers; flat-fee tools show none. */
  costUsd: number;
  showDollars: boolean;
};

export type AuditRow = {
  plan: string;
  monthlyFee: number;
  apiEquivalentValue: number;
  multiplier: number;
  verdict: Verdict;
};

export type LeaderboardRow = {
  rank: number;
  handle: string;
  value: string;
  tier: "Compounder" | "Converter" | "Consumer";
  isCurrentUser?: boolean;
};

/* ------------------------------------------------------------------ */
/* EARNER persona (@nadineashleigh) — the $/Mt story, Converter green */
/*   mrr / (costWeightedTokens / 1e6) = 4000 / 40 = 100 -> $100/Mt    */
/* ------------------------------------------------------------------ */

export const EARNER = {
  persona: "earner" as Persona,
  handle: "@nadineashleigh",
  tier: "Converter" as const,
  mrr: 4000,
  dpm: 100, // $/Mt
  costWeightedTokens: 40_000_000,
  rawTokenVolume: 180_000_000,
  platformBreakdown: [
    { name: "Claude Code", topModel: "claude-sonnet-4", rawTokens: 144_000_000, weightedTokens: 32_000_000, costUsd: 0, showDollars: false },
    { name: "Anthropic API", topModel: "claude-sonnet-4", rawTokens: 13_500_000, weightedTokens: 3_000_000, costUsd: 28.4, showDollars: true },
    { name: "OpenAI API", topModel: "gpt-5", rawTokens: 11_700_000, weightedTokens: 2_600_000, costUsd: 24.18, showDollars: true },
    { name: "OpenRouter", topModel: "deepseek-v3", rawTokens: 9_000_000, weightedTokens: 2_000_000, costUsd: 18.28, showDollars: true },
    { name: "Codex", topModel: "gpt-5-codex", rawTokens: 1_800_000, weightedTokens: 400_000, costUsd: 0, showDollars: false },
  ] as PlatformRow[],
  audit: [
    { plan: "Claude Code Max", monthlyFee: 200, apiEquivalentValue: 1000, multiplier: 5.0, verdict: "Keep" },
    { plan: "ChatGPT Plus (Codex)", monthlyFee: 20, apiEquivalentValue: 8, multiplier: 0.4, verdict: "Cut" },
  ] as AuditRow[],
  /** $/Mt leaderboard: @nadineashleigh sits at $100/Mt, rank 5. */
  dpmBoard: [
    { rank: 1, handle: "@shipfast_sam", value: "$320/Mt", tier: "Compounder" },
    { rank: 2, handle: "@nightbuilder", value: "$240/Mt", tier: "Compounder" },
    { rank: 3, handle: "@api_ana", value: "$180/Mt", tier: "Compounder" },
    { rank: 4, handle: "@margin_max", value: "$135/Mt", tier: "Compounder" },
    { rank: 5, handle: "@nadineashleigh", value: "$100/Mt", tier: "Converter", isCurrentUser: true },
    { rank: 6, handle: "@vibecoder_k4", value: "$85/Mt", tier: "Converter" },
    { rank: 7, handle: "@solo_stack", value: "$72/Mt", tier: "Converter" },
    { rank: 8, handle: "@prompt_pilot", value: "$58/Mt", tier: "Converter" },
  ] as LeaderboardRow[],
} as const;

/* ------------------------------------------------------------------ */
/* BURNER persona (@vibebuilder) — the multiplier story, Compounder    */
/*   blue. No revenue. 1508 / 220 = 6.85.. -> displayed 6.9x.          */
/* ------------------------------------------------------------------ */

export const BURNER = {
  persona: "burner" as Persona,
  handle: "@vibebuilder",
  tier: "Compounder" as const,
  multiplier: 6.9,
  totalFees: 220,
  totalApiEquiv: 1508,
  costWeightedTokens: 48_400_000,
  rawTokenVolume: 240_000_000,
  platformBreakdown: [
    { name: "Claude Code", topModel: "claude-sonnet-4", rawTokens: 238_000_000, weightedTokens: 48_000_000, costUsd: 0, showDollars: false },
    { name: "Codex", topModel: "gpt-5-codex", rawTokens: 2_000_000, weightedTokens: 400_000, costUsd: 0, showDollars: false },
  ] as PlatformRow[],
  audit: [
    { plan: "Claude Code Max", monthlyFee: 200, apiEquivalentValue: 1500, multiplier: 7.5, verdict: "Keep" },
    { plan: "ChatGPT Plus (Codex)", monthlyFee: 20, apiEquivalentValue: 8, multiplier: 0.4, verdict: "Cut" },
  ] as AuditRow[],
  /** Volume board only (240M); absent from $/Mt and Compounders (no revenue). */
  volumeBoard: [
    { rank: 1, handle: "@vibebuilder", value: "240M", tier: "Compounder", isCurrentUser: true },
    { rank: 2, handle: "@token_titan", value: "212M", tier: "Compounder" },
    { rank: 3, handle: "@shipfast_sam", value: "198M", tier: "Compounder" },
    { rank: 4, handle: "@nadineashleigh", value: "180M", tier: "Converter" },
    { rank: 5, handle: "@nightbuilder", value: "164M", tier: "Compounder" },
    { rank: 6, handle: "@vibecoder_k4", value: "133M", tier: "Converter" },
    { rank: 7, handle: "@api_ana", value: "108M", tier: "Compounder" },
    { rank: 8, handle: "@solo_stack", value: "84M", tier: "Converter" },
  ] as LeaderboardRow[],
} as const;

export const PERSONA_DATA = { earner: EARNER, burner: BURNER } as const;

/* ------------------------------------------------------------------ */
/* Formatters (shared, so token/dollar display is identical anywhere)  */
/* ------------------------------------------------------------------ */

/** 40_000_000 -> "40M", 1_800_000 -> "1.8M", 180_000_000 -> "180M". */
export function fmtTokens(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${n}`;
}

/** 4000 -> "$4,000". */
export function fmtUsd(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function fmtMultiplier(n: number): string {
  return `${n.toFixed(1).replace(/\.0$/, "")}×`;
}
