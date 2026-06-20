#!/usr/bin/env node
// Renders representative frames of a SceneConfig to PNG for visual QA.
// Usage: node scripts/scene-stills.mjs <config-file.ts> <export> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveBrowserExecutable } from "./_browser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const [rel, exportName, ...frames] = process.argv.slice(2);
const mod = await import(pathToFileURL(path.resolve(root, rel)).href);
// exportName supports "NAME" or "NAME.<index>" for arrays (e.g. "TEASERS.0").
let config;
if (exportName.includes(".")) {
  const [arr, idx] = exportName.split(".");
  config = mod[arr][Number(idx)];
} else {
  config = mod[exportName] ?? mod.default;
}

const browserExecutable = await resolveBrowserExecutable();
const serveUrl = await bundle({
  entryPoint: path.resolve(root, "src/index.ts"),
  publicDir: path.resolve(root, "public"),
});
const composition = await selectComposition({
  serveUrl,
  id: "SceneVideo",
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
    timeoutInMilliseconds: 300000,
    overwrite: true,
  });
  console.log(output);
}
