import type { Profile } from "../data/profile";

export function preset(p: Profile, ram: number) {
  return {
    ram,
    base: p["ram32.height"].value,
    height: p["d15g2.height"].value,
    asus: p["ap201.cooler_limit_asus"].value,
    noctua: p["ap201.cooler_limit_noctua"].value,
    unit: "mm",
    cooler: "d15g2",
    fans: 2,
    overRam: true,
  };
}
type Input = Partial<ReturnType<typeof preset>>;
function compare(gap: number) {
  const status = gap > 0 ? "Ada celah" : gap === 0 ? "Bersentuhan" : "Benturan";
  return { gap: gap / 10, status };
}
export function calculate(input: Input) {
  const missing = (field: string) => ({
    status: "Data belum lengkap" as const,
    field,
  });
  if (input.unit !== "mm") return missing("unit");
  if (input.cooler == null || input.fans == null || input.overRam == null)
    return missing("konfigurasi");
  if (input.cooler !== "d15g2" || input.fans !== 2 || input.overRam !== true)
    return { status: "Konfigurasi belum didukung" as const };
  const values = {} as Record<
    "ram" | "base" | "height" | "asus" | "noctua",
    number
  >;
  for (const key of ["ram", "base", "height", "asus", "noctua"] as const) {
    const n = input[key];
    if (
      typeof n !== "number" ||
      n <= 0 ||
      !Number.isSafeInteger(n * 10) ||
      n * 10 > Number.MAX_SAFE_INTEGER / 2
    )
      return missing(key);
    values[key] = n * 10;
  }
  const lift = Math.max(0, values.ram - values.base);
  const total = values.height + lift;
  const asus = compare(values.asus - total),
    noctua = compare(values.noctua - total);
  return {
    lift: lift / 10,
    total: total / 10,
    asus,
    noctua,
    status: asus.status === noctua.status ? asus.status : "Perlu verifikasi",
  };
}
export type Result = Extract<ReturnType<typeof calculate>, { total: number }>;
export function mm(n: number, signed = false) {
  return (
    (n < 0 ? "−" : signed && n > 0 ? "+" : "") +
    Math.abs(n).toLocaleString("id-ID") +
    " mm"
  );
}
