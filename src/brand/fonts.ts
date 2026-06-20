import { continueRender, delayRender } from "remotion";
import { FONT } from "./tokens";
import { FONT_FACE_CSS } from "./font-faces";

/**
 * Loads the two locked brand fonts. The faces are base64-inlined (see
 * scripts/embed-fonts.mjs), so there is no network/static fetch — this is
 * reliable under headless rendering. The render is blocked until the faces
 * report ready so the first frame is never measured against a fallback.
 */
const handle = delayRender("Loading Geist + Geist Mono", {
  // Generous: long renders periodically reload the page, which re-runs this
  // module. A high ceiling keeps a slow reload (under CPU load) from tripping
  // the delayRender timeout. The faces are data URLs, so loading is local.
  timeoutInMilliseconds: 300000,
});

if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.setAttribute("data-tokeburn-fonts", "true");
  style.textContent = FONT_FACE_CSS;
  document.head.appendChild(style);

  const probes = [400, 500, 600].flatMap((w) => [
    `${w} 16px "${FONT.sans}"`,
    `${w} 16px "${FONT.mono}"`,
  ]);

  // The @font-face rules are injected synchronously above (data URLs, no
  // network), so each face parses near-instantly. We wait only on
  // document.fonts.load() — a real, fast promise — and deliberately NOT on
  // document.fonts.ready, which can stay pending and stall the render.
  // (setTimeout fallbacks don't help: Remotion freezes timers while rendering.)
  Promise.all(probes.map((p) => document.fonts.load(p)))
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Font load failed", err);
      continueRender(handle);
    });
} else {
  continueRender(handle);
}
