import {expect, test, type Page} from "@playwright/test";

async function checkTargets(page:Page,selector:string) {
  const boxes=await page.locator(selector).evaluateAll(elements=>elements.map(el=>{
    const {width,height,x,right}=el.getBoundingClientRect();
    return {width,height,x,right,viewport:innerWidth};
  }));
  expect(boxes.length).toBeGreaterThan(0);
  for(const {height,width,x,right,viewport} of boxes) {
    expect(Math.min(height,width),selector).toBeGreaterThanOrEqual(44);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(viewport);
  }
}

test.describe("belajar sambil bermain",()=>{
  test.use({hasTouch:true,viewport:{width:375,height:812},reducedMotion:"reduce"});
  test("the full orchard on a touch screen works without speech, typing, or writes",async({page})=>{
    const writes:string[]=[];
    page.on("request",r=>{if(r.method()!=="GET")writes.push(r.url());});
    await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
    await page.goto("/");
    const game=page.locator(".orchard");
    await expect(page.locator("astro-island").filter({has:game})).not.toHaveAttribute("ssr","");
    const button=(name:string)=>game.getByRole("button",{name,exact:true});
    await checkTargets(page,".tree-fruit, .read-fruit, .class-choice, .school-header nav a");
    await button("Dengarkan").tap();
    await expect(game.getByRole("alert")).toBeVisible();
    await button("Petik apel merah 2").tap();
    await expect(game.locator(".picked-fruit")).toHaveCount(1);
    await button("Ulangi").tap();
    for(const i of [3,1,2]) await button("Petik apel merah "+i).tap();
    await expect(game.locator(".picked-fruit")).toHaveCount(3);
    await checkTargets(page,".fruit-choices button");
    await button("4 apel").tap();
    await expect(game).toContainText("Coba lagi");
    await expect(game.locator(".fruit-total")).toHaveText("3");
    await button("3 apel").tap();
    await button("Lanjut").tap();
    for(const i of [1,2]) await button("Petik apel kuning "+i).tap();
    await expect(game.locator(".picked-fruit")).toHaveCount(5);
    await button("5 apel").tap();
    await expect(game.getByRole("heading")).toHaveText("3 + 2 = 5");
    await button("Lanjut").tap();
    await button("Ambil satu apel dari keranjang").tap();
    await expect(game.locator(".picked-fruit")).toHaveCount(4);
    await expect(game.getByRole("img",{name:/di luar keranjang/})).toBeVisible();
    await button("4 apel").tap();
    await expect(game.getByRole("heading")).toHaveText("5 − 1 = 4");
    await expect(game.getByRole("link",{name:"Coba sendiri"})).toHaveAttribute("href","/belajar/menghitung");
    await button("Main lagi").tap();
    await expect(game.locator(".tree-fruit")).toHaveCount(2);
    expect(writes).toEqual([]);
  });

  test("a beginning reader can hear a reason, mark fruit, and tap an answer",async({page})=>{
    await page.addInitScript(()=>{
      Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(public text:string){}}});
      Object.defineProperty(window,"speechSynthesis",{value:{
        getVoices:()=>[{lang:"id-ID",localService:true}],cancel:()=>{},
        speak:(msg:SpeechSynthesisUtterance)=>{
          document.body.dataset.spoken=msg.lang+" "+msg.text;
          queueMicrotask(()=>msg.onend?.(new Event("end") as SpeechSynthesisEvent));
        }
      }});
    });
    await page.goto("/belajar/menghitung");
    await expect(page.getByText("Mode tamu")).toBeVisible();
    // The collapsed worked example has its own apples and an independent count.
    const fruit=page.locator(".practice .mark-apple");
    await expect(fruit.last()).toBeInViewport({ratio:1});
    await checkTargets(page,".practice .mark-apple, .digit-choices button, .practice-tools button, .reason-read button");
    await expect(page.locator("body")).not.toHaveAttribute("data-spoken");
    await expect(page.locator(".practice .listen-action,.practice .count-voice")).toHaveCount(0);
    await page.getByRole("button",{name:"Pandu aku",exact:true}).tap();
    await page.getByRole("button",{name:"Dengarkan",exact:true}).tap();
    await expect(page.locator("body")).toHaveAttribute("data-spoken",/^id-ID Ada berapa apel/);
    await page.getByRole("button",{name:"Matikan suara"}).tap();
    await fruit.last().tap();
    await page.getByRole("button",{name:"Dengar hitungan"}).tap();
    await fruit.first().tap();
    await expect(page.locator("body")).toHaveAttribute("data-spoken","id-ID 2");
    await expect(fruit.first()).toHaveText("2");
    await fruit.last().tap();
    await expect(fruit.first()).toHaveText("1");
    const quantity=String(await fruit.count());
    await page.getByRole("group",{name:"Pilih angka"}).getByRole("button",{name:quantity,exact:true}).tap();
    await expect(page.getByLabel("Jawaban",{exact:true})).toHaveValue(quantity);
    await page.getByRole("button",{name:"Pandu aku"}).tap();
    const reason=page.locator(".reason-read").filter({hasText:"Setiap benda dihitung satu kali."});
    await reason.getByRole("button",{name:/^Dengar alasan/}).tap();
    await expect(page.locator("body")).toHaveAttribute("data-spoken","id-ID Setiap benda dihitung satu kali.");
    await expect(page.locator("input:checked")).toHaveCount(0);
    await reason.locator("label").tap();
    await page.getByRole("button",{name:"Periksa jawaban"}).tap();
    await expect(page.locator(".feedback--success")).toBeVisible();
  });

  test("a picture selects and clears a theme without a dropdown",async({page})=>{
    await page.goto("/contoh");
    const mango=page.getByRole("button",{name:"Mangga"});
    await mango.tap();
    await expect(mango).toHaveAttribute("aria-pressed","true");
    await expect(page.getByLabel("Benda",{exact:true})).toHaveValue("mangga");
    await expect(page.getByRole("status")).toHaveText("12 contoh tersedia.");
    await mango.tap();
    await expect(page.getByRole("status")).toHaveText("60 contoh tersedia.");
  });
});

