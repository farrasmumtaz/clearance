import { test, expect, type Page } from "@playwright/test";
const url = process.env.CLEARANCE_URL || "http://127.0.0.1:3240";
const folder = "test-results/landing/";
test.use({
  channel: "chrome",
  launchOptions: { args: ["--enable-gpu"] },
  reducedMotion: "reduce",
});
test("editorial interactions and visual evidence", async ({ page }) => {
  test.setTimeout(100000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "MILLIMETER",
  );
  const take = async (name: string, selector?: string) => {
    if (selector) await page.locator(selector).scrollIntoViewIfNeeded();
    else if (name.startsWith("hero")) await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(700);
    if (selector)
      await page.locator(selector).screenshot({ path: folder + name + ".png" });
    else await page.screenshot({ path: folder + name + ".png" });
  };
  await expect(page.locator(".landing-live[data-ready=true]")).toBeVisible({
    timeout: 30000,
  });
  await take("hero-desktop-open");
  await page.getByRole("button", { name: "Tutup panel" }).click();
  await take("hero-desktop-closed");
  await page.getByRole("button", { name: "Buka panel" }).click();
  await take("hero-desktop-final");
  await page.getByRole("link", { name: "Jelajahi rakitan" }).click();
  await expect(page).toHaveURL(/#rakitan$/);
  await take("anatomy-desktop", "#rakitan");
  await page
    .locator(".parts-list")
    .getByRole("button", { name: /Kipas depan/ })
    .click();
  await expect(page.locator(".part-caption")).toContainText("NF-A14x25r");
  await expect(page.locator("canvas")).toHaveCount(1);
  await page
    .locator(".parts-list")
    .getByRole("button", { name: /Casing/ })
    .click();
  const lift = page.locator("#cara-kerja");
  await take("displacement-32", "#cara-kerja");
  await lift.getByRole("button", { name: "35 mm", exact: true }).click();
  await expect(lift.locator(".readout")).toContainText("171 mm");
  await expect(lift.locator(".readout")).toContainText("+3 mm");
  await take("displacement-35", "#cara-kerja");
  await expect(
    page.getByRole("link", { name: /Spesifikasi produsen/ }),
  ).toHaveAttribute("href", /asus\.com/);
  await expect(
    page.getByRole("link", { name: /Pengukuran unit uji/ }),
  ).toHaveAttribute("href", /noctua\.at/);
  await take("evidence-desktop", "#data");
  await take("collision-35", "#benturan");
  await page.getByRole("button", { name: "Coba RAM 32 mm" }).click();
  await expect(page.locator("#benturan .readout")).toContainText("+0,3 mm");
  await take("collision-32", "#benturan");
  await page.getByRole("button", { name: "Coba RAM 35 mm" }).click();
  await take("final-cta", "#simulator");
  await loadPosters(page);
  await page.screenshot({
    path: folder + "fullpage-desktop.png",
    fullPage: true,
  });
  const cta = page
    .locator("#simulator")
    .getByRole("link", { name: "Buka simulator" });
  await expect(cta).toHaveAttribute("href", "/configurator?ram=35");
  await cta.click();
  await expect(
    page.getByRole("button", { name: "35 mm", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("table")).toContainText("−2,7 mm");
  await expect(page.locator(".marker")).toHaveCount(3, { timeout: 30000 });
  await take("configurator-regression");
  for (const query of ["bad", "35&ram=32", "33", "32"]) {
    await page.goto(url + "/configurator?ram=" + query);
    await expect(
      page.getByRole("button", { name: "32 mm", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  }
  expect(errors).toEqual([]);
});

test("eight viewports, mobile keyboard and poster fallback", async ({
  page,
}) => {
  test.setTimeout(75000);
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
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await expect(page.locator("#hero-model img")).toHaveJSProperty(
      "complete",
      true,
    );
    expect(await page.locator("body").evaluate((el) => el.scrollWidth)).toBe(
      width,
    );
    await expect(page.locator("#hero h1")).toBeVisible();
    if (width === 1366)
      await page.screenshot({ path: folder + "hero-laptop.png" });
    if (width === 390) {
      await page.screenshot({ path: folder + "hero-mobile.png" });
      const menu = page.getByRole("button", { name: "Menu", exact: true });
      await menu.focus();
      await page.keyboard.press("Enter");
      await expect(
        page.getByRole("navigation").getByRole("link", { name: "Rakitan" }),
      ).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await page.getByRole("link", { name: "Jelajahi rakitan" }).click();
      await page
        .locator("#rakitan")
        .screenshot({ path: folder + "anatomy-mobile.png" });
      await loadPosters(page);
      await page.screenshot({
        path: folder + "fullpage-mobile.png",
        fullPage: true,
      });
      await expect(page.locator("#hero-model img")).toBeVisible();
    }
  }
});

async function loadPosters(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(
        document.querySelectorAll<HTMLImageElement>(".landing img"),
        (img) => {
          img.loading = "eager";
          return img.decode().catch(() => undefined);
        },
      ),
    );
    scrollTo(0, 0);
  });
}
