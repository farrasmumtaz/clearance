import { test, expect } from "@playwright/test";
test.use({
  channel: "chrome",
  launchOptions: { args: ["--enable-gpu"] },
  viewport: { width: 1680, height: 1050 },
});
test("inspeksi aset", async ({ page }, testInfo) => {
  test.setTimeout(140000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(
    (process.env.CLEARANCE_URL || "http://127.0.0.1:3210") + "/configurator?profile=1",
  );
  await expect(page.locator(".marker")).toHaveCount(3, { timeout: 30000 });
  const shot = page.getByLabel("Sudut inspeksi");
  for (const view of [
    "case",
    "io",
    "side",
    "open",
    "cooler",
    "pipes",
    "base",
    "fan",
    "ram",
    "board",
  ]) {
    if (view === "ram")
      await page.getByRole("button", { name: "35 mm", exact: true }).click();
    await shot.selectOption(view);
    await expect(shot).toHaveValue(view);
    await page.waitForTimeout(850);
    await expect(page.locator("canvas")).toBeVisible();
    const { calls, triangles } = JSON.parse(
      (await page.locator("canvas").getAttribute("data-stats"))!,
    );
    console.log(view, calls, triangles);
    expect(calls).toBeLessThanOrEqual(200);
    expect(triangles).toBeLessThanOrEqual(500000);
    await page.screenshot({ path: testInfo.outputPath(view + ".png") });
  }
  await page.getByRole("button", { name: "Ulangi" }).click();
  await expect(shot).toHaveValue("assembly");
  expect(errors).toEqual([]);
});
