import {Vector3,type Camera,type Object3D} from "three";
import {explodedPose,layoutLabels,type Story} from "../motion/choreography";
import type {buildHardware} from "./pc";
type Hardware=ReturnType<typeof buildHardware>;
function place(part:Object3D, x=0,y=0,z=0){
 const [a,b,c]=part.userData.assembled as [number,number,number];
 part.position.set(a+x,b+y,c+z);
}

export function poseAssembly(h:Hardware,story:Story,frontZ:number,width:number){
 const t=story.motion.progress[story.slot]??0;
 const pose=explodedPose(story.slot,t);
 const travel=width>=560?1:.68;
 const {housing,front,main,sink,modules,clips}=h;
 // Cooler carries its fans. Apply only the additional release to its child.
 const coolerDepth=h.sink.userData.dimensions[2] as number;
 const fanDepth=front.userData.dimensions[0] as number;
 const boardWidth=main.userData.dimensions[0] as number;
 place(sink,-48*pose.cooler*travel,63*pose.cooler*travel,coolerDepth*.76*pose.cooler*travel);
 place(main,-boardWidth*.14*pose.board*travel,-24*pose.board*travel,54*pose.board*travel);
 for(const memory of modules)place(memory,94*pose.ram*travel,-85*pose.ram*travel,88*pose.ram*travel);
 const fanTravel=(fanDepth+100)*pose.fan*travel;
 place(front,fanTravel,30*pose.fan*travel,frontZ-front.userData.assembled[2]);
 place(clips,fanTravel,30*pose.fan*travel,frontZ-clips.userData.assembled[2]);
 // Clear the fasteners along the side normal before sliding toward the rear.
 const panelNormal=Math.min(1,pose.panel*2);
 const panelSlide=Math.max(0,pose.panel*2-1);
 place(housing.side,-285*panelSlide*travel,28*panelSlide*travel,Math.max(story.slot==="final-model"&&story.panelOpen?72:0,105*panelNormal*travel));
 housing.side.rotation.y=-1.06*panelSlide;
 if(story.slot==="final-model"&&story.panelOpen){
  housing.side.position.x-=115*(1-panelSlide);
  housing.side.rotation.y-=.64*(1-panelSlide);
 }
 if(story.slot==="hero-model")housing.side.visible=!story.panelOpen;
 else if(story.slot==="anatomy-model")housing.side.visible=t>.10&&t<.85;
 else if(story.slot==="final-model")housing.side.visible=true;
}

const anchors=[
 ["ap201",[155,-117,90]],["heatsink",[-26,45,148]],["front",[12,4,32]],["ram",[0,-28,22]],["motherboard",[-73,-90,5]]
] as const;
const cache = new WeakMap<SVGSVGElement, { hardware: Hardware; point: Vector3; nodes: { group: SVGGElement|null; path: SVGPathElement|null; box: SVGGElement|null; previous: string }[]; objects: (Object3D|undefined)[] }>();
export function projectLabels(h:Hardware,overlay:SVGSVGElement|null,camera:Camera,width:number,height:number,selected:number){
 if(!overlay)return;
 let state=cache.get(overlay);
 if(!state || state.hardware!==h){
  state={hardware:h,point:new Vector3(),objects:anchors.map(([name])=>h.root.getObjectByName(name)),nodes:anchors.map((_,i)=>{
   const group=overlay.querySelector<SVGGElement>('[data-label="'+i+'"]');
   return {group,path:group?.querySelector("path")??null,box:group?.querySelector("g")??null,previous:""};
  })};
  cache.set(overlay,state);
 }
 const {point,objects,nodes}=state;
 const points=anchors.flatMap(([name,local],index)=>{
  const object=name==="ram"?h.modules.find(module=>module.visible):objects[index];
  if(!object?.visible||(width<560&&index!==selected))return [];
  point.set(local[0],local[1],local[2]);
  object.localToWorld(point);point.project(camera);
  if(point.z < -1 ||point.z > 1 || Math.abs(point.x)>1 || Math.abs(point.y)>1)return [];
  return [{index,x:(1+point.x)*width/2,y:(1-point.y)*height/2}];
 });
 const labels=layoutLabels(points,width,height);
 for(let i=0;i<5;i++){
  const node=nodes[i];
  const label=labels.find(v=>v.index===i);
  if(!node.group)continue;
  const signature=label?[label.ax,label.ay,label.x,label.y].map(Math.round).join(","):"hidden";
  if(node.previous===signature)continue;
  node.previous=signature;
  node.group.style.display=label?"":"none";
  if(!label)continue;
  node.path?.setAttribute("d",`M${label.ax} ${label.ay}L${label.x+46} ${label.y}`);
  node.box?.setAttribute("transform",`translate(${label.x},${label.y-12})`);
 }
}
