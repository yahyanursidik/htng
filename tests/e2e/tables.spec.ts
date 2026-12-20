import {expect,test,type Page} from "@playwright/test";

const button=(page:Page,name:string)=>page.getByRole("button",{name,exact:true});
async function active(page:Page){
  await expect(page.locator("astro-island").filter({has:page.locator(".table-play")})).not.toHaveAttribute("ssr","");
  await expect(page.locator(".table-heading .guide-toggle")).toBeEnabled();
}
const row=(page:Page,label:string)=>page.locator(".fact-list").getByRole("button",{name:label,exact:true});

test("a child can go from Bermain to the four related tables",async({page})=>{
  await page.goto("/cpa");
  await page.getByRole("link",{name:"Tabel",exact:true}).click();
  await active(page);
  await expect(page.locator(".table-operations a")).toHaveCount(4);
  await expect(page.getByRole("heading",{name:"Tabel penjumlahan"})).toBeVisible();
  await expect(page.locator(".fact-list button")).toHaveCount(6);
  await row(page,"4 + 2 = 6").click();
  await button(page,"Gabungkan").click();
  await expect(page.locator(".model-story")).toHaveText("Sekarang ada 6 apel.");
  await expect(page.locator(".table-example .table-apple")).toHaveCount(6);
  await page.locator(".pair-link").click();
  await active(page);
  await expect(row(page,"6 − 2 = 4")).toHaveAttribute("aria-pressed","true");
  await button(page,"Ambil 2 apel").click();
  await expect(page.locator('.table-example .table-apple[data-removed="true"]')).toHaveCount(2);
  await expect(page.locator(".model-story")).toContainText("Tersisa 4 apel.");
  await page.getByRole("link",{name:"Perkalian",exact:true}).click();
  await active(page);
  await button(page,"Hitung per piring").click();
  await expect(page.locator(".count-beat b")).toHaveText(["3","6","9","12"]);
  await expect(page.locator(".model-story")).toHaveText("3 + 3 + 3 + 3 = 12");
  await page.locator(".pair-link").click();
  await active(page);
  await expect(row(page,"12 ÷ 3 = 4")).toHaveAttribute("aria-pressed","true");
  await expect(page.locator(".family-picker").getByText("0",{exact:true})).toHaveCount(0);
  await button(page,"Bagi rata").click();
  await expect(page.locator(".model-story")).toHaveText("Tiap piring mendapat 4 apel.");
  await expect(page.locator(".table-links a").first()).toHaveAttribute("href","/belajar/pembagian");
  await expect(page.locator(".table-links a").last()).toHaveAttribute("href","/cpa/bagi");
});

