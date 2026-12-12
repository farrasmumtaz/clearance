import {useFrame,useThree} from "@react-three/fiber";
import {useLayoutEffect,useMemo} from "react";
import {OrthographicCamera,Vector3} from "three";
import {easeWindow,type Story} from "../motion/choreography";
import {shots} from "./inspection";

export function StoryCamera({story,detail}:{story:Story;detail:boolean}){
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
    eye.set(365-190*spread,237+42*spread,810).lerp(scratch.set(535,195,560),focus);
    span=560+(desktop?240:156)*spread;
    span+=(310-span)*focus;
   }else{
    const settle=easeWindow(t,.06,.9);
    target.add(scratch.set(-70,0,60).multiplyScalar(1-settle));
    eye.set(320+135*settle,225,830);
    span=690-120*settle;
   }
  }else if(detail){
   target.set(58.5,163,0);
   eye.set(0,0,660);
   span=125+30*(1-easeWindow(t,0,.38));
  }else{
   const close=easeWindow(t,.03,.72);
   target.set(8+37*close,79+12*close,0);
   eye.set(560,290-120*close,530);
   span=desktop?400-89*close:445-53*close;
  }
  camera.position.copy(target).add(eye);
  camera.lookAt(target);
  camera.zoom=Math.min(size.width/span,size.height/(span*.88));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
 },-2);
 return null;
}
