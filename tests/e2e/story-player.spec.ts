import {expect,test,type Page} from "@playwright/test";
import {lessons} from "../../src/learning/curriculum/catalog";
import {generateQuestion} from "../../src/learning/curriculum/engine";
import {lessonStory,numeral} from "../../src/learning/curriculum/story";
import {games,generateChallenge} from "../../src/learning/cpa/engine";
import {gameStory} from "../../src/learning/cpa/coaching";

test.use({viewport:{width:375,height:812},hasTouch:true,reducedMotion:"reduce"});
const tap=(page:Page,name:string)=>page.getByRole("button",{name,exact:true}).tap();
async function ready(page:Page,path:string) {
  await page.goto(path);
  await expect(page.locator("astro-island[client=load][ssr]")).toHaveCount(0);
}

test("each lesson can be explored and answered without typing, and assistance is recorded",async({page})=>{
  test.setTimeout(150000);
  await page.addInitScript(()=>{Math.random=()=>0.000017;});
  for(const {id} of lessons){
    const q=generateQuestion(id,17);
    await ready(page,"/belajar/"+id);
    await expect(page.getByText("Mode tamu")).toBeVisible();
    const player=page.locator(".practice .story-player");
    for(const _ of lessonStory(q).frames)await player.locator(".story-advance").tap();
    await expect(player).toHaveAttribute("data-done","true");
    await expect(player.locator(".story-track b").last()).toHaveText(numeral(q.expected));
    const field=page.locator("input[name=answer]");
    await expect(field).toHaveValue("");
    await player.locator(".story-next").tap();
    const options=page.getByRole("group",{name:"Pilih angka"});
    await options.getByRole("button",{name:numeral(q.expected),exact:true}).tap();
    await expect(field).toHaveValue(numeral(q.expected));
    await page.getByRole("radio").nth(q.correctReason).tap();
    await tap(page,"Periksa jawaban");
    await expect(page.locator(".coaching.done")).toBeVisible();
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("mathyahya.guest.curriculum.v1")??"[]").at(-1));
    expect(saved).toMatchObject({lessonId:id,independent:false,answerCorrect:true,reasonCorrect:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id).toBe(true);
  }
});

test("every game highlights a legal action and keeps the replay separate from the child's board",async({page})=>{
  test.setTimeout(120000);
  await page.addInitScript(()=>{
    sessionStorage.setItem("pahamhitung.panduan-suara","on");
    Object.defineProperty(window,"speechSynthesis",{value:undefined});
  });
  for(const {id} of games){
    const q=generateChallenge(id,0);
    await ready(page,"/cpa/"+id);
    const board=page.locator(".game-board");
    await tap(page,"Putar contoh");
    await tap(page,"Jeda");
    const player=page.locator(".story-player");
    for(let i=1;i<gameStory(q).states.length;i++)await player.locator(".story-advance").tap();
    await expect(player.locator(".story-track b").last()).toHaveText(numeral(q.expected));
    await player.locator(".story-next").tap();
    await tap(page,"Periksa susunan");
    const evidence=await page.evaluate(()=>JSON.parse(localStorage.getItem("mathyahya.cpa.evidence.v1")??"[]").at(-1));
    expect(evidence).toMatchObject({gameId:id,moves:0,state:q.initial,constructionCorrect:false,pictureReopened:true});
    for(let i=0;i<30;i++){
      const target=board.locator("[data-point=true]");
      await expect(target).toHaveCount(1);
      const end=await target.textContent()==="Periksa susunan";
      await target.tap();
      if(end)break;
    }
    await tap(page,"Lanjut ke gambar");
    await tap(page,"Hubungkan ke simbol");
    const options=page.getByRole("group",{name:"Pilih angka"});
    if(id==="gabungkan"||id==="ambil")await expect(options.locator(".listen-action")).toHaveCount(0);
    else await options.getByRole("button",{name:"Dengar angka "+numeral(q.expected),exact:true}).tap();
    await expect(page.getByLabel("Jawaban",{exact:true})).toHaveValue("");
    await options.getByRole("button",{name:numeral(q.expected),exact:true}).tap();
    await page.getByRole("radio").nth(q.correctReason).tap();
    await tap(page,"Periksa simbol dan alasan");
    await expect(page.locator(".feedback")).toHaveAttribute("data-solved","true");
  }
});

