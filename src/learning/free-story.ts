import type { Question } from "./curriculum/engine";
import { dailyStory } from "./daily-story";
import { denominatorFor, writtenEvidence } from "./open-practice";
import { lastValue, readStep, secondEvent } from "./two-step-story";

// In this round there is just one question. Do not read the earlier
// sub-question or the generator's suggested method into the picture label.
export function freeStory(q: Question) {
  const info = dailyStory(q),
    event = secondEvent(q);
  const ask: Record<string, string> = {
    mengurangi: "Berapa burung masih di dahan?",
    membandingkan: "Berapa sendok lagi untuk semua mangkuk?",
    waktu: "Berapa jam dari masuk oven sampai dingin?",
    pembagian: "Sekarang berapa jeruk di piring biru?",
    "pecahan-senilai": "Berapa bagian bercokelat yang tersisa?",
    diagram: "Berapa selisih penjualan pagi dan siang?",
    "rata-rata": "Sekarang tiap anak punya berapa kelereng?",
    perbandingan: "Berapa jeruk lagi untuk semua gelas?",
    median: "Berapa detik waktu Bima?",
  };
  const facts: Record<string, string> = {
    bangun: "Tiap sisi perlu satu pita.",
    pembagian: "Jeruk dibagi rata.",
    faktor: "Semua baris sama panjang.",
    "rata-rata": "Kelereng dibagi rata.",
    perbandingan: "Resepnya sama.",
    membandingkan: "Satu sendok tiap mangkuk.",
    keliling: "Pita mengelilingi bingkai.",
  };
  const detail =
    q.lessonId === "pembagian" ? "Piring biru mendapat " + event.amount + " jeruk lagi." : event.caption;
  return {
    title: info.title,
    ask: ask[q.lessonId] ?? event.ask,
    caption: [facts[q.lessonId], detail].filter(Boolean).join(" "),
    facts: [info.facts, facts[q.lessonId], detail].filter(Boolean).join(" "),
  };
}

export function freeValue(q: Question, input: string) {
  const d = denominatorFor(q.lessonId);
  const parts = d && /^(\d{1,6})\s*\/\s*(\d{1,6})$/.exec(input.trim());
  if (parts) {
    const scaled = (Number(parts[1]) * d) / Number(parts[2]);
    return Number.isInteger(scaled) && scaled <= 999999 ? scaled : null;
  }
  return readStep(q, input);
}

function normalize(s: string) {
  return s
    .replace(/[xX×]/g, "*")
    .replace(/[÷:]/g, "/")
    .replaceAll("−", "-")
    .replace(/°(?!C)/gi, "")
    .trim();
}

// Strip only a pair that encloses the entire expression.
function unwrap(s: string): string {
  while (s.startsWith("(") && s.endsWith(")")) {
    let depth = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "(") depth++;
      if (s[i] === ")") depth--;
      if (depth < 0 || (!depth && i < s.length - 1)) return s;
    }
    if (depth) return s;
    s = s.slice(1, -1);
  }
  return s;
}

// Keep signed quantities, so regrouping is possible without accepting an
// unrelated sum that happens to have the same value. Never execute input.
function terms(s: string): number[] | null {
  const source = unwrap(s);
  if (/^\d{1,6}$/.test(source)) return [Number(source)];
  let depth = 0;
  for (let i = source.length - 1; i >= 0; i--) {
    const c = source[i]!;
    if (c === ")") depth++;
    if (c === "(") depth--;
    if (depth < 0) return null;
    if (depth === 0 && (c === "+" || c === "-")) {
      const l = terms(source.slice(0, i)),
        r = terms(source.slice(i + 1));
      return l && r ? [...l, ...r.map((n) => (c === "+" ? n : -n))] : null;
    }
  }
  return null;
}
function regrouped(q: Question, s: string) {
  const [a = 0, b = 0] = q.model.values;
  const { kind, amount } = secondEvent(q);
  const other = kind === "out" ? -amount : amount;
  const sets: Record<string, number[]> = {
    menjumlah: [a, b, other],
    "tambah-puluhan": [a, b, other],
    mengurangi: [a, -b, other],
    "kurang-puluhan": [a, -b, other],
    membandingkan: [b, -a, other],
    diagram: [b, -a, other],
    waktu: [b, -a, other],
    panjang: [a + 2, -2, other],
    "nilai-tempat": [10 * a, b, other],
    "bilangan-negatif": [a, -(a - b), other],
    keliling: [a, b, a, b, other],
  };
  const goal = sets[q.lessonId];
  if (!goal || !/^[0-9()+-]+$/.test(s)) return false;
  const values = terms(s);
  return !!values && values.sort().join("|") === goal.sort().join("|");
}

