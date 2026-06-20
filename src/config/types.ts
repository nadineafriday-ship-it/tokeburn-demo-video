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
