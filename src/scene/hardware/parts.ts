import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export type XYZ = [number, number, number];
export const half = Math.PI / 2;
import { materials } from "./materials";
export { materials };
export type Library = ReturnType<typeof materials>;
export function part(id: string, at: XYZ = [0, 0, 0], dimensions?: XYZ) {
  const g = new T.Group();
  g.name = id;
  g.position.set(...at);
  g.userData = { id, assembled: [...at], dimensions };
  return g;
}
export function instances(
  group: T.Group,
  geometry: T.BufferGeometry,
  material: T.Material,
  positions: XYZ[],
  rotations?: XYZ[],
) {
  const batch = new T.InstancedMesh(geometry, material, positions.length);
  const temp = new T.Object3D();
  positions.forEach((pos, i) => {
    temp.position.set(...pos);
    temp.rotation.set(...(rotations?.[i] ?? ([0, 0, 0] as XYZ)));
    temp.updateMatrix();
    batch.setMatrixAt(i, temp.matrix);
  });
  batch.computeBoundingBox();
  batch.computeBoundingSphere();
  group.add(batch);
  return batch;
}
// Merge only rigid details sharing both material and pivot.
export class Parts {
  private buckets = new Map<T.Material, T.BufferGeometry[]>();
  add(
    mat: T.Material,
    geo: T.BufferGeometry,
    at: XYZ = [0, 0, 0],
    angles: XYZ = [0, 0, 0],
  ) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(
      new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)),
    ).translate(...at);
    if (!this.buckets.has(mat)) this.buckets.set(mat, []);
    this.buckets.get(mat)!.push(g);
  }
  box(mat: T.Material, at: XYZ, size: XYZ, r = 0, angles?: XYZ) {
    this.add(
      mat,
      r ? new RoundedBoxGeometry(...size, 1, r) : new T.BoxGeometry(...size),
      at,
      angles,
    );
  }
  disc(
    mat: T.Material,
    at: XYZ,
    r: number,
    h: number,
    axis: "x" | "y" | "z" = "z",
    n = 16,
  ) {
    const g = new T.CylinderGeometry(r, r, h, n);
    if (axis === "x") g.rotateZ(half);
    if (axis === "z") g.rotateX(half);
    this.add(mat, g, at);
  }
  tube(mat: T.Material, pts: XYZ[], r: number, segments = 24, sides = 8) {
    const path = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
    this.add(mat, new T.TubeGeometry(path, segments, r, sides));
  }
  mount(parent: T.Group) {
    for (const [mat, list] of this.buckets) {
      const g = mergeGeometries(list);
      if (!g) throw Error("Geometri tidak seragam");
      const mesh = new T.Mesh(g, mat);
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
    this.buckets.clear();
  }
}
export function dispose(root: T.Group) {
  const resources = new Set<{ dispose: () => void }>();
  root.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) resources.add(obj);
    if (obj instanceof T.Mesh) {
      resources.add(obj.geometry);
      for (const m of [obj.material].flat()) {
        resources.add(m);
        if (m.map) resources.add(m.map);
        if (m.roughnessMap) resources.add(m.roughnessMap);
        if (m.bumpMap) resources.add(m.bumpMap);
      }
    }
  });
  resources.forEach((r) => r.dispose());
}
