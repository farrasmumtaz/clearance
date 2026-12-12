import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
// Explicit QA mode only. One submission per requested frame.
export function Probe() {
  const times = useRef<number[]>([]);
  useFrame(({ gl, scene, camera }) => {
    const start = performance.now();
    gl.render(scene, camera);
    const end = performance.now();
    const { render, memory } = gl.info;
    const el = gl.domElement;
    el.dataset.first ??= String(Math.round(end));
    times.current.push(start);
    if (times.current.length > 120) times.current.shift();
    el.dataset.stats = JSON.stringify({
      calls: render.calls,
      triangles: render.triangles,
      ...memory,
      ms: end - start,
      times: times.current,
    });
  }, 1);
  return null;
}
