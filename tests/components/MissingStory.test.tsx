import { independentInquirySet } from "../../src/learning/independent-inquiry";
import { everydayPoint } from "../../src/components/guide/EverydayScene";
import { renderToString } from "preact-render-to-string";
import MissingPicture, { subjectAt, subjectPoint } from "../../src/components/guide/MissingPicture";
import { requestedSubject } from "../../src/learning/missing-question";
import { detail, type Mystery } from "../../src/learning/missing-story";
import type { DetectiveQuestion } from "../../src/learning/detective-story";
import { describe, it, expect } from "vitest";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { openSet, mixedPack } from "../../src/learning/mixed-practice";
import { twoStepSet, lastValue } from "../../src/learning/two-step-story";
import { detectiveSet } from "../../src/learning/detective-story";
import { dailyResult } from "../../src/learning/daily-story";
import { freeValue } from "../../src/learning/free-story";
import {
  comparison,
  demoStory,
  inquirySet,
  inspect,
  publicStory,
  unknowns,
  opening,
  type Needed,
} from "../../src/learning/missing-story";

function exercise(id: string, seed: number) {
  const source = generateQuestion(id, seed);
  const book = openSet(source, openSet(source, mixedPack(source)));
  const cases = detectiveSet(source, twoStepSet(source, twoStepSet(source, book)));
  return { source, cases, set: inquirySet(source, cases) };
}
describe("Apa yang kurang?", () => {
  it.each(lessons.map((l) => l.id))("%s asks for actual unknowns, not guesses or distractors", (id) => {
    const errors: string[] = [];
    const masks = new Set<string>(),
      places = new Set<number>();
    for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
      const { source, cases, set } = exercise(id, seed);
      const check = (value: boolean, label: string) => {
        if (!value) errors.push(label + " " + seed);
      };
      const own = set.stories.find((s) => s.q.lessonId === id && s.missing.length)!;
      masks.add(own.missing.join("+"));
      places.add(set.stories.findIndex((s) => !s.missing.length));
      check(
        set.stories.length === 4 &&
          set.stories
            .map((s) => s.missing.length)
            .sort()
            .join("") === "0112",
        "mix",
      );
      const again = inquirySet(source, set);
      const old = cases.tasks.find((t) => t.question.lessonId === id)!.question;
      check(own.q.expected !== old.expected && lastValue(own.q) !== lastValue(old), "fresh from detective");
      check(
        lastValue(again.tasks.find((t) => t.question.lessonId === id)!.question) !== lastValue(own.q),
        "fresh repeat",
      );
      const demo = demoStory(own.q);
      check(lastValue(demo.q) !== lastValue(own.q), "new example");
      for (const story of set.stories.filter((t) => t.q.lessonId === id)) {
        const { q, missing } = story;
        const n = lastValue(q);
        check(freeValue(q, dailyResult(q, n)) === n, "read");
        check(
          inspect(story, [], "other") === "unused" && inspect(story, [], "known") === "shown",
          "cannot request everything",
        );
        check(!/NaN|undefined/.test(publicStory(story, [])), "description");
        for (const order of [missing, missing.slice().reverse()]) {
          const asked: Needed[] = [];
          for (const slot of order) {
            check(unknowns(story, asked).length > 0 && inspect(story, asked, slot) === "reveal", "missing");
            const counter = comparison(q, slot);
            check(
              counter.result !== counter.changed &&
                counter.reply !== counter.alternate &&
                Number.isFinite(counter.changed) &&
                counter.ask.endsWith("?"),
              "independent " + slot,
            );
            check(id === "bilangan-negatif" || counter.changed >= 0, "negative");
            const limits: Record<string, number> = {
              pecahan: 4,
              "tambah-pecahan": 12,
              "pecahan-senilai": 8,
              persen: 100,
              desimal: 1,
              sudut: 360,
            };
            check(counter.changed <= (limits[id] ?? Infinity), "too large");
            asked.push(slot);
            check(inspect(story, asked, slot) === "shown", "already visible");
          }
          check(!unknowns(story, asked).length, "complete");
        }
        check(opening(q).value !== opening(q).alternate, "different inputs");
      }
    }
    expect(errors.slice(0, 6)).toEqual([]);
    expect(masks.size).toBe(3);
    expect(places.size).toBeGreaterThan(1);
  });
});

