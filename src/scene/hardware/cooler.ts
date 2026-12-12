import * as T from "three";
import { Parts, part, instances, type XYZ, type Library } from "./parts";
import { fan, fanBlade } from "./fan";
import type { assembly } from "../assembly";
type Pose = ReturnType<typeof assembly>;
function brushed(m: Library) {
  const mat = m.aluminium.clone();
  // The extrusion UVs are in mm, with long tooling marks along the Y axis.
  const data = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) {
    const v =
      195 +
      Math.round(
        19 * Math.sin(1.91 * i) +
          15 * Math.cos(0.47 * i) +
          23 * Math.cos(i * 0.074),
      );
    data.set([v, v, v, 255], 4 * i);
  }
  const map = new T.DataTexture(data, 256, 1);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(0.038, 1);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  mat.roughnessMap = map;
  mat.bumpMap = map;
  mat.bumpScale = 0.009;
  return mat;
}
function sheet(width: number, depth: number, lower: boolean) {
  const w = width / 2,
    h = depth / 2;
  const s = new T.Shape();
  const notch = lower ? 7 : 2;
  s.moveTo(-h + 4, -w);
  for (const [x, y] of [
    [-7, -w],
    [-5, -w + 2],
    [5, -w + 2],
    [7, -w],
    [h - 4, -w],
    [h, -w + 4],
    [h, -w + 12],
    [h - notch, -w + 15],
    [h - notch, w - 15],
    [h, w - 12],
    [h, w - 4],
    [h - 4, w],
    [7, w],
    [5, w - 2],
    [-5, w - 2],
    [-7, w],
    [-h + 4, w],
    [-h, w - 4],
    [-h, 16],
    [-h + 2, 13],
    [-h + 2, -13],
    [-h, -16],
    [-h, -w + 4],
  ])
    s.lineTo(x, y);
  s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: false });
}
export function cooler(m: Library, a: Pose, mobile = false) {
  const root = part("d15g2", [0, 0, 0], [a.depth, a.width, a.z]);
  const sink = part("heatsink"),
    base = part("base", [0, 0, 0], [44.6, 51.6, 14]);
  const b = new Parts();
  b.box(m.nickel, [0, 0, 2], [44.6, 51.6, 4], 0.65);
  b.box(m.aluminium, [0, 0, 11], [44, 51, 4], 1);
  b.box(m.anodized, [0, 0, 15], [15, 84, 4], 1.4);
  for (const y of [-39, 39]) {
    b.disc(m.nickel, [0, y, 8.5], 2.6, 17);
    b.disc(m.steel, [0, y, 19], 5, 4, "z", 24);
    b.disc(m.black, [0, y, 21], 2, 0.2, "z", 6);
    for (let i = 0; i < 6; i++)
      b.add(m.nickel, new T.TorusGeometry(4, 0.57, 5, 14), [
        0,
        y,
        4 + 1.55 * i,
      ]);
  }
  b.mount(base);
  sink.add(base);
  const mid = -7.5,
    brushedMetal = brushed(m);
  const towers = [
    [-76, mid - a.t / 2],
    [mid + a.t / 2, a.x - a.t / 2],
  ];
  for (const [index, [left, right]] of towers.entries()) {
    const depth = right - left,
      c = (left + right) / 2;
    const stack = part("tower-" + index, [c, 0, 0]);
    for (const lower of [true, false]) {
      const n = lower ? 12 : 46;
      const offsets = Array.from({ length: n }, (_, i): XYZ => [
        0,
        0,
        35.5 + (i + (lower ? 0 : 12)) * 2.25,
      ]);
      const layers = instances(
        stack,
        sheet(a.width, depth, lower),
        brushedMetal,
        offsets,
      );
      offsets.forEach(([, , z], i) =>
        layers.setColorAt(
          i,
          new T.Color().setScalar(z > 163 ? 1 : 0.42 + 0.32 * (z / 164)),
        ),
      );
    }
    // Folded supporting tabs behind the fin edges.
    for (const sign of [-1, 1])
      for (const x of [-depth / 2 + 7, depth / 2 - 9])
        b.box(m.anodized, [x, sign * 70, 99.8], [3, 0.55, 128.5]);
    for (const sign of [-1, 1])
      for (let i = 0; i < 9; i++) {
        b.box(
          m.anodized,
          [sign * (depth / 2 - 5), -56 + i * 14, 164.29],
          [1.2, 8, 0.17],
        );
      }
    for (const x of [-4, -2, 0, 2, 4])
      b.box(m.anodized, [x, 0, 164.3], [0.55, 139, 0.18]);
    b.mount(stack);
    sink.add(stack);
  }
  const network = part("heat-pipes");
  for (let i = 0; i < 8; i++) {
    const row = i - 3.5,
      y = row * 6.35,
      end = row * 16;
    const rear = i % 2 ? -58 : -40,
      front = i % 2 ? 36 : 24;
    // Each pipe crosses the contact plate and rises continuously into both towers.
    const pts: XYZ[] = [
      [rear, end, 165],
      [rear, end, 48],
      [rear, end, 33],
      [rear, end * 0.86, 21],
      [rear * 0.76, end * 0.62, 11],
      [-20, y, 6.5],
      [0, y, 6.5],
      [11, y, 6.5],
      [front * 0.83, end * 0.62, 12],
      [front, end * 0.87, 22],
      [front, end, 34],
      [front, end, 48],
      [front, end, 165],
    ];
    b.tube(m.nickel, pts, 3, mobile ? 64 : 96, mobile ? 10 : 16);
    for (const x of [rear, front]) {
      b.disc(m.anodized, [x, end, 164.55], 4.1, 0.6);
      b.disc(m.nickel, [x, end, 165.4], 3.05, 2, "z", 24);
      b.add(
        m.nickel,
        new T.CylinderGeometry(1.55, 3.05, 1.6, 24).rotateX(Math.PI / 2),
        [x, end, 167.2],
      );
    }
  }
  b.mount(network);
  sink.add(network);
  const blade = fanBlade({ segments: mobile ? 12 : 22 });
  const center = fan(m, blade, "center", [mid, 0, a.center]);
  const front = fan(m, blade, "front", [a.x, 0, a.center]);
  for (const housing of [center, front]) {
    for (const s of [-1, 1]) {
      const pts: XYZ[] = [
        [-10, s * 52, 52],
        [-10, s * 61, 50],
        [-13, s * 70, 43],
        [-20, s * 72.7, 30],
        [-22, s * 72.7, 12],
        [-25, s * 72.7, 8],
        [-25, s * 72.7, -8],
        [-22, s * 72.7, -12],
        [-20, s * 72.7, -30],
        [-13, s * 70, -43],
        [-10, s * 61, -50],
        [-10, s * 52, -52],
      ];
      b.tube(m.nickel, pts, 0.72, 48);
    }
    const clips = part(housing.name + "-clips", housing.position.toArray());
    b.mount(clips);
    root.add(clips);
  }
  root.add(sink, center, front);
  return {
    root,
    front,
    center,
    sink,
    clips: root.getObjectByName("front-clips")!,
  };
}
