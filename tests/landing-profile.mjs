import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-gpu"],
});
const origin = process.env.CLEARANCE_URL || "http://127.0.0.1:3241";
const output = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      isMobile: width === 390,
      hasTouch: width === 390,
      reducedMotion: "reduce",
    });
    await page.addInitScript(() => {
      window.metrics = { lcp: 0, cls: 0 };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          window.metrics.lcp = entry.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.metrics.cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(origin + "/?profile=1");
    await page.locator("[data-active=hero-model][data-ready=true]").waitFor();
    await page.waitForTimeout(1000);
    const perf = await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const gl = canvas.getContext("webgl2");
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const stats = JSON.parse(canvas.dataset.stats);
      const scripts = performance
        .getEntriesByType("resource")
        .filter((e) => e.name.endsWith(".js"));
      return {
        ...window.metrics,
        first: performance.getEntriesByName("clearance.first-frame")[0]
          ?.startTime,
        hydration: performance.getEntriesByName("clearance.hydration")[0]
          ?.startTime,
        geometry: performance.getEntriesByName(
          "clearance.geometry-and-textures",
        )[0]?.duration,
        pmrem: Number(canvas.dataset.environmentMs),
        scriptsBytes: scripts.reduce((n, e) => n + e.transferSize, 0),
        scriptLastResponse: Math.max(...scripts.map((e) => e.responseEnd)),
        initialRenderSubmit: stats.ms,
        calls: stats.calls,
        triangles: stats.triangles,
        driver: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown",
      };
    });
    const memory = [];
    for (const id of [
      "rakitan",
      "cara-kerja",
      "benturan",
      "hero",
      "rakitan",
      "cara-kerja",
      "benturan",
      "hero",
    ]) {
      await page
        .locator("#" + id)
        .evaluate((el) => el.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(650);
      memory.push(
        await page.locator("canvas").evaluate((el) => {
          const data = JSON.parse(el.dataset.stats);
          return [data.geometries, data.textures];
        }),
      );
    }
    output.push({ width, ...perf, memory });
    await page.close();
  }
  console.log(JSON.stringify(output, null, 2));
  writeFileSync(
    "docs/qa/phase-1c/performance.json",
    JSON.stringify(output, null, 2),
  );
} finally {
  await browser.close();
}
