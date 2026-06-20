import type { VideoConfig } from "./types";

/**
 * Example 2 — the alternate cut that LEADS with the Stack Audit beat.
 * 32s, 16:9 landscape, burner persona => Compounder blue world.
 * Demo tag on, music on. Same template, different config => different output
 * (different first beat, aspect ratio, colour world, runtime and music).
 */
export const stackAuditLead: VideoConfig = {
  id: "stack-audit-lead",
  persona: "burner", // -> Compounder blue
  aspectRatio: "16:9",
  fps: 30,

  intro: {
    headline: "audit every model in your stack.",
    heroNumber: "2.4×",
    heroUnit: "efficiency",
    subhead: "see which tools earn their tokens — and which just burn them.",
    durationInSeconds: 4,
  },

  beats: [
    {
      // Leads with the Stack Audit beat.
      kind: "still",
      src: "stills/03-stack-audit.png",
      caption: "your stack, audited and ranked by $/Mt",
      durationInSeconds: 7,
    },
    {
      kind: "clip",
      src: "footage/burner-walk.mp4",
      caption: "every token accounted for, automatically",
      durationInSeconds: 6,
    },
    {
      kind: "still",
      src: "stills/04-leaderboard.png",
      caption: "then see where you land vs everyone else",
      durationInSeconds: 5,
    },
  ],

  shareCard: {
    src: "share-cards/burner.png",
    caption: "share the verdict",
    durationInSeconds: 6,
  },

  outro: {
    headline: "stop guessing. start compounding.",
    cta: "find your number → tokeburn.app",
    ask: "Reply 'audit' and I'll send you a test seat.",
    durationInSeconds: 4,
  },

  demoTag: true,
  music: true,
  musicSrc: "music/bed.wav",
  musicVolume: 0.16,
};

export default stackAuditLead;
