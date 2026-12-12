import {chromium} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
try {
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'});
  await page.goto(process.env.CLEARANCE_URL + "/configurator");
  const button=name=>page.getByRole('button',{name,exact:true});
  await button('Studio').click();
  await page.locator('canvas[data-environment-ms]').waitFor();
  await page.waitForTimeout(600);
  const folder='docs/qa/phase-1b/after/';
  await page.screenshot({path:folder+(width===390?'mobile-studio':'desktop-studio')+'.png',fullPage:true});
  if(width===1440){
   await button('Layar penuh').click();
   await button('Keluar layar penuh').waitFor();
   await page.waitForTimeout(400);
   await page.screenshot({path:folder+'fullscreen.png'});
   await button('Keluar layar penuh').click();
  }
  await page.close();
 }
} finally {await browser.close();}
