import { shots, type ShotId } from "../scene/inspection";
import dynamic from "next/dynamic";
import { Component, useState, useRef, useEffect, type ReactNode } from "react";
import type { Profile } from "../data/profile";
import { mm, type Result } from "../domain/clearance";
import { Icon } from "./Icon";
const Scene = dynamic(() => import("../scene/Scene"), {
  ssr: false,
  loading: () => <div className="loading">Memuat model 3D…</div>,
});

export type View = {
  p: Profile;
  r: Result;
  height: number;
  detail: boolean;
  guides: boolean;
  source: "asus" | "noctua" | "both";
  reset: number;
};
export type CameraAction =
  "plus" | "minus" | "reset" | "left" | "right" | "up" | "down";
class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export default function Viewer(
  props: View & {
    setDetail: (v: boolean) => void;
    setGuides: (v: boolean) => void;
    setSource: (v: View["source"]) => void;
  },
) {
  const { detail, setDetail, guides, setGuides, source, setSource, r, p } =
    props;
  const actionRef = useRef<(a: CameraAction) => void>(() => {});
  const [cameraView, choose] = useState<{ shot: ShotId; reset: number }>({
    shot: "assembly",
    reset: 0,
  });
  const shot =
    detail || cameraView.reset !== props.reset ? "assembly" : cameraView.shot;
  const selectShot = (shot: ShotId) => {
    choose({ shot, reset: props.reset });
    setDetail(false);
  };
  const [lost, setLost] = useState(false);
  const [rotate, setRotate] = useState<number | null>(null);
  const [studioReset, setStudioReset] = useState<number | null>(null);
  const studio = studioReset === props.reset && !detail;
  const viewerRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === viewerRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const rotating = rotate === props.reset;
  const fallback = (
    <div className="poster">
      <svg viewBox="0 0 320 190" aria-label="Skema panel dan kipas" role="img">
        <path fill="#666" d="M48 54H110V160H48ZM135 54H197V160H135Z" />
        <path
          stroke="#222"
          strokeWidth="100"
          strokeDasharray="2 6"
          d="M120 55V160"
        />
        <rect
          x="208"
          y={52 - r.lift * 4}
          width="32"
          height="110"
          fill={r.lift ? "#ff4d50" : "#ff6a2a"}
        />
        <path stroke="white" d="M20 48H300" />
        <text x="20" y="32" fill="white">
          Panel samping
        </text>
      </svg>
      WebGL tidak tersedia · Skema ilustratif
    </div>
  );
  return (
    <div
      ref={viewerRef}
      className={"viewer" + (studio ? " studio" : "") + (rotating ? " rotate" : "")}
      aria-label="Model pendingin CPU"
      role="region"
    >
      <div className="tools">
        <div className="seg">
          {[false, true].map((d) => (
            <button
              key={String(d)}
              aria-pressed={detail === d && shot === "assembly"}
              onClick={() => {
                if(d) setStudioReset(null);
                selectShot("assembly");
                setDetail(d);
              }}
            >
              <Icon name={d ? "focus" : "cube"} />
              {d ? "Detail celah" : "Rakitan"}
            </button>
          ))}
        </div>
        {!studio && <button
          className="measure"
          aria-pressed={!studio && guides && shot === "assembly"}
          onClick={() => {
            if (shot !== "assembly") {
              selectShot("assembly");
              setGuides(true);
            } else setGuides(!guides);
          }}
        >
          <Icon name="ruler" />
          Ukuran
          <i />
        </button>}
      </div>
      {!lost && <div className="seg modes" role="group" aria-label="Mode pencahayaan">
        <button aria-pressed={!studio} onClick={() => setStudioReset(null)}>Inspeksi</button>
        <button aria-pressed={studio} onClick={() => {setDetail(false);setStudioReset(props.reset)}}>Studio</button>
        {studio && typeof document!=="undefined" && document.fullscreenEnabled && <button onClick={() => {
          const result=fullscreen?document.exitFullscreen():viewerRef.current?.requestFullscreen();
          void result?.catch(()=>setFullscreen(false));
        }}>{fullscreen?"Keluar layar penuh":"Layar penuh"}</button>}
      </div>}
      <div
        className="viewport"
        tabIndex={0}
        aria-label="Gunakan tombol panah untuk memutar model, plus dan minus untuk zoom"
        onKeyDown={(e) => {
          const keys: Record<string, CameraAction> = {
            ArrowLeft: "left",
            ArrowRight: "right",
            ArrowUp: "up",
            ArrowDown: "down",
            "+": "plus",
            "=": "plus",
            "-": "minus",
          };
          if (keys[e.key]) {
            e.preventDefault();
            actionRef.current(keys[e.key]);
          }
        }}
      >
        {lost ? (
          fallback
        ) : (
          <Boundary fallback={fallback}>
            <Scene
              shot={shot}
              studio={studio}
              {...props}
              guides={guides && !studio}
              actionRef={actionRef}
              fail={() => setLost(true)}
            />
          </Boundary>
        )}
      </div>
      {!detail && !lost && (
        <select
          className="shot"
          aria-label="Sudut inspeksi"
          value={shot}
          onChange={(e) => selectShot(e.target.value as ShotId)}
        >
          {Object.entries(shots).map(([id, v]) => (
            <option key={id} value={id}>
              {v.label}
            </option>
          ))}
        </select>
      )}{" "}
      {!studio && guides && shot === "assembly" && (
        <div className="sources">
          <select
            aria-label="Batas panel yang ditampilkan"
            value={source}
            onChange={(e) => setSource(e.target.value as View["source"])}
          >
            <option value="both">Kedua batas</option>
            <option value="asus">ASUS</option>
            <option value="noctua">Noctua</option>
          </select>
          {detail && (
            <div className="inset">
              <strong>Detail diperbesar</strong>
              {(["asus", "noctua"] as const).map(
                (k) =>
                  source !== (k === "asus" ? "noctua" : "asus") && (
                    <div key={k}>
                      {k === "asus" ? "ASUS" : "Noctua"}{" "}
                      {mm(p[`ap201.cooler_limit_${k}`].value)}{" "}
                      <b className={r[k].gap < 0 ? "negative" : ""}>
                        {mm(r[k].gap, true)}
                      </b>
                    </div>
                  ),
              )}
            </div>
          )}
        </div>
      )}
      <div className="viewBottom">
        <span>
          <Icon name="orbit" />
          Seret untuk memutar <em /> Gulir untuk zoom
        </span>
        <button
          className="mobileOrbit"
          aria-pressed={rotating}
          onClick={() => setRotate(rotating ? null : props.reset)}
        >
          <Icon name="orbit" />
          {rotating ? "Selesai" : "Putar"}
        </button>
        <div className="seg">
          {(["minus", "plus", "reset"] as const).map((a, i) => (
            <button
              aria-label={["Perkecil", "Perbesar", "Atur ulang kamera"][i]}
              key={a}
              onClick={() => {
                if (a === "reset") selectShot("assembly");
                actionRef.current(a);
              }}
            >
              <Icon name={a} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