// Two mathematically different stories must be indistinguishable until
// the child asks for the missing fact, even if the other fact is visible.
function withOtherOpening(q: DetectiveQuestion): DetectiveQuestion {
  const d = opening(q);
  const values = [...q.model.values];
  const model = { ...q.model, values };
  switch (q.lessonId) {
    case "diskon":
      model.basePrice = d.alternate;
      break;
    case "bilangan-negatif":
      values[0] = d.alternate;
      values[1] = d.subtotal;
      break;
    case "median":
      values[values.indexOf(q.expected)] = d.alternate;
      break;
    case "tambah-pecahan":
    case "volume":
    case "perbandingan":
      values[2] = d.alternate;
      break;
    case "menjumlah":
    case "nilai-tempat":
    case "tambah-puluhan":
    case "kurang-puluhan":
    case "waktu":
    case "perkalian":
    case "luas":
    case "sudut":
    case "rata-rata":
      values[1] = d.alternate;
      break;
    default:
      values[0] = d.alternate;
  }
  return { ...q, model, expected: d.subtotal };
}

describe("Bukti di layar", () => {
  it.each(lessons.map((l) => l.id))("%s does not expose hidden counts in text or drawings", (id) => {
    const { set } = exercise(id, 17);
    const story = set.stories.find((s) => s.missing.length && s.q.lessonId === id)!;
    const q = story.q;
    const closed: Mystery = { q, missing: ["opening", "change"], sealedOther: true };
    const html = (s: Mystery, asked: Needed[] = []) =>
      renderToString(<MissingPicture story={s} asked={asked} />);
    const before = html(closed);
    const twin = { ...closed, q: withOtherOpening(q) };
    expect(lastValue(twin.q)).not.toBe(lastValue(q));
    expect(detail(twin.q, "opening").reply).not.toBe(detail(q, "opening").reply);
    expect(html(twin)).toBe(before);
    expect(html(twin, ["change"])).toBe(html(closed, ["change"]));
    expect(html(twin, ["opening"])).not.toBe(html(closed, ["opening"]));
    expect(before.match(/class="ask-envelope"/g)).toHaveLength(3);
    expect(before).not.toMatch(
      /undefined|NaN|Infinity|data-correct|data-review|ask-pin|ask-guide|<button|<input|<select|<audio/,
    );
    expect(before).toBe(
      html({
        ...closed,
        q: {
          ...q,
          clues: { ...q.clues, extra: q.clues.extra + 1 },
          event: { ...q.event, amount: q.event.amount + 1 },
        },
      }),
    );
    for (const part of ["change", "opening"] as const) {
      const pos = subjectPoint(q, part);
      expect(subjectAt(closed, [], pos)).toBe(part);
      expect(inspect(closed, [part], subjectAt(closed, [part], pos))).toBe("shown");
      expect(html(closed, [part]).match(/class="ask-envelope"/g)).toHaveLength(2);
      expect(requestedSubject(q, detail(q, part).ask)).toBe(part);
    }
    expect(subjectAt(closed, [], subjectPoint(q, "other"))).toBe("other");
    expect(html(closed, ["opening", "change"]).match(/class="ask-envelope"/g)).toHaveLength(1);
    expect(requestedSubject(q, "berapa?")).toBeUndefined();
    expect(requestedSubject(q, String(lastValue(q)))).toBeUndefined();
  });
  it("accepts specific short questions and invites pointing for an ambiguous request", () => {
    const { set } = exercise("menjumlah", 44);
    const fish = set.stories.find((t) => t.q.lessonId === "menjumlah")!.q;
    const q: DetectiveQuestion = { ...fish, clues: { ...fish.clues, mode: "numbers" } };
    expect(requestedSubject(q, "ikan di kantong berapa?")).toBe("opening");
    expect(requestedSubject(q, "ada berapa ikan di toples?")).toBe("change");
    expect(requestedSubject(q, "Berapa siput?")).toBe("other");
    for (const vague of [
      "ikan?",
      "sisanya berapa",
      "semua ikan",
      "ikan masuk dan keluar",
      "berapa ikan di akuarium sekarang?",
    ])
      expect(requestedSubject(q, vague)).toBeUndefined();
    const team: DetectiveQuestion = { ...q, clues: { ...q.clues, mode: "teams", badge: "hati" } };
    expect(requestedSubject(team, "ikan di stoples")).toBeUndefined();
    expect(requestedSubject(team, "ikan hati yang pindah?")).toBe("change");
    expect(requestedSubject(team, "ikan bintang yang pindah?")).toBe("other");
  });
});

