import { test, expect } from "@playwright/test";
test.use({
  channel: "chrome",
  launchOptions: {
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  },
});
const url = process.env.CLEARANCE_URL || "http://127.0.0.1:3210";
for (const [name, width, height] of [
  ["desktop", 1440, 900],
  ["laptop", 1366, 768],
  ["mobile", 390, 844],
] as const) {
  test(name, async ({ browser }, testInfo) => {
    test.setTimeout(125000);
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: name === "mobile",
      hasTouch: name === "mobile",
      reducedMotion: name === "laptop" ? "reduce" : "no-preference",
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) {
        console.log(m.text().slice(0, 250));
        if (m.type() === "error") errors.push(m.text());
      }
    });
    const b = (name: string) => page.getByRole("button", { name, exact: true });
    const snap = async (key: string) => {
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(800);
      await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
      await page.screenshot({
        path: testInfo.outputPath(name + "-" + key + ".png"),
        fullPage: true,
      });
    };
    await page.goto(url + "/configurator");
    await expect(page.locator(".marker")).toHaveCount(3, { timeout: 30000 });
    await expect(page.locator("table")).toContainText("+0,3 mm");
    await snap("32");
    if (name === "mobile")
      await expect(page.locator("canvas")).toHaveCSS("touch-action", "pan-y");
    console.log(
      await page.evaluate(() => [navigator.userAgent, devicePixelRatio]),
    );
    await b("35 mm").click();
    await expect(page.locator("h3")).toHaveText("Benturan");
    await expect(page.locator("table")).toContainText("−2,7 mm");
    await snap("35");
    await b("Detail celah").click();
    await expect(page.getByText("Detail diperbesar")).toBeVisible();
    await snap("detail");
    await page
      .getByLabel("Batas panel yang ditampilkan")
      .selectOption("noctua");
    await expect(page.getByText("Panel Noctua")).toBeVisible();
    await page.getByLabel("Batas panel yang ditampilkan").selectOption("asus");
    await b("Ukuran").click();
    await expect(page.locator(".marker")).toHaveCount(0);
    await b("Ukuran").click();
    await b("Rakitan").click();
    await b("Coba 32 mm").click();
    await expect(page.locator("h3")).toHaveText("Ada celah");
    const label = page.locator(".marker").first();
    const before = await label.boundingBox();
    await b("Perbesar").click();
    await page.waitForTimeout(350);
    expect(await label.boundingBox()).not.toEqual(before);
    await b("Perkecil").click();
    if (name === "mobile") await b("Putar").click();
    await page.mouse.move(width * 0.3, 260);
    await page.mouse.down();
    await page.mouse.move(width * 0.4, 290, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    expect(await label.boundingBox()).not.toEqual(before);
    await page.locator(".viewport").press("ArrowRight");
    await page.waitForTimeout(350);
    expect(await label.boundingBox()).not.toEqual(before);
    await b("Atur ulang kamera").click();
    await b("35 mm").click();
    await b("Ulangi").click();
    await expect(b("32 mm")).toBeFocused();
    await expect(page.getByLabel("Batas panel yang ditampilkan")).toHaveValue(
      "both",
    );
    await page.locator("summary").click();
    await expect(page.locator("details a")).toHaveCount(5);
    expect(errors).toEqual([]);
    await page.close();
  });
}
test("tanpa WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, ...rest: unknown[]) {
        return kind.includes("webgl")
          ? null
          : Reflect.apply(original, this, [kind, ...rest]);
      },
    });
  });
  await page.goto(url + "/configurator");
  await expect(page.locator(".poster")).toBeVisible({ timeout: 20000 });
  await page.getByRole("button", { name: "35 mm", exact: true }).click();
  await expect(page.locator("table")).toContainText("−2,7 mm");
});
