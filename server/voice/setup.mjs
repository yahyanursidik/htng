import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,renameSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';

const [sample,start='0.61',duration='6.995']=process.argv.slice(2);
const cache=resolve('.cache/pemandu');
const model=resolve(cache,'model');
const env={...process.env,UV_CACHE_DIR:resolve(cache,'uv'),UV_PYTHON_INSTALL_DIR:resolve(cache,'python')};
function run(program,args){execFileSync(program,args,{stdio:'inherit',env});}

if(!sample&&!existsSync('data/pemandu/profile.npy'))throw new Error('Berikan lokasi sampel suara sebagai argumen.');
if(sample&&!existsSync(sample))throw new Error('Berkas sampel tidak ditemukan.');
mkdirSync(model,{recursive:true});
const folder=resolve(cache,'venv');
const python=resolve(folder,'bin/python');
if(!existsSync(python))run('uv',['venv','--python','3.13',folder]);
run('uv',['pip','install','--python',python,'-r','server/voice/requirements.txt']);

// Pocket TTS Indonesian, anak10thn, CC BY 4.0. See SUARA-LOKAL.md.
const revision='382fe85ca848546efb04bf1b7fdba78c6396e2ce';
const base='https://huggingface.co/anak10thn/pocket-tts-indonesian/resolve/'+revision+'/onnx/';
const files={
  "flow_lm_flow_int8.onnx": "5160e2a82d0ce3839c048b3da413ab8c2fa330202a7dd00b55fe81934b8e0791",
  "flow_lm_main_int8.onnx": "dba97a71fdb9f099165298f930936d170a42d14967d1fb0ab6853a84a7fef026",
  "mimi_decoder_int8.onnx": "a05a81992037d3322e8945c3c7884e7a1f31b31932bdb550e5ee2861f2a6f79d",
  "mimi_encoder.onnx": "ec1ec959af10d161776a4385043448409e371312ceed5d7ff2ee7e47c24b766a",
  "text_conditioner.onnx": "f3927e4c01994d1aaad306820aead1033cabc30bb3ac43469ff9919a3d2006e7",
  "tokenizer.model": "3ae0af2658bf8f54c6720603b4d965cad97d67cb0f245636d0eb23ff4f865fd8",
  "bos_before_voice.npy": "2c52fe74873052f8daa1d0e6ff079c474b184ec2165c20cc4e5bca41ff9bbf0c"
};
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
for(const [name,expected] of Object.entries(files)){
  const local=resolve(model,name);
  if(existsSync(local)&&sha(local)===expected)continue;
  const temp=local+'.part';
  run('curl',['--fail','--location','--proto','=https','--retry','3','--output',temp,base+name]);
  if(sha(temp)!==expected)throw new Error('Isi berkas berbeda dari versi yang dipilih. '+name);
  renameSync(temp,local);
}
if(sample)run(python,['-I','server/voice/worker.py','--prepare',resolve(sample),start,duration]);
run(process.execPath,['server/voice/prepare.mjs']);
