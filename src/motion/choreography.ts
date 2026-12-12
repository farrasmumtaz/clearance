export const storySlots = ["hero-model","anatomy-model","lift-model","collision-model","final-model"] as const;
export type StorySlot = typeof storySlots[number];
export const isStorySlot=(id:string):id is StorySlot=>storySlots.some(slot=>slot===id);

export function easeWindow(value:number,start:number,end:number){
 const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
 return t*t*(3-2*t);
}

export function explodedPose(slot:StorySlot,progress:number){
 if(slot==="hero-model")return {panel:easeWindow(progress,.28,.98),fan:0,cooler:0,ram:0,board:0};
 if(slot!=="anatomy-model"&&slot!=="final-model")return {panel:0,fan:0,cooler:0,ram:0,board:0};
 const t=slot==="final-model"?1-easeWindow(progress,.08,.87):progress;
 const release=slot==="final-model"?1:1-easeWindow(t,.7,1);
 return {
  panel:easeWindow(t,0,.27)*release,
  fan:easeWindow(t,.16,.48)*release,
  cooler:easeWindow(t,.27,.60)*release,
  ram:easeWindow(t,.40,.65)*release,
  board:easeWindow(t,.47,.68)*release
 };
}

export function layoutLabels(points:{x:number;y:number;index:number}[],width:number,height:number){
 const result:{index:number;x:number;y:number;ax:number;ay:number}[]=[];
 for(const side of [-1,1]){
  const items=points.filter(p=>(p.x<width/2?-1:1)===side).sort((a,b)=>a.y-b.y);
  let next=26;
  items.forEach((point,i)=>{
   const y=Math.max(next,Math.min(height-26-(items.length-1-i)*40,point.y));
   result.push({index:point.index,x:side<0?12:width-106,y,ax:point.x,ay:point.y});
   next=y+40;
  });
 }
 return result;
}
export function createMotion(){
 const listeners=new Set<()=>void>();
 const progress:Partial<Record<StorySlot,number>>={};
 return {progress,emit(){listeners.forEach(fn=>fn())},subscribe(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}};
}
export type Motion=ReturnType<typeof createMotion>;
export type Story={motion:Motion; slot:StorySlot; selected:number; panelOpen:boolean};
