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
    const update = () => {
      const main = element.getBoundingClientRect();
      const middle = innerHeight * 0.52;
      const candidates = slots
        .map((slot) => ({ slot, rect: slot.getBoundingClientRect() }))
        .filter(({ rect }) => rect.bottom > 80 && rect.top < innerHeight)
        .sort(
          (a, b) =>
            Math.abs(a.rect.top + a.rect.height / 2 - middle) -
            Math.abs(b.rect.top + b.rect.height / 2 - middle),
        );
      const match = candidates[0];
      if (!match) {
        setBox(undefined);
        return;
      }
      const { id } = match.slot;
      const next = {
        id,
        top: Math.round(match.rect.top - main.top),
        left: Math.round(match.rect.left - main.left),
        width: Math.round(match.rect.width),
        height: Math.round(match.rect.height),
      };
      const same = (old: Bounds | undefined) =>
        old &&
        Object.keys(next).every(
          (k) => old[k as keyof Bounds] === next[k as keyof Bounds],
        );
      setBox((old) => (same(old) ? old : next));
      setLast((old) => (same(old) ? old : next));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    slots.forEach((slot) => observer.observe(slot));
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    const timer = setTimeout(schedule, 220);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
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
        source="both"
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
