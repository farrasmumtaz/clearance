import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
const dir = "docs/qa/phase-1a/" + process.env.QA_STAGE;
mkdirSync(dir, { recursive: true });
for (const gpu of [false, true]) {
  const browser = await chromium.launch({
    channel: "chrome",
    args: gpu
      ? ["--enable-gpu"]
      : ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        isMobile: width === 390,
        hasTouch: width === 390,
        reducedMotion: "reduce",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      await page.goto(process.env.CLEARANCE_URL + "/configurator?profile=1");
      const driver = await page.evaluate(() => {
        const gl = document.createElement("canvas").getContext("webgl2");
        const ext = gl?.getExtension("WEBGL_debug_renderer_info");
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
      });
      console.log(driver);
      if (gpu && /swiftshader|unknown|llvmpipe|basic render/i.test(driver))
        break;
      const canvas = page.locator("canvas[data-stats]");
      await canvas.waitFor({ timeout: 45000 });
      const read = async () =>
        JSON.parse(await canvas.getAttribute("data-stats"));
      const button = (name) => page.getByRole("button", { name, exact: true });
      await page.waitForTimeout(650);
      const loadMs = Number(await canvas.getAttribute("data-first"));
      const { calls, triangles, geometries, textures } = await read();
      const samples = await page.evaluate(async () => {
        const node = document.querySelector(".viewport"),
          canvas = node.querySelector("canvas");
        const list = [];
        for (let i = 0; i < 40; i++) {
          const last = canvas.dataset.stats;
          node.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: i % 8 < 4 ? "ArrowRight" : "ArrowLeft",
              bubbles: true,
            }),
          );
          for (let j = 0; j < 40 && canvas.dataset.stats === last; j++)
            await new Promise(requestAnimationFrame);
          if (canvas.dataset.stats === last) throw Error("missing frame");
          const data = JSON.parse(canvas.dataset.stats);
          list.push([data.times.at(-1), data.ms]);
        }
        return list.slice(4);
      });
      const fps = 35000 / (samples.at(-1)[0] - samples[0][0]);
      const memory = [];
      for (let i = 0; i < 10; i++) {
        await button("35 mm").click();
        await page.waitForTimeout(150);
        await button("Ulangi").click();
        await page.waitForTimeout(200);
        if ([0, 4, 9].includes(i)) {
          await page.waitForTimeout(500);
          await page.locator(".viewport").press("ArrowLeft");
          await page.waitForTimeout(300);
          const { geometries, textures } = await read();
          memory.push([geometries, textures]);
        }
      }
      const report = {
        width,
        driver,
        loadMs,
        calls,
        triangles,
        geometries,
        textures,
        fps,
        interval: 1000 / fps,
        submitMs: samples.map((s) => s[1]).sort((a, b) => a - b)[18],
        memory,
        errors,
      };
      console.log(report);
      writeFileSync(
        dir + "/" + (gpu ? "gpu" : "software") + width + ".json",
        JSON.stringify({ ...report, samples }, null, 2),
      );
      if (errors.length || !isFinite(fps)) process.exitCode = 1;
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
