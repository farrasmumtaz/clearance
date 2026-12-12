import { test, expect } from "@playwright/test";

test.use({ channel:"chrome", reducedMotion:"reduce", viewport:{width:390,height:844} });

test("landing source controls the headline, comparison and fallback boundary",async({page})=>{
 await page.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:function(kind:string,...args:unknown[]){
   return kind.includes("webgl")?null:Reflect.apply(get,this,[kind,...args]);
  }});
 });
 await page.goto(process.env.CLEARANCE_URL||"http://127.0.0.1:3262");
 const section=page.locator("#benturan");
 const source=section.getByRole("group",{name:"Sumber batas aktif"});
 const headline=section.getByRole("heading",{level:2});
 const picture=section.getByRole("img");
 await expect(source.getByRole("button",{name:"Noctua"})).toHaveAttribute("aria-pressed","true");
 await expect(headline).toHaveText("−2,7 MM");
 await expect(picture).toHaveAccessibleName(/Batas Noctua 168,3 mm/);
 await source.getByRole("button",{name:"ASUS"}).click();
 await expect(headline).toHaveText("−1 MM");
 await expect(picture).toHaveAccessibleName(/Batas ASUS 170 mm/);
 await section.getByRole("button",{name:"Coba RAM 32 mm"}).click();
 await expect(headline).toHaveText("+2 MM");
 await expect(picture).toHaveAccessibleName(/Ada celah, \+2 mm/);
 await source.getByRole("button",{name:"Noctua"}).click();
 await expect(headline).toHaveText("+0,3 MM");
 await expect(section.locator(".readout")).toContainText("+2 mm");
 await expect(picture).toHaveAccessibleName(/Batas Noctua 168,3 mm/);
});
