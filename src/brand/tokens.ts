/**
 * Locked Tokeburn brand tokens for the marketing video pipeline.
 *
 * These are mirrored verbatim from the product's single source of truth:
 *   fidelity-snapshot-project/src/lib/share-card.ts  (SHARE_PALETTES)
 *   fidelity-snapshot-project/src/lib/tier.ts        (tier accents)
 *
 * Do NOT introduce any other palette, accent, or font. Geist + Geist Mono only,
 * no serif anywhere.
 */

/** App-side $/Mt tier worlds. The video calls these "colour worlds". */
export type TierWorld = "converter" | "compounder" | "burner";

/**
 * Marketing persona -> tier colour world.
 * Per brief: earner = Converter (green), burner = Compounder (blue).
 * Ember/Burner amber is kept for reference + completeness.
 */
export type Persona = "earner" | "burner";

export const PERSONA_TO_WORLD: Record<Persona, TierWorld> = {
  earner: "converter",
  burner: "compounder",
};

export type World = {
  /** Accent: hero numbers, wordmark mark, CTA arrow + domain. */
  accent: string;
  /** Full-bleed tier field (the "colour world"). */
  field: string;
  /** Primary text colour on the field. */
  ink: string;
  /** Dimmed accent for units / suffixes. */
  unit: string;
  /** Muted ink for support / captions. */
  muted: string;
  /** Translucent accent wash for pills / chips. */
  badgeBg: string;
};

/** Verbatim from SHARE_PALETTES — the locked tier colour worlds. */
export const WORLDS: Record<TierWorld, World> = {
  converter: {
    accent: "#b9f5a0",
    field:
      "radial-gradient(125% 125% at 72% 12%, #15543b, #0a3024 42%, #05160f)",
    ink: "#eaf3ec",
    unit: "rgba(185,245,160,.45)",
    muted: "rgba(234,243,236,.46)",
    badgeBg: "rgba(185,245,160,.12)",
  },
  compounder: {
    accent: "#8cb8ff",
    field:
      "radial-gradient(125% 125% at 72% 12%, #1b3e74, #0e244a 42%, #05101f)",
    ink: "#e9f0fb",
    unit: "rgba(140,184,255,.45)",
    muted: "rgba(233,240,251,.46)",
    badgeBg: "rgba(140,184,255,.12)",
  },
  burner: {
    accent: "#ffb27a",
    field:
      "radial-gradient(125% 125% at 72% 12%, #5e2c12, #3a1709 42%, #1a0a05)",
    ink: "#f6e9df",
    unit: "rgba(255,178,122,.45)",
    muted: "rgba(246,233,223,.46)",
    badgeBg: "rgba(255,178,122,.12)",
  },
};

export function worldForPersona(persona: Persona): World {
  return WORLDS[PERSONA_TO_WORLD[persona]];
}

/**
 * Fonts — the only two allowed.
 * Geist Mono: all numbers / hero figures, tabular, ~600, crisp (no glow).
 * Geist (sans): all UI + caption text.
 */
export const FONT = {
  mono: "Geist Mono",
  sans: "Geist",
} as const;

/** Lowercase wordmark, always. */
export const WORDMARK = "tokeburn";

/** Dark-app vignette laid over the field for intro/outro framing. */
export const APP_VIGNETTE =
  "radial-gradient(120% 120% at 50% 30%, transparent 40%, rgba(0,0,0,0.45) 100%)";