describe("Tanya sendiri", () => {
  it.each(lessons.map((l) => l.id))("%s varies the missing subject and accepts either order", (id) => {
    const masks = new Set<string>();
    for (const seed of [...Array.from({ length: 100 }, (_, i) => i), 2147483647]) {
      const { source, set } = exercise(id, seed);
      const pack = independentInquirySet(source, set);
      const again = independentInquirySet(source, pack);
      for (const [round, prev] of [
        [pack, set],
        [again, pack],
      ] as const) {
        expect(round.stories.map((s) => s.missing.length).sort()).toEqual([0, 1, 1, 2]);
        expect(round.stories.find((s) => !s.missing.length)?.sealedOther).toBe(true);
        expect(round.stories[0]!.missing.length).toBeLessThan(2);
        expect(round.stories.map((s) => s.missing.length + Number(s.sealedOther)).sort()).toEqual([
          1, 1, 2, 2,
        ]);
        const s = round.stories.find((t) => t.q.lessonId === id && t.missing.length)!;
        masks.add(s.missing.join());
        expect(s.unmarked).toBe(true);
        const old = prev.stories.find((t) => t.q.lessonId === id && t.missing.length)!;
        expect(s.missing).not.toEqual(old.missing);
        expect(lastValue(s.q)).not.toBe(lastValue(old.q));
        expect(freeValue(s.q, dailyResult(s.q, lastValue(s.q)))).toBe(lastValue(s.q));
        expect(lastValue(demoStory(s.q).q)).not.toBe(lastValue(s.q));
        for (const order of [s.missing, s.missing.slice().reverse()]) {
          const asked: Needed[] = [];
          for (const p of order) {
            const mark = subjectAt(s, asked, everydayPoint(s.q, p));
            expect(mark).toBe(p);
            expect(inspect(s, asked, mark)).toBe("reveal");
            expect(comparison(s.q, p).changed).not.toBe(lastValue(s.q));
            asked.push(p);
            expect(inspect(s, asked, mark)).toBe("shown");
          }
          expect(unknowns(s, asked)).toEqual([]);
        }
      }
    }
    expect(masks.size).toBe(3);
  });
  it.each(lessons.map((l) => l.id))(
    "%s uses identical illustrations with and without the quantities",
    (id) => {
      const { source, set } = exercise(id, 17);
      const q = independentInquirySet(source, set).stories.find(
        (t) => t.q.lessonId === id && t.missing.length,
      )!.q;
      const story: Mystery = { q, missing: ["opening", "change"], sealedOther: true, unmarked: true };
      const html = (s: Mystery, asked: Needed[] = []) =>
        renderToString(<MissingPicture story={s} asked={asked} />);
      const original = html(story);
      expect(original).not.toMatch(
        /[Aa]mplop|(?:data|angka|waktu) tertutup|ask-envelope|ask-pin|ask-guide|data-correct|data-review|data-missing|<button|<input|<select|<audio|NaN|undefined|Infinity/,
      );
      const twin = { ...story, q: withOtherOpening(q) };
      expect(html(twin)).toBe(original);
      expect(html(twin, ["change"])).toBe(html(story, ["change"]));
      expect(html(twin, ["opening"])).not.toBe(html(story, ["opening"]));
      expect(
        html({
          ...story,
          q: {
            ...q,
            event: { ...q.event, amount: q.event.amount + 1 },
            clues: { ...q.clues, extra: q.clues.extra + 1 },
          },
        }),
      ).toBe(original);
      const scene = (markup: string) => {
        const root = new DOMParser().parseFromString(markup, "text/html");
        const art = root.querySelector(".solo-art")!;
        art.removeAttribute("aria-label");
        const labels = art.querySelectorAll(".every-count");
        labels.forEach((el) => el.remove());
        return { picture: art.outerHTML, labels: labels.length };
      };
      const initial = scene(original);
      for (const parts of [["opening"], ["change"], ["change", "opening"]] as Needed[][]) {
        const after = scene(html(story, parts));
        expect(after.picture).toEqual(initial.picture);
        expect(after.labels).toBe(initial.labels + parts.length);
      }
      expect(subjectAt(story, [], [1, 1])).toBe("outside");
      expect(subjectAt(story, [], everydayPoint(q, "other"))).toBe("other");
      expect(inspect(story, [], "other")).toBe("unused");
    },
  );
});
