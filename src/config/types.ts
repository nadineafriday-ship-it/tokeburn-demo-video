import type { Persona } from "../brand/tokens";

export type { Persona };

/** 16:9 landscape, 9:16 vertical, 1:1 square. */
export type AspectRatio = "16:9" | "9:16" | "1:1";

/**
 * One beat = one footage clip OR one still, plus an optional Geist caption.
 * `src` is resolved with staticFile() and is relative to /public.
 * These are exactly the assets Stage 1 (the Playwright recorder) emits.
 */
export type Beat =
  | {
      kind: "clip";
      /** e.g. "footage/earner-walk.mp4" */
      src: string;
      caption?: string;
      durationInSeconds: number;
      /** Start offset into the source clip, seconds. Default 0. */
      startFromSeconds?: number;
    }
  | {
      kind: "still";
      /** e.g. "stills/01-dashboard.png" (ordered 1920x1080 still) */
      src: string;
      caption?: string;
      durationInSeconds: number;
    };

export type VideoConfig = {
  /** Slug — also the output filename (out/<id>.mp4). */
  id: string;
  /** earner -> Converter green, burner -> Compounder blue. Auto-selects world. */
  persona: Persona;
  aspectRatio: AspectRatio;
  /** Frames per second. Default 30. */
  fps?: number;

  /** Branded dark intro card. */
  intro: {
    /** Defaults to "tokeburn". */
    wordmark?: string;
    /** Headline line; any number is auto-rendered in Geist Mono. */
    headline: string;
    /** Optional big hero figure, Geist Mono tabular accent. */
    heroNumber?: string;
    /** Optional unit suffix next to the hero number ("$/Mt", "tokens"...). */
    heroUnit?: string;
    /** Optional support line under the hero. */
    subhead?: string;
    durationInSeconds: number;
  };

  /** Ordered beats. Order, captions, durations all live here. */
  beats: Beat[];

  /** The 1080x1080 Wrapped share card. */
  shareCard: {
    /** e.g. "share-cards/earner.png" */
    src: string;
    caption?: string;
    durationInSeconds: number;
  };

  /** Outro CTA card. */
  outro: {
    headline: string;
    /** Footer CTA, e.g. "find your number → tokeburn.app". */
    cta: string;
    /** The tester ask, e.g. "DM me for a test seat". */
    ask?: string;
    durationInSeconds: number;
  };

  /** Small "demo numbers · the math is real" tag overlay. */
  demoTag: boolean;

  /** Background music. */
  music: boolean;
  /** Music file under /public. Default "music/bed.wav". */
  musicSrc?: string;
  /** 0..1, default 0.18. */
  musicVolume?: number;
};

/* ================================================================== */
/* Scene system — the reusable engine behind all four deliverables.    */
/* The legacy VideoConfig above still drives the two original example   */
/* cuts; SceneConfig drives the product demo, onboarding, snippets and  */
/* teasers. Both render through one Remotion project.                   */
/* ================================================================== */

/** A single animated stat (the $/Mt reveal, the multiplier moment, a teaser). */
export type StatScene = {
  kind: "stat";
  durationInSeconds: number;
  /** Tracked-caps eyebrow above the number, e.g. "YOUR $/Mt · LAST 30 DAYS". */
  eyebrow?: string;
  /** The figure. Numbers count up; strings render as-is. */
  value: number | string;
  prefix?: string;
  unit?: string;
  decimals?: number;
  /** Optional verdict / tier pill under the number (Keep, Converter, ...). */
  pill?: string;
  /** Short supporting line under the number. */
  sub?: string;
  /** Count a numeric value up from 0. Default true for numbers. */
  countUp?: boolean;
};

/** Title / hook card: wordmark + headline + optional sub. */
export type TitleScene = {
  kind: "title";
  durationInSeconds: number;
  eyebrow?: string;
  headline: string;
  sub?: string;
};

/** The connect-platforms moment: the five sources light up, then unify. */
export type ConnectScene = {
  kind: "connect";
  durationInSeconds: number;
  caption?: string;
  /** Headline figure shown once unified, e.g. the raw token volume. */
  totalLabel?: string;
  totalValue?: string;
};

/** Stack Audit: subscription rows with Keep / Watch / Cut verdicts. */
export type AuditScene = {
  kind: "audit";
  durationInSeconds: number;
  caption?: string;
};

/** Leaderboard: ranked rows, current user highlighted. */
export type LeaderboardScene = {
  kind: "leaderboard";
  durationInSeconds: number;
  caption?: string;
  board: "dpm" | "volume";
  title?: string;
};

/** Live Wrapped share card, built from the data (no PNG needed). */
export type ShareScene = {
  kind: "share";
  durationInSeconds: number;
  caption?: string;
};

/** Outro CTA. */
export type CtaScene = {
  kind: "cta";
  durationInSeconds: number;
  headline: string;
  cta?: string;
  ask?: string;
};

/** Real product footage / still (footage-ready; drops in Stage 1 output). */
export type FootageScene = {
  kind: "footage";
  durationInSeconds: number;
  src: string;
  caption?: string;
  startFromSeconds?: number;
};
export type StillScene = {
  kind: "still";
  durationInSeconds: number;
  src: string;
  caption?: string;
};

/** Real product footage inside an iPhone frame: the vertical reel format. */
export type PhoneScene = {
  kind: "phone";
  durationInSeconds: number;
  /** Mobile screen recording under /public (e.g. "footage/m-earner-dashboard.mp4"). */
  src: string;
  startFromSeconds?: number;
  /** Content aspect (width/height) of the recording. Default 480/1040. */
  srcAspect?: number;
  /** Tracked-caps label above the phone. */
  eyebrow?: string;
  /** Bold caption below the phone. */
  caption?: string;
};

export type Scene =
  | StatScene
  | TitleScene
  | ConnectScene
  | AuditScene
  | LeaderboardScene
  | ShareScene
  | CtaScene
  | FootageScene
  | StillScene
  | PhoneScene;

export type SceneConfig = {
  /** Slug, and the output filename stem. */
  id: string;
  /** earner -> Converter green, burner -> Compounder blue. */
  persona: Persona;
  aspectRatio: AspectRatio;
  fps?: number;
  scenes: Scene[];
  /** "demo numbers · the math is real" overlay. Default true. */
  demoTag?: boolean;
  music?: boolean;
  musicSrc?: string;
  musicVolume?: number;
};

export function sceneTotalSeconds(config: SceneConfig): number {
  return config.scenes.reduce((s, sc) => s + sc.durationInSeconds, 0);
}

export const DIMENSIONS: Record<AspectRatio, { width: number; height: number }> =
  {
    "16:9": { width: 1920, height: 1080 },
    "9:16": { width: 1080, height: 1920 },
    "1:1": { width: 1080, height: 1080 },
  };

export const DEFAULT_FPS = 30;

/** Total runtime in seconds for a config (intro + beats + share + outro). */
export function totalSeconds(config: VideoConfig): number {
  const beats = config.beats.reduce((s, b) => s + b.durationInSeconds, 0);
  return (
    config.intro.durationInSeconds +
    beats +
    config.shareCard.durationInSeconds +
    config.outro.durationInSeconds
  );
}