// In two notes, the subtotal can come from any valid grouping. Expand
// it back into the second expression and check all signed story quantities.
function connectedSum(q: Question, prior: string, expr: string) {
  if (/\d\s+\d/.test(prior)) return false;
  const [left = "", answer, ...rest] = prior.replace(/\s+/g, "").split("=");
  if (rest.length || !/^[0-9()+-]+$/.test(left)) return false;
  const pieces = terms(left);
  if (!pieces || pieces.length < 2) return false;
  const subtotal = pieces.reduce((total, n) => total + n, 0);
  if (answer !== undefined && freeValue(q, answer) !== subtotal) return false;
  const first = String(subtotal);
  const expanded = "(" + left + ")";
  const tail = expr.slice(first.length);
  if (expr.startsWith(first) && /^[+-]/.test(tail) && regrouped(q, expanded + tail)) return true;
  const head = expr.slice(0, -first.length);
  return expr.endsWith(first) && /[+-]$/.test(head) && regrouped(q, head + expanded);
}

export function writtenPlan(q: Question, raw: string) {
  if (!raw.trim() || raw.length > 128) return false;
  const { kind, amount } = secondEvent(q);
  const id = q.lessonId;
  const d = denominatorFor(id);
  const rows = normalize(raw).split(/(?:;|→|\n)/);
  if (rows.length > 2 || rows.some((x) => !x.trim())) return false;
  const line = rows.pop()!;
  const [formula = "", total, ...more] = line.split("=");
  if (more.length || (total !== undefined && freeValue(q, total) !== lastValue(q))) return false;
  const prior = rows[0];
  if (/\d\s+\d/.test(formula)) return false;
  let expr = unwrap(formula.replace(/\s+/g, ""));
  if (id === "diskon") expr = expr.replace(/rp/gi, "").replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1");
  if (id === "desimal") expr = expr.replaceAll(",", ".");
  if (!/^[\d.*+/%()-]+$/.test(expr)) return false;
  if (prior !== undefined) {
    if (connectedSum(q, prior, expr)) return true;
    if (prior.trim().endsWith("=") || !writtenEvidence(q, prior)) return false;
  } else if (regrouped(q, expr)) return true;
  // Dividing each metre in half and converting a half-length are both valid.
  if (!prior && id === "satuan") {
    const metres = q.model.values[0]!;
    for (const [x, y] of [
      [metres, 100],
      [100, metres],
    ] as const) {
      if (
        [
          x + "*(" + y + "/" + amount + ")",
          "(" + x + "/" + amount + ")*" + y,
          x + "/" + amount + "*" + y,
        ].includes(expr)
      )
        return true;
    }
  }
  const op = { in: "+", out: "-", copies: "*", split: "/" }[kind];
  const scalar = kind === "copies" || kind === "split";
  const inputs = [String(amount)];
  if (d) inputs.push(amount + "/" + d);
  if (id === "persen") inputs.push(amount + "%");
  const accepts = (s: string, change: string) => {
    const base = unwrap(s);
    if (!base) return false;
    if (scalar && s === base && /[+-]/.test(base)) return false;
    if (id === "pecahan-senilai" && !prior) {
      const a = q.model.values[0]!;
      if (change.includes("/")) return [a + "/4", 2 * a + "/8"].includes(base);
      return writtenEvidence(q, base);
    }
    if (d && base.includes("/") !== change.includes("/")) return false;
    if (prior !== undefined) return freeValue(q, base) === q.expected;
    if (id === "menghitung" || id === "bangun" || id === "pecahan") {
      if (freeValue(q, base) === q.expected) return true;
    }
    if (id === "tambah-pecahan" && change.includes("/") && !base.endsWith("/12")) return false;
    return writtenEvidence(q, base);
  };
  for (const change of inputs) {
    if (expr.endsWith(op + change) && accepts(expr.slice(0, -change.length - 1), change)) return true;
    if (
      (kind === "in" || kind === "copies") &&
      expr.startsWith(change + op) &&
      accepts(expr.slice(change.length + 1), change)
    )
      return true;
  }
  return false;
}

export function diagnose(q: Question, value: number) {
  const { amount, kind } = secondEvent(q);
  const n = q.expected;
  if (value === lastValue(q)) return "right";
  if (value === n) return "unchanged";
  if (value === amount) return "change-only";
  const reversed = { in: n - amount, out: n + amount, split: n * amount, copies: n / amount }[kind];
  return Math.abs(value - reversed) < 1e-8 ? "reverse" : "other";
}
