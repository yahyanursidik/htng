// Exercise the prompt that actually runs on each built page. Never read accounts
// or write session data to the user's normal browser or application database.
import {globSync,mkdirSync,writeFileSync} from 'node:fs';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {createApp} from '../app.mjs';
import {loadNarrator} from './narrator.mjs';
import {narrationText} from '../../src/lib/spoken-math.ts';

const pages=globSync('dist/**/index.html').map(file=>file.slice(4,-10).replace(/\/$/,'')||'/').sort();
if(!pages.length)throw new Error('Bangun halaman terlebih dahulu.');
const narrator=loadNarrator({preparing:true});
if(!narrator)throw new Error('Siapkan profil lokal sebelum memeriksa ucapan.');
const server=await createApp({database:':memory:',narrator});
server.listen(0,'127.0.0.1');
await once(server,'listening');
let browser;
try{
  browser=await chromium.launch();
  const page=await browser.newPage({baseURL:'http://127.0.0.1:'+server.address().port});
  await page.addInitScript(()=>{
    sessionStorage.removeItem('pahamhitung.panduan-suara');
    Math.random=()=>0.000017;
    Object.defineProperty(window,'speechSynthesis',{value:undefined});
  });
  const requests=new Map();
  await page.route('**/api/pemandu',async route=>{
    const request=route.request();
    if(request.method()==='GET')return route.continue();
    const path=new URL(request.frame().url()).pathname.replace(/\/$/,'')||'/';
    requests.set(path,request.postDataJSON().text);
    // Generate from the captured prompt below. Do not synthesize the line twice.
    await route.fulfill({status:204});
  });
  const results=[];
  const outside=new Set(['/daftar','/masuk','/keluarga','/privasi','/progres','/panduan']);
  for(const path of pages){
    await page.goto(path);
    if(outside.has(path)&&!await page.locator('.guide-toggle').count())continue;
    try{
      await page.waitForFunction(()=>!document.querySelector('astro-island[client=load][ssr]'));
      await page.locator('.guide-toggle').first().click({timeout:5000});
      for(let i=0;i<100&&!requests.has(path);i++)await page.waitForTimeout(40);
      const text=requests.get(path);
      if(!text)throw new Error('Tidak ada permintaan dari pemandu.');
      const bytes=await narrator.audio(text);
      const seconds=(bytes.length-44)/48000;
      const words=narrationText(text).split(' ').length;
      let peak=0;
      for(let i=44;i<bytes.length;i+=2)peak=Math.max(peak,Math.abs(bytes.readInt16LE(i)));
      if(bytes.toString('ascii',0,4)!=='RIFF'||peak<800||seconds<0.2)throw new Error('Audio kosong.');
      results.push({path,words,seconds:Number(seconds.toFixed(2)),peak});
      if(seconds>words*0.75+1)console.warn('Periksa durasi',path,seconds);
    }catch(error){
      console.error(path,error.message);
      process.exitCode=1;
    }
  }
  mkdirSync('.cache/pemandu',{recursive:true});
  writeFileSync('.cache/pemandu/audit.json',JSON.stringify(results,null,2));
  console.log(results.length,'panduan berhasil disiapkan dari',pages.length,'halaman.');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
