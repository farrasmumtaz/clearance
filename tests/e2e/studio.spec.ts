import {test,expect} from '@playwright/test';
test.use({channel:'chrome',reducedMotion:'reduce', viewport:{width:1440,height:900}});
test('Studio preserves the assembly, selection and measurement preference',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.CLEARANCE_URL||'http://127.0.0.1:3233')+'/configurator?profile=1');
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const canvas=page.locator('canvas[data-stats]');
  await expect(canvas).toBeVisible({timeout:30000});
  const original=await canvas.elementHandle();
  await button('35 mm').click();
  await expect(page.locator('table')).toContainText('−2,7 mm');
  for (let i=0;i<3;i++){
    await button('Studio').click();
    await expect(page.locator('.marker')).toHaveCount(0);
    await expect(page.getByLabel('Batas panel yang ditampilkan')).toHaveCount(0);
    await expect(button('35 mm')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('table')).toContainText('−2,7 mm');
    await button('Inspeksi').click();
    await expect(page.locator('.marker')).toHaveCount(3);
  }
  expect(await canvas.evaluate((el,old)=>el===old,original)).toBe(true);
  await button('Studio').click();
  await button('Ulangi').click();
  await expect(button('Inspeksi')).toHaveAttribute('aria-pressed','true');
  await expect(button('32 mm')).toHaveAttribute('aria-pressed','true');
  expect(errors).toEqual([]);
});
