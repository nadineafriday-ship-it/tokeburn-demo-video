#!/usr/bin/env node
/**
 * One command, every video. Renders all four deliverables from the scene
 * configs through the single `SceneVideo` composition:
 *
 *   1. Product demo      out/product-demo.mp4            (16:9)
 *   2. Onboarding        out/onboarding.mp4              (16:9)
 *   3. Feature snippets  out/snippets/<id>-16x9.mp4
 *                        out/snippets/<id>-9x16.mp4      (both aspects)
 *   4. Teaser reels      out/teasers/<id>-9x16.mp4       (9:16)
 *
 * The Remotion project is bundled once and reused for every render. Pass a
 * filter to render a subset, e.g. `npm run render:all -- product-demo` or
 * `npm run render:all -- teaser`.
 *
 * Node 22 strips the TS types from the imported configs at runtime, so configs
 * stay typed with no build step.
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveBrowserExecutable } from "./_browser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

async function loadConfigs() {
  const imp = async (rel) => import(pathToFileURL(path.resolve(root, rel)).href);

  const { productDemo } = await imp("src/config/product-demo.ts");
  const { onboarding } = await imp("src/config/onboarding.ts");
  const { SNIPPETS } = await imp("src/config/snippets.ts");
  const { REELS } = await imp("src/config/reels.ts");
  const { TEASERS } = await imp("src/config/teasers.ts");

  /** @type {{config: any, out: string}[]} */
  const jobs = [];

  // 1 + 2: flagship + onboarding (16:9), already carry an aspectRatio.
  jobs.push({ config: productDemo, out: `out/${productDemo.id}.mp4` });
  jobs.push({ config: onboarding, out: `out/${onboarding.id}.mp4` });

  // 3a: feature snippets, 16:9 motion (landing / YouTube).
  for (const def of SNIPPETS) {
    jobs.push({ config: { ...def, aspectRatio: "16:9" }, out: `out/snippets/${def.id}-16x9.mp4` });
  }
  // 3b: feature snippets, 9:16 iPhone reels (real footage, for X / verticals).
  for (const cfg of REELS) {
    jobs.push({ config: cfg, out: `out/snippets/${cfg.id}-9x16.mp4` });
  }

  // 4: teaser reels, 9:16.
  for (const cfg of TEASERS) {
    jobs.push({ config: cfg, out: `out/teasers/${cfg.id}-9x16.mp4` });
  }

  return jobs;
}

async function main() {
  const filter = process.argv[2];
  const all = await loadConfigs();
  const jobs = filter ? all.filter((j) => j.out.includes(filter) || j.config.id.includes(filter)) : all;

  if (jobs.length === 0) {
    console.error(`No deliverables matched "${filter}".`);
    process.exit(1);
  }

  console.log(`\nRendering ${jobs.length} deliverable(s)${filter ? ` matching "${filter}"` : ""}.\n`);

  const browserExecutable = await resolveBrowserExecutable();
  const serveUrl = await bundle({
    entryPoint: path.resolve(root, "src/index.ts"),
    publicDir: path.resolve(root, "public"),
  });

  let n = 0;
  for (const job of jobs) {
    n++;
    const outputLocation = path.resolve(root, job.out);
    fs.mkdirSync(path.dirname(outputLocation), { recursive: true });

    const inputProps = { config: job.config };
    const composition = await selectComposition({
      serveUrl,
      id: "SceneVideo",
      inputProps,
      browserExecutable,
    });

    process.stdout.write(
      `[${n}/${jobs.length}] ${job.out}  ${composition.width}x${composition.height}  ${composition.durationInFrames}f ... `,
    );

    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation,
      inputProps,
      browserExecutable,
      concurrency: Number(process.env.REMOTION_CONCURRENCY ?? 1),
      timeoutInMilliseconds: Number(process.env.REMOTION_TIMEOUT ?? 300000),
    });

    console.log("done");
  }

  console.log(`\n✓ Rendered ${jobs.length} file(s) into out/.\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