test("a stopped or hidden lesson never advances on a delayed speech callback",async({page})=>{
  await page.addInitScript(()=>{
    sessionStorage.setItem("pahamhitung.panduan-suara","on");
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(public text:string){}}});
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[],cancel:()=>{},speak:(msg:SpeechSynthesisUtterance)=>{
        document.body.dataset.spoken=msg.text;
        window.addEventListener("finish",()=>msg.onend?.(new Event("end") as SpeechSynthesisEvent),{once:true});
      }
    }});
  });
  await ready(page,"/belajar/keliling");
  await expect(page.getByText("Mode tamu")).toBeVisible();
  const player=page.locator(".practice .story-player");
  await tap(page,"Putar contoh");
  await expect(page.locator("body")).toHaveAttribute("data-spoken",/Sisi pertama/);
  await page.waitForTimeout(1450);
  await expect(player).toHaveAttribute("data-step","1");
  await tap(page,"Jeda");
  await page.evaluate(()=>window.dispatchEvent(new Event("finish")));
  await expect(player).toHaveAttribute("data-running","false");
  await tap(page,"Lanjutkan");
  await expect(player).toHaveAttribute("data-step","2");
  await tap(page,"Tutup gambar");
  await page.evaluate(()=>window.dispatchEvent(new Event("finish")));
  await page.waitForTimeout(1450);
  await tap(page,"Lihat gambar");
  await expect(player).toHaveAttribute("data-step","2");
});

test("number and preview targets remain separate at large text",async({page})=>{
  for(const path of ["/belajar/menghitung","/belajar/diskon","/cpa/desimal"]){
    await ready(page,path);
    if(path.startsWith("/cpa"))await tap(page,"Simbol");
    await page.evaluate(()=>document.documentElement.style.fontSize="200%");
    const rects=await page.locator(".number-option button").evaluateAll(items=>items.map(el=>el.getBoundingClientRect().toJSON()));
    for(const a of rects){
      expect(Math.min(a.width,a.height)).toBeGreaterThanOrEqual(44);
      expect(a.right).toBeLessThanOrEqual(375);
      expect(rects.filter(b=>b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top)).toHaveLength(1);
    }
  }
});

test("a repeated wrong number lets the child step through the picture beside the choices",async({page})=>{
  await page.addInitScript(()=>{Math.random=()=>0.000017;});
  await ready(page,"/belajar/perkalian");
  const q=generateQuestion("perkalian",17);
  const options=page.getByRole("group",{name:"Pilih angka"});
  const wrong=options.locator("button[aria-pressed]").filter({hasNotText:String(q.expected)}).first();
  for(let attempt=0;attempt<2;attempt++){
    await wrong.tap();
    if(!attempt)await page.getByRole("radio").nth(q.correctReason).tap();
    await tap(page,"Periksa jawaban");
    await tap(page,"Ubah angka");
    await expect(page.getByRole("radio").nth(q.correctReason)).toBeChecked();
  }
  await expect(page.locator(".practice .story-player")).toHaveAttribute("data-running","false");
  const steps=options.locator(".step-coach");
  await expect(steps).toBeInViewport();
  await expect(steps).toHaveAttribute("data-level","2");
  await steps.locator(".step-next").tap();
  await expect(steps).toHaveAttribute("data-preview","2");
  await steps.locator(".step-previous").tap();
  await expect(steps).toHaveAttribute("data-preview","1");
  await expect(page.locator("input[name=answer]")).toHaveValue("");
  await expect(options.locator("[aria-pressed=true]")).toHaveCount(0);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("mathyahya.guest.curriculum.v1")??"[]"));
  expect(saved).toHaveLength(2);
});

test("a moved object travels between the bowls only when motion is allowed",async({page})=>{
  for(const reducedMotion of ["no-preference","reduce"] as const){
    await page.emulateMedia({reducedMotion});
    await ready(page,"/cpa/bagi");
    await tap(page,"Pindah ke Wadah 1");
    const movement=await page.locator(".cpa-bin:nth-child(2) i").first().evaluate(el=>
      el.getAnimations().some(animation=>animation instanceof Animation&&animation.effect instanceof KeyframeEffect&&
        animation.effect.getKeyframes().some(key=>String(key.transform).includes("translate("))));
    expect(movement).toBe(reducedMotion==="no-preference");
    await expect(page.locator(".game-board .pebbles i")).toHaveCount(4);
  }
});

test("choosing a source does not change the heights being compared",async({page})=>{
  await ready(page,"/cpa/ratakan");
  const stacks=page.locator(".game-board .stack-pieces");
  const baseline=async()=>{
    const bottoms=await stacks.evaluateAll(nodes=>nodes.map(el=>el.firstElementChild!.getBoundingClientRect().bottom));
    expect(bottoms).toHaveLength(3);
    expect(Math.max(...bottoms)-Math.min(...bottoms)).toBeLessThan(1);
  };
  for(const width of [320,375,768,1280]){
    await page.setViewportSize({width,height:812});
    await baseline();
    await tap(page,"Ambil dari Tumpukan C");
    await baseline();
    await tap(page,"Batal ambil dari Tumpukan C");
  }
});
