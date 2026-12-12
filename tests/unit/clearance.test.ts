import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "../../src/data/profile";
import { preset, calculate, mm } from "../../src/domain/clearance";
const csv = readFileSync("docs/dimensions.csv", "utf8");
const data = parse(csv);
if ("status" in data) throw Error(data.field);
const input = preset(data, 32);
it.each([
  [32, 0, 168, 2, 0.3, "Ada celah"],
  [33, 1, 169, 1, -0.7, "Perlu verifikasi"],
  [34, 2, 170, 0, -1.7, "Perlu verifikasi"],
  [35, 3, 171, -1, -2.7, "Benturan"],
  [32.3, 0.3, 168.3, 1.7, 0, "Perlu verifikasi"],
  [30, 0, 168, 2, 0.3, "Ada celah"],
] as const)("RAM %s", (ram, lift, total, a, b, status) => {
  expect(calculate({ ...input, ram })).toMatchObject({
    lift,
    total,
    asus: { gap: a },
    noctua: { gap: b },
    status,
  });
});
it("kontak", () =>
  expect(calculate({ ...input, ram: 34 })).toMatchObject({
    asus: { status: "Bersentuhan" },
  }));
it.each([NaN, Infinity, -1, 0, undefined, 32.01])("invalid %s", (ram) =>
  expect(calculate({ ...input, ram })).toEqual({
    status: "Data belum lengkap",
    field: "ram",
  }),
);
it("unit", () =>
  expect(calculate({ ...input, unit: "cm" }).status).toBe(
    "Data belum lengkap",
  ));
it.each([{ overRam: false }, { fans: 1 }, { cooler: "lain" }])(
  "preset %o",
  (change) =>
    expect(calculate({ ...input, ...change }).status).toBe(
      "Konfigurasi belum didukung",
    ),
);
it("CSV lengkap dan konsisten", () => {
  expect(Object.values(data).map((d) => d.value)).toEqual([
    205, 350, 460, 170, 168.3, 168, 150, 152, 140, 25, 32, 35, 135, 7,
  ]);
  for (const row of Object.values(data))
    expect(csv).toContain(Object.values(row).join(","));
  expect(parse(csv.replace(/^.*cooler_limit_noctua.*$/m, ""))).toEqual({
    status: "Data belum lengkap",
    field: "ap201.cooler_limit_noctua",
  });
  expect(parse(csv.replace("205,mm", "205,cm"))).toHaveProperty(
    "field",
    "ap201.outer_width",
  );
  expect(mm(-2.7, true)).toBe("−2,7 mm");
});
it("perubahan berulang dan transformasi bebas", () => {
  const initial = calculate(input);
  for (let i = 0; i < 50; i++) {
    const scene = { ...input, position: [i, 0, 100], zoom: i, scroll: i / 50 };
    expect(calculate({ ...scene, ram: 35 })).toMatchObject({ lift: 3 });
    expect(calculate(scene)).toEqual(initial);
  }
});
