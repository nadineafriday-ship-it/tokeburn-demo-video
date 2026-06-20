#!/usr/bin/env node
/**
 * Stage 1 — Playwright walk recorder.
 *
 * Drives the Tokeburn demo routes and emits exactly the assets Stage 2 (the
 * Remotion project) consumes, into the shared /public folders:
 *   - public/footage/<persona>-walk.mp4   (the walk recording)
 *   - public/stills/NN-<step>.png         (ordered 1920x1080 stills)
 *   - public/share-cards/<persona>.png    (1080x1080 share card)
 *
 * This is config-driven too: edit WALKS below (routes, waits, captions) and the
 * recorder replays them. Stage 2 then turns the output into finished videos.
 *
 * Setup (kept out of the main install so Stage 2 stays light):
 *   npm i -D playwright
 *   npx playwright install chromium
 *
 * Run (point at a running instance of the fidelity-snapshot-project app):
 *   BASE_URL=http://localhost:5173 node stage1-recorder/record.mjs earner
 *   BASE_URL=http://localhost:5173 node stage1-recorder/record.mjs burner
 *
 * MP4: Playwright records WebM; if `ffmpeg` is on PATH this script transcodes
 * to H.264 MP4 automatically. Without ffmpeg it keeps the .webm and warns
 * (OffthreadVideo in Stage 2 also accepts .webm if you update the config src).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const pub = path.resolve(root, "public");
const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const VIEWPORT = { width: 1920, height: 1080 };

/**
 * Walks per persona. `route` is appended to BASE_URL. `still` (when set) saves
 * an ordered 1920x1080 screenshot. `shareSelector` clips the 1080x1080 card.
 */
const WALKS = {
  earner: {
    video: "footage/earner-walk.mp4",
    steps: [
      { route: "/demo/walk/earner", waitMs: 2500 },
      { route: "/demo/onboarding", waitMs: 1200, still: "01-onboarding" },
      { route: "/demo/dashboard", waitMs: 1600, still: "02-dashboard" },
      { route: "/demo/stack-audit", waitMs: 1400, still: "03-stack-audit" },
      { route: "/demo/leaderboard", waitMs: 1400, still: "04-leaderboard" },
      {
        route: "/demo/share",
        waitMs: 1200,
        share: "earner",
        shareSelector: "[data-share-card]",
      },
    ],
  },
  burner: {
    video: "footage/burner-walk.mp4",
    steps: [
      { route: "/demo/walk/burner", waitMs: 2500 },
      { route: "/demo/burner/onboarding", waitMs: 1200, still: "01-onboarding" },
      { route: "/demo/burner/dashboard", waitMs: 1600, still: "02-dashboard" },
      { route: "/demo/burner/stack-audit", waitMs: 1400, still: "03-stack-audit" },
      { route: "/demo/burner/leaderboard", waitMs: 1400, still: "04-leaderboard" },
      {
        route: "/demo/burner/share",
        waitMs: 1200,
        share: "burner",
        shareSelector: "[data-share-card]",
      },
    ],
  },
};

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    console.error(
      "Playwright is not installed. Run:\n  npm i -D playwright && npx playwright install chromium",
    );
    process.exit(1);
  }
}

function transcodeToMp4(webmPath, mp4Path) {
  const has = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
  if (!has) {
    console.warn(
      `! ffmpeg not found — leaving ${path.basename(webmPath)} (point the beat's src at it, or install ffmpeg for MP4).`,
    );
    return webmPath;
  }
  spawnSync(
    "ffmpeg",
    ["-y", "-i", webmPath, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-an", mp4Path],
    { stdio: "inherit" },
  );
  fs.rmSync(webmPath, { force: true });
  return mp4Path;
}

async function main() {
  const persona = process.argv[2];
  const walk = WALKS[persona];
  if (!walk) {
    console.error(`Usage: node stage1-recorder/record.mjs <${Object.keys(WALKS).join("|")}>`);
    process.exit(1);
  }

  const { chromium } = await loadPlaywright();
  const videoDir = path.resolve(pub, "footage", `_tmp-${persona}`);
  fs.mkdirSync(path.resolve(pub, "footage"), { recursive: true });
  fs.mkdirSync(path.resolve(pub, "stills"), { recursive: true });
  fs.mkdirSync(path.resolve(pub, "share-cards"), { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    recordVideo: { dir: videoDir, size: VIEWPORT },
  });
  const page = await context.newPage();

  for (const step of walk.steps) {
    const url = BASE_URL + step.route;
    console.log("→", url);
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(step.waitMs ?? 1200);

    if (step.still) {
      const out = path.resolve(pub, "stills", `${step.still}.png`);
      await page.screenshot({ path: out });
      console.log("  still", path.relative(root, out));
    }

    if (step.share) {
      const out = path.resolve(pub, "share-cards", `${step.share}.png`);
      const el = await page.$(step.shareSelector);
      if (el) await el.screenshot({ path: out });
      else await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1080, height: 1080 } });
      console.log("  share", path.relative(root, out));
    }
  }

  await context.close(); // flush video
  await browser.close();

  // Playwright writes a randomly-named .webm; rename + (maybe) transcode.
  const files = fs.readdirSync(videoDir).filter((f) => f.endsWith(".webm"));
  if (files.length) {
    const webm = path.resolve(videoDir, files[0]);
    const finalMp4 = path.resolve(pub, walk.video);
    const result = transcodeToMp4(webm, finalMp4);
    if (result !== finalMp4) {
      // kept webm: move it next to target
      fs.renameSync(webm, finalMp4.replace(/\.mp4$/, ".webm"));
    }
    console.log("  walk ", path.relative(root, finalMp4));
  }
  fs.rmSync(videoDir, { recursive: true, force: true });
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
