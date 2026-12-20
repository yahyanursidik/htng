import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync} from 'node:fs';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {resolve} from 'node:path';
import {narrationText} from '../../src/lib/spoken-math.ts';

const profile=resolve('data/pemandu/profile.npy');
const python=resolve('.cache/pemandu/venv/bin/python');
const script=resolve('server/voice/worker.py');
const digest=content=>createHash('sha256').update(content).digest('hex');

// Consecutive numbers can sound like a decimal in Indonesian. Reuse the
// exact counting clips and leave a short pause between listed quantities.
export function splitList(raw){
  const parts=[];
  let pos=0;
  for(const match of raw.matchAll(/(?<![\d.,])\b\d+(?:,\s+\d+\b)+(?![.,]\d)/g)){
    const before=raw.slice(pos,match.index).replace(/^[\s,.;:]+|[\s,.;:]+$/g,'');
    if(before)parts.push(before);
    parts.push(...match[0].split(/,\s+/));
    pos=match.index+match[0].length;
  }
  if(!pos)return [raw];
  const remaining=raw.slice(pos).replace(/^[\s,.;:]+/g,'');
  if(remaining)parts.push(remaining);
  return parts;
}

function joinAudio(parts){
  // The worker writes standard 44-byte PCM headers, mono 24 kHz, 16-bit.
  const silence=Buffer.alloc(4800);
  const wav=Buffer.concat([parts[0],...parts.slice(1).flatMap(bytes=>[silence,bytes.subarray(44)])]);
  wav.writeUInt32LE(wav.length-8,4);
  wav.writeUInt32LE(wav.length-44,40);
  return wav;
}

export function loadNarrator({preparing=false}={}){
  if(!existsSync(profile))return null;
  if(!existsSync(python)||!existsSync('.cache/pemandu/model/flow_lm_main_int8.onnx')){
    throw new Error('Profil suara ditemukan. Siapkan kembali model dengan npm run voice:setup.');
  }
  const version=digest(Buffer.concat([readFileSync(profile),readFileSync(script)])).slice(0,16);
  const directory=resolve('.cache/pemandu/audio',version);
  const pending=[];
  const recent=new Map();
  let size=0;
  let worker,active,closed=false;

  function fail(child){
    if(worker!==child)return;
    worker=undefined;
    child.kill();
    if(active){
      clearTimeout(active.timer);
      active.reject(new Error('Pemutar suara belum tersedia.'));
      active=undefined;
    }
    pump();
  }
  function launch(){
    const child=spawn(python,['-I','-u',script],{stdio:['pipe','pipe','inherit']});
    worker=child;
    child.once('error',()=>fail(child));
    child.once('exit',()=>fail(child));
    child.stdin.on('error',()=>fail(child));
    const lines=createInterface({input:child.stdout});
    lines.on('line',line=>{
      if(worker!==child||!active)return;
      const job=active;
      active=undefined;
      clearTimeout(job.timer);
      const bytes=Buffer.from(line,'base64');
      if(bytes.length>44&&bytes.toString('ascii',0,4)==='RIFF')job.resolve(bytes);
      else job.reject(new Error('Suara belum bisa dibuat.'));
      pump();
    });
    return child;
  }
  function pump(){
    if(closed||active)return;
    while(pending.length){
      const job=pending.shift();
      if(job.signal?.aborted){job.reject(new Error('Dibatalkan.'));continue;}
      const child=worker??launch();
      active=job;
      job.timer=setTimeout(()=>fail(child),25000);
      child.stdin.write(JSON.stringify(job.text)+'\n');
      return;
    }
  }
  async function audio(raw,signal){
    const text=narrationText(raw);
    if(!text||text.length>1800||closed)throw new Error('Teks suara tidak tersedia.');
    const parts=splitList(raw);
    if(parts.length>32)throw new Error('Daftar terlalu panjang.');
    const file=resolve(directory,digest(parts.length===1?text:JSON.stringify(parts))+'.wav');
    if(recent.has(file))return recent.get(file);
    try{return await readFile(file);}catch(error){if(error.code!=='ENOENT')throw error;}
    if(pending.length>=12)throw new Error('Pemutar suara sedang sibuk.');
    let bytes;
    if(parts.length>1){
      const clips=[];
      for(const part of parts){
        if(signal?.aborted)throw new Error('Dibatalkan.');
        clips.push(await audio(part,signal));
      }
      bytes=joinAudio(clips);
    }else{
      bytes=await new Promise((resolve,reject)=>{
        pending.push({text,resolve,reject,signal});
        pump();
      });
    }
    // Only the setup script can add persistent clips. Bound the runtime cache in RAM.
    if(!recent.has(file)){
      recent.set(file,bytes);
      size+=bytes.length;
      while(size>24*1024*1024){
        const oldest=recent.keys().next().value;
        size-=recent.get(oldest).length;
        recent.delete(oldest);
      }
    }
    if(preparing){
      try{
        await mkdir(directory,{recursive:true,mode:0o700});
        const temp=file+'.'+process.pid+'.tmp';
        await writeFile(temp,bytes,{mode:0o600});
        await rename(temp,file);
      }catch{/* A read-only cache must never interrupt the lesson. */}
    }
    return bytes;
  }
  function close(){
    closed=true;
    for(const job of pending.splice(0))job.reject(new Error('Pemutar ditutup.'));
    if(worker)fail(worker);
  }
  return {audio,close};
}
