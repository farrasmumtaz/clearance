import {StoryCamera} from "./StoryCamera";
import type {Story} from "../motion/choreography";
import { Lighting } from "./Lighting";
import { GroundShadow } from "./GroundShadow";
import { SRGBColorSpace } from "three";
import { shots, type ShotId } from "./inspection";
import { Probe } from "./Probe";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  useLayoutEffect,
  useState,
  useRef,
  type ComponentRef,
  type RefObject,
} from "react";
import { OrthographicCamera, Vector3, Spherical } from "three";
import { Hardware } from "./Hardware";
import { assembly } from "./assembly";
import { mm } from "../domain/clearance";
import type { View, CameraAction } from "../components/Viewer";
type Props = View & {
  studio: boolean;
  shot: ShotId;
  actionRef: RefObject<(a: CameraAction) => void>;
  fail: () => void;
  onReady?: () => void;
  allowOrbit?: boolean;
  frameKey?: string;
  story?: Story;
};

function Rig({
  shot,
  detail,
  reset,
  r,
  p,
  actionRef,
  fail,
  allowOrbit = true,
}: Props) {
  const orbit = useRef<ComponentRef<typeof OrbitControls>>(null!);
  const { size, invalidate, gl } = useThree();
  const { x, z } = assembly(p, r);
  const hit = r.lift > 0;
  useLayoutEffect(() => {
    const el = gl.domElement;
    el.addEventListener("webglcontextlost", fail);
    return () => el.removeEventListener("webglcontextlost", fail);
  }, [gl, fail]);
  useLayoutEffect(() => {
    const camera = orbit.current.object;
    if (!(camera instanceof OrthographicCamera)) return;
    const controls = orbit.current;
    const view = shots[shot];
    const zoom =
      shot !== "assembly"
        ? Math.min(
            size.width / (view.size * 1.18),
            size.height / (view.size * 1.09),
          )
        : Math.min(
            size.width /
              (detail
                ? 125
                : size.width < 600
                  ? hit
                    ? 425
                    : 445
                  : hit
                    ? 360
                    : 400),
            size.height / (detail ? 104 : hit ? 330 : 370),
          );
    function home() {
      controls.target.set(
        detail ? x - 5 : size.width < 600 ? -15 : hit ? 14 : 0,
        detail ? z - 5 : hit ? 85 : 78,
        0,
      );
      camera.position
        .copy(controls.target)
        .add(detail ? new Vector3(0, 0, 660) : new Vector3(560, 320, 530));
      if (shot !== "assembly") {
        controls.target.set(...view.target);
        camera.position.copy(controls.target).add(new Vector3(...view.eye));
      }
      camera.zoom = zoom;
    }
    home();
    const refresh = () => {
      camera.updateProjectionMatrix();
      controls.update();
      invalidate();
    };
    refresh();
    actionRef.current = (a) => {
      if (a === "reset") home();
      else if (a === "plus" || a === "minus")
        camera.zoom = Math.max(
          zoom * 0.35,
          Math.min(zoom * 5, camera.zoom * (a === "plus" ? 1.25 : 0.8)),
        );
      else {
        const s = new Spherical().setFromVector3(
          camera.position.clone().sub(controls.target),
        );
        s.theta += a === "left" ? -0.18 : a === "right" ? 0.18 : 0;
        s.phi += a === "up" ? -0.16 : a === "down" ? 0.16 : 0;
        camera.position.setFromSpherical(s.makeSafe()).add(controls.target);
      }
      refresh();
    };
  }, [
    detail,
    shot,
    hit,
    reset,
    x,
    z,
    actionRef,
    size.width,
    size.height,
    invalidate,
  ]);
  return (
    <OrbitControls
      enabled={allowOrbit}
      ref={orbit}
      enablePan={false}
      enableDamping={false}
      minZoom={0.25}
      maxZoom={60}
    />
  );
}
function Projection({
  overlay,
}: {
  overlay: RefObject<HTMLDivElement | null>;
}) {
  const point = new Vector3();
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    overlay.current
      ?.querySelectorAll<HTMLElement>("[data-point]")
      .forEach((el) => {
        point
          .fromArray(el.dataset.point!.split(",").map(Number))
          .project(camera);
        el.style.transform =
          "translate(" +
          Math.round(((1 + point.x) * size.width) / 2) +
          "px," +
          Math.round(((1 - point.y) * size.height) / 2) +
          "px)";
      });
  });
  return null;
}
function Guides({ r, p, height, detail, source, allowOrbit }: View & { allowOrbit?:boolean }) {
  const { x, z, width, limits } = assembly(p, r);
  const key = source === "noctua" ? "noctua" : "asus";
  return detail ? (
    <>
      <div data-point={[x, r.total, 0]}>
        <div className={"marker low " + (r[key].gap < 0 ? "hit" : "")}>
          <span>Kipas &middot; {mm(r.total)}</span>
        </div>
      </div>
      <div data-point={[x - 14, limits[key], 0]}>
        <div className="marker left">
          <span>{allowOrbit === false ? "Batas" : "Panel"} {key === "asus" ? "ASUS" : "Noctua"}</span>
        </div>
      </div>
    </>
  ) : (
    <>
      <div data-point={[-45, z, width * 0.31]}>
        <div className="marker left">
          <span>
            {mm(z)}
            <small>Tinggi sirip</small>
          </span>
        </div>
      </div>
      <div data-point={[x, r.total, 0]}>
        <div className={"marker " + (r.lift ? "hit" : "")}>
          <span>
            Kipas depan
            <small>{r.lift ? mm(r.lift, true) : "Posisi awal"}</small>
          </span>
        </div>
      </div>
      <div data-point={[x, height - 4, 54]}>
        <div className="marker low">
          <span>RAM {mm(height)}</span>
        </div>
      </div>
    </>
  );
}
export default function Scene(props: Props) {
  const overlay = useRef<HTMLDivElement>(null);
  const annotations = useRef<SVGSVGElement>(null);
  const [supported] = useState(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  });
  if (!supported) return <Lost fail={props.fail} />;
  return (
    <>
      <Canvas
        orthographic

        frameloop="demand"
        dpr={[1, innerWidth < 720 ? 1.15 : 1.5]}
        gl={{ antialias: true, alpha: true, outputColorSpace: SRGBColorSpace }}
        camera={{ near: 1, far: 2400, position: [490, 390, 585] }}
      >
        <Lighting studio={props.studio} shot={props.shot} />
        {props.studio && <GroundShadow shot={props.shot} />}
        {location.search.includes("profile=1") && <Probe />}
        <Rig {...props} />
        {props.story && <StoryCamera story={props.story} detail={props.detail} />}
        {props.onReady && (
          <AfterFrame
            key={props.frameKey ?? props.shot + String(props.detail)}
            ready={props.onReady}
          />
        )}
        <Hardware {...props} annotations={annotations} />
        <Projection overlay={overlay} />
      </Canvas>
      {props.story?.slot==="anatomy-model" && <svg ref={annotations} className="story-annotations" aria-hidden="true">
        {["Casing","Pendingin","Kipas","Memori","Papan"].map((label,i)=><g key={label} data-label={i} className={i===props.story?.selected?"selected":""}><path/><g><rect width="92" height="24"/><text x="6" y="16">0{i+1} {label}</text></g></g>)}
      </svg>}
      <div className="absolute inset-0 pointer-events-none" ref={overlay}>
        {props.shot === "assembly" && props.guides && <Guides {...props} />}
      </div>
    </>
  );
}
function Lost({ fail }: { fail: () => void }) {
  useLayoutEffect(fail, [fail]);
  return null;
}

function AfterFrame({ ready }: { ready: () => void }) {
  const reported = useRef(false);
  useFrame(() => {
    if (!reported.current) {
      reported.current = true;
      requestAnimationFrame(ready);
    }
  });
  return null;
}
