import { bodyCenter } from "./hardware/chassis";
import type { XYZ } from "./hardware/parts";
type Shot = { label: string; target: XYZ; eye: XYZ; size: number };
function shot(label: string, target: XYZ, eye: XYZ, size: number): Shot {
  return { label, target, eye, size };
}
export const shots = {
  assembly: shot("Rakitan CPU", [0, 78, 0], [560, 320, 530], 370),
  case: shot("Casing utuh", bodyCenter, [445, 245, 820], 585),
  io: shot("Port dan kisi", [328, 77, 68.5], [820, 70, 145], 187),
  side: shot("Tampak samping", bodyCenter, [0, 0, 880], 490),
  open: shot("Panel terbuka", bodyCenter, [340, 195, 820], 560),
  cooler: shot("Pendingin CPU", [0, 84, 0], [470, 310, 560], 295),
  pipes: shot("Sirip dan pipa", [0, 129, 0], [260, 640, 360], 271),
  base: shot("Dasar pendingin", [-6, 28, 0], [120, -115, 670], 164),
  fan: shot("Kipas depan", [63.5, 98, 0], [770, 96, 202], 202),
  ram: shot("Modul RAM", [63.5, 14, 0], [740, 245, 242], 130),
  board: shot("Papan induk", [0, -37, 0], [145, 35, 800], 345),
};
export type ShotId = keyof typeof shots;
export function upright(id: ShotId) {
  return ["case", "io", "side", "open", "board"].includes(id);
}
