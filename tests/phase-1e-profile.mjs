import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const origin = process.env.CLEARANCE_URL || "http://127.0.0.1:3260";
const stage = process.env.QA_STAGE || "before";
const folder = "docs/qa/phase-1e/performance";
mkdirSync(folder, { recursive: true });
const scenarios = ["slow","fast","reverse","exploded","collision","ram","idle"];
const quantile=(values,q)=>values.length?[...values].sort((a,b)=>a-b)[Math.ceil(values.length*q)-1]??null:null;
for (const software of [false,true]) {
 const browser=await chromium.launch({channel:"chrome",args:software?["--use-angle=swiftshader","--enable-unsafe-swiftshader"]:["--enable-gpu"]});
 const rows=[];
 try{
  for(const [width,height] of [[1440,900],[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390,deviceScaleFactor:1});
   await page.addInitScript(()=>{
    window.samples={raf:[],render:[],scroll:[],long:[],lcp:0,cls:0};
    const s=window.samples;
    function tick(t){s.raf.push(t);requestAnimationFrame(tick)}
    requestAnimationFrame(tick);
    addEventListener("scroll",()=>s.scroll.push(performance.now()),{passive:true});
    const render=WebGL2RenderingContext.prototype.drawElements;
    let last=-1;
    WebGL2RenderingContext.prototype.drawElements=function(...args){
     if(last!==s.raf.length){last=s.raf.length;s.render.push(performance.now())}
     return render.apply(this,args);
    };
    for(const [type,fn] of [["longtask",e=>s.long.push(e.duration)],["largest-contentful-paint",e=>s.lcp=e.startTime],["layout-shift",e=>{if(!e.hadRecentInput)s.cls+=e.value}]])
     new PerformanceObserver(list=>list.getEntries().forEach(fn)).observe({type,buffered:true});
   });
   const cdp=await page.context().newCDPSession(page);
   await cdp.send("Performance.enable");
   await page.goto(origin+"/?profile=1");
   await page.locator(".landing-live[data-ready=true] canvas[data-stats]").waitFor({timeout:45000});
   await page.waitForTimeout(500);
   const initial=await page.evaluate(()=>{
    const c=document.querySelector("canvas"),gl=c.getContext("webgl2"),ext=gl.getExtension("WEBGL_debug_renderer_info");
    return {lcp:window.samples.lcp,cls:window.samples.cls,first:performance.getEntriesByName("clearance.first-frame")[0]?.startTime,driver:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):"unknown"};
   });
   const refresh=await page.evaluate(()=>window.samples.raf.slice(-31).slice(1).map((t,i)=>t-window.samples.raf.slice(-31)[i]));
   const refreshMs=quantile(refresh,.5);
   for(const scenario of scenarios)for(let trial=1;trial<=3;trial++){
    const target=scenario==="collision"?"#collision-model":scenario==="exploded"?"#anatomy-model":scenario==="ram"?"#cara-kerja":"#hero";
    await page.locator(target).evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await page.waitForTimeout(400);
    const before=await cdp.send("Performance.getMetrics");
    await page.evaluate(()=>{for(const key of ["raf","render","scroll","long"])window.samples[key].length=0});
    const inputs=[];
    const started=Date.now();
    for(let i=0;i<14;i++){
     if(scenario==="ram"&&i%4===0){
      await page.locator("#cara-kerja .ram-choice button").nth(i%8===0?1:0).click();
      inputs.push(Date.now()-started);
     }else if(!["idle","ram"].includes(scenario)){
      const delta=scenario==="fast"?220:scenario==="reverse"?(i<7?100:-100):scenario==="slow"?28:i<7?24:-24;
      await page.mouse.wheel(0,delta);inputs.push(Date.now()-started);
     }
     await page.waitForTimeout(Math.max(0,started+(i+1)*100-Date.now()));
    }
    const raw=await page.evaluate(()=>({samples:window.samples,stats:JSON.parse(document.querySelector("canvas")?.dataset.stats??"null")}));
    const after=await cdp.send("Performance.getMetrics");
    const cost={};
    for(const name of ["ScriptDuration","LayoutDuration","RecalcStyleDuration","TaskDuration"]){
     const get=e=>e.metrics.find(m=>m.name===name)?.value??0;
     cost[name]=(get(after)-get(before))*1000;
    }
    const frames=raw.samples.render,interval=frames.slice(1).map((t,i)=>t-frames[i]);
    const median=quantile(interval,.5);
    rows.push({width,height,scenario,trial,initial,refreshMs,inputs,raf:raw.samples.raf.length,scroll:raw.samples.scroll.length,frames:frames.length,fps:median?1000/median:null,p95:quantile(interval,.95),p99:quantile(interval,.99),droppedFrameEstimate:refreshMs?interval.reduce((n,ms)=>n+Math.max(0,Math.round(ms/refreshMs)-1),0):null,longTasks:raw.samples.long,cost,stats:raw.stats&&{calls:raw.stats.calls,triangles:raw.stats.triangles,geometries:raw.stats.geometries,textures:raw.stats.textures}});
   }
   if(!software&&width!==1366){
    const out="docs/qa/phase-1e/"+stage;
    mkdirSync(out,{recursive:true});
    await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(650);
    await page.screenshot({path:out+"/hero-"+width+".png"});
    await page.locator("#collision-model").scrollIntoViewIfNeeded();await page.waitForTimeout(450);
    await page.screenshot({path:out+"/collision-"+width+".png"});
   }
   await page.close();
   writeFileSync(folder+"/"+stage+"-"+(software?"swiftshader":"gpu")+".json",JSON.stringify(rows,null,2));
  }
 }finally{await browser.close()}
}
