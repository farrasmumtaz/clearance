import * as T from "three";
import { part, Parts, half, instances, type XYZ, type Library } from "./parts";
import type { Profile } from "../../data/profile";

function traces() {
  const n = 512,
    bytes = new Uint8Array(n * n * 4).fill(255);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const stripe = (x + Math.max(0, Math.min(92, y - 160))) % 80;
      const ink =
        (stripe < 50 && stripe % 7 === 0) || (x % 125 < 5 && y % 14 < 6);
      const idx = 4 * (x + y * n);
      bytes.fill(ink ? 242 : 127, idx, idx + 3);
    }
  const t = new T.DataTexture(bytes, n, n);
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipMapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
export function board(m: Library, x: number) {
  const g = part("motherboard", [0, -37, -10], [244, 244, 2]),
    b = new Parts();
  const surface = m.pcb.clone();
  surface.color.setHex(0x363a3e);
  surface.map = traces();
  b.box(surface, [0, 0, 0], [244, 244, 2], 0.8);
  b.box(m.steel, [0, 37, 3], [57, 57, 4], 1);
  b.box(m.plastic, [0, 37, 5.5], [52, 52, 1]);
  for (const y of [-2, 76]) b.box(m.anodized, [0, y, 3.5], [44, 7, 5], 1);
  for (const u of [-116, -12, 115])
    for (const v of [-116, 116]) {
      b.disc(m.nickel, [u, v, 1.6], 3.7, 1.2);
      b.disc(m.black, [u, v, 2.3], 1.7, 0.4, "z", 6);
      b.disc(m.gold, [u, v, -4], 3, 6);
    }
  // The slot floor sits at local Z=6, i.e. assembly Z=-4.
  for (let i = 0; i < 4; i++) {
    const u = x + i * 11;
    b.box(m.plastic, [u, 37, 3.5], [8, 141, 5], 0.6);
    for (const s of [-1, 1]) {
      b.box(m.anodized, [u + s * 2.65, 37, 7.8], [3, 135, 3.6]);
      b.box(m.steel, [u, 37 + s * 70, 9], [8, 5, 12], 0.8);
    }
  }
  b.box(m.steel, [-106, 36, 15], [32, 145, 28], 1.5);
  b.box(m.anodized, [-106, 36, 30], [31, 144, 2], 0.6);
  for (const u of [-115, -111, -107, -103, -99])
    b.box(m.plastic, [u, 36, 31.3], [2, 135, 0.6]);
  for (const y of [-20, 3, 26, 49, 72, 95])
    b.box(m.black, [-122, y, 14], [1, 15, 15]);
  b.box(m.anodized, [-75, 37, 7], [23, 120, 12], 1);
  b.box(m.anodized, [-9, 101, 6], [100, 22, 10], 1);
  for (let i = 0; i < 8; i++) {
    b.box(m.steel, [-85 + i * 2.7, 37, 18], [1.4, 119, 10]);
    b.box(m.steel, [-9, 92 + i * 2.5, 16], [99, 1.4, 10]);
  }
  const caps: XYZ[] = [];
  for (let i = 0; i < 11; i++) {
    const v = -14 + i * 10;
    b.box(m.blade, [-56, v, 5], [9, 8, 8], 0.6);
    caps.push([-45, v, 6]);
  }
  instances(
    g,
    new T.CylinderGeometry(3.3, 3.3, 10, 16).rotateX(half),
    m.anodized,
    caps,
  );
  instances(
    g,
    new T.CylinderGeometry(2.9, 2.9, 0.4, 16).rotateX(half),
    m.aluminium,
    caps.map(([x, y]) => [x, y, 11.2]),
  );
  for (const y of [-54, -98]) {
    b.box(m.plastic, [-43, y, 6], [115, 11, 10], 1);
    b.box(m.black, [-43, y, 11.2], [110, 2.5, 0.4]);
    b.box(m.steel, [17, y, 7], [7, 10, 12], 1);
    b.box(m.anodized, [-43, y + 16, 4], [96, 17, 6], 1);
    for (const u of [-86, 0]) b.disc(m.nickel, [u, y + 16, 7.3], 2, 0.7);
  }
  b.box(m.steel, [73, -76, 5], [58, 52, 8], 1);
  for (let i = 0; i < 13; i++)
    b.box(m.anodized, [49 + i * 4, -76, 10], [2.5, 48, 3]);
  b.box(m.plastic, [110, 36, 8], [12, 60, 14], 0.7);
  for (let i = 0; i < 12; i++)
    for (const u of [107.5, 112.5])
      b.box(m.black, [u, 9 + i * 5, 15.1], [3.6, 3.6, 0.25]);
  // SMD decoupling groups and pin headers.
  const chips: XYZ[] = [],
    pads: XYZ[] = [];
  for (let i = 0; i < 24; i++)
    for (const u of [37, 45]) {
      const v = -19 + i * 4.8;
      chips.push([u, v, 1.9]);
      for (const d of [-2.5, 2.5]) pads.push([u + d, v, 1.7]);
    }
  instances(g, new T.BoxGeometry(4, 2, 1.8), m.plastic, chips);
  instances(g, new T.BoxGeometry(1, 2, 1.4), m.aluminium, pads);
  for (let j = 0; j < 4; j++) {
    b.box(m.plastic, [111, -96 + j * 13, 5], [12, 11, 8]);
    b.box(m.anodized, [111, -96 + j * 13, 9.1], [8, 6, 0.2]);
  }
  for (let j = 0; j < 12; j++)
    for (const y of [-116, -112]) b.disc(m.gold, [38 + 3 * j, y, 4], 0.65, 6);
  for (const x of [-41, -12, 17]) b.disc(m.steel, [x, -15, 2], 6, 2);
  b.mount(g);
  return g;
}
export function memory(m: Library, p: Profile, x: number, h: number) {
  const l = p["ram35.length"].value,
    w = p["ram35.width"].value;
  const g = part("ram" + h, [x, 0, -4], [w, l, h]),
    b = new Parts();
  const tall = h === p["ram35.height"].value;
  b.box(m.pcb, [0, 0, (h - 1) / 2], [1.4, l, h - 7]);
  for (const side of [-1, 1]) {
    const len = l / 2 - 1.5;
    b.box(m.pcb, [0, side * (l / 2 - len / 2), 1.5], [1.4, len, 3]);
    const shape = new T.Shape();
    const top = h - 6;
    shape.moveTo(-66, 0);
    shape.lineTo(66, 0);
    shape.lineTo(66, top - 4);
    shape.lineTo(61, top);
    if (tall) {
      shape.lineTo(41, top);
      shape.lineTo(36, top - 2);
      shape.lineTo(-36, top - 2);
      shape.lineTo(-41, top);
    }
    shape.lineTo(-61, top);
    shape.lineTo(-66, top - 4);
    shape.closePath();
    const plate = new T.ExtrudeGeometry(shape, {
      depth: 2.2,
      bevelEnabled: false,
    })
      .rotateX(half)
      .rotateZ(half);
    b.add(tall ? m.anodized : m.steel, plate, [side > 0 ? 0.7 : -2.9, 0, 6]);
    b.box(m.plastic, [side * 3.15, 0, h * 0.6], [0.5, 54, 10], 0.2);
    for (const sign of [-1, 1])
      for (let j = 0; j < 9; j++)
        b.box(
          tall ? m.plastic : m.blade,
          [side * 3.2, sign * (32 + 3.5 * j), h * 0.57],
          [0.6, 1.3, tall ? 17 : 12],
          0,
          [tall ? sign * 0.28 : 0, 0, 0],
        );
    for (let i = 0; i < 4; i++)
      b.box(m.anodized, [side * 3.45, 0, h * 0.6 - 3 + i * 2], [0.1, 48, 0.5]);
  }
  b.box(m.steel, [0, 0, h - (tall ? 3 : 1.5)], [1.4, 118, tall ? 2 : 3], 0.28);
  const pins: XYZ[] = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 64; i++)
      for (const side of [-1, 1]) pins.push([side * 0.73, s * (2.5 + i), 1.6]);
  instances(g, new T.BoxGeometry(0.08, 0.72, 3.2), m.gold, pins);
  b.mount(g);
  return g;
}
