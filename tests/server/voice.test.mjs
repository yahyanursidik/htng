import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {loadNarrator,splitList} from '../../server/voice/narrator.mjs';
import {createApp} from '../../server/app.mjs';

test('number lists use individual counting clips, while decimals stay intact',()=>{
  assert.deepEqual(splitList('Tiga hari: 3, 5, 7. Berapa rata-ratanya?'),
    ['Tiga hari','3','5','7','Berapa rata-ratanya?']);
  assert.deepEqual(splitList('1, 2, 3.'),['1','2','3']);
  assert.deepEqual(splitList('0,25 dan 0,75'),['0,25 dan 0,75']);
  assert.deepEqual(splitList('Rp30.000, diskon 25%.'),['Rp30.000, diskon 25%.']);
});

test('local speech requires the app origin and header, not an account',async()=>{
  let count=0;
  const narrator={audio:async()=>{count++;return Buffer.from('RIFF');},close(){}};
  const origin='http://127.0.0.1:4419';
  const server=await createApp({origin,database:':memory:',narrator});
  await new Promise(resolve=>server.listen(4419,'127.0.0.1',resolve));
  const url=origin+'/api/pemandu';
  const post=(text,headers={})=>fetch(url,{method:'POST',headers:{origin,'Content-Type':'application/json','X-Paham-Pemandu':'1',...headers},body:JSON.stringify({text})});
  try{
    assert.equal((await (await fetch(url)).json()).mode,'local');
    assert.equal((await post('3',{origin:'https://other.example'})).status,403);
    assert.equal((await post('3',{'X-Paham-Pemandu':'0'})).status,403);
    assert.equal((await post('a@example.com')).status,400);
    assert.equal((await post('')).status,400);
    assert.equal((await post('x'.repeat(1201))).status,400);
    const response=await post('3 + 2');
    assert.equal(response.status,200);
    assert.equal(response.headers.get('content-type'),'audio/wav');
    assert.equal(await response.text(),'RIFF');
    assert.equal(count,1);
  }finally{await new Promise(resolve=>server.close(resolve));}
});

test('installed local model produces 24 kHz PCM for an uncached exercise',{
  skip:!existsSync('data/pemandu/profile.npy')?'No local voice profile installed':false,
  timeout:40000
},async()=>{
  const narrator=loadNarrator();
  try{
    const line='Tiga per empat sama dengan 0,75.';
    const wav=await narrator.audio(line);
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.equal(wav.readUInt32LE(24),24000);
    assert.ok(wav.length>48000);
    assert.equal(await narrator.audio(line),wav);
    const list=await narrator.audio('3, 5, 7');
    assert.equal(list.readUInt32LE(40),list.length-44);
    let offset=44;
    for(const digit of ['3','5','7']){
      const clip=(await narrator.audio(digit)).subarray(44);
      assert.ok(list.subarray(offset,offset+clip.length).equals(clip));
      offset+=clip.length+4800;
    }
  }finally{narrator.close();}
});