test("the large table opens a fact, keeps its URL and never offers division by zero",async({page})=>{
  await page.goto("/tabel/perkalian");
  await active(page);
  await button(page,"0").click();
  await expect(page.locator(".pair-link")).toHaveCount(0);
  await expect(page.locator(".zero-note")).toContainText("tidak bisa membagi dengan nol");
  await page.locator(".all-facts summary").click();
  await expect(page.locator(".all-facts tbody button")).toHaveCount(121);
  await expect(button(page,"Cetak tabel")).toBeVisible();
  const file=page.getByRole("link",{name:"Unduh 4 tabel (PDF)"});
  const result=await page.request.get(await file.getAttribute("href")||"");
  expect(result.ok()).toBeTruthy();
  expect((await result.body()).toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(4);
  await page.locator(".all-facts").getByRole("button",{name:"10 × 10 = 100"}).click();
  await expect(page.locator(".all-facts")).not.toHaveAttribute("open","");
  await expect(row(page,"10 × 10 = 100")).toBeFocused();
  await expect(page).toHaveURL(/angka=10&baris=10&hingga=10/);
  await page.reload();
  await active(page);
  await expect(page.locator(".table-example .table-apple")).toHaveCount(100);
  await expect(row(page,"10 × 10 = 100")).toHaveAttribute("aria-pressed","true");
  await button(page,"Sampai 5").click();
  await expect(row(page,"5 × 5 = 25")).toHaveAttribute("aria-pressed","true");
});

test.describe("touch screen",()=>{
  test.use({hasTouch:true,viewport:{width:375,height:740},reducedMotion:"reduce"});
  test("picture hints and retries lead to five solved questions without typing",async({page})=>{
    await page.goto("/tabel/pembagian");
    await active(page);
    await button(page,"Sampai 10").tap();
    await row(page,"30 ÷ 3 = 10").tap();
    await expect(page.locator(".table-example .apple-model")).toBeInViewport({ratio:1});
    await button(page,"Tebak hasil").tap();
    for(let i=1;i<=5;i++){
      await expect(page.locator(".round-count")).toContainText("Soal "+i+" dari 5");
      const equation=page.locator(".example-math .table-equation");
      await expect(equation.locator("strong")).toHaveText("?");
      const [a,,b]=await equation.locator("span").allTextContents();
      const answer=Number(a)/Number(b);
      const options=page.locator(".choice-answer");
      await expect(options).toHaveCount(3);
      if(i===1){
        const wrong=(await options.allTextContents()).find(n=>Number(n)!==answer)!;
        await button(page,wrong).tap();
        await expect(page.locator(".guess-feedback")).toContainText("Coba lagi");
        await expect(equation.locator("strong")).toHaveText("?");
        await button(page,"Ulangi gambar").tap();
        await button(page,"Bagi rata").tap();
        await expect(page.locator(".guess-feedback")).toHaveText("Ketuk angka "+answer+".");
      }
      await button(page,String(answer)).tap();
      await expect(page.locator(".guess-feedback")).toContainText("Tepat!");
      await expect(equation.locator("strong")).toHaveText(String(answer));
      await button(page,i===5?"Selesai":"Soal berikutnya").tap();
    }
    await expect(page.getByRole("heading",{name:"Lima soal selesai!"})).toBeVisible();
    await button(page,"Main lagi").tap();
    await expect(page.locator(".round-count")).toContainText("Soal 1 dari 5");
    await button(page,"Kembali ke tabel").tap();
    await expect(row(page,"30 ÷ 3 = 10")).toHaveAttribute("aria-pressed","true");
  });

  test("the grid and quiz controls fit narrow screens and enlarged text",async({page})=>{
    await page.goto("/tabel/perkalian?angka=10&baris=10");
    await active(page);
    await page.evaluate(()=>document.fonts.ready);
    await page.locator(".all-facts summary").click();
    for(const mode of ["table","quiz"]){
      if(mode==="quiz")await button(page,"Tebak hasil").tap();
      for(const [width,font] of [[320,100],[375,100],[375,200],[768,100],[1280,100]] as const){
        await page.setViewportSize({width,height:800});
        const errors=await page.evaluate(font=>{
          document.documentElement.style.fontSize=font+"%";
          const errors:string[]=[];
          if(document.documentElement.scrollWidth>innerWidth)errors.push("overflow");
          for(const el of document.querySelectorAll(".school-header nav a,.table-play :is(a,button,summary)")){
            const {width,height,x,right}=el.getBoundingClientRect();
            if(width&&(Math.min(width,height)<44||x<0||right>innerWidth+1||el.scrollWidth>el.clientWidth+1)){
              errors.push(el.textContent||el.tagName);
            }
          }
          return errors;
        },font);
        expect(errors,mode+" at "+width+" with text "+font+"%").toEqual([]);
      }
    }
  });
});

test("the selected equation, action and quiz route through the local narrator",async({page})=>{
  const lines:string[]=[];
  const clip=await (await page.request.get("/audio/pemandu/sapa.mp3")).body();
  await page.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){this.playbackRate=4;return play.call(this);};
  });
  await page.route("**/api/pemandu",route=>{
    const request=route.request();
    if(request.method()==="GET")return route.fulfill({json:{mode:"local"}});
    lines.push(request.postDataJSON().text);
    return route.fulfill({contentType:"audio/wav",body:clip});
  });
  await page.goto("/tabel/pengurangan?angka=4&baris=3");
  await active(page);
  await button(page,"Pandu aku").click();
  await expect.poll(()=>lines[0]).toContain("Ada 7 apel. Ambil 4 apel.");
  expect(lines[0]).not.toContain("= 3");
  await row(page,"9 − 4 = 5").click();
  await expect.poll(()=>lines.at(-1)).toContain("9 − 4. Ada 9 apel.");
  await button(page,"Ambil 4 apel").click();
  await expect.poll(()=>lines.at(-1),{timeout:16000}).toContain("9 − 4 = 5.");
  expect(lines.slice(2,7)).toEqual(["9","8","7","6","5"]);
  await button(page,"Tebak hasil").click();
  await expect.poll(()=>lines.at(-1)).toContain("Berapa sisanya?");
  await button(page,"Matikan suara").click();
  await button(page,"Kembali ke tabel").click();
  await expect(button(page,"Pandu aku")).toBeVisible();
});