test("without scripts the home page offers working links instead of inactive fruit",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  try {
    await page.goto("http://127.0.0.1:4407/");
    await expect(page.getByRole("heading",{level:1})).toHaveText("Belajar dengan gambar");
    await expect(page.getByRole("button",{name:/Petik apel/})).toHaveCount(0);
    await page.getByRole("link",{name:"lihat contoh bergambar"}).click();
    await expect(page.getByRole("link",{name:/Mangga/}).first()).toBeVisible();
  } finally {
    await context.close();
  }
});

test("keyboard focus follows the apple, answer and next step",async({page})=>{
  await page.goto("/");
  const game=page.locator(".orchard");
  await expect(page.locator("astro-island").filter({has:game})).not.toHaveAttribute("ssr","");
  await game.locator(".tree-fruit").first().focus();
  for(let i=0;i<3;i++) {
    await expect(game.locator(".tree-fruit").first()).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(game.locator(".fruit-choices button").first()).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(game.getByRole("button",{name:"Lanjut"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(game.getByRole("button",{name:"Petik apel kuning 1"})).toBeFocused();
});

test("learning aids fit narrow screens and enlarged text",async({page})=>{
  await page.setViewportSize({width:375,height:812});
  for(const route of ["/","/belajar/menghitung","/belajar/waktu","/belajar/volume","/belajar/median","/cpa/gabungkan","/contoh","/lab/story-problem","/lab/symbolic-addition"]){
    await page.goto(route);
    await page.evaluate(()=>document.fonts.ready);
    if(route==="/belajar/waktu"){
      await expect(page.getByRole("button",{name:"Maju 1 jam"})).toBeVisible();
      // Wait until the learner's randomized prompt replaces the initial SSR illustration.
      await expect(page.getByText("Mode tamu")).toBeVisible();
      const size=await page.locator(".practice .clock-work .story-advance svg").boundingBox();
      expect(size!.width).toBeLessThanOrEqual(28);
    }
    for(const fontSize of ["100%","200%"]){
      const overflow=await page.evaluate(size=>{
        document.documentElement.style.fontSize=size;
        return document.documentElement.scrollWidth-innerWidth;
      },fontSize);
      expect(overflow,route+" "+fontSize).toBeLessThanOrEqual(0);
    }
  }
});
