import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
const origin=process.env.CLEARANCE_URL||'http://127.0.0.1:3250';
const dir='docs/qa/phase-1d';
const profileOnly=process.env.MOTION_PROFILE_ONLY==='1';
const shots=[
 ['00-hero','hero-model',-1],['01-panel-reveal','hero-model',.45],
 ['02-exploded-start','anatomy-model',.27],['03-exploded-complete','anatomy-model',.62],
 ['04-cooler-focus','anatomy-model',.78],['05-ram-displacement','lift-model',.47],
 ['06-evidence','data',.4],['07-collision','collision-model',.48],
 ['08-reassembly','final-model',.38],['09-final-cta','final-model',1]
];
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
try{
 for(const [width,height] of [[1440,900],[1366,768],[390,844]]){
  const kind=width===390?'mobile':width===1440?'desktop':'laptop';
  mkdirSync(dir+'/'+kind,{recursive:true});
  const context=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390, ...(!profileOnly&&kind!=='laptop'?{recordVideo:{dir:'test-results/phase-1d-video',size:{width,height}}}:{})});
  const page=await context.newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.qa={long:0,lcp:0,cls:0};
   for(const [type,fn] of [['longtask',()=>window.qa.long++],['largest-contentful-paint',e=>window.qa.lcp=e.startTime],['layout-shift',e=>{if(!e.hadRecentInput)window.qa.cls+=e.value}]])
    new PerformanceObserver(list=>list.getEntries().forEach(fn)).observe({type,buffered:true});
  });
  await page.goto(origin+'/?profile=1');
  await page.locator('.landing-main[data-cinematic=true]').waitFor();
  await page.locator('.landing-live[data-ready=true]').waitFor();
  await page.waitForTimeout(1100);
  const initial=await page.evaluate(()=>({...window.qa}));

  const run=async(kind,duration)=>page.evaluate(async({kind,duration})=>{
    let started=performance.now(),last='',frameTimes=[],calls=0,triangles=0,geometries=0,textures=0;
    const maximum=document.documentElement.scrollHeight-innerHeight;
    while(performance.now()-started<duration){
     const time=await new Promise(requestAnimationFrame);
     const t=Math.min(1,(time-started)/duration);
     scrollTo(0,maximum*(kind==='slow'?t:1-Math.abs(1-(kind==='reverse'?6:2)*t%2)));
     const node=document.querySelector('.landing-live[data-ready=true] canvas[data-stats]');
     if(node&&node.dataset.stats!==last){
      last=node.dataset.stats;
      const stats=JSON.parse(last);
      if(frameTimes.length===0||frameTimes.at(-1)!==stats.times.at(-1))frameTimes.push(stats.times.at(-1));
      calls=Math.max(calls,stats.calls);triangles=Math.max(triangles,stats.triangles);
      geometries=Math.max(geometries,stats.geometries);textures=Math.max(textures,stats.textures);
     }
    }
    const frames=frameTimes.slice(1).map((v,i)=>v-frameTimes[i]).filter(ms=>ms>0&&ms<110).sort((a,b)=>a-b);
    const at=q=>frames[Math.floor((frames.length-1)*q)];
    return {kind,activeFrames:frames.length,median:at(.5),p95:at(.95),p99:at(.99),fps:1000/at(.5),calls,triangles,geometries,textures};
  },{kind,duration});
  const frames=[];
  frames.push(await run('slow',30000));
  frames.push(await run('reverse',width===1440?30000:10000));
  if(!profileOnly&&kind!=='laptop'){
   for(const [name,id,p] of shots){
    await page.evaluate(({id,p})=>{
     const r=document.getElementById(id).getBoundingClientRect();
     const top=r.top+scrollY, start=id==='hero-model'?top-76:top-innerHeight*.88;
     const end=Math.min(document.documentElement.scrollHeight-innerHeight,top+r.height-innerHeight*.22);
     scrollTo(0,p<0?0:start+(end-start)*p);
    },{id,p});
    await page.waitForTimeout(550);
    await page.screenshot({path:dir+'/'+kind+'/'+name+'.png'});
   }
  }
  await page.locator('#cara-kerja').getByRole('button',{name:'35 mm',exact:true}).click();
  await page.waitForTimeout(900);
  await page.locator('#cara-kerja').getByRole('button',{name:'32 mm',exact:true}).click();
  await page.locator('#benturan').getByRole('button',{name:'Coba RAM 32 mm'}).click();
  await page.waitForTimeout(900);
  await page.locator('.parts-list button').nth(2).click();
  await page.waitForTimeout(600);
  frames.push(await run('interactive-tour',10000));
  const metrics=await page.evaluate(()=>{
   const c=document.querySelector('canvas'),gl=c.getContext('webgl2'),e=gl.getExtension('WEBGL_debug_renderer_info');
   return {long:window.qa.long,scrollShiftSum:window.qa.cls,first:performance.getEntriesByName('clearance.first-frame')[0]?.startTime,driver:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'unknown'};
  });
  const video=page.video();
  await context.close();
  if(video)await video.saveAs(dir+'/'+kind+'-walkthrough.webm');
  writeFileSync(dir+'/'+kind+'.json',JSON.stringify({width,height,frames,metrics:{...metrics,lcp:initial.lcp,cls:initial.cls},errors},null,2));
  console.log(kind,metrics,frames,errors);
  if(errors.length)process.exitCode=1;
 }
}finally{await browser.close()}
