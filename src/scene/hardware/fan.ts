import * as T from "three";
import { part, Parts, half, instances, type XYZ, type Library } from "./parts";
const defaults = {
  inner: 19,
  outer: 65,
  rootChord: 12,
  tipChord: 37,
  sweep: 0.51,
  pitch: 0.59,
  twist: -0.29,
  camber: 2.4,
  thickness: 1.2,
  segments: 20,
};
export function fanBlade(options: Partial<typeof defaults> = {}) {
  const a = { ...defaults, ...options };
  if (
    !Object.values(a).every(Number.isFinite) ||
    a.inner <= 0 ||
    a.outer <= a.inner ||
    a.outer >= 66 ||
    !Number.isInteger(a.segments) ||
    a.segments < 4 ||
    a.segments > 100 ||
    a.thickness <= 0 ||
    a.rootChord <= 0 ||
    a.tipChord <= 0 ||
    Math.max(a.rootChord / a.inner, a.tipChord / a.outer) >= (Math.PI * 2) / 9
  )
    throw RangeError("Parameter bilah tidak valid");
  const vertices: number[] = [],
    indices: number[] = [];
  const cols = 9,
    layer = (a.segments + 1) * cols;
  const quad = (i: number, j: number, k: number, l: number) =>
    indices.push(i, j, k, i, k, l);
  for (let face = 0; face < 2; face++)
    for (let i = 0; i <= a.segments; i++)
      for (let j = 0; j < cols; j++) {
        const t = i / a.segments,
          u = j / (cols - 1) - 0.5;
        const radius = a.inner + (a.outer - a.inner) * t;
        const chord = a.rootChord + (a.tipChord - a.rootChord) * t;
        const angle = a.sweep * t * t + (chord * u) / radius;
        const x =
          1 +
          Math.sin(a.pitch + a.twist * t) * chord * u +
          a.camber * (1 - 4 * u * u) +
          (face ? -0.5 : 0.5) * a.thickness;
        if (x <= -8 || x >= 12)
          throw RangeError("Bilah keluar dari rumah kipas");
        vertices.push(x, radius * Math.cos(angle), radius * Math.sin(angle));
        const k = i * cols + j;
        if (!face && i && j) {
          quad(k - cols - 1, k - 1, k, k - cols);
          quad(
            layer + k - cols - 1,
            layer + k - cols,
            layer + k,
            layer + k - 1,
          );
        }
      }
  for (let k = 0; k < layer; k++) {
    const edge = (i: number, j: number) => quad(i, i + layer, j + layer, j);
    if (k < cols - 1) edge(k + 1, k);
    if (k >= layer - cols && k < layer - 1) edge(k, k + 1);
    if (k % cols === 0 && k >= cols) edge(k - cols, k);
    if (k % cols === cols - 1 && k >= cols) edge(k, k - cols);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
}
export function fan(m: Library, blade: T.BufferGeometry, id: string, at: XYZ) {
  const g = part(id, at, [25, 140, 140]),
    rotor = part(id + "-rotor");
  const b = new Parts();
  const ring = new T.LatheGeometry(
    [
      [66.4, -10],
      [66.4, 9],
      [67.5, 12.5],
      [69.5, 12.5],
      [70, 12],
      [70, 9],
      [69, 8],
      [69, -8],
      [70, -9],
      [70, -12],
      [69.5, -12.5],
      [67.5, -12.5],
      [66.4, -10],
    ].map((v) => new T.Vector2(...v)),
    96,
  ).rotateZ(-half);
  b.add(m.plastic, ring);
  for (const x of [-9, -5, 0, 5, 9, 11])
    b.add(
      m.anodized,
      new T.TorusGeometry(Math.abs(x) < 9 ? 69 : 69.65, 0.3, 5, 80).rotateY(
        half,
      ),
      [x, 0, 0],
    );
  for (const y of [-1, 1])
    for (const z of [-1, 1]) {
      b.box(m.plastic, [0, y * 52, z * 52], [23, 13, 15], 3, [
        (y * z * Math.PI) / 4,
        0,
        0,
      ]);
      b.disc(m.rubber, [0, y * 52, z * 52], 6, 25, "x");
      b.disc(m.anodized, [12, y * 52, z * 52], 3.3, 1, "x");
      b.disc(m.black, [12.4, y * 52, z * 52], 1.9, 0.2, "x", 6);
      b.box(m.plastic, [-10.5, y * 30, z * 30], [3, 54, 5], 1, [
        (y * z * Math.PI) / 4,
        0,
        0,
      ]);
    }
  b.disc(m.plastic, [-10.8, 0, 0], 20, 3.4, "x", 48);
  b.mount(g);
  b.disc(m.plastic, [1, 0, 0], 20, 19, "x", 64);
  b.disc(m.anodized, [10.7, 0, 0], 18.8, 0.6, "x", 64);
  b.disc(m.plastic, [11.2, 0, 0], 17.9, 0.6, "x", 64);
  for (const r of [6, 10, 14, 17])
    b.add(
      m.blade,
      new T.TorusGeometry(r, 0.19, 4, 48).rotateY(half),
      [11.5, 0, 0],
    );
  b.mount(rotor);
  const turns = Array.from({ length: 9 }, (_, i): XYZ => [
    (i * Math.PI * 2) / 9,
    0,
    0,
  ]);
  const blades = instances(
    rotor,
    blade,
    m.blade,
    turns.map(() => [0, 0, 0]),
    turns,
  );
  // Rotating the AABB of a swept blade overestimates the rotor radius.
  const bounds = new T.Box3(),
    point = new T.Vector3(),
    matrix = new T.Matrix4();
  const pos = blade.getAttribute("position");
  for (let i = 0; i < blades.count; i++) {
    blades.getMatrixAt(i, matrix);
    for (let j = 0; j < pos.count; j++)
      bounds.expandByPoint(
        point.fromBufferAttribute(pos, j).applyMatrix4(matrix),
      );
  }
  blades.boundingBox = bounds;
  g.add(rotor);
  return g;
}
