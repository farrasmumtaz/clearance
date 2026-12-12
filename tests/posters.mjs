import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const folder = "public/hardware";
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-gpu"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  await page.goto(process.env.CLEARANCE_POSTER_URL || "http://127.0.0.1:3233/");
  await page.locator("canvas").waitFor();
  const button = (name) => page.getByRole("button", { name, exact: true });
  const shot = page.getByLabel("Sudut inspeksi");
  await page.screenshot({ path: "docs/qa/phase-1c/workspace-baseline.png" });
  for (const name of [
    "case",
    "open",
    "cooler",
    "fan",
    "ram",
    "board",
    "assembly",
    "assembly35",
    "detail32",
    "detail35",
  ]) {
    if (name === "assembly35" || name === "detail35")
      await button("35 mm").click();
    else await button("32 mm").click();
    if (name.startsWith("detail")) {
      await button("Detail celah").click();
    } else {
      if ((await button("Inspeksi").getAttribute("aria-pressed")) === "true")
        await button("Studio").click();
      await shot.selectOption(name === "assembly35" ? "assembly" : name);
    }
    const css = await page.addStyleTag({
      content:
        "html,body,.viewer,.viewport{background:transparent!important}.viewer::before,.viewer .tools,.viewer .shot,.viewer .sources,.viewer .modes,.viewer .viewBottom,.viewer .marker{visibility:hidden!important}",
    });
    await page.waitForTimeout(700);
    const png = await page
      .locator(".viewport")
      .screenshot({ omitBackground: true });
    await sharp(png)
      .resize({ width: 1050, withoutEnlargement: true })
      .webp({ quality: 83 })
      .toFile(folder + "/" + name + ".webp");
    await css.evaluate((node) => node.remove());
  }
} finally {
  await browser.close();
}
