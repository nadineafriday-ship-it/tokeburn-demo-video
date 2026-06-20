/**
 * Resolves a Chromium executable for Remotion.
 *
 * This environment's network policy blocks Remotion's and Playwright's browser
 * CDNs, so we use the Chromium that ships inside the @sparticuz/chromium npm
 * tarball (delivered over the npm registry, which is allow-listed). Override
 * with REMOTION_BROWSER_EXECUTABLE to use a system Chrome instead.
 *
 * Returns undefined to let Remotion download/locate its own browser (works in
 * environments without the egress restriction).
 */
export async function resolveBrowserExecutable() {
  if (process.env.REMOTION_BROWSER_EXECUTABLE) {
    return process.env.REMOTION_BROWSER_EXECUTABLE;
  }
  try {
    const mod = await import("@sparticuz/chromium");
    const chromium = mod.default ?? mod;
    return await chromium.executablePath();
  } catch {
    return undefined;
  }
}
