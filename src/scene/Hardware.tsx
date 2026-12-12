import {poseAssembly,projectLabels} from "./storyAssembly";
import type {Story} from "../motion/choreography";
import type {RefObject} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as T from "three";
import type { Profile } from "../data/profile";
import type { View } from "../components/Viewer";
import { assembly } from "./assembly";
import { buildHardware } from "./pc";
import { half, dispose } from "./hardware/parts";
import type { ShotId } from "./inspection";
function createLandingHardware(profile: Profile, mobile: boolean) {
  const start = performance.now();
  const hardware = buildHardware(profile, mobile);
  performance.measure("clearance.geometry-and-textures", {
    start,
    end: performance.now(),
  });
  return hardware;
}
export function Hardware({
  p,
  r,
  height,
  source,
  guides,
  detail,
  shot,
  studio,
  allowOrbit, story, annotations,
}: View & { shot: ShotId; studio: boolean; allowOrbit?: boolean; story?:Story; annotations?:RefObject<SVGSVGElement|null> }) {
  const small = useThree(
    (s) => (allowOrbit === false ? window.innerWidth : s.size.width) < 600,
  );
  const hardware = useMemo(
    () =>
      allowOrbit === false
        ? createLandingHardware(p, small)
        : buildHardware(p, small),
    [p, small, allowOrbit],
  );
  const {root,front,show,setFan}=hardware;
  const { x, t, d, limits, frontZ } = assembly(p, r);
  const limit = source === "noctua" ? limits.noctua : limits.asus;
  const overlap = Math.max(
    0,
    r.total - (source === "asus" ? limits.asus : limits.noctua),
  );
  useLayoutEffect(() => () => dispose(root), [root]);
  useLayoutEffect(() => show(shot, height), [show, shot, height]);
  useFrame(({ invalidate,camera,size }, dt) => {
    if(story && (story.slot==="hero-model"||story.slot==="anatomy-model"||story.slot==="final-model")){
      poseAssembly(hardware,story,frontZ,size.width);
      if(story.slot==="anatomy-model")projectLabels(hardware,annotations?.current??null,camera,size.width,size.height,story.selected);
      return;
    }
    if(story)poseAssembly(hardware,story,front.position.z,size.width);
    const v = front.position.z;
    if (v === frontZ) return;
    setFan(
      Math.abs(v - frontZ) < 0.005 ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
        ? frontZ
        : T.MathUtils.damp(v, frontZ, 18, Math.min(dt, 0.08)),
    );
    invalidate();
  });
  return (
    <>
      <primitive object={root} />
      {!studio && shot === "assembly" && (
        <group rotation={[-half, 0, 0]}>
          {overlap > 0 && (
            <mesh position={[x, 0, r.total - overlap / 2]}>
              <boxGeometry
                args={[
                  t + 0.3,
                  Math.sqrt(overlap * (d - overlap)) * 2,
                  overlap,
                ]}
              />
              <meshBasicMaterial toneMapped={false} color="#ff4d50" />
            </mesh>
          )}
          {guides &&
            Object.entries(limits).map(([k, h]) =>
              source === "both" || source === k ? (
                <lineSegments key={k}>
                  <bufferGeometry>
                    <bufferAttribute
                      attach="attributes-position"
                      args={[new Float32Array([x - 95, 0, h, x + 95, 0, h]), 3]}
                    />
                  </bufferGeometry>
                  <lineBasicMaterial
                    color={k === "asus" ? "#ff6a2a" : "#ecedea"}
                    toneMapped={false}
                    depthTest={false}
                    transparent
                  />
                </lineSegments>
              ) : null,
            )}
          {detail && (
            <mesh position={[x, 0, limit + 1.5]}>
              <boxGeometry args={[200, 140, 3]} />
              <meshBasicMaterial color="#adb0b4" transparent opacity={0.25} />
            </mesh>
          )}
        </group>
      )}
    </>
  );
}
