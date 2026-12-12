const keys = [
  "ap201.outer_width",
  "ap201.outer_height",
  "ap201.outer_depth",
  "ap201.cooler_limit_asus",
  "ap201.cooler_limit_noctua",
  "d15g2.height",
  "d15g2.width",
  "d15g2.depth",
  "fan.diameter_nominal",
  "fan.thickness",
  "ram32.height",
  "ram35.height",
  "ram35.length",
  "ram35.width",
] as const;
type Key = (typeof keys)[number];
export type Dimension = {
  id: string;
  model: string;
  dimension: string;
  value: number;
  unit: "mm";
  source_type: string;
  checked_on: string;
  url: string;
};
export type Profile = Record<Key, Dimension>;
export type Missing = { status: "Data belum lengkap"; field: string };
export function parse(csv: string): Profile | Missing {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== "id,model,dimension,value,unit,source_type,checked_on,url")
    return { status: "Data belum lengkap", field: "Kolom CSV" };
  // CSV lokal memakai bidang sederhana tanpa koma di dalam nilai.
  const rows = lines.map((l) => l.split(","));
  const data: Partial<Profile> = {};
  for (const key of keys) {
    const matches = rows.filter(
      ([id, , dimension]) => id + "." + dimension === key,
    );
    const [id, model, dimension, raw, unit, source_type, checked_on, url] =
      matches[0] ?? [];
    const value = Number(raw);
    if (
      matches.length !== 1 ||
      matches[0].length !== 8 ||
      !model ||
      !source_type ||
      !/^https:\/\//.test(url) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(checked_on) ||
      unit !== "mm" ||
      !/^\d+(\.\d)?$/.test(raw) ||
      !(value > 0) ||
      !Number.isSafeInteger(value * 10)
    )
      return { status: "Data belum lengkap", field: key };
    data[key] = {
      id,
      model,
      dimension,
      value,
      unit,
      source_type,
      checked_on,
      url,
    };
  }
  return data as Profile;
}
