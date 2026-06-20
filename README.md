# tokeburn-demo-video

One reusable video engine for the Tokeburn launch. It produces every video off
**one shared design system** and **one source of truth for the numbers**, so the
product demo, onboarding walkthrough, feature snippets and teaser reels all carry
the same brand and the same data, and nothing can drift.

```
src/data/demo-data.ts      one source of truth (numbers, labels, copy)
src/scenes/ + components/   reusable scenes (built once, used everywhere)
src/config/*                one config per deliverable
scripts/render-all.mjs      one command -> out/*.mp4
```

The numbers are mirrored from the locked canonical facts in Notion and the live
product's own demo fixtures (they already reconcile). The figures are
illustrative product-demo data, framed as a demo, never as personal traction.

---

## The four deliverables

| # | Deliverable | Format | Source file |
| - | --- | --- | --- |
| 1 | Product demo (flagship) | 16:9, ~57s, motion | `src/config/product-demo.ts` |
| 2 | Onboarding walkthrough | 16:9, ~38s, motion | `src/config/onboarding.ts` |
| 3 | Feature snippets (16:9) | 16:9, ~13s, motion | `src/config/snippets.ts` |
| 3 | Feature snippets (9:16) | 9:16, ~14s, iPhone reel (real footage) | `src/config/reels.ts` |
| 4 | Teaser reels | 9:16, ~10s, iPhone reel (real footage) | `src/config/teasers.ts` |

Hero features (one snippet/teaser each): the $/Mt score, the subscription
multiplier, the Stack Audit (Keep / Watch / Cut), and leaderboards & ranks.

---

## Render everything (reproducible)

```sh
npm install

# Motion deliverables render with no extra assets. The 9:16 reels + teasers use
# real product footage; record it once first (see "Real product footage" below)
# or they will fail on a missing clip.

npm run render:all            # all 14 files into out/
npm run render:all -- teaser  # only ids matching "teaser"
npm run render:all -- product-demo
```

Output layout:

```
out/
  product-demo.mp4
  onboarding.mp4
  snippets/<feature>-16x9.mp4      motion
  snippets/<feature>-9x16.mp4      iPhone reel
  teasers/<id>-9x16.mp4            iPhone reel
```

Defaults: on-screen text + motion, no voiceover; no music (set `music: true` +
`musicSrc` on a config to drop in a clearly royalty-free placeholder). Every clip
carries a small "demo numbers · the math is real" tag.

---

## The engine

**Source of truth** — `src/data/demo-data.ts`. Every on-screen number, label and
piece of copy lives here (both personas, platform breakdown, Stack Audit rows,
leaderboards, formatters). Change a number once and it updates everywhere.

- Earner `@nadineashleigh`: `$100/Mt`, Converter (green). `$4,000` MRR / `40M`
  cost-weighted (`180M` raw) tokens.
- Burner `@vibebuilder`: `6.9×` multiplier, Compounder (blue). No revenue.

**Scenes** — `src/scenes/`. Reusable, responsive across 16:9 / 9:16 / 1:1:
`title`, `stat` (count-up), `connect` (the five platforms), `audit`
(Keep/Watch/Cut), `leaderboard`, `share` (live Wrapped card), `cta`, and `phone`
(real footage inside an iPhone frame). A `SceneConfig` is just an ordered list of
scenes; `SceneVideo` renders any of them, width/height/duration derived from the
config.

**Brand (locked)** — `src/brand/tokens.ts`, mirrored from the product. Geist Mono
for all numbers, Geist sans for text, no serif. Tier worlds: Converter green
`#b9f5a0`, Compounder blue `#8cb8ff`, Burner ember `#ffb27a`. Fonts are
base64-inlined so headless renders never fetch. Copy follows brand voice: numbers
over adjectives, short lines, no em dashes, no banned filler.

To add a video: write a `SceneConfig` (copy an existing one), add it to
`scripts/render-all.mjs`. To change a number: edit `demo-data.ts` only.

---

## Real product footage (the iPhone reels)

The 9:16 reels and teasers show the **real product**, recorded from the live
`/demo` routes of `fidelity-snapshot-project`, framed in an iPhone. Recording
runs against a LOCAL build (the Lovable preview CDN is egress-blocked in this
environment; the local build is identical source + fixtures).

```sh
# 1) serve the app locally (in the fidelity-snapshot-project repo)
npx vite dev --host 127.0.0.1 --port 5173

# 2) record the mobile screens -> public/footage/m-*.mp4
BASE_URL=http://127.0.0.1:5173 npm run record:walk
```

`stage1-recorder/record-walk.mjs` drives `/demo/dashboard`, `/demo/stack-audit`,
`/demo/leaderboard`, `/demo/share` and the burner mirrors at a mobile viewport,
hides the demo-recording chrome, and captures a scrolling screenshot sequence
that it encodes to MP4 with `ffmpeg-static`. (The bundled headless Chromium
renders a black video via screencast and blanks under `isMobile`, so we capture
screenshots instead — both quirks are handled in the recorder.)

Footage lands in `public/footage/` (gitignored). On an unrestricted machine you
can point `BASE_URL` at any running instance.

---

## Legacy template (still here)

The original config-driven `MarketingVideo` composition and its two example cuts
(`earner-tweet`, `stack-audit-lead`) still render via `npm run render -- <name>`.
The scene engine above supersedes it for the four launch deliverables.

## Layout

```
src/
  data/demo-data.ts          source of truth
  brand/                     tokens, inlined fonts
  scenes/                    primitives + scene renderers
  components/                SceneVideo, PhoneFrame, MarketingVideo (legacy), ...
  config/                    product-demo, onboarding, snippets, reels, teasers
scripts/                     render-all, render (legacy), record helpers, scene-stills
stage1-recorder/             record-walk (mobile reels), record (legacy 16:9)
public/                      fonts/ (committed) · footage/ etc. (generated)
```

## Environment note

Network policy here blocks the Remotion/Playwright browser CDNs, so renders and
recordings use the Chromium from `@sparticuz/chromium` (delivered over npm).
Set `REMOTION_BROWSER_EXECUTABLE=/path/to/chrome` to use a system Chrome.
