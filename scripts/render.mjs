#!/usr/bin/env node
/**
 * Config-driven render. Bundles the Remotion project once, then renders the
 * MarketingVideo composition with the chosen config as input props. Width,
 * height and duration come from the config (via calculateMetadata), so the
 * same composition renders every variation.
 *
 * Usage:
 *   npm run render -- earner-tweet
 *   npm run render -- stack-audit-lead
 *   npm run render -- ./src/config/my-custom.ts        (any config file)
 *   npm run render -- earner-tweet --out out/promo.mp4  (override output)
 *
 * Node 22 strips the TS types from the imported config at runtime — no build
 * step needed.
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveBrowserExecutable } from "./_browser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// Registered short names -> config files.
const REGISTRY = {
  "earner-tweet": "src/config/earner-tweet.ts",
  "stack-audit-lead": "src/config/stack-audit-lead.ts",
};

function parseArgs(argv) {
  const args = { name: undefined, out: undefined };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out") args.out = argv[++i];
    else if (!args.name) args.name = argv[i];
  }
  return args;
}

async function loadConfig(name) {
  const rel = REGISTRY[name] ?? (name.endsWith(".ts") ? name : null);
  if (!rel) {
    throw new Error(
      `Unknown config "${name}". Use one of: ${Object.keys(REGISTRY).join(
        ", ",
      )} — or pass a path to a .ts config file.`,
    );
  }
  const abs = path.isAbsolute(rel) ? rel : path.resolve(root, rel);
  const mod = await import(pathToFileURL(abs).href);
  const config = mod.default ?? mod.config ?? Object.values(mod)[0];
  if (!config || !config.id) {
    throw new Error(`Config at ${abs} has no default export with an "id".`);
  }
  return config;
}

async function main() {
  const { name, out } = parseArgs(process.argv.slice(2));
  if (!name) {
    console.error(
      "Usage: npm run render -- <config-name|path.ts> [--out out/file.mp4]",
    );
    process.exit(1);
  }

  const config = await loadConfig(name);
  const outputLocation = out ?? path.resolve(root, "out", `${config.id}.mp4`);

  console.log(`\n▶ Rendering "${config.id}"`);
  console.log(
    `  persona=${config.persona}  aspect=${config.aspectRatio}  music=${config.music}  demoTag=${config.demoTag}`,
  );

  const browserExecutable = await resolveBrowserExecutable();

  const serveUrl = await bundle({
    entryPoint: path.resolve(root, "src/index.ts"),
    publicDir: path.resolve(root, "public"),
  });

  const inputProps = { config };
  const composition = await selectComposition({
    serveUrl,
    id: "MarketingVideo",
    inputProps,
    browserExecutable,
  });

  console.log(
    `  output=${path.relative(root, outputLocation)}  ${composition.width}x${composition.height}  ${composition.durationInFrames}f @ ${composition.fps}fps\n`,
  );

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation,
    inputProps,
    browserExecutable,
    concurrency: Number(process.env.REMOTION_CONCURRENCY ?? 1),
    timeoutInMilliseconds: Number(process.env.REMOTION_TIMEOUT ?? 120000),
    onProgress: ({ progress }) => {
      process.stdout.write(`\r  ${(progress * 100).toFixed(0)}%   `);
    },
  });

  console.log(`\n✓ Done -> ${path.relative(root, outputLocation)}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