test("all division facts are readable with JavaScript disabled",async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,javaScriptEnabled:false});
  await page.goto("/tabel/pembagian");
  await page.locator(".all-facts summary").click();
  await expect(page.locator(".fact-sheets tr")).toHaveCount(110);
  await expect(page.locator(".fact-sheets tr").last()).toBeVisible();
  const hundred=page.locator(".fact-sheets tr").last().locator(".table-equation span").first();
  await expect(hundred).toHaveText("100");
  expect(await hundred.evaluate(el=>el.clientHeight<=parseFloat(getComputedStyle(el).lineHeight)+1)).toBe(true);
  await expect(page.locator(".print-tables")).toBeHidden();
  await expect(page.locator(".table-interactive")).toBeHidden();
  await page.close();
});

test.describe("step-by-step discovery",()=>{
  test.use({hasTouch:true,viewport:{width:320,height:568},reducedMotion:"reduce"});
  const dishes=(page:Page)=>page.locator(".tap-picture [data-count]").evaluateAll(
    all=>all.map(el=>Number(el.getAttribute("data-count")))
  );
  test("a child can tap, predict the next row, replay and count without speech",async({page})=>{
    await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
    await page.goto("/tabel");
    await active(page);
    const result=page.locator(".example-math strong");
    const tap=button(page,"Hitung satu langkah");
    await expect(result).toHaveText("?");
    await expect(tap).toBeInViewport();
    await tap.tap();
    await expect(page.locator(".count-beat b")).toHaveText(["3"]);
    expect(await dishes(page)).toEqual([3,2]);
    await tap.tap();
    expect(await dishes(page)).toEqual([4,1]);
    await expect(result).toHaveText("?");
    await tap.tap();
    await expect(page.locator(".count-beat b")).toHaveText(["3","4","5"]);
    expect(await dishes(page)).toEqual([5]);
    await expect(result).toHaveText("5");
    await button(page,"Satu lagi").tap();
    await expect(tap).toBeFocused();
    expect(await dishes(page)).toEqual([4,2]);
    await expect(result).toHaveText("?");
    await button(page,"Gabungkan").tap();
    await expect(result).toHaveText("6");
    await button(page,"Ulangi gambar").tap();
    await expect(result).toHaveText("?");
    await expect(page.locator(".count-beat")).toHaveCount(0);
  });

  test("sharing moves one apple per plate per tap, even on the smallest guided screen",async({page})=>{
    await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{value:undefined}));
    await page.goto("/tabel/pembagian");
    await active(page);
    await button(page,"Pandu aku").tap();
    const picture=page.locator(".tap-picture");
    await expect(picture).toBeInViewport({ratio:1});
    await expect(page.getByRole("alert")).toBeVisible();
    await button(page,"Matikan suara").tap();
    expect(await dishes(page)).toEqual([12,0,0,0]);
    for(let n=1;n<=4;n++){
      await picture.tap();
      expect(await dishes(page)).toEqual([12-n*3,n,n,n]);
      await expect(page.locator(".example-math strong")).toHaveText(n===4?"4":"?");
      await expect(page.locator(".tap-picture .table-apple")).toHaveCount(12);
    }
    const highlighted=picture.locator('[data-focus="true"]');
    await expect(highlighted).toHaveCount(1);
    await expect(picture.locator(".share-arrow")).toHaveCount(1);
    const centered=async(selector:string)=>picture.locator(selector).evaluate(el=>{
      const box=el.getBoundingClientRect();
      return box.left+box.width/2;
    });
    expect(Math.abs(await centered(".share-arrow")-await centered('[data-focus="true"]'))).toBeLessThan(2);
    await button(page,"Ulangi gambar").tap();
    expect(await dishes(page)).toEqual([12,0,0,0]);
  });

  test("a second miss counts along, and hearing a choice never submits an answer",async({page})=>{
    const spoken:string[]=[];
    const audio=await (await page.request.get("/audio/pemandu/sapa.mp3")).body();
    await page.route("**/api/pemandu",route=>{
      if(route.request().method()==="GET")return route.fulfill({json:{mode:"local"}});
      spoken.push(route.request().postDataJSON().text);
      return route.fulfill({contentType:"audio/wav",body:audio});
    });
    await page.goto("/tabel/pembagian");
    await active(page);
    await button(page,"Tebak hasil").tap();
    const choices=page.locator(".choice-answer");
    const values=(await choices.allTextContents()).map(Number);
    const answer=Number(await page.locator(".table-quiz .table-equation span").first().textContent())/3;
    for(let i=0;i<3;i++)await expect(choices.nth(i).locator("circle")).toHaveCount(values[i]!);
    await expect(page.locator(".table-quiz .listen-action")).toHaveCount(0);
    await button(page,"Pandu aku").tap();
    await expect.poll(()=>spoken.length).toBe(1);
    spoken.length=0;
    await button(page,"Dengar pilihan 1").tap();
    await expect.poll(()=>spoken).toEqual([String(values[0])]);
    await expect(page.locator(".choice-answer[aria-pressed=true]")).toHaveCount(0);
    await button(page,"Matikan suara").tap();
    const wrong=button(page,String(values.find(n=>n!==answer)));
    await wrong.tap();
    await expect(page.locator(".guess-feedback")).toContainText("Coba lagi");
    await expect(page.locator(".choice-answer[data-match=true]")).toHaveCount(0);
    await wrong.tap();
    await expect(button(page,String(answer))).toHaveAttribute("data-match","true");
    await expect(page.locator(".example-math strong")).toHaveText("?");
    await button(page,String(answer)).tap();
    await expect(button(page,"Soal berikutnya")).toBeFocused();
    await button(page,"Soal berikutnya").tap();
    await expect(page.locator(".choice-answer[data-match=true]")).toHaveCount(0);
    await expect(page.locator(".count-beat")).toHaveCount(0);
  });
});

