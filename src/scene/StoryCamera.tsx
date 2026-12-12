import {useFrame,useThree} from "@react-three/fiber";
import {useLayoutEffect,useMemo} from "react";
import {OrthographicCamera,Vector3} from "three";
import {easeWindow,type Story} from "../motion/choreography";
import {shots} from "./inspection";

export function StoryCamera({story,detail}:{story:Story;detail:boolean}){
 const alternate=useMemo(()=>new URLSearchParams(location.search).get("composition")==="elevated",[]);
 const invalidate=useThree(state=>state.invalidate);
 useLayoutEffect(()=>story.motion.subscribe(invalidate),[story.motion,invalidate]);
 const vectors=useMemo(()=>({target:new Vector3(),eye:new Vector3(),scratch:new Vector3()}),[]);
 useFrame(({camera,size})=>{
  if(!(camera instanceof OrthographicCamera))return;
  const t=story.motion.progress[story.slot]??0;
  const desktop=size.width>=560;
  const {target,eye,scratch}=vectors;
  let span=400;
  if(story.slot==="hero-model"||story.slot==="anatomy-model"||story.slot==="final-model"){
   const base=shots[story.slot==="hero-model"&&story.panelOpen?"open":"case"];
   target.set(...base.target);
   eye.set(...base.eye);
   span=base.size;
   if(story.slot==="hero-model"){
    const travel=easeWindow(t,0,1)*(desktop?1:.55);
    eye.lerp(scratch.set(165,190,830),travel);
    span-=33*travel;
   }else if(story.slot==="anatomy-model"){
    const spread=easeWindow(t,0,.57),focus=easeWindow(t,.70,1);
    target.add(scratch.set(-62*spread,18*spread,76*spread)).lerp(scratch.set(20,-8,96),focus);
    eye.set(165+200*Math.sin(Math.PI*spread*.5),190+89*spread,830-20*spread).lerp(scratch.set(535,195,560),focus);
    if (alternate) eye.y += 190 * spread;
    span=527+(desktop?280:216)*spread;
    span+=(310-span)*focus;
   }else{
    const settle=easeWindow(t,.06,.9);
    target.add(scratch.set(-70,0,60).multiplyScalar(1-settle));
    eye.set(320+135*settle,225,830);
    span=690-120*settle;
   }
  }else if(detail){
   const approach=easeWindow(t,0,.38);
   target.set(55,151,0).lerp(scratch.set(58.5,163,0),approach);
   eye.set(96,42,660).lerp(scratch.set(0,0,660),approach);
   span=125+30*(1-easeWindow(t,0,.38));
  }else{
   const close=easeWindow(t,.05,.76);
   target.set(20,96,8).lerp(scratch.set(45,91,0),close);
   eye.set(535,560,-195).lerp(scratch.set(560,170,530),close);
   span=310+(desktop?1:82)*close;
  }
  camera.position.copy(target).add(eye);
  camera.lookAt(target);
  camera.zoom=Math.min(size.width/span,size.height/(span*.88));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
 },-2);
 return null;
}
