import {expect,it} from "vitest";
import {explodedPose,easeWindow,layoutLabels,createMotion} from "../../src/motion/choreography";
it("restores assembled state and reaches mechanical offsets in staggered order",()=>{
 expect(explodedPose("anatomy-model",0)).toEqual(explodedPose("anatomy-model",1));
 expect(explodedPose("anatomy-model",.24).cooler).toBe(0);
 expect(explodedPose("anatomy-model",.24).panel).toBeGreaterThan(.9);
 expect(explodedPose("anatomy-model",.68)).toEqual({panel:1,fan:1,cooler:1,ram:1,board:1});
 expect(explodedPose("final-model",1)).toEqual(explodedPose("anatomy-model",0));
});
it("is stateless across alternating forward and reverse progress",()=>{
 const samples=[0,.2,.4,.62,.9,1];
 const forward=samples.map(p=>explodedPose("anatomy-model",p));
 expect(samples.reverse().map(p=>explodedPose("anatomy-model",p)).reverse()).toEqual(forward);
 expect(easeWindow(-1,0,1)).toBe(0);
 expect(easeWindow(2,0,1)).toBe(1);
});
it("separates labels with overlapping anchors and cleans subscribers",()=>{
 const labels=layoutLabels(Array.from({length:5},(_,i)=>({index:i,x:30,y:82})),380,260);
 expect(labels.every((l,i)=>i===0||l.y-labels[i-1].y>=40)).toBe(true);
 const motion=createMotion();
 let frames=0;
 const unsubscribe=motion.subscribe(()=>frames++);
 motion.emit();unsubscribe();motion.emit();
 expect(frames).toBe(1);
});
