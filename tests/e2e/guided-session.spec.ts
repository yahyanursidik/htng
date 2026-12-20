import {expect,test,type Page} from "@playwright/test";

test.use({hasTouch:true,viewport:{width:375,height:812},reducedMotion:"reduce"});

// In the unconfigured installation, only device speech is simulated. Only the welcome clip plays. A choice must never start the entire list.
async function observe(page:Page,manual=false) {
  await page.addInitScript(holdChoice=>{
    const original=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener("ended",()=>{document.body.dataset.clip=this.src.split("/").pop();},{once:true});
      this.playbackRate=2;
      return original.call(this);
    };
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(public text:string){}}});
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[{lang:"id-ID",localService:true}],cancel:()=>{},
      speak:(msg:SpeechSynthesisUtterance)=>{
        document.body.dataset.spoken=msg.lang+" "+msg.text;
        if(msg.text.startsWith("Cara "))document.body.dataset.options=(document.body.dataset.options||"")+msg.text.slice(5,6);
        // A late event from an interrupted utterance must not resume a previous queue.
        const finish=()=>msg.onend?.(new Event("end") as SpeechSynthesisEvent);
        if(holdChoice&&msg.text.startsWith("Cara "))window.addEventListener("finish-choice",finish,{once:true});
        else setTimeout(finish,msg.text.startsWith("Cara ")?150:5);
      }
    }});
  },manual);
}

test("from picking apples to an offline activity with spoken choices and no keyboard",async({page})=>{
  test.setTimeout(60000);
  await observe(page);
  const body=page.locator("body");
  const tap=(name:string)=>page.getByRole("button",{name,exact:true}).tap();
  const clip=(name:string)=>expect(body).toHaveAttribute("data-clip",name+".mp3",{timeout:8000});
  await page.goto("/");
  await expect(page.locator("astro-island").filter({has:page.locator(".orchard")})).not.toHaveAttribute("ssr","");
  await expect(body).not.toHaveAttribute("data-spoken");
  await tap("Dengarkan");
  await clip("sapa");
  await expect(body).toHaveAttribute("data-spoken",/id-ID Ayo petik apel/);
  for(const action of ["Petik apel merah 1","Petik apel merah 2","Petik apel merah 3","3 apel","Lanjut",
    "Petik apel kuning 1","Petik apel kuning 2","5 apel","Lanjut","Ambil satu apel dari keranjang","4 apel"])await tap(action);
  await page.getByRole("link",{name:"Coba sendiri"}).tap();
  await expect(page.getByText("Mode tamu")).toBeVisible();
  await expect(body).not.toHaveAttribute("data-clip");
  await expect(body).toHaveAttribute("data-spoken",/Soal 1. Ada berapa apel/);
  const practice=page.locator(".practice");
  const fruit=practice.locator(".mark-apple");
  const pick=(n:number)=>practice.getByRole("group",{name:"Pilih angka"}).getByRole("button",{name:String(n),exact:true}).tap();
  const each=practice.getByRole("radio",{name:"Setiap benda dihitung satu kali."});
  for(let i=1;i<=5;i++){
    await expect(practice.locator(".round-meter")).toContainText("Soal "+i+" dari 5");
    await expect(practice.locator(".reason-drawing")).toHaveCount(3);
    await expect(fruit.first()).toBeVisible();
    const n=await fruit.count();
    for(let j=0;j<n;j++)await fruit.nth(j).tap();
    await expect(body).toHaveAttribute("data-spoken","id-ID "+n+". Pilih angka ini di bawah.");
    if(i===1){
      await pick(0);
      await expect(body).toHaveAttribute("data-spoken","id-ID 0");
      await page.waitForTimeout(200);
      await expect(body).not.toHaveAttribute("data-options");
      await tap("Dengar semua cara");
      await expect(body).toHaveAttribute("data-options","123");
      await expect(practice.locator("input:checked")).toHaveCount(0);
      await each.tap();
      await tap("Periksa jawaban");
      await expect(body).not.toHaveAttribute("data-clip");
      await expect(body).toHaveAttribute("data-spoken",/Caramu sudah tepat/);
      await tap("Ubah angka");
      await expect(each).toBeChecked();
      await expect(practice.locator(".mark-apple[aria-pressed=true]")).toHaveCount(0);
    }
    await pick(n);
    if(i===2){
      await practice.getByRole("radio",{name:"Hitung satu benda saja."}).tap();
      await tap("Periksa jawaban");
      await tap("Pilih cara");
      await expect(practice.locator("input[name=answer]")).toHaveValue(String(n));
      await expect(practice.locator("input:checked")).toHaveCount(0);
    }
    if(i!==1)await each.tap();
    await tap("Periksa jawaban");
    await expect(practice.locator(".coaching.done")).toBeVisible();
    await expect(practice.locator(".last-count")).toHaveText(String(n));
    await tap(i===5?"Selesaikan sesi":"Soal berikutnya");
  }
  await expect(page.getByRole("heading",{name:"Sesi selesai"})).toBeVisible();
  await expect(body).not.toHaveAttribute("data-clip");
  await expect(page.locator(".spoon-activity")).toBeVisible();
  await expect(body).toHaveAttribute("data-spoken",/5 dari 5 soal tepat.*istirahat dari layar/);
  await tap("Matikan suara");
  await page.reload();
  await expect(page.getByText("Mode tamu")).toBeVisible();
  await expect(page.getByRole("button",{name:"Pandu aku"})).toBeVisible();
  await expect(body).not.toHaveAttribute("data-spoken");
});

test("a spoken choice is highlighted and stopping it cancels the remaining choices",async({page})=>{
  await observe(page,true);
  await page.goto("/belajar/menjumlah");
  await expect(page.getByText("Mode tamu")).toBeVisible();
  await page.getByRole("button",{name:"Pandu aku"}).tap();
  await page.getByRole("button",{name:"Dengar semua cara"}).tap();
  await expect(page.locator(".reason-read[data-speaking=true]")).toHaveCount(1);
  await page.getByRole("button",{name:"Berhenti mendengar"}).tap();
  await page.evaluate(()=>window.dispatchEvent(new Event("finish-choice")));
  await expect(page.locator(".reason-read[data-speaking=true]")).toHaveCount(0);
  await expect(page.locator(".reason-read input:checked")).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveAttribute("data-options",/2/);
});
