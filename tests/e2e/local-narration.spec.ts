import {test,expect} from "@playwright/test";


test("local speech is used for dynamic prompts and interrupting a question cannot switch to the device",async({page})=>{
  const prompts:string[]=[];
  const clip=await (await page.request.get("/audio/pemandu/sapa.mp3")).body();
  await page.addInitScript(()=>{
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[],cancel:()=>{},
      speak:()=>{document.body.dataset.device="used";}
    }});
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      const tag=this.src.startsWith("blob:")?"line":"clip";
      this.addEventListener("playing",()=>{document.body.dataset.sound=tag;});
      this.addEventListener("ended",()=>{document.body.dataset.ended=tag;});
      return play.call(this);
    };
  });
  await page.route("**/api/pemandu",async route=>{
    const req=route.request();
    if(req.method()==="GET")return route.fulfill({json:{mode:"local"}});
    expect(req.headers()["x-paham-pemandu"]).toBe("1");
    prompts.push(req.postDataJSON().text);
    if(prompts.length>2)return route.fulfill({status:503});
    // Reuse a small decodable sample here. The real WAV format is checked by the server tests.
    return route.fulfill({contentType:"audio/wav",body:clip});
  });
  await page.goto("/belajar/menghitung");
  const body=page.locator("body");
  await expect(page.getByText("Mode tamu")).toBeVisible();
  await page.getByRole("button",{name:"Pandu aku"}).click();
  await expect(body).toHaveAttribute("data-sound","line");
  await expect.poll(()=>prompts.length).toBe(1);
  await page.locator(".practice .mark-apple").first().click();
  await expect(body).toHaveAttribute("data-ended","line");
  expect(prompts[0]).toContain("Ada berapa apel?");
  expect(prompts[1]).toBe("1");
  await page.locator(".practice .mark-apple").nth(1).click();
  await expect(page.getByText(/Suara belum tersedia/).first()).toBeVisible();
  await expect(body).not.toHaveAttribute("data-device");
  expect(prompts).toHaveLength(3);
});
