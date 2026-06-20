#!/usr/bin/env node
// Renders representative frames of a config to PNG for visual brand QA.
// Usage: node scripts/verify-stills.mjs <config-name> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveBrowserExecutable } from "./_browser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const REGISTRY = {
  "earner-tweet": "src/config/earner-tweet.ts",
  "stack-audit-lead": "src/config/stack-audit-lead.ts",
};

const [name, ...frames] = process.argv.slice(2);
const rel = REGISTRY[name] ?? name;
const mod = await import(pathToFileURL(path.resolve(root, rel)).href);
const config = mod.default ?? mod.config;

const browserExecutable = await resolveBrowserExecutable();
const serveUrl = await bundle({
  entryPoint: path.resolve(root, "src/index.ts"),
  publicDir: path.resolve(root, "public"),
});
const composition = await selectComposition({
  serveUrl,
  id: "MarketingVideo",
  inputProps: { config },
  browserExecutable,
});

for (const f of frames) {
  const output = path.resolve("/tmp/verify", `${config.id}-f${f}.png`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame: Number(f),
    inputProps: { config },
    browserExecutable,
    timeoutInMilliseconds: 120000,
    overwrite: true,
  });
  console.log("still", output);
}
