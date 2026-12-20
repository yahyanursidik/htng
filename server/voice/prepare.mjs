import {prepareNumbers} from './numbers.mjs';
import {execFileSync} from 'node:child_process';
import {mkdirSync,renameSync} from 'node:fs';
import {recordings} from '../../src/lib/voice-lines.ts';
import {loadNarrator} from './narrator.mjs';
import {generateQuestion} from '../../src/learning/curriculum/engine.ts';
import {lessons} from '../../src/learning/curriculum/catalog.ts';

const narrator=loadNarrator({preparing:true});
if(!narrator)throw new Error('Siapkan profil suara lokal terlebih dahulu.');
try{
  await prepareNumbers(narrator);
  const output='public/audio/pemandu';
  mkdirSync(output,{recursive:true});
  for(const [name,text] of Object.entries(recordings)){
    const wav=await narrator.audio(text);
    const file=output+'/'+name+'.mp3';
    const temp='.cache/pemandu/'+name+'.mp3';
    execFileSync('ffmpeg',['-v','error','-y','-f','wav','-i','pipe:0','-map_metadata','-1','-b:a','80k',temp],{input:wav});
    renameSync(temp,file);
  }
  const lines=new Set([
    ...Array.from({length:101},(_,i)=>String(i)),
    'Ayo petik apel! Ketuk setiap apel di pohon.',
    'Tambah lagi, yuk! Petik juga apel kuningnya.',
    'Ambil satu apel. Ketuk keranjang untuk mengambil satu apel.',
    'Susun sendok di meja. Sentuh setiap sendok satu kali sambil menghitung.',
    'Sekarang ketuk satu cara.', 'Pilih cara lain.', 'Hitung lagi. Ketuk apel satu per satu.',
    'Ada berapa apel? Ketuk apel satu per satu. Pilih atau tulis jawaban, lalu pilih alasannya.',
    'Caramu sudah tepat. Coba lagi angkanya. Ketuk setiap apel sekali. Lihat angka terakhir. Tekan tombol bergambar kalkulator untuk menghitung lagi.',
    'Pilih kelasmu dari satu sampai enam. Baru mulai? Tekan tombol hijau di dekat tiga apel untuk belajar menghitung.',
    'Pilih gambar mobil, motor, mangga, stroberi, atau semangka. Lalu pilih contoh untuk dicoba.',
    'Pilih kelas. Coba susun benda, lihat gambarnya, lalu pilih angka.'
  ]);
  for(let n=0;n<=9;n++){
    lines.add(n+'. Dengarkan ketiga cara.');
    lines.add(n+'. Pilih angka ini di bawah.');
    lines.add('Sekarang '+n);
    if(n>=4){
      lines.add(`Ya. Angka terakhirnya ${n}. Jadi ada ${n} apel. Tekan panah untuk soal berikutnya.`);
    }
  }
  for(let n=1;n<=5;n++)lines.add(`Soal ${n}. Ada berapa apel? Ketuk apel satu per satu. Lalu ketuk angkanya.`);
  for(let n=0;n<=5;n++)lines.add(`Sesi selesai. ${n} dari 5 soal tepat. Yuk, istirahat dari layar. Susun sendok di meja. Sentuh setiap sendok satu kali sambil menghitung.`);
  for(const lesson of lessons.filter(l=>l.grade===1)){
    for(const reason of generateQuestion(lesson.id,0).reasons){
      lines.add(reason);
      lines.add(reason+' Tekan tombol centang untuk memeriksa.');
      for(let n=1;n<=3;n++)lines.add('Cara '+n+'. '+reason);
    }
  }
  let count=0;
  for(const line of lines){
    await narrator.audio(line);
    count++;
    if(count%25===0)console.log(count,'dari',lines.size);
  }
  console.log(lines.size,'ucapan siap diputar dari cache lokal.');
}finally{narrator.close();}
