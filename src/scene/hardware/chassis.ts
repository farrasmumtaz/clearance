import * as T from "three";
import { part, Parts, half, type XYZ, type Library } from "./parts";
import type { Profile } from "../../data/profile";
export const bodyCenter: XYZ = [98, -48, 68.5];
// Tile of staggered holes. Linear mip levels integrate coverage at distance.
function perforated() {
  const n = 128,
    bytes = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x % 32) - 16,
        v = (y % 32) - 16,
        d = Math.hypot(u, v);
      const coverage = T.MathUtils.smoothstep(d, 10.5, 12);
      const i = 4 * (x + y * n);
      bytes.fill(d > 12 && d < 13 && v > 0 ? 255 : 175, i, i + 3);
      bytes[i + 3] = Math.round(Math.pow(coverage, 0.6) * 255);
    }
  const t = new T.DataTexture(bytes, n, n);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  const material = new T.MeshStandardMaterial({
    color: 0x303134,
    metalness: 0.08,
    roughness: 0.64,
    envMapIntensity: 1.15,
    map: t,
    alphaTest: 0.42,
    side: T.DoubleSide,
    depthWrite: true,
    alphaToCoverage: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <alphatest_fragment>",
      `#ifdef USE_MAP
      vec2 footprint = fwidth(vMapUv);
      float distant = smoothstep(0.055, 0.18, max(footprint.x, footprint.y));
      diffuseColor.rgb *= mix(1.0, 0.73, distant);
      diffuseColor.a = mix(diffuseColor.a, 1.0, distant);
      #endif
      #include <alphatest_fragment>`,
    );
  };
  return material;
}
export function chassis(m: Library, p: Profile) {
  const dims: XYZ = [
    p["ap201.outer_depth"].value,
    p["ap201.outer_height"].value,
    p["ap201.outer_width"].value,
  ];
  const g = part("ap201", bodyCenter, dims),
    b = new Parts(),
    mesh = perforated();
  function panel(
    id: string,
    at: XYZ,
    rot: XYZ,
    w: number,
    h: number,
    strip = 0,
  ) {
    const group = part(id, at, [w, h, 1]);
    group.rotation.set(...rot);
    const plane = new T.PlaneGeometry(w - 8, h - 8 - strip);
    const uv = plane.getAttribute("uv");
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (uv.getX(i) * (w - 8)) / 8.4,
        (uv.getY(i) * (h - 8 - strip)) / 8.4,
      );
    const sheet = new T.Mesh(plane, mesh);
    sheet.renderOrder = 2;
    sheet.position.y = -strip / 2;
    group.add(sheet);
    for (const s of [-1, 1]) {
      b.box(m.steel, [s * (w / 2 - 2), 0, 0], [4, h, 1], 0.48);
      b.box(m.steel, [0, s * (h / 2 - 2), 0], [w - 8, 4, 1], 0.48);
      b.box(m.black, [s * (w / 2 - 2), 0, -1.6], [2.2, h - 2, 2.4], 0.34);
      if (id === "left") b.box(m.anodized, [0, s * (h / 2 - 3), -1.5], [w - 12, 1.4, 2], 0.26);
      for (const a of [-1, 1])
        b.disc(
          m.anodized,
          [s * (w / 2 - 2), a * (h / 2 - 12), 0.35],
          1.35,
          0.3,
        );
    }
    if (strip) {
      b.box(m.black, [0, -strip / 2, -2], [w - 8, h - 8 - strip, 0.6]);
      const y = h / 2 - 4 - strip / 2;
      b.box(m.steel, [0, y, 0], [w - 8, strip, 1], 0.45);
      for (const u of [-33, -18]) {
        b.disc(m.anodized, [u, y, 0.58], 4, 0.15);
        b.disc(m.black, [u, y, 0.69], 2.5, 0.12);
      }
      for (const u of [24, 47]) {
        b.box(m.black, [u, y, 0.57], [16, 6, 0.15]);
        b.box(m.anodized, [u, y + 1, 0.68], [13, 1.4, 0.13]);
      }
      b.box(m.black, [-48, y, 0.6], [10, 4, 0.2], 0.09);
      b.box(m.black, [0, y, 0.56], [14, 14, 0.12], 0.05);
      b.box(m.anodized, [0, y, 0.68], [12, 12, 0.12], 0.05);
      b.add(
        m.aluminium,
        new T.TorusGeometry(3.6, 0.25, 8, 32, 5.15).rotateZ(2.14),
        [0, y, 0.75],
      );
      b.box(m.aluminium, [0, y + 3, 0.86], [0.75, 4, 0.2]);
    }
    b.mount(group);
    g.add(group);
    return group;
  }
  const frame = part("frame");
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) {
      b.box(m.steel, [s * 220, 5, a * 96], [13, 322, 10], 1.2);
      b.box(m.steel, [0, 5 + s * 160, a * 96], [450, 10, 10], 1.2);
      b.box(m.steel, [220 * s, 5 + 160 * a, 0], [12, 10, 186], 1);
      b.box(m.rubber, [s * 190, -169, a * 76], [46, 12, 32], 3);
      for (let i = 0; i < 8; i++) {
        b.disc(m.black, [s * 220, -135 + i * 40, a * 101.1], 2.4, 0.2);
        b.disc(
          m.anodized,
          [s * 220, -135 + i * 40, a * 101.25],
          1.5,
          0.2,
          "z",
          6,
        );
      }
    }
  }
  b.mount(frame);
  g.add(frame);
  // Front returns and power-rail slots support the detachable panels.
  for (const s of [-1, 1]) {
    b.box(m.steel, [219, 5, s * 89], [6, 316, 10], 0.8);
    for (let i = 0; i < 12; i++)
      b.box(m.black, [219, -131 + i * 24, s * 94.2], [4, 13, 0.5]);
  }
  b.mount(frame);
  const tray = part("tray", [-69, 9, -86.5]);
  b.box(m.steel, [0, 0, 0], [302, 290, 2], 0.9);
  for (const y of [-96, 0, 96])
    b.box(m.rubber, [130, y, 1.2], [22, 58, 1], 0.5);
  for (let j = 0; j < 3; j++)
    b.box(m.steel, [0, -100 + j * 100, -8.5], [300, 6, 15], 1);
  b.mount(tray);
  g.add(tray);
  const bracket = part("psu-bracket", [155, 70, -8]);
  for (const s of [-1, 1]) {
    b.box(m.steel, [s * 54, 0, 0], [4, 158, 145], 1);
    b.box(m.steel, [0, 77, s * 70], [108, 4, 6], 0.8);
    for (let j = 0; j < 4; j++)
      b.box(m.black, [s * 53, -74, -45 + j * 30], [6, 5, 15], 0.5);
  }
  b.box(m.anodized, [0, -8, -74], [112, 145, 4], 1);
  b.mount(bracket);
  g.add(bracket);
  const rear = part("rear-mount", [-228, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const y = -54 - i * 23;
    b.box(m.steel, [0, y, 6], [2, 20, 137], 0.8);
    for (let j = 0; j < 13; j++)
      b.box(m.black, [1.1, y, -47 + j * 8], [0.3, 12, 4]);
    b.disc(m.nickel, [1.3, y, 82], 3, 1, "x");
  }
  for (const y of [11, 117])
    for (const z of [-30, 76]) b.disc(m.steel, [0, y, z], 5, 3, "x");
  b.add(m.steel, new T.TorusGeometry(59, 2, 6, 64).rotateY(half), [0, 64, 23]);
  b.mount(rear);
  g.add(rear);
  panel("rear", [-229.5, 5, 0], [0, -half, 0], 203, 330);
  panel("bottom", [0, -162, 0], [half, 0, 0], 451, 201);
  panel("roof", [0, 174.5, 0], [-half, 0, 0], 455, 203);
  panel("front-io", [229, 6, 0], [0, half, 0], 204, 336, 46);
  panel("right", [0, 5, -102], [0, Math.PI, 0], 455, 336);
  const side = panel("left", [0, 5, 102], [0, 0, 0], 455, 336);
  return { g, side };
}
