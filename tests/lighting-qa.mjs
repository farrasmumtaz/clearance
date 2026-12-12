import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
const stage=process.env.QA_STAGE,dir='docs/qa/phase-1b/'+stage
mkdirSync(dir,{recursive:true})
const url=process.env.CLEARANCE_URL
for(const gpu of [true,false]){
 const browser=await chromium.launch({channel:'chrome',args:gpu?['--enable-gpu']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url+'/configurator?profile=1')
 const canvas=page.locator('canvas[data-stats]')
 await canvas.waitFor({timeout:45000})
 const read=async()=>JSON.parse(await canvas.getAttribute('data-stats'))
 const button=name=>page.getByRole('button',{name,exact:true})
 const snap=async name=>{await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(400);await page.screenshot({path:dir+'/'+name+'.png',fullPage:true})}
 const desktop=width===1440
 const stats=await read()
 const driver=await canvas.evaluate(el=>{const gl=el.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'})
 const orbit=await page.evaluate(async()=>{
 const area=document.querySelector('.viewport'), c=area.querySelector('canvas')
 const end=performance.now()+30000,frames=[]
 let i=0,last=''
 while(performance.now()<end){
 area.dispatchEvent(new KeyboardEvent('keydown',{key:Math.floor(i++/8)%2?'ArrowLeft':'ArrowRight',bubbles:true}))
 while(performance.now()<end&&c.dataset.stats===last)await new Promise(requestAnimationFrame)
 if(c.dataset.stats!==last){last=c.dataset.stats;frames.push(JSON.parse(last).times.at(-1))}
 }
 const intervals=frames.slice(2).map((v,i)=>v-frames[i+1]).sort((a,b)=>a-b)
 const median=intervals[Math.floor(intervals.length/2)]
 return {frames:frames.length,median,p95:intervals[Math.floor(intervals.length*.95)],fps:1000/median}
 })
 const shot=page.getByLabel('Sudut inspeksi')
 const memory=[]
 for(let i=0;i<5;i++){
 await button('35 mm').click()
 await button('Perbesar').click();await button('Perkecil').click()
 await shot.selectOption('fan');await shot.selectOption('assembly')
 if(stage==='after'){await button('Studio').click();await button('Inspeksi').click()}
 await button('Ulangi').click()
 await page.waitForTimeout(400)
 const {geometries,textures}=await read();memory.push([geometries,textures])
 }
 const report={driver,width,stats,orbit,memory,errors,first:Number(await canvas.getAttribute('data-first')),environmentMs:await canvas.getAttribute('data-environment-ms')}
 writeFileSync(dir+'/'+(gpu?'gpu':'software')+width+'.json',JSON.stringify(report,null,2))
 console.log(stage,width,driver,orbit,errors)
 if(gpu){
 const prefix=desktop?'desktop':'mobile'
 await snap(prefix+'-inspection')
 if(desktop){await button('Ukuran').click();await snap('desktop-clean');await button('Ukuran').click()
 for(const view of ['case','side','open','pipes','base','fan','ram','board','io']){await shot.selectOption(view);await snap(view)}
 await shot.selectOption('assembly');await button('35 mm').click();await button('Detail celah').click();await snap('collision');await button('Ulangi').click()
 }
 if(stage==='after'){await button('Studio').click();await snap(prefix+'-studio');if(desktop){await button('Layar penuh').click();await snap('fullscreen');await button('Keluar layar penuh').click()}}
 }
 if(errors.length)process.exitCode=1
 await page.close()
 }
 }finally{await browser.close()}
}
