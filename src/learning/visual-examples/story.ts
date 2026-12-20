import type { Frame, Story } from "../curriculum/story";
import { numeral } from "../curriculum/story";
import type { Example, Panel, VisualQuestion } from "./engine";

export interface PictureState {
  panels?: Panel[];
  marks?: string[];
  offset?: number;
  moved?: number;
  folded?: boolean;
  highlight?: number;
  counted?: number;
}
interface PictureFrame extends Frame {
  picture: PictureState;
}
export interface PictureStory extends Story {
  frames: PictureFrame[];
}
const ids = (panel: number, n: number, from = 0) =>
  Array.from({ length: n }, (_, i) => panel + "-" + (i + from));

// A frame describes a reversible change to the worked picture. Manual marks,
// dealt cards and answers are owned by the exercise, never by the player.
export function exampleStory(entry: Example, v: VisualQuestion): PictureStory {
  const { question: q, panels, divisionGroups } = v;
  const [a = 0, b = 0, c = 0] = q.model.values;
  const end = q.expected;
  const noun = entry.theme;
  const frames: PictureFrame[] = [];
  const add = (value: number | string, words: string, picture: PictureState = {}, skipCount = false) =>
    frames.push({ value: typeof value === "number" ? numeral(value) : value, words, picture, skipCount });
  const story = (cue: string, action: string, equation: string, follow?: string): PictureStory => ({
    cue,
    action,
    equation,
    follow,
    frames,
  });
  switch (entry.concept) {
    case "menghitung":
      for (let i = 1; i <= a; i++)
        add(i, i === a ? `Angka terakhirnya ${a}. Ada ${a} ${noun}.` : String(i), { marks: ids(0, i) });
      return story("Sentuh setiap gambar satu kali.", "Tandai satu", a + " " + noun);
    case "menjumlah":
      add(a, `Mulai dari ${a}.`, { marks: ids(0, a) });
      for (let i = 1; i <= b; i++)
        add(a + i, i === b ? `Sekarang ada ${end} ${noun}.` : `Tambah satu. ${a + i}.`, {
          marks: [...ids(0, a), ...ids(1, i)],
        });
      return story(
        "Hitung terus saat kelompok kedua datang.",
        "Mulai",
        `${a} + ${b} = ${end}`,
        "Tambah satu",
      );
    case "mengurangi":
      for (let i = 0; i <= b; i++)
        add(a - i, i ? `Ambil satu. Tinggal ${a - i}.` : `Mulai dengan ${a} ${noun}.`, {
          panels: [{ label: "Kelompok awal", count: a, removed: i }],
        });
      return story(
        "Ambil satu per satu. Lihat yang tersisa.",
        "Mulai",
        `${a} − ${b} = ${end}`,
        "Ambil satu",
      );
    case "membandingkan":
      add(a + " ↔ " + a, `Ada ${a} pasangan. Cari yang sendirian.`, { counted: 0 }, true);
      for (let i = 1; i <= end; i++)
        add(i, i === end ? `${end} tanpa pasangan. Itulah selisihnya.` : String(i), {
          marks: ids(1, i, a),
          counted: i,
        });
      return story(
        "Pasangkan atas dan bawah. Hitung yang sendirian.",
        "Pasangkan",
        `${b} − ${a} = ${end}`,
        "Tandai satu",
      );
    case "nilai-tempat":
      for (let i = 1; i <= a; i++)
        add(i * 10, i === 1 ? "Satu kotak penuh berisi sepuluh." : `${i} puluhan. ${i * 10}.`, {
          highlight: i - 1,
        });
      for (let i = 1; i <= b; i++)
        add(a * 10 + i, i === 1 ? `Sekarang satuan lepas. ${a * 10 + i}.` : String(a * 10 + i), {
          highlight: a,
          marks: ids(a, i),
          offset: a * 10,
        });
      return story(
        "Hitung per sepuluh, lalu tambah satuan lepas.",
        "Mulai",
        `${a * 10} + ${b} = ${end}`,
        "Satu langkah",
      );
    case "perkalian":
      for (let i = 1; i <= a; i++)
        add(i * b, i === 1 ? `Satu kelompok berisi ${b}.` : `Tambah ${b} lagi. Jadi ${i * b}.`, {
          highlight: i - 1,
        });
      return story(`Hitung ${b} sekaligus.`, "Satu kelompok", `${a} × ${b} = ${end}`);
    case "pembagian": {
      const groups = divisionGroups!;
      for (let i = 0; i <= end; i++)
        add(
          i,
          i === 0
            ? `Bagikan ${a} ke ${groups} kelompok.`
            : i === end
              ? `Habis. Setiap kelompok mendapat ${end}.`
              : `Sekarang ${i} di tiap kelompok.`,
          {
            panels: [
              { label: "Belum dibagikan", count: a - i * groups },
              ...panels.map((p) => ({ ...p, count: i })),
            ],
          },
        );
      return story(
        "Tiap kelompok mendapat satu tiap putaran.",
        "Siapkan",
        `${a} ÷ ${groups} = ${end}`,
        "Satu putaran",
      );
    }
    case "pecahan":
    case "desimal": {
      const decimal = entry.concept === "desimal";
      add("?/" + b, `Ada ${b} bagian sama besar. Hitung yang berwarna.`, { counted: 0 }, true);
      for (let i = 1; i <= a; i++)
        add(
          decimal ? i / 10 : i,
          decimal
            ? `${i} per sepuluh. ${numeral(i / 10)}.`
            : i === a
              ? `${a} bagian berwarna. Tulis ${a} di atas.`
              : String(i),
          { counted: i },
        );
      return story(
        "Hitung bagian berwarna saja.",
        "Lihat bagian",
        decimal ? `${a}/10 = ${numeral(end)}` : `${a} dari ${b} = ${a}/${b}`,
        "Tandai satu",
      );
    }
    case "pecahan-senilai":
      add(`${a}/${b}`, "Dua gambar sama besar. Cocokkan warnanya.", { folded: true }, true);
      add("?/8", "Belah tiap bagian jadi dua. Luas warna tetap.", { counted: 0 }, true);
      for (let i = 1; i <= end; i++)
        add(i, i === end ? `Sekarang ${end} per delapan. Luasnya sama.` : String(i), { counted: i });
      return story(
        "Lihat warna yang sama saat garis bertambah.",
        "Cocokkan",
        `${a}/${b} = ${end}/${2 * b}`,
        "Satu langkah",
      );
    case "rata-rata":
      for (let i = 0; i <= b - a; i++)
        add(
          i === b - a ? b : a + i,
          i === 0
            ? `Ada ${a + b + c} ${noun}. Ratakan ketiga kelompok.`
            : i === b - a
              ? `Sekarang sama banyak. Masing-masing ${b}.`
              : "Pindahkan satu dari hari ketiga ke hari pertama.",
          { moved: i, highlight: i ? 0 : 2 },
        );
      return story(
        "Pindahkan dari yang paling banyak ke yang paling sedikit.",
        "Bandingkan",
        `${a + b + c} ÷ 3 = ${b}`,
        "Pindah satu",
      );
    case "perbandingan": {
      const basket = panels[2]!.icon === "basket";
      for (let i = 1; i <= a; i++)
        add(i * b, `${i} ${basket ? "keranjang" : noun}. Ada ${i * b} ${basket ? noun : "roda"}.`, {
          marks: ids(2, i),
        });
      return story(
        `Satu ${basket ? "keranjang" : noun} punya ${b} ${basket ? noun : "roda"}.`,
        "Satu lagi",
        `${a} × ${b} = ${end}`,
      );
    }
  }
}
