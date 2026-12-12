import {isStorySlot,type Motion} from "../../motion/choreography";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import { calculate, preset } from "../../domain/clearance";
import type { Profile } from "../../data/profile";
import type { CameraAction } from "../Viewer";
import type { ShotId } from "../../scene/inspection";

const Scene = dynamic(() => import("../../scene/Scene"), { ssr: false });
export type Stage = {
  shot: ShotId;
  height: number;
  detail?: boolean;
  source?: "asus" | "noctua";
  guides?: boolean;
  studio: boolean;
};
type Bounds = {
  id: string;
  top: number;
  left: number;
  width: number;
  height: number;
};

export function LiveStage({
  root,
  stages,
  profile, motion, enabled, selected, panelOpen,
}: {
  root: RefObject<HTMLElement | null>;
  stages: Record<string, Stage>;
  profile: Profile;
  motion:Motion; enabled:boolean; selected:number; panelOpen:boolean;
}) {
  const [box, setBox] = useState<Bounds>();
  const [last, setLast] = useState<Bounds>();
  const [ready, setReady] = useState("");
  const [failed, setFailed] = useState(false);
  const action = useRef<(command: CameraAction) => void>(() => {});
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const slots = Array.from(
      element.querySelectorAll<HTMLElement>("[data-stage]"),
    );
    let cached: { bounds: Bounds; documentTop: number }[] = [];
    let dirty = true;
    let evidenceStart = Infinity;
    let evidenceEnd = Infinity;
    let previous: Bounds | undefined;
    let active = false;
    const update = () => {
      frame = 0;
      if (dirty) {
        const main = element.getBoundingClientRect();
        const pageY = scrollY;
        cached = slots.map((slot) => {
          const rect = slot.getBoundingClientRect();
          return {
            documentTop: rect.top + pageY,
            bounds: {
              id: slot.id,
              top: Math.round(rect.top - main.top),
              left: Math.round(rect.left - main.left),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            },
          };
        });
        const evidence = element.querySelector("#data")?.getBoundingClientRect();
        if (evidence) {
          evidenceStart = evidence.top + pageY;
          evidenceEnd = evidence.bottom + pageY;
        }
        dirty = false;
      }
      const middle = scrollY + innerHeight * 0.52;
      let next: Bounds | undefined;
      let distance = Infinity;
      for (const { bounds, documentTop } of cached) {
        if (middle >= evidenceStart && middle < evidenceEnd) break;
        if (documentTop + bounds.height <= scrollY + 80 || documentTop >= scrollY + innerHeight) continue;
        const score = Math.abs(documentTop + bounds.height / 2 - middle);
        if (score < distance) {
          distance = score;
          next = bounds;
        }
      }
      const old = previous;
      if (next && old && next.id === old.id && next.top === old.top &&
          next.left === old.left && next.width === old.width && next.height === old.height) {
        next = old;
      }
      if (next && next !== old) { previous = next; setLast(next); }
      if (Boolean(next) !== active || (next && next !== old)) setBox(next);
      active = Boolean(next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const measure = () => { dirty = true; schedule(); };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    slots.forEach((slot) => observer.observe(slot));
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", measure);
    document.fonts.addEventListener("loadingdone", measure);
    const timer = setTimeout(schedule, 220);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", measure);
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [root]);

  const frame = box ?? last;
  if (!frame || failed) return null;
  const stage = stages[frame.id];
  const result = calculate(preset(profile, stage.height));
  if (!("total" in result) || result.total === undefined) return null;
  const key = frame.id + stage.shot + Boolean(stage.detail);
  return (
    <div
      className="landing-live"
      aria-hidden="true"
      data-active={frame.id}
      data-ready={Boolean(box) && ready === key}
      style={{
        top: 0,
        left: 0,
        transform: `translate3d(${frame.left}px,${frame.top}px,0)`,
        width: frame.width,
        height: frame.height,
      }}
    >
      <Scene
        p={profile}
        r={result}
        height={stage.height}
        detail={Boolean(stage.detail)}
        guides={Boolean(stage.guides)}
        studio={stage.studio}
        shot={stage.shot}
        source={stage.source ?? "both"}
        reset={0}
        allowOrbit={false}
        actionRef={action}
        fail={() => setFailed(true)}
        onReady={() => {
          if (!performance.getEntriesByName("clearance.first-frame").length)
            performance.mark("clearance.first-frame");
          setReady(key);
        }}
        story={enabled && box && isStorySlot(frame.id) ? {motion,slot:frame.id,selected,panelOpen:frame.id==="final-model"?stage.height===35:panelOpen} : undefined}
        frameKey={key}
      />
    </div>
  );
}
