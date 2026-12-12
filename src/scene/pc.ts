import { assembly } from "./assembly";
import { cooler } from "./hardware/cooler";
import { board, memory } from "./hardware/board";
import { chassis } from "./hardware/chassis";
import { part, materials, Parts, half } from "./hardware/parts";
import { upright, type ShotId } from "./inspection";
import type { Profile } from "../data/profile";
import { preset, calculate } from "../domain/clearance";
export function buildHardware(p: Profile, mobile: boolean) {
  const ref = calculate(preset(p, p["ram32.height"].value));
  if (!("total" in ref) || ref.total === undefined) throw Error(ref.status);
  const pose = assembly(p, ref);
  if (
    pose.d !== 140 ||
    pose.t !== 25 ||
    pose.width !== 150 ||
    pose.depth !== 152 ||
    pose.z !== 168
  )
    throw new RangeError("Profil visual belum didukung");
  const m = materials(),
    root = part("pc");
  const cpu = part("cpu", [0, 0, -2], [44, 44, 4]),
    b = new Parts();
  b.box(m.nickel, [0, 0, 0], [44, 44, 4], 0.6);
  b.mount(cpu);
  const { root: sink, front, clips } = cooler(m, pose, mobile);
  const housing = chassis(m, p);
  const main = board(m, pose.x);
  const modules = [p["ram32.height"], p["ram35.height"]].map((v) =>
    memory(m, p, pose.x, v.value),
  );
  root.add(sink, housing.g, main, cpu, ...modules);
  function show(shot: ShotId, height: number) {
    for(const part of [housing.side, main, sink, front, clips, ...modules]){
      const [x,y,z]=part.userData.assembled as [number,number,number];
      if(part!==front&&part!==clips)part.position.set(x,y,z);
      else {part.position.x=x;part.position.y=y;}
    }
    housing.side.rotation.y=0;
    const full = ["case", "io", "side", "open"].includes(shot);
    root.rotation.x = upright(shot) ? 0 : -half;
    housing.g.visible = full;
    housing.side.visible = shot !== "open";
    main.visible = cpu.visible =
      full || shot === "assembly" || shot === "board";
    sink.visible = shot !== "board" && shot !== "ram";
    modules.forEach((module, i) => {
      module.visible =
        (full || ["assembly", "board", "ram"].includes(shot)) &&
        p[i ? "ram35.height" : "ram32.height"].value === height;
    });
  }
  function setFan(z: number) {
    front.position.z = clips.position.z = z;
  }
  return { root, front, clips, modules, main, cpu, sink, housing, show, setFan };
}
