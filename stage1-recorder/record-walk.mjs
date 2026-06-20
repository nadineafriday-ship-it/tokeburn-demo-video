#!/usr/bin/env node
/**
 * Stage 1 (mobile) — records the real Tokeburn product as clean iPhone-style
 * screen captures, for the vertical reel deliverables (teasers + 9:16 snippets).
 *
 * It drives the LOCAL Vite build of fidelity-snapshot-project (the Lovable
 * preview CDN is egress-blocked here; the local build is identical source +
 * fixtures, per the project notes). The browser is the Chromium bundled in
 * @sparticuz/chromium (Playwright's own browser download is also blocked).
 *
 * Capture method: the headless Chromium's video screencast renders black, but
 * screenshots paint correctly, so we capture a SCREENSHOT SEQUENCE (panning the
 * scroll position for a real screen-recording feel) and encode it to MP4 with
 * the bundled ffmpeg-static. Output (MP4; Remotion OffthreadVideo reads it):
 *   public/footage/m-<persona>-<screen>.mp4   per-feature screen, slow scroll
 *   public/footage/<persona>-walk-mobile.mp4  full guided walk, step by step
 *
 * Run (with the app served locally):
 *   cd ../fidelity-snapshot-project && npx vite dev --host 127.0.0.1 --port 5173
 *   BASE_URL=http://127.0.0.1:5173 node stage1-recorder/record-walk.mjs
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpegPath from "ffmpeg-static";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const footage = path.resolve(root, "public", "footage");
const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:5173";

// Mobile viewport, under the 640px sm breakpoint (=> the app's mobile layout).
// Both dimensions even (libx264 needs that); ~9:19.5 matches an iPhone screen.
const VIEWPORT = { width: 540, height: 1170 };
// Screenshot-sequence capture rate. 20fps keeps the scroll smooth in a small
// phone frame while halving the screenshot count vs 30fps.
const FPS = 20;

const SCREENS = [
  { name: "m-earner-dashboard", route: "/demo/dashboard", seconds: 7, scroll: true },
  { name: "m-earner-stack-audit", route: "/demo/stack-audit", seconds: 6, scroll: true },
  { name: "m-earner-leaderboard", route: "/demo/leaderboard", seconds: 7, scroll: true },
  { name: "m-earner-share", route: "/demo/share", seconds: 5, scroll: false },
  { name: "m-burner-dashboard", route: "/demo/burner/dashboard", seconds: 7, scroll: true },
  { name: "m-burner-share", route: "/demo/burner/share", seconds: 5, scroll: false },
];

const WALKS = [
  { name: "earner-walk-mobile", route: "/demo/walk/earner", steps: 11 },
  { name: "burner-walk-mobile", route: "/demo/walk/burner", steps: 11 },
];

async function loadBrowser() {
  const cmod = await import("@sparticuz/chromium");
  const chromium = cmod.default ?? cmod;
  const exe = await chromium.executablePath();
  const pw = await import("playwright");
  return pw.chromium.launch({ executablePath: exe, args: chromium.args });
}

async function newPage(browser) {
  // NB: do NOT set isMobile/hasTouch — in this headless Chromium they cause the
  // capture to render black. The narrow viewport alone triggers the app's
  // responsive mobile layout via CSS width breakpoints.
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
  return { ctx, page: await ctx.newPage() };
}

async function settle(page) {
  try {
    await page.waitForFunction(() => (document.body?.innerText || "").length > 300, { timeout: 18000 });
  } catch {
    /* sparse screen */
  }
  await page.waitForTimeout(3000); // let charts / sparklines paint
}

async function hideChrome(page) {
  await page.addStyleTag({ content: `[aria-label="Demo walk controls"]{display:none!important}` });
  await page.evaluate(() => {
    // Exact match on the banner leaf only. (startsWith would also match the
    // outer app container, whose text begins with the banner, blanking the page.)
    const target = "Demo recording mode. Sample data, nothing is saved.";
    for (const el of Array.from(document.querySelectorAll("div"))) {
      if ((el.textContent || "").trim() === target) {
        el.style.display = "none";
        break;
      }
    }
  });
}

