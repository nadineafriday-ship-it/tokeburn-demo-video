import type { VideoConfig } from "./types";

/**
 * Example 1 — the tester tweet cut.
 * 30s, 1:1 square, earner persona => Converter green world.
 * Demo tag on, music off. Classic intro -> walk -> onboarding -> dashboard ->
 * share card -> outro flow.
 */
export const earnerTweet: VideoConfig = {
  id: "earner-tweet",
  persona: "earner", // -> Converter green
  aspectRatio: "1:1",
  fps: 30,

  intro: {
    headline: "what's your token spend actually worth?",
    heroNumber: "$157.7K",
    heroUnit: "$/Mt",
    subhead: "tokeburn turns raw AI usage into a real efficiency number.",
    durationInSeconds: 4,
  },

  beats: [
    {
      kind: "clip",
      src: "footage/earner-walk.mp4",
      caption: "from raw logs to a live $/Mt score",
      durationInSeconds: 6,
    },
    {
      kind: "still",
      src: "stills/01-onboarding.png",
      caption: "connect your providers in 2 clicks",
      durationInSeconds: 5,
    },
    {
      kind: "still",
      src: "stills/02-dashboard.png",
      caption: "watch the math update in real time",
      durationInSeconds: 5,
    },
  ],

  shareCard: {
    src: "share-cards/earner.png",
    caption: "then share your Wrapped",
    durationInSeconds: 6,
  },

  outro: {
    headline: "find your number.",
    cta: "find your number → tokeburn.app",
    ask: "DM me for 1 of 10 tester seats this week.",
    durationInSeconds: 4,
  },

  demoTag: true,
  music: false,
};

export default earnerTweet;
