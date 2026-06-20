# tokeburn-demo-video

A **standalone, config-driven video pipeline** for Tokeburn marketing demos.
It chains two stages so you can record once and render many on-brand variations
without touching code:

```
Stage 1  Playwright recorder  ──►  /public  ──►  Stage 2  Remotion render  ──►  out/*.mp4
  (walks, stills, share cards)     (shared)        (intro · beats · share · outro)
```

Lives **outside** the product repos (`fidelity-snapshot-project`, `tokeburn-cli`).
Nothing here depends on the app source at runtime — Stage 1 just drives the app's
demo routes over HTTP.

---

## Quick start

```sh
npm install

# One-time: generate stand-in assets so a render works without the live app
# (the real Stage 1 recorder overwrites these — see "Stage 1" below).
npm run make-placeholders

# Render a config to MP4:
npm run render -- earner-tweet
npm run render -- stack-audit-lead
```

Output lands in `out/<config-id>.mp4`.

### The exact render command (spin your own variants)

```sh
npm run render -- <config-name-or-path> [--out out/whatever.mp4]
```

- `npm run render -- earner-tweet` — registered example 1
- `npm run render -- stack-audit-lead` — registered example 2
- `npm run render -- ./src/config/my-cut.ts` — any config file you add
- `REMOTION_CONCURRENCY=4 npm run render -- earner-tweet` — faster on big machines

To register a new short name, add it to `REGISTRY` in `scripts/render.mjs`.
To preview/scrub live: `npm run studio`.

---

## Stage 2 — the template (Remotion)

One composition, `MarketingVideo`, renders **every** variation. Width, height and
duration are derived from the config via `calculateMetadata`, so you never edit
the composition — only the config. The template is always:

1. **Intro card** — dark, persona-tier accent, lowercase `tokeburn` wordmark,
   any number in Geist Mono.
2. **Beat sequence** — each beat is one footage **clip** or **still** plus a Geist
   caption. Order, captions and durations all come from config.
3. **Share-card beat** — drops in the 1080×1080 Wrapped card, framed in the world.
4. **Outro CTA** — config-driven copy (`find your number → tokeburn.app` + the
   tester ask).
5. **Demo tag** (optional) — small "demo numbers · the math is real" overlay.
6. **Music** (optional) — background track.

## The config object

A single typed object (`src/config/types.ts → VideoConfig`) drives everything.
Node 22 strips the TS types at runtime, so configs stay typed but need no build.

```ts
export const myCut: VideoConfig = {
  id: "my-cut",
  persona: "earner",       // earner -> Converter green · burner -> Compounder blue
  aspectRatio: "9:16",     // "16:9" | "9:16" | "1:1"
  fps: 30,
  intro: { headline: "...", heroNumber: "$157.7K", heroUnit: "$/Mt",
           subhead: "...", durationInSeconds: 4 },
  beats: [
    { kind: "clip",  src: "footage/earner-walk.mp4", caption: "...", durationInSeconds: 6 },
    { kind: "still", src: "stills/02-dashboard.png",  caption: "...", durationInSeconds: 5 },
  ],
  shareCard: { src: "share-cards/earner.png", caption: "...", durationInSeconds: 6 },
  outro: { headline: "find your number.",
           cta: "find your number → tokeburn.app",
           ask: "DM me for a tester seat.", durationInSeconds: 4 },
  demoTag: true,
  music: false,            // music: true uses musicSrc (default "music/bed.wav")
};
export default myCut;
```

**Persona auto-selects the colour world** — you never pick a palette by hand.
All `src` paths are resolved with `staticFile()` and are relative to `/public`
(exactly where Stage 1 writes).

### Example configs (provided)

| Config | Persona / world | Aspect | Runtime | Notes |
| --- | --- | --- | --- | --- |
| `earner-tweet` | earner → Converter **green** | 1:1 | 30s | the tester-tweet cut, demo tag on, music off |
| `stack-audit-lead` | burner → Compounder **blue** | 16:9 | 32s | **leads with the Stack Audit beat**, music on |

Both are rendered to `out/earner-tweet.mp4` and `out/stack-audit-lead.mp4`.

---

## Branding (locked)

Tokens are mirrored verbatim from the product source of truth
(`fidelity-snapshot-project/src/lib/share-card.ts` + `tier.ts`) in
`src/brand/tokens.ts`. **No other palette or font is used.**

- **Fonts** — Geist Mono for all numbers/hero figures (tabular, 600, crisp, no
  glow); Geist sans for all UI/caption text. **No serif.** Fonts are base64-inlined
  (`src/brand/font-faces.ts`) so headless renders never depend on a font fetch.
  `MonoNumbers` auto-renders every numeric token in Geist Mono.
- **Tier colour worlds** (accent + field follow the persona's tier):
  - Converter (earner): accent `#b9f5a0`, field `radial-gradient(125% 125% at 72% 12%, #15543b, #0a3024 42%, #05160f)`
  - Compounder (burner): accent `#8cb8ff`, field `radial-gradient(125% 125% at 72% 12%, #1b3e74, #0e244a 42%, #05101f)`
  - Burner/ember (reference): accent `#ffb27a`, field `radial-gradient(125% 125% at 72% 12%, #5e2c12, #3a1709 42%, #1a0a05)`
- Intro and outro use the **dark app aesthetic** in the active persona's world.
- Wordmark: lowercase `tokeburn`. Footer CTA: `find your number → tokeburn.app`.

---

## Stage 1 — the recorder (Playwright)

`stage1-recorder/record.mjs` drives the Tokeburn demo routes and emits exactly the
assets Stage 2 consumes, into the shared `/public` folders:

- `public/footage/<persona>-walk.mp4` — the walk recording
- `public/stills/NN-<step>.png` — ordered 1920×1080 stills
- `public/share-cards/<persona>.png` — the 1080×1080 share card

```sh
npm i -D playwright && npx playwright install chromium     # one-time
BASE_URL=http://localhost:5173 npm run record -- earner    # against a running app
BASE_URL=http://localhost:5173 npm run record -- burner
```

It's config-driven too — edit `WALKS` (routes, waits, captions) at the top of the
file. Playwright records WebM; if `ffmpeg` is on PATH it transcodes to H.264 MP4.

> The repo ships a placeholder generator (`npm run make-placeholders`) so Stage 2
> renders end-to-end **without** the live app. Real Stage 1 output drops into the
> same folders and replaces the placeholders — nothing else changes.

---

## Layout

```
src/
  brand/        tokens.ts (locked palette/fonts), fonts.ts, font-faces.ts (inlined)
  components/   MarketingVideo + IntroCard, BeatSegment, ShareCardBeat, OutroCard,
                Caption, DemoTag, Wordmark, MonoNumbers, PlaceholderWalk
  config/       types.ts (the VideoConfig) + earner-tweet.ts, stack-audit-lead.ts
  Root.tsx, index.ts
scripts/        render.mjs, make-placeholder-assets.mjs, embed-fonts.mjs, verify-stills.mjs
stage1-recorder/ record.mjs
public/         fonts/ (committed) · footage/ stills/ share-cards/ music/ (generated)
```

## Environment note

This was built in an environment whose network policy blocks the Remotion and
Playwright browser CDNs. Renders use a Chromium delivered via the npm registry
(`@sparticuz/chromium`); set `REMOTION_BROWSER_EXECUTABLE=/path/to/chrome` to use a
system Chrome, or just remove that dep on an unrestricted machine and Remotion will
fetch its own headless shell.
