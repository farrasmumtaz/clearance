import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "../../src/data/profile";
import { calculate, preset } from "../../src/domain/clearance";
import { assembly } from "../../src/scene/assembly";
it("titik terpasang tetap konsisten selama siklus RAM", () => {
  const p = parse(readFileSync("docs/dimensions.csv", "utf8"));
  if ("status" in p) throw Error(p.field);
  const poses = [32, 35, 32].map((h) => {
    const r = calculate(preset(p, h));
    if (!("total" in r) || r.total === undefined) throw Error(r.status);
    const pose = assembly(p, r);
    expect(pose.frontZ + pose.d / 2).toBe(r.total);
    expect(pose.frontZ - pose.d / 2).toBe(h - 4);
    expect(pose.center + pose.d / 2).toBe(168);
    expect(pose.x + pose.t / 2).toBe(pose.depth / 2);
    expect(pose.z).toBe(168);
    return pose;
  });
  expect(poses[1]).toEqual({ ...poses[0], frontZ: poses[0].frontZ + 3 });
  expect(poses[2]).toEqual(poses[0]);
});
