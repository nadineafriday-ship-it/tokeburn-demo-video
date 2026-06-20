#!/usr/bin/env node
/**
 * Generates stand-in Stage 1 assets so Stage 2 renders end-to-end without the
 * live app: ordered 1920x1080 stills, 1080x1080 share cards, two product-walk
 * MP4s, and a soft music bed. The real recorder (stage1-recorder/record.mjs)
 * drops its output into the very same /public folders, replacing these.
 *
 * Colours come straight from the locked brand tokens — no other palette.
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { resolveBrowserExecutable } from "./_browser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const pub = path.resolve(root, "public");

// Locked tier worlds (mirrors src/brand/tokens.ts).
const WORLDS = {
  converter: { stops: ["#15543b", "#0a3024", "#05160f"], accent: "#b9f5a0", ink: "#eaf3ec" },
  compounder: { stops: ["#1b3e74", "#0e244a", "#05101f"], accent: "#8cb8ff", ink: "#e9f0fb" },
  burner: { stops: ["#5e2c12", "#3a1709", "#1a0a05"], accent: "#ffb27a", ink: "#f6e9df" },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lerp = (a, b, t) => Math.round(a + (b - a) * t);
const mix = (c0, c1, t) => [0, 1, 2].map((i) => lerp(c0[i], c1[i], t));

/** Approximates radial-gradient(125% 125% at 72% 12%, s0, s1 42%, s2). */
function fieldColor(stops, nx, ny) {
  const [s0, s1, s2] = stops.map(hex);
  const dx = nx - 0.72;
  const dy = ny - 0.12;
  let t = Math.sqrt(dx * dx + dy * dy) / 1.25;
  t = Math.max(0, Math.min(1, t));
  return t < 0.42 ? mix(s0, s1, t / 0.42) : mix(s1, s2, (t - 0.42) / 0.58);
}

function rect(png, x, y, w, h, [r, g, b], a = 1) {
  for (let yy = Math.max(0, y); yy < Math.min(png.height, y + h); yy++) {
    for (let xx = Math.max(0, x); xx < Math.min(png.width, x + w); xx++) {
      const idx = (png.width * yy + xx) << 2;
      png.data[idx] = lerp(png.data[idx], r, a);
      png.data[idx + 1] = lerp(png.data[idx + 1], g, a);
      png.data[idx + 2] = lerp(png.data[idx + 2], b, a);
      png.data[idx + 3] = 255;
    }
  }
}

function makeImage(file, w, h, worldKey, { card = true } = {}) {
  const world = WORLDS[worldKey];
  const png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fieldColor(world.stops, x / w, y / h);
      const idx = (w * y + x) << 2;
      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = 255;
    }
  }
  if (card) {
    const accent = hex(world.accent);
    const m = Math.round(w * 0.07);
    // faux app card
    rect(png, m, m, w - m * 2, h - m * 2, [0, 0, 0], 0.28);
    // header pill
    rect(png, m + 40, m + 40, Math.round(w * 0.22), 26, accent, 0.85);
    // hero block
    rect(png, m + 40, m + 110, Math.round(w * 0.4), Math.round(h * 0.14), accent, 0.9);
    // chart bars
    const heights = [0.18, 0.3, 0.24, 0.42, 0.34, 0.46, 0.4];
    const bw = Math.round((w - m * 2 - 80) / (heights.length * 1.6));
    heights.forEach((bh, i) => {
      const bx = m + 40 + Math.round(i * bw * 1.6);
      const bhpx = Math.round(h * bh);
      const by = h - m - 60 - bhpx;
      rect(png, bx, by, bw, bhpx, accent, i === heights.length - 1 ? 0.95 : 0.4);
    });
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  png.pack().pipe(fs.createWriteStream(file));
  console.log("  png  ", path.relative(root, file));
}

/** Soft ambient music bed as a self-contained WAV (no ffmpeg needed). */
function makeMusicBed(file, seconds = 40) {
  const rate = 44100;
  const n = rate * seconds;
  const buf = Buffer.alloc(44 + n * 4); // 16-bit stereo
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22); buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const trem = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.12 * t);
    const fade = Math.min(1, t / 2, (seconds - t) / 2);
    const s =
      (Math.sin(2 * Math.PI * 110 * t) * 0.5 +
        Math.sin(2 * Math.PI * 164.81 * t) * 0.32 +
        Math.sin(2 * Math.PI * 220 * t) * 0.18) *
      0.22 * trem * fade;
    const v = Math.max(-1, Math.min(1, s));
    const iv = (v * 32767) | 0;
    buf.writeInt16LE(iv, 44 + i * 4);
    buf.writeInt16LE(iv, 44 + i * 4 + 2);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  console.log("  wav  ", path.relative(root, file));
}

async function makeWalks() {
  const browserExecutable = await resolveBrowserExecutable();
  const serveUrl = await bundle({
    entryPoint: path.resolve(root, "src/index.ts"),
    publicDir: pub,
  });
  for (const [persona, out] of [
    ["earner", "footage/earner-walk.mp4"],
    ["burner", "footage/burner-walk.mp4"],
  ]) {
    const inputProps = { persona };
    const composition = await selectComposition({
      serveUrl,
      id: "PlaceholderWalk",
      inputProps,
      browserExecutable,
    });
    const outputLocation = path.resolve(pub, out);
    fs.mkdirSync(path.dirname(outputLocation), { recursive: true });
    await renderMedia({ composition, serveUrl, codec: "h264", outputLocation, inputProps, browserExecutable });
    console.log("  mp4  ", path.relative(root, outputLocation));
  }
}

async function main() {
  console.log("Generating placeholder Stage 1 assets...");
  // Ordered stills.
  makeImage(path.resolve(pub, "stills/01-onboarding.png"), 1920, 1080, "converter");
  makeImage(path.resolve(pub, "stills/02-dashboard.png"), 1920, 1080, "converter");
  makeImage(path.resolve(pub, "stills/03-stack-audit.png"), 1920, 1080, "compounder");
  makeImage(path.resolve(pub, "stills/04-leaderboard.png"), 1920, 1080, "compounder");
  // Share cards (full-bleed look).
  makeImage(path.resolve(pub, "share-cards/earner.png"), 1080, 1080, "converter");
  makeImage(path.resolve(pub, "share-cards/burner.png"), 1080, 1080, "compounder");
  // Music bed.
  makeMusicBed(path.resolve(pub, "music/bed.wav"));
  // Walk footage (rendered via Remotion).
  await makeWalks();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
