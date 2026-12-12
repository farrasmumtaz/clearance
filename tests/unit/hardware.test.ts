import { expect, it, afterAll } from "vitest";
import { Box3, Vector3, Mesh, MeshBasicMaterial } from "three";
import { readFileSync } from "node:fs";
import { parse } from "../../src/data/profile";
import { calculate, preset } from "../../src/domain/clearance";
import { buildHardware } from "../../src/scene/pc";
import { fanBlade } from "../../src/scene/hardware/fan";
import { dispose } from "../../src/scene/hardware/parts";
import { assembly } from "../../src/scene/assembly";
const data = parse(readFileSync("docs/dimensions.csv", "utf8"));
if ("status" in data) throw Error(data.field);
const p = data;
const model = buildHardware(p, false);
afterAll(() => dispose(model.root));
const bounds = (id: string) => {
  model.root.updateMatrixWorld(true);
  return new Box3().setFromObject(model.root.getObjectByName(id)!);
};
it.each([
  ["d15g2", 152, 150, 168],
  ["front", 25, 140, 140],
  ["center", 25, 140, 140],
  ["ram32", 7, 135, 32],
  ["ram35", 7, 135, 35],
  ["ap201", 460, 350, 205],
] as const)("volume %s", (id, x, y, z) => {
  const size = bounds(id).getSize(new Vector3()).toArray();
  [x, y, z].forEach((n, i) => expect(size[i]).toBeCloseTo(n, 3));
});
it("poros, kontak RAM dan invariansi setelah 20 siklus", () => {
  const fixed = bounds("heatsink"),
    mid = bounds("center");
  for (let i = 0; i < 20; i++)
    for (const ram of [35, 32]) {
      const r = calculate(preset(p, ram));
      if (!("total" in r) || r.total === undefined) throw Error(r.status);
      model.setFan(assembly(p, r).frontZ);
      expect(model.front.position.z).toBe(ram === 35 ? 101 : 98);
      expect(bounds("front").max.z).toBeCloseTo(r.total);
      expect(bounds("ram" + ram).min.z).toBeCloseTo(-4);
      expect(bounds("front").min.z).toBeCloseTo(bounds("ram" + ram).max.z);
      expect(bounds("heatsink")).toEqual(fixed);
      expect(bounds("center")).toEqual(mid);
    }
});
it("transformasi dan material bebas dari hitungan", () => {
  const result = calculate(preset(p, 35));
  const child = model.sink.getObjectByName("tower-0")!.children[0] as Mesh;
  const mat = child.material;
  const replacement = new MeshBasicMaterial();
  child.material = replacement;
  model.sink.position.z = 200;
  model.housing.side.position.z += 50;
  expect(bounds("heatsink").min.z).toBeCloseTo(200);
  expect(calculate(preset(p, 35))).toEqual(result);
  child.material = mat;
  replacement.dispose();
  model.sink.position.z = 0;
  model.housing.side.position.z -= 50;
});
it.each([
  { outer: 68 },
  { inner: 0 },
  { segments: 1 },
  { thickness: -1 },
  { pitch: NaN },
  { tipChord: 100 },
])("menolak %o", (v) => expect(() => fanBlade(v)).toThrow(RangeError));
it.each([12, 22])(
  "bilah terpisah dari rangka dan sektor tetangga (%i)",
  (segments) => {
    const g = fanBlade({ segments }),
      pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getY(i), pos.getZ(i));
      expect(r).toBeLessThan(66);
      expect(pos.getX(i)).toBeGreaterThan(-9);
      expect(pos.getX(i)).toBeLessThan(12);
      const t = (r - 19) / 46;
      expect(
        Math.abs(Math.atan2(pos.getZ(i), pos.getY(i)) - 0.51 * t * t),
      ).toBeLessThan(Math.PI / 9);
    }
    g.dispose();
  },
);
