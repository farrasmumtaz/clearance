import {useEffect,useMemo,useState,type RefObject} from "react";
import {createMotion,storySlots} from "./choreography";

export function useStory(root:RefObject<HTMLElement|null>){
 const motion=useMemo(()=>createMotion(),[]);
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{
  let cancelled=false;
  let cleanup=()=>{};
  const query=matchMedia("(prefers-reduced-motion: reduce)");
  async function start(){
   if(query.matches){cleanup();setEnabled(false);return}
   const [{gsap},{ScrollTrigger}]=await Promise.all([import("gsap"),import("gsap/ScrollTrigger")]);
   if(cancelled||query.matches||!root.current)return;
   gsap.registerPlugin(ScrollTrigger);
   const scope=root.current;
   const ctx=gsap.context(()=>{
    for(const slot of storySlots){
     const target=scope.querySelector("#"+slot);
     if(!target)continue;
     const proxy={value:0};
     gsap.to(proxy,{value:1,ease:"none",onUpdate:()=>{motion.progress[slot]=proxy.value;motion.emit()},
      scrollTrigger:{trigger:target,start:slot==="hero-model"?"top top+=76":"top 88%",end:slot==="hero-model"?"bottom 24%":"clamp(bottom 22%)",scrub:.28,invalidateOnRefresh:true}});
    }
    if(scrollY<100){
     gsap.timeline().from(".hero-line > span",{yPercent:103,duration:.64,stagger:.085,ease:"power3.out"})
      .from(".hero-copy p,.hero-actions",{y:10,opacity:0,duration:.36,stagger:.08},"-=.28");
    }
    gsap.from("#data .ruler path:last-of-type",{scaleX:.1,transformOrigin:"left",duration:.68,ease:"power2.out",scrollTrigger:{trigger:"#data .ruler",start:"top 90%",once:true}});
    const entries=[
     ["#rakitan .anatomy-heading h2",18],["#cara-kerja .lift-copy h2",22],
     ["#data .ruler",8],["#benturan .collision-copy h2",15],["#simulator h2",20],
    ] as const;
    for(const [selector,y] of entries)gsap.from(selector,{y,opacity:.55,duration:.48,ease:"power2.out",scrollTrigger:{trigger:selector,start:"top 92%",once:true}});
   },scope);
   cleanup=()=>{ctx.revert();for(const slot of storySlots)delete motion.progress[slot];motion.emit()};
   setEnabled(true);
  }
  void start().catch(()=>{cleanup();setEnabled(false)});
  query.addEventListener("change",start);
  return()=>{cancelled=true;query.removeEventListener("change",start);cleanup()};
 },[motion,root]);
 return {motion,enabled};
}