test("a long spoken beat holds the picture, and pause or a different row cancels the old sequence",async({page})=>{
  await page.route("**/api/pemandu",route=>route.fulfill({json:{mode:"device"}}));
  await page.addInitScript(()=>{
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(public text:string){}}});
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[],cancel:()=>{},
      speak:(utterance:SpeechSynthesisUtterance)=>{
        document.body.dataset.beat=utterance.text;
        document.addEventListener("finish-beat",()=>utterance.onend?.(new Event("end") as SpeechSynthesisEvent),{once:true});
      }
    }});
  });
  await page.goto("/tabel/perkalian");
  await active(page);
  await button(page,"Pandu aku").click();
  await button(page,"Hitung per piring").click();
  const current=page.locator(".count-beat b");
  await expect(page.locator("body")).toHaveAttribute("data-beat","3");
  await page.waitForTimeout(900);
  await expect(current).toHaveText(["3"]);
  await page.evaluate(()=>document.dispatchEvent(new Event("finish-beat")));
  await expect(current).toHaveText(["3","6"]);
  await button(page,"Jeda").click();
  await page.evaluate(()=>document.dispatchEvent(new Event("finish-beat")));
  await expect(button(page,"Lanjutkan")).toBeVisible();
  await button(page,"Lanjutkan").click();
  await expect(current).toHaveText(["3","6","9"]);
  await row(page,"2 × 3 = 6").click();
  await page.evaluate(()=>document.dispatchEvent(new Event("finish-beat")));
  await page.waitForTimeout(900);
  await expect(current).toHaveCount(0);
  await expect(page.locator(".example-math strong")).toHaveText("?");
  await expect(page.locator(".tap-picture .table-apple")).toHaveCount(6);
});