function easeInOut(p) {
  return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
}

function encode(framesDir, outName) {
  const out = path.resolve(footage, `${outName}.mp4`);
  const r = spawnSync(
    ffmpegPath,
    ["-y", "-framerate", String(FPS), "-i", path.join(framesDir, "f-%05d.png"),
     "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out],
    { stdio: "ignore" },
  );
  fs.rmSync(framesDir, { recursive: true, force: true });
  if (r.status !== 0) throw new Error(`ffmpeg failed for ${outName}`);
  console.log("  saved", path.relative(root, out), `(${FPS}fps)`);
}

/** Capture N screenshots while easing the scroll position from 0..max. */
async function captureScroll(page, framesDir, totalFrames) {
  const max = await page.evaluate(() => {
    const se = document.scrollingElement || document.documentElement;
    return Math.max(0, se.scrollHeight - window.innerHeight);
  });
  for (let i = 0; i < totalFrames; i++) {
    const p = totalFrames <= 1 ? 0 : i / (totalFrames - 1);
    // Hold at top for the first ~20%, then ease-scroll through the rest.
    const sp = p < 0.2 ? 0 : easeInOut((p - 0.2) / 0.8);
    await page.evaluate((y) => {
      (document.scrollingElement || document.documentElement).scrollTo(0, y);
    }, Math.round(max * sp));
    await page.screenshot({ path: path.join(framesDir, `f-${String(i).padStart(5, "0")}.png`) });
  }
}

async function recordScreen(screen) {
  const browser = await loadBrowser();
  const { ctx, page } = await newPage(browser);
  console.log("→", screen.name, screen.route);
  await page.goto(BASE_URL + screen.route, { waitUntil: "load" });
  await settle(page);
  await hideChrome(page);
  const framesDir = path.resolve(footage, `_frames-${screen.name}`);
  fs.mkdirSync(framesDir, { recursive: true });
  const total = Math.round(screen.seconds * FPS);
  if (screen.scroll) {
    await captureScroll(page, framesDir, total);
  } else {
    for (let i = 0; i < total; i++) {
      await page.screenshot({ path: path.join(framesDir, `f-${String(i).padStart(5, "0")}.png`) });
    }
  }
  await ctx.close();
  await browser.close();
  encode(framesDir, screen.name);
}

async function recordWalk(walk) {
  const browser = await loadBrowser();
  const { ctx, page } = await newPage(browser);
  console.log("→", walk.name, walk.route);
  await page.goto(BASE_URL + walk.route, { waitUntil: "load" });
  await settle(page);
  await hideChrome(page);
  const framesDir = path.resolve(footage, `_frames-${walk.name}`);
  fs.mkdirSync(framesDir, { recursive: true });
  const holdFrames = Math.round(2.0 * FPS); // ~2s per step
  let idx = 0;
  const shoot = async () => {
    await page.screenshot({ path: path.join(framesDir, `f-${String(idx++).padStart(5, "0")}.png`) });
  };
  for (let s = 0; s < walk.steps; s++) {
    if (s > 0) {
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(280);
      await hideChrome(page); // step re-renders (key={i})
      await page.waitForTimeout(220);
    }
    for (let h = 0; h < holdFrames; h++) await shoot();
  }
  await ctx.close();
  await browser.close();
  encode(framesDir, walk.name);
}

async function main() {
  fs.mkdirSync(footage, { recursive: true });
  const only = process.argv[2]; // optional substring filter
  for (const w of WALKS.filter((w) => !only || w.name.includes(only))) await recordWalk(w);
  for (const s of SCREENS.filter((s) => !only || s.name.includes(only))) await recordScreen(s);
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
