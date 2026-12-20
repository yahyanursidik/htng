import {test,expect} from "@playwright/test";

test.use({viewport:{width:320,height:780},reducedMotion:"reduce"});
test("the changing width of an area task never changes the mathematical columns",async({page})=>{
  await page.goto("/cpa/ubin");
  for(let round=0;round<3;round++){
    const cells=page.locator(".tile-field button");
    const columns=round+2;
    await expect(cells).toHaveCount(2*columns);
    const rects=await cells.evaluateAll(items=>items.map(e=>e.getBoundingClientRect().toJSON()));
    expect(new Set(rects.map(r=>r.x)).size).toBe(columns);
    expect(new Set(rects.map(r=>r.y)).size).toBe(2);
    expect(rects.every(r=>r.width>=44&&Math.abs(r.width-r.height)<1)).toBe(true);
    await cells.first().click();
    await expect(cells.first()).toHaveAttribute("aria-pressed","true");
    await page.getByRole("button",{name:"Contoh berikutnya"}).click();
  }
});

test("narrow screens keep the whole intact and provide separate large touch controls",async({page})=>{
  for(const [id,n] of [["senilai",8],["desimal",10],["bagian",4]] as const) {
    await page.goto("/cpa/"+id);
    const strip=page.locator(".cpa-picture .unit-strip").last();
    const buttons=page.locator(".cpa-strip--interactive button");
    await expect(buttons).toHaveCount(n);
    expect(await buttons.evaluateAll(all=>all.every(el=>el.getBoundingClientRect().width>=44&&el.getBoundingClientRect().height>=44))).toBe(true);
    const cells=strip.locator("span");
    await expect(cells).toHaveCount(n);
    expect(await cells.evaluateAll(all=>new Set(all.map(el=>el.getBoundingClientRect().y)).size)).toBe(1);
    await buttons.last().click();
    await expect(cells.last()).toHaveClass("ink-a");
    if(id==="senilai"){
      const widths=await page.locator(".unit-strip").evaluateAll(all=>all.map(el=>el.clientWidth));
      expect(widths).toHaveLength(2);
      expect(widths[0]).toBe(widths[1]);
    }
  }
});

test("the independent worked example cannot mark an apple in the active question",async({page})=>{
  await page.goto("/belajar/menghitung");
  const current=page.locator(".practice .mark-apple");
  await current.first().click();
  await expect(current.first()).toHaveAttribute("aria-pressed","true");
  await page.getByRole("link",{name:"Lihat contoh"}).click();
  const example=page.locator("#contoh-cpa .mark-apple");
  await expect(example.first()).toBeVisible();
  await expect(example.first()).toHaveAttribute("aria-pressed","false");
  await expect(page.locator("#contoh-cpa astro-island").filter({has:page.locator(".mark-apple")})).not.toHaveAttribute("ssr","");
  await example.last().click();
  await expect(example.last()).toHaveAttribute("aria-pressed","true");
  await expect(page.locator(".practice .mark-apple[aria-pressed=true]")).toHaveCount(1);
  await expect(current.first()).toHaveAttribute("aria-pressed","true");
});
