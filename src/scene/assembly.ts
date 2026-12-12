import type { Profile } from "../data/profile";
import type { Result } from "../domain/clearance";
export function assembly(p: Profile, r: Result) {
  const depth = p["d15g2.depth"].value,
    width = p["d15g2.width"].value,
    z = p["d15g2.height"].value;
  const t = p["fan.thickness"].value,
    d = p["fan.diameter_nominal"].value;
  const fin = (depth - 2 * t) / 2,
    x = depth / 2 - t / 2,
    center = z - d / 2;
  return {
    depth,
    width,
    z,
    t,
    d,
    fin,
    x,
    center,
    frontZ: center + r.lift,
    ramX: x,
    limits: {
      asus: p["ap201.cooler_limit_asus"].value,
      noctua: p["ap201.cooler_limit_noctua"].value,
    },
  };
}
