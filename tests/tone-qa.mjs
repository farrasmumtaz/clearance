import {chromium} from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 for(const tone of ['agx','aces','neutral']){
  await page.goto(process.env.CLEARANCE_URL+'/configurator?tone='+tone);
  await page.getByRole('button',{name:'Studio',exact:true}).click();
  await page.getByLabel('Sudut inspeksi').selectOption('pipes');
  await page.locator('canvas[data-environment-ms]').waitFor();
  await page.waitForTimeout(850);
  await page.screenshot({path:'docs/qa/phase-1b/after/tone-'+tone+'.png'});
 }
} finally {await browser.close();}
