import { childRequest } from "../question-phrases";
import { expect, test, type Page, type Locator } from "@playwright/test";
import { independentInquirySet } from "../../src/learning/independent-inquiry";
import { everydayPoint } from "../../src/components/guide/EverydayScene";
import {
  audit,
  plainShots,
  wordShots,
  askShots,
  detectiveShots,
  pairShots,
  writeFeedbackReport,
} from "../feedback-report.mjs";
import { games } from "../../src/learning/cpa/engine";
import { numeral } from "../../src/learning/curriculum/story";
import { followEvent, secondEvent, lastValue, twoStepSet } from "../../src/learning/two-step-story";
import { dailyStory, dailyResult } from "../../src/learning/daily-story";
import { generateQuestion, type Question } from "../../src/learning/curriculum/engine";
import { getExample } from "../../src/learning/visual-examples/engine";
import { lessonSeeds, soloTask, type SoloTask } from "../../src/learning/independent-practice";
import { detectiveSet, factsFor, type DetectiveQuestion } from "../../src/learning/detective-story";
import {
  inquirySet,
  publicStory,
  detail,
  comparison,
  type InquirySet,
  type Mystery,
  type Subject,
  type Needed,
} from "../../src/learning/missing-story";
import { sampleWork, factPoints, frogPoints } from "../../src/components/guide/free-marks";
import { workingFor, planFor } from "../open-work";
import { exampleStrokes, type Point, type Stroke } from "../../src/components/guide/marked-work";
import { lessonScene } from "../../src/components/guide/reason-scene";
import { mixedPack, openSet, type MixedTask } from "../../src/learning/mixed-practice";
import { answer, cases, finishLab, openExercise, ready, silentExercises, sizes, tap } from "./feedback";

silentExercises();
const dialog = (page: Page) => page.locator(".solo-sheet[open]");
const memory = (page: Page) => page.evaluate(() => JSON.stringify(localStorage));
function sourceFor({ url, q }: (typeof cases)[number]) {
  const lessonId = "gameId" in q ? games.find((g) => g.id === q.gameId)!.lessonId : q.lessonId;
  const avoid = url.startsWith("/belajar/")
    ? generateQuestion(lessonId, lessonSeeds(lessonId, q.seed)[1]!).expected
    : undefined;
  return {
    lessonId,
    seed: q.seed,
    expected: q.expected,
    correctReason: q.correctReason,
    avoid,
    theme: url.startsWith("/contoh/") ? getExample(url.split("/")[2]!).theme : undefined,
  };
}
async function measure(page: Page) {
  for (const [width, scale] of sizes) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 812 });
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale + "%";
      const root = document.querySelector<HTMLDialogElement>(".solo-sheet[open]")!;
      const fail = (what: string) => {
        throw Error(
          [
            location.pathname,
            innerWidth,
            scale,
            root.querySelector(".solo-page")?.getAttribute("data-stage"),
            what,
          ].join(" "),
        );
      };
      if (root.scrollWidth > root.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1)
        fail("overflow");
      const viewport = root.getBoundingClientRect();
      if (viewport.top < 0 || viewport.bottom > innerHeight + 1) fail("outside viewport");
      for (const el of root.querySelectorAll<HTMLElement>(
        "button,.solo-number b,.solo-art,.solo-heading,.solo-method svg,.solo-path span,.open-method,.open-value,.open-trace,.open-record",
      )) {
        const rect = el.getBoundingClientRect();
        if (
          rect.left < viewport.left - 1 ||
          rect.right > viewport.right + 1 ||
          el.scrollWidth > el.clientWidth + 2
        )
          fail("clipped " + el.className + " " + [rect.left, rect.width, el.scrollWidth].join(","));
        if (el.matches(".solo-path span") && el.scrollHeight > el.clientHeight + 1)
          fail("clipped step number");
        if (el.tagName === "BUTTON" && (rect.height < 44 || rect.width < 44)) fail("small " + el.className);
        if (el.matches(".solo-method svg") && rect.width < 155) fail("small diagram");
      }
    }, scale);
  }
  await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
}
async function checkClean(page: Page, stage: "number" | "method") {
  const screen = dialog(page);
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-stage", stage);
  await expect(
    screen.locator(
      ".why-card,.step-coach,.match-hand,.pick-hand,[data-coach-match],[data-previous],.solo-choices [aria-pressed=true],.solo-check",
    ),
  ).toHaveCount(0);
  if (stage === "number") {
    await expect(screen.locator(".solo-number")).toHaveCount(3);
    await expect(screen.locator(".solo-art:has(>*),.solo-piece").first()).toBeVisible();
    await expect(screen.locator(".solo-method")).toHaveCount(0);
  } else await expect(screen.locator(".solo-method .reason-drawing")).toHaveCount(3);
}
async function complete(page: Page, task: SoloTask, layout = false) {
  const screen = dialog(page);
  await checkClean(page, "number");
  const shots = task.pair && pairShots && new URL(page.url()).pathname.startsWith("/belajar/");
  if (shots) await screen.screenshot({ path: ".cache/pair-art/" + task.question.lessonId + ".png" });
  if (layout) await measure(page);
  await screen.locator('.solo-number[aria-label="' + numeral(task.question.expected) + '"]').tap();
  await checkClean(page, "method");
  if (task.pair) {
    const picture = screen.locator(".pair-stage .solo-art");
    const width = await picture.evaluate((e) => e.getBoundingClientRect().width);
    await screen.locator(".pair-zoom").tap();
    await expect(screen.locator(".pair-zoom")).toHaveAttribute("aria-expanded", "true");
    expect(await picture.evaluate((e) => e.getBoundingClientRect().width)).toBeGreaterThan(width);
    await checkClean(page, "method");
    await screen.locator(".pair-zoom").tap();
    const distinct = await screen
      .locator(".solo-method .pair-model")
      .evaluateAll((nodes) => new Set(nodes.map((n) => n.outerHTML)).size);
    expect(distinct).toBe(3);
    await expect(screen.locator(".pair-link")).toHaveCount(0);
    if (shots) await screen.screenshot({ path: ".cache/pair-art/" + task.question.lessonId + "-cards.png" });
  }
  if (layout) await measure(page);
  await screen.locator(".solo-method").nth(task.question.correctReason).tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "alone");
  if (layout) await measure(page);
  await expect(screen.locator(".why-card>span[data-ok=true]")).toHaveCount(2);
}
test("from illustrated help to a new number and a new reasoning choice in every topic", async ({ page }) => {
  test.setTimeout(audit ? 420000 : 70000);
  page.setDefaultTimeout(12000);
  const rows = ["Halaman,Soal dibantu,Soal baru,Posisi alasan berubah,Ukuran per tahap,Tepat tanpa bantuan"];
  const pairs = [
    "Halaman,Materi,Hasil Coba sendiri,Hasil Gambar baru,Angka dan pasangan tepat,Ukuran per tahap,Tanpa petunjuk",
  ];
  for (const entry of cases) {
    const { url, q } = entry;
    if (
      !audit &&
      ![
        "/belajar/menghitung",
        "/belajar/sudut",
        "/belajar/diskon",
        "/cpa/bagi",
        "/contoh/motor-perbandingan",
        "/contoh/mangga-pecahan",
      ].includes(url)
    )
      continue;
    if (audit && (rows.length - 1) % 10 === 0) console.log(`Latihan ${rows.length}/${cases.length} ${url}`);
    await page.setViewportSize({ width: 375, height: 812 });
    await openExercise(page, url);
    const value = numeral(q.expected);
    for (let i = 0; i < 2; i++) {
      await answer(page, (q.correctReason + 1) % 3, value);
      await page.locator(".repair-back").tap();
    }
    const steps = page.locator(".step-coach");
    const total = Number(await steps.getAttribute("data-steps"));
    for (let n = 0; n < total && (await steps.getAttribute("data-end")) !== "true"; n++)
      await steps.locator(".step-next").click();
    await page.locator("[data-coach-match=true] .match-hand").waitFor();
    await page.locator("[data-coach-match=true]").tap();
    await page
      .locator(
        ".practice form button[type=submit],.cpa-game form button[type=submit],.example-answer button[type=submit]",
      )
      .tap();
    const trigger = page.locator(".solo-start");
    await expect(trigger, url).toHaveCount(1);
    const before = await memory(page);
    await trigger.tap();
    const task = soloTask(sourceFor(entry));
    expect(task.question.expected).not.toBe(q.expected);
    expect(task.question.correctReason).not.toBe(q.correctReason);
    await complete(page, task, true);
    const paired = soloTask(sourceFor(entry), task, true);
    await dialog(page).locator(".pair-start").tap();
    await expect(dialog(page)).toHaveAttribute("aria-label", "Gambar baru");
    await expect(dialog(page).locator(".solo-page")).toHaveAttribute("data-format", "pair");
    await expect(dialog(page).locator(".pair-picture .solo-art")).toBeVisible();
    expect(paired.question.expected).not.toBe(task.question.expected);
    expect(paired.question.correctReason).not.toBe(task.question.correctReason);
    await complete(page, paired, true);
    await expect(dialog(page).locator(".pair-link[data-match=yes]")).toHaveCount(1);
    await expect(dialog(page).locator(".solo-heading")).toHaveText("Bisa dengan gambar baru!");
    pairs.push(
      [
        url,
        paired.question.lessonId,
        task.question.expected,
        paired.question.expected,
        "ya",
        sizes.length,
        "ya",
      ].join(","),
    );
    await dialog(page).getByRole("button", { name: "Selesai", exact: true }).tap();
    await expect(dialog(page)).toHaveCount(0);
    await expect(trigger).toHaveAttribute("data-outcome", "alone");
    await expect(trigger).toBeFocused();
    expect(await memory(page)).toBe(before);
    rows.push([url, q.expected, task.question.expected, "ya", sizes.length, "ya"].join(","));
  }
  writeFeedbackReport(rows, "coba-sendiri");
  writeFeedbackReport(pairs, "gambar-baru");
});

test("asking for help, going back and reopening cannot manufacture a first-try success", async ({ page }) => {
  await openExercise(page, "/belajar/menghitung");
  await answer(page, 1, "6");
  const before = await memory(page);
  const original = sourceFor(cases.find((e) => e.url === "/belajar/menghitung")!);
  const first = soloTask(original);
  const screen = dialog(page);
  await page.locator(".solo-start").tap();
  await screen.locator(".solo-piece").last().tap();
  await expect(screen.locator(".solo-number[aria-pressed=true]")).toHaveCount(0);
  await screen.locator(".solo-hint").tap();
  await expect(screen.locator(".step-coach")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(screen).toHaveCount(0);
  await page.locator(".solo-start").tap();
  await expect(screen.locator(".step-coach")).toBeVisible();
  await screen.locator("[data-coach-match=true]").tap();
  await screen.locator(".solo-method").nth(first.question.correctReason).tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "together");
  await screen.getByRole("button", { name: "Coba sendiri lagi" }).tap();
  await complete(page, soloTask(original, first));
  expect(await memory(page)).toBe(before);
});

test("correct one part at a time, then remove the coaching for the next task", async ({ page }) => {
  await openExercise(page, "/belajar/menghitung");
  await answer(page, 1, "6");
  const original = sourceFor(cases.find((e) => e.url === "/belajar/menghitung")!);
  const first = soloTask(original),
    correct = first.question.correctReason;
  const screen = dialog(page);
  await page.locator(".solo-start").tap();
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt === 1)
      await screen.locator('.solo-number[aria-label="' + first.question.expected + '"]').tap();
    await screen
      .locator(".solo-method")
      .nth((correct + 1) % 3)
      .tap();
    await screen.locator(".solo-check").tap();
    await expect(screen.locator(".partial-review")).toHaveAttribute("data-fix", "method");
    await screen.locator(".repair-back").tap();
    await expect(screen.locator(".solo-chosen")).toHaveText(String(first.question.expected));
    if (attempt > 1)
      await expect(screen.locator(".step-coach")).toHaveAttribute("data-level", String(attempt));
  }
  await expect(screen.locator(".match-hand")).toBeVisible();
  await screen.locator("[data-coach-match=true]").tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "together");
  await screen.getByRole("button", { name: "Coba sendiri lagi" }).tap();
  await complete(page, soloTask(original, first));
});

// Independently compute these arithmetic answers from the new prompt. Neither
// the old amount nor the location of a correct button is an answer key.
async function finishArithmetic(page: Page, lesson: string, previous: number, seed = 0, family?: number) {
  const screen = dialog(page);
  await checkClean(page, "number");
  await expect(screen.locator(".solo-picture")).toHaveAttribute("data-topic", lesson);
  const sign = await screen.locator(".solo-sign").innerText();
  const [a, b] = (sign.match(/\d+/g) ?? []).map(Number);
  const total =
    lesson === "menghitung"
      ? await screen.locator(".solo-piece").count()
      : sign.includes("+")
        ? a! + b!
        : sign.includes("−")
          ? a! - b!
          : sign.includes("÷")
            ? a! / b!
            : a! * b!;
  expect(total).not.toBe(previous);
  const q = generateQuestion(lesson, 7);
  await screen.locator('.solo-number[aria-label="' + total + '"]').tap();
  await checkClean(page, "method");
  await screen.getByRole("button", { name: q.reasons[q.correctReason]!, exact: true }).tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "alone");
  await applyPicture(page, lesson, total);
  await screen.locator(".mixed-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Soal campuran");
  await expect(screen.locator(".mixed-choice")).toHaveCount(3);
  await expect(screen.locator(".solo-number,.step-coach,.match-hand")).toHaveCount(0);
  if (audit) {
    const origin = { lessonId: lesson, expected: previous, seed, family };
    const paired = soloTask(origin, soloTask(origin), true).question;
    const pack = mixedPack(paired);
    for (const item of pack.tasks) await solveMixed(page, item);
    await screen.locator(".open-start").tap();
    const practice = openSet(paired, pack);
    for (const { question: q } of practice.tasks) {
      await emptyPaper(page, q.lessonId);
      await screen.locator(".open-method input").fill(workingFor(q));
      await screen.locator(".open-value input").fill(numeral(q.expected));
      await screen.locator(".open-check").tap();
      await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "alone");
      await screen.locator(".open-next").tap();
    }
    await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
    await screen.locator(".tale-start").tap();
    for (const { question: q } of openSet(paired, practice).tasks) {
      await storyPages(page, q);
      await screen.locator(".open-method input").fill(workingFor(q));
      await screen.locator(".open-value input").fill(numeral(q.expected));
      await screen.locator(".open-check").tap();
      await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "alone");
      await screen.locator(".open-next").tap();
    }
    await expect(screen.locator(".open-summary .story-picture")).toHaveCount(3);
    await screen.locator(".two-start").tap();
    const linked = twoStepSet(paired, openSet(paired, practice));
    for (const { question } of linked.tasks) await solveLinked(page, question);
    await screen.locator(".free-start").tap();
    const independent = twoStepSet(paired, linked);
    for (const { question } of independent.tasks) await solveFree(page, question);
    await screen.locator(".detect-start").tap();
    const cases = detectiveSet(paired, independent);
    for (const { question } of cases.tasks) await solveDetective(page, question);
    await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
    await screen.locator(".ask-start").tap();
    const guided = inquirySet(paired, cases);
    for (const story of guided.stories) await solveInquiry(page, story);
    const own = await startPlain(page, paired, guided);
    for (const story of own.stories) await solveInquiry(page, story);
    await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(4);
    const written = await beginWords(page, paired, own);
    for (const story of written.stories) await solveWords(page, story);
    await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  }
  await screen.locator(".solo-close").tap();
  await expect(screen).toHaveCount(0);
}

// Read the picture, not the generator's expected value or the position
// assigned to the target. The icons stand for individual visible objects.
async function applyPicture(page: Page, lesson: string, previous: number) {
  const screen = dialog(page);
  await screen.locator(".pair-start").tap();
  await checkClean(page, "number");
  await expect(screen.locator(".pair-picture")).toHaveAttribute("data-topic", lesson);
  const n = await screen.locator(".pair-stage").evaluate((element, id) => {
    const count = (css: string) => element.querySelectorAll(css).length;
    const people = count("[data-person]");
    const digits = Array.from(element.querySelectorAll("text"), (t) => Number(t.textContent)).filter(
      Number.isFinite,
    );
    switch (id) {
      case "menghitung":
        return people;
      case "menjumlah":
        return people;
      case "mengurangi":
        return digits[0]! - count(".pair-travellers [data-person]");
      case "tambah-puluhan":
        return digits[0]! + digits[1]!;
      case "kurang-puluhan":
        return digits[0]! - digits[1]!;
      case "perkalian":
        return count("[data-flower]");
      case "pembagian":
        return count("[data-share]") / people;
      default:
        throw Error(id);
    }
  }, lesson);
  expect(n).not.toBe(previous);
  await screen.locator('.solo-number[aria-label="' + n + '"]').tap();
  await checkClean(page, "method");
  const values = await screen.locator(".solo-method .pair-model").evaluateAll(
    (pictures, id) =>
      pictures.map((pic) => {
        const text = Array.from(pic.querySelectorAll("text"), (t) => t.textContent!);
        if (id === "menghitung") return pic.querySelectorAll("circle").length;
        if (id === "perkalian" || id === "pembagian") {
          const objects = pic.querySelectorAll("[data-object]").length;
          return id === "perkalian" ? objects : objects / text.filter((t) => t === "?").length;
        }
        if (id === "menjumlah" || id === "mengurangi") {
          const [a, sign, b] = text[0]!.split(" ");
          return sign === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
        }
        const [sign, t, u, h, k] = text;
        return Number(t! + u!) + (sign === "+" ? 1 : -1) * Number(h! + k!);
      }),
    lesson,
  );
  expect(
    values.filter((v) => v === n),
    lesson + " " + JSON.stringify(values),
  ).toHaveLength(1);
  await screen.locator(".solo-method").nth(values.indexOf(n)).tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page[data-format=pair]")).toHaveAttribute("data-outcome", "alone");
  await expect(screen.locator(".pair-link[data-match=yes]")).toHaveCount(1);
}

test("each lab ends with a fresh, unpointed problem before leaving the activity", async ({ page }) => {
  test.setTimeout(audit ? 360000 : 65000);
  for (const id of [
    "ten-frame",
    "number-line",
    "symbolic-addition",
    "place-value",
    "story-problem",
    "transfer",
    "explain-strategy",
  ]) {
    await finishLab(page, id);
    const value = Number(await page.locator(".why-card .why-math strong").innerText());
    const before = await memory(page);
    const [left, right] = (await page.locator(".lab-complete .why-math").textContent())!
      .match(/\d+/g)!
      .map(Number);
    await page.locator(".lab-complete .solo-start").tap();
    await finishArithmetic(
      page,
      id === "place-value" ? "tambah-puluhan" : "menjumlah",
      value,
      left! * 10 + right!,
    );
    await expect(page.locator(".lab-finish a")).toHaveCount(2);
    expect(await memory(page)).toBe(before);
  }
});
test("each orchard step and table quiz offers the same operation on a different quantity", async ({
  page,
}) => {
  test.setTimeout(audit ? 360000 : 65000);
  await ready(page, "/");
  for (const lesson of ["menghitung", "menjumlah", "mengurangi"]) {
    const next = page.locator(".orchard-scene button:has(.pick-hand)");
    while (await next.count()) await next.tap();
    const n = await page.locator(".picked-fruit").count();
    await tap(page, n + " apel");
    await page.locator(".orchard-copy .solo-start").tap();
    await finishArithmetic(page, lesson, n, ["menghitung", "menjumlah", "mengurangi"].indexOf(lesson));
    if (lesson !== "mengurangi") await page.locator(".orchard-continue button").tap();
  }
  for (const [path, lesson] of [
    ["", "menjumlah"],
    ["/pengurangan", "mengurangi"],
    ["/perkalian", "perkalian"],
    ["/pembagian", "pembagian"],
  ] as const) {
    await ready(page, "/tabel" + path);
    const example = page.locator(".table-example");
    for (let i = 0; i < 30 && !(await example.locator(".solo-start").count()); i++)
      await example.locator(".tap-picture").tap();
    const exampleResult = Number(await example.locator(".example-math strong").innerText());
    const [initial, family] = (await page
      .locator(".fact-list [aria-pressed=true]")
      .getAttribute("aria-label"))!
      .match(/\d+/g)!
      .map(Number);
    const row = (left: number, total: number) =>
      lesson === "mengurangi" || lesson === "pembagian" ? total : left;
    await example.locator(".solo-start").tap();
    await finishArithmetic(page, lesson, exampleResult, row(initial!, exampleResult), family);
    await tap(page, "Tebak hasil");
    const [a, , b] = (await page.locator(".table-quiz .table-equation span").allTextContents()).map(Number);
    const n =
      path === "" ? a! + b! : path === "/pengurangan" ? a! - b! : path === "/perkalian" ? a! * b! : a! / b!;
    await page
      .locator(".choice-answer")
      .filter({ hasText: new RegExp("^" + n + "$") })
      .tap();
    await page.locator(".table-quiz .solo-start").tap();
    await finishArithmetic(page, lesson, n, row(a!, n), b);
    await tap(page, "Soal berikutnya");
    await expect(page.locator(".table-quiz .solo-start")).toHaveCount(0);
  }
});
test("calculator and written examples offer a separate quiet check without changing the calculation", async ({
  page,
}) => {
  test.setTimeout(audit ? 360000 : 70000);
  await ready(page, "/kalkulator");
  for (const [i, lesson, n] of [
    [0, "menjumlah", 5],
    [1, "mengurangi", 3],
    [2, "perkalian", 6],
    [3, "pembagian", 3],
  ] as const) {
    await page.locator(".calc-start button").nth(i).tap();
    const view = page.locator(".calc-preview");
    for (let k = 0; k < 6 && (await view.locator(".story-advance").count()); k++)
      await view.locator(".story-advance").tap();
    await view.locator(".solo-start").tap();
    await finishArithmetic(page, lesson, n);
    await expect(view.locator(".story-track b").last()).toHaveText(String(n));
  }
  await ready(page, "/bersusun");
  for (const [id, lesson, n] of [
    ["add", "tambah-puluhan", 625],
    ["subtract", "kurang-puluhan", 722],
    ["multiply", "perkalian", 2952],
    ["divide", "pembagian", 12],
  ] as const) {
    const view = page.locator("#" + id + " .column-solution");
    const next = view.locator("[aria-label='Langkah berikut']");
    for (let k = 0; k < 40 && (await next.isEnabled()); k++) await next.tap();
    await view.locator(".solo-start").tap();
    await finishArithmetic(page, lesson, n);
    await expect(next).toBeDisabled();
  }
});

test("count and choose the one-to-one drawing using only the pictures on a short phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openExercise(page, "/belajar/menghitung");
  await answer(page, 1, "4");
  await page.locator(".repair-back").tap();
  await answer(page, 1, "6");
  await page.locator(".solo-start").tap();
  const screen = dialog(page);
  for (let i = 0; i < 3; i++) {
    const amount = await screen.locator(".solo-piece").count();
    const digits = screen.locator(".solo-number");
    const groups = await digits.evaluateAll((opts) => opts.map((el) => el.querySelectorAll("circle").length));
    expect(groups.filter((n) => n === amount)).toHaveLength(1);
    await digits.nth(groups.indexOf(amount)).tap();
    const methods = screen.locator(".solo-method");
    const matches = await methods.evaluateAll(
      (opts, amount) =>
        opts.map((el) => {
          const labels = Array.from(el.querySelectorAll("text"), (item) => item.textContent);
          return (
            labels.length === amount &&
            labels.every((v, index) => v === (index === amount - 1 ? "?" : String(index + 1)))
          );
        }),
      amount,
    );
    expect(matches.filter(Boolean)).toHaveLength(1);
    await methods.nth(matches.indexOf(true)).tap();
    await expect(screen.locator(".solo-check")).toBeInViewport({ ratio: 1 });
    await screen.locator(".solo-check").tap();
    await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "alone");
    if (i < 2) await screen.locator(".solo-finish button").last().tap();
  }
});

async function seatedChallenge(page: Page) {
  await page.setViewportSize({ width: 320, height: 568 });
  await openExercise(page, "/belajar/menghitung");
  await answer(page, 1, "6");
  await page.locator(".solo-start").tap();
  const screen = dialog(page);
  const single = await screen.locator(".solo-piece").count();
  await screen.locator('.solo-number[aria-label="' + single + '"]').tap();
  await screen.locator('.solo-method[aria-label="Setiap benda dihitung satu kali."]').tap();
  await screen.locator(".solo-check").tap();
  await screen.locator(".pair-start").tap();
  return screen;
}

test("picture matching keeps only correct work, steps through a mismatch and resets on a fresh picture", async ({
  page,
}) => {
  const screen = await seatedChallenge(page);
  const before = await memory(page);
  const n = await screen.locator(".pair-picture [data-person]").count();
  await screen.locator(".pair-seat").first().tap();
  await expect(screen.locator(".pair-mark")).toHaveCount(1);
  await expect(screen.locator(".solo-number[aria-pressed=true]")).toHaveCount(0);
  const numbers = await screen
    .locator(".solo-number")
    .evaluateAll((nodes) => nodes.map((el) => el.querySelectorAll("circle").length));
  expect(numbers).toContain(n);
  await screen.locator(".solo-number").nth(numbers.indexOf(n)).tap();
  const options = await screen
    .locator(".solo-method")
    .evaluateAll((nodes) => nodes.map((el) => el.querySelectorAll("circle").length));
  const correct = options.indexOf(n);
  expect(correct).toBeGreaterThanOrEqual(0);
  for (let i = 0; i < 2; i++) {
    await screen
      .locator(".solo-method")
      .nth((correct + 1) % 3)
      .tap();
    if (i === 0) {
      await expect(screen.locator(".solo-check")).toBeInViewport({ ratio: 1 });
      await expect(screen.locator(".solo-hint")).toBeInViewport({ ratio: 1 });
    }
    await screen.locator(".solo-check").tap();
    await expect(screen.locator(".pair-link[data-match=no] .pair-model circle")).toHaveCount(
      options[(correct + 1) % 3]!,
    );
    await expect(screen.locator(".pair-link[data-match=yes] .pair-model circle")).toHaveCount(n);
    await expect(screen.locator(".pair-saved")).toHaveText(String(n));
    await screen.locator(".repair-back").tap();
    const saved = screen.locator(i === 0 ? ".solo-chosen" : ".step-coach .step-equation b");
    await expect(saved).toBeVisible();
    await expect(saved).toHaveText(String(n));
  }
  await expect(screen.locator(".pair-link[data-match=wait]")).toBeVisible();
  await screen.locator(".step-next").tap();
  await expect(screen.locator(".pair-link[data-match=yes]")).toBeVisible();
  await screen.locator(".solo-method").nth(correct).tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "together");
  await expect(screen.locator(".mixed-start")).toHaveCount(0);
  await screen.getByRole("button", { name: "Gambar baru lagi" }).tap();
  await checkClean(page, "number");
  await expect(screen.locator(".pair-seat[aria-pressed=true]")).toHaveCount(0);
  expect(await screen.locator(".pair-seat").count()).not.toBe(n);
  expect(await memory(page)).toBe(before);
});
test("a matched picture survives a wrong number and reopening cannot erase help", async ({ page }) => {
  const screen = await seatedChallenge(page);
  const n = await screen.locator(".pair-seat").count();
  await screen.locator(".solo-hint").tap();
  await expect(screen.locator(".pair-link[data-match=yes]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(screen).toHaveCount(0);
  await page.locator(".solo-start").tap();
  await expect(screen.locator(".step-coach")).toBeVisible();
  await screen.locator(".solo-number:not([data-coach-match])").first().tap();
  const models = await screen
    .locator(".solo-method")
    .evaluateAll((nodes) => nodes.map((el) => el.querySelectorAll("circle").length));
  await screen.locator(".solo-method").nth(models.indexOf(n)).tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".pair-link[data-match=no]")).toHaveCount(0);
  await expect(screen.locator(".repair-play")).toHaveCount(1);
  await screen.locator(".repair-back").tap();
  await expect(screen.locator(".solo-kept .pair-model circle")).toHaveCount(n);
  await screen.locator('.solo-number[aria-label="' + n + '"]').tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".solo-page")).toHaveAttribute("data-outcome", "together");
});

async function openMixed(page: Page, entry = cases[0]!, reopen = false) {
  await openExercise(page, entry.url);
  const screen = dialog(page);
  await answer(page, entry.q.correctReason, numeral(entry.q.expected));
  const trigger = page.locator(".solo-start");
  await trigger.waitFor();
  const before = await memory(page);
  const origin = sourceFor(entry);
  const single = soloTask(origin);
  const paired = soloTask(origin, single, true);
  await trigger.tap();
  await complete(page, single);
  await screen.locator(".pair-start").tap();
  await complete(page, paired);
  await expect(screen.locator(".mixed-start")).toBeVisible();
  if (reopen) {
    await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
    await expect(trigger).toHaveText("Soal campuran");
    await trigger.tap();
  } else await screen.locator(".mixed-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Soal campuran");
  return { before, source: paired.question, pack: mixedPack(paired.question) };
}

async function clearChoices(page: Page, task: MixedTask) {
  const screen = dialog(page);
  await expect(screen.locator(".mixed-round")).toHaveAttribute("data-stage", "method");
  await expect(screen.locator(".pair-picture")).toHaveAttribute("data-topic", task.question.lessonId);
  await expect(screen.locator(".mixed-choice")).toHaveCount(3);
  await expect(
    screen.locator(
      ".solo-number,.step-coach,.match-hand,[data-previous],[data-coach-match],[aria-pressed=true],.solo-check,.pair-model,.why-card",
    ),
  ).toHaveCount(0);
  await expect(screen.locator(".solo-heading")).toBeFocused();
}
async function solveMixed(page: Page, task: MixedTask, layout = false) {
  const screen = dialog(page);
  await clearChoices(page, task);
  if (layout) await measure(page);
  await screen.locator(".mixed-choice").nth(task.correct).tap();
  await expect(
    screen.locator(".mixed-choice,.step-coach,.match-hand,.solo-check,.why-card,[data-coach-match]"),
  ).toHaveCount(0);
  await expect(screen.locator(".solo-number")).toHaveCount(3);
  if (layout) await measure(page);
  await screen.locator('.solo-number[aria-label="' + numeral(task.question.expected) + '"]').tap();
  await screen.locator(".solo-check").tap();
  await expect(screen.locator(".mixed-round")).toHaveAttribute("data-outcome", "alone");
  await expect(screen.locator(".why-card")).toBeVisible();
  if (layout) await measure(page);
  await screen.locator(".mixed-next").tap();
}

test("choose a method before the number in mixed practice across every entry", async ({ page }) => {
  test.setTimeout(audit ? 650000 : 80000);
  page.setDefaultTimeout(12000);
  const rows = [
    "Halaman,Materi asal,Soal 1,Soal 2,Soal 3,Cara sebelum angka,Tiga tepat tanpa bantuan,Ukuran per tahap",
  ];
  for (const entry of cases) {
    if (
      !audit &&
      ![
        "/belajar/menghitung",
        "/belajar/tambah-puluhan",
        "/cpa/bagi",
        "/belajar/luas",
        "/contoh/mangga-pecahan",
        "/belajar/persen",
        "/belajar/median",
        "/belajar/diskon",
      ].includes(entry.url)
    )
      continue;
    if (audit && (rows.length - 1) % 10 === 0)
      console.log("Campuran " + rows.length + "/" + cases.length + " " + entry.url);
    await page.setViewportSize({ width: 375, height: 812 });
    const { source, pack, before } = await openMixed(page, entry, rows.length % 2 === 0);
    const screen = dialog(page);
    for (const item of pack.tasks) {
      if (pairShots && entry.url.startsWith("/belajar/") && item.question.lessonId === source.lessonId) {
        await page.setViewportSize({ width: 375, height: 812 });
        await screen.screenshot({ path: ".cache/mixed-art/" + source.lessonId + ".png" });
      }
      await solveMixed(page, item, true);
    }
    await expect(screen.locator(".mixed-record[data-method=alone][data-both=alone]")).toHaveCount(3);
    await measure(page);
    await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
    await expect(page.locator(".solo-start")).toBeFocused();
    expect(await memory(page)).toBe(before);
    rows.push(
      [
        entry.url,
        source.lessonId,
        ...pack.tasks.map((t) => t.question.lessonId),
        "ya",
        "ya",
        sizes.length,
      ].join(","),
    );
  }
  writeFeedbackReport(rows, "soal-campuran");
});

test("a saved number, a saved method and explicit coaching stay separate on a mixed retry", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 320, height: 568 });
  const screen = dialog(page);
  const { source, pack, before } = await openMixed(page);
  const method = (i: number) => screen.locator(".mixed-choice").nth(i).tap();
  const number = (n: number) => screen.locator('.solo-number[aria-label="' + numeral(n) + '"]').tap();
  const check = () => screen.locator(".solo-check").tap();
  const retry = () => screen.locator(".repair-back").tap();
  const next = () => screen.locator(".mixed-next").tap();
  const [one, two, three] = pack.tasks as [MixedTask, MixedTask, MixedTask];
  await clearChoices(page, one);
  await method((one.correct + 1) % 3);
  await number(one.question.expected);
  await check();
  await expect(screen.locator(".mixed-wrong")).toBeVisible();
  await expect(screen.locator(".pair-saved")).toBeVisible();
  await measure(page);
  await retry();
  await expect(screen.locator(".solo-number,.step-coach")).toHaveCount(0);
  await method((one.correct + 2) % 3);
  await check();
  await retry();
  await expect(screen.locator(".step-coach[data-field=method]")).toHaveCount(1);
  await screen.locator(".step-next").tap();
  await expect(screen.locator(".mixed-clue .mixed-strategy")).toBeVisible();
  await measure(page);
  await page.keyboard.press("Escape");
  await page.locator(".solo-start").tap();
  await expect(screen.locator(".step-coach")).toHaveAttribute("data-end", "true");
  await expect(screen.locator(".mixed-choice[aria-pressed=true]")).toHaveCount(0);
  await screen.locator(".step-next").tap();
  await expect(screen.locator(".mixed-choice").nth(one.correct)).toBeFocused();
  await method(one.correct);
  await check();
  await expect(screen.locator(".mixed-round")).toHaveAttribute("data-outcome", "together");
  await next();
  await clearChoices(page, two);
  await method(two.correct);
  await number(two.choices.find((x) => x !== two.question.expected)!);
  await check();
  await expect(screen.locator(".mixed-wrong")).toHaveCount(0);
  await expect(screen.locator(".repair-play")).toBeVisible();
  await retry();
  await expect(screen.locator(".mixed-chosen[data-kept=true]")).toBeVisible();
  await expect(screen.locator(".mixed-choice")).toHaveCount(0);
  await number(two.question.expected);
  await check();
  await next();
  await clearChoices(page, three);
  await screen.locator(".solo-hint").tap();
  await expect(screen.locator(".step-coach")).toHaveAttribute("data-field", "method");
  await method(three.correct);
  await screen.locator(".solo-hint").tap();
  await expect(screen.locator(".step-coach")).toHaveAttribute("data-field", "number");
  await number(three.question.expected);
  await check();
  await next();
  await expect(screen.locator(".mixed-summary")).toHaveAttribute("data-outcome", "together");
  await expect(screen.locator(".open-start")).toHaveCount(0);
  await expect(screen.locator(".mixed-record[data-method=alone]")).toHaveCount(1);
  await expect(screen.locator(".mixed-record").nth(1)).toHaveAttribute("data-method", "alone");
  await expect(screen.locator(".mixed-record[data-both=alone]")).toHaveCount(0);
  await measure(page);
  await screen.getByRole("button", { name: "Campuran lagi" }).tap();
  const fresh = mixedPack(
    source,
    pack,
    pack.tasks.map(() => ({ methodAlone: false, independent: false })),
  );
  for (const item of fresh.tasks) await solveMixed(page, item);
  await expect(screen.locator(".mixed-summary")).toHaveAttribute("data-outcome", "alone");
  await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
  await expect(page.locator(".solo-start")).toHaveText("Hasil campuran");
  await page.locator(".solo-start").tap();
  await expect(screen.locator(".mixed-summary")).toHaveAttribute("data-outcome", "alone");
  expect(await memory(page)).toBe(before);
});

test("reading pictures alone distinguishes passengers boarding, getting off and occupied seats", async ({
  page,
}) => {
  const screen = dialog(page);
  await openMixed(page);
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const art = screen.locator(".pair-stage");
    const people = await art.locator("[data-person]").count();
    let method = "Satu-satu",
      number = people;
    if (await art.locator(".pair-direction").count()) {
      const line = await art.locator(".pair-direction path").first().getAttribute("d");
      const [start, , end] = line!.match(/[0-9]+/g)!.map(Number);
      if (start! > end!) method = "Gabung";
      else {
        method = "Ambil";
        const total = Number(await art.locator("text").last().textContent());
        number = total - (await art.locator(".pair-travellers [data-person]").count());
      }
    }
    seen.add(method);
    await screen.getByRole("button", { name: method, exact: true }).tap();
    await screen.locator('.solo-number[aria-label="' + number + '"]').tap();
    await screen.locator(".solo-check").tap();
    await expect(screen.locator(".mixed-round")).toHaveAttribute("data-outcome", "alone");
    await screen.locator(".mixed-next").tap();
  }
  expect(seen).toEqual(new Set(["Satu-satu", "Gabung", "Ambil"]));
  await expect(screen.locator(".mixed-summary[data-outcome=alone]")).toBeVisible();
});

async function openBlank(page: Page, entry = cases[0]!) {
  const { source, pack, before } = await openMixed(page, entry);
  for (const item of pack.tasks) await solveMixed(page, item);
  const screen = dialog(page);
  await screen.locator(".open-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Hitung sendiri");
  return { source, pack, round: openSet(source, pack), before, screen };
}

async function emptyPaper(page: Page, topic: string) {
  const screen = dialog(page);
  await expect(screen.locator(".open-form .pair-picture")).toHaveAttribute("data-topic", topic);
  await expect(screen.locator(".open-form .work-ink")).toBeVisible();
  await expect(screen.locator(".open-method input")).toHaveValue("");
  await expect(screen.locator(".open-value input")).toHaveValue("");
  await expect(screen.locator(".open-check")).toBeDisabled();
  await expect(
    screen.locator(
      ".mixed-choice,.mixed-strategy,.solo-number,.solo-method,.why-card,.step-coach,.pair-model,.match-hand,[data-coach-match],.ink-dot,.open-dots,input[type=radio],select,datalist",
    ),
  ).toHaveCount(0);
  await expect(screen.locator(".solo-heading")).toBeFocused();
}

test("open responses from mixed practice in every topic use no choices or voice", async ({ page }) => {
  test.setTimeout(audit ? 720000 : 90000);
  page.setDefaultTimeout(12000);
  const rows = [
    "Halaman,Materi asal,Soal 1,Soal 2,Soal 3,Hasil berbeda,Tanpa pilihan,Cara dan angka diperiksa,Ukuran per tahap",
  ];
  for (const entry of cases) {
    if (
      !audit &&
      ![
        "/belajar/menghitung",
        "/belajar/kurang-puluhan",
        "/cpa/bagi",
        "/belajar/pecahan-senilai",
        "/belajar/volume",
        "/belajar/diskon",
        "/belajar/bilangan-negatif",
        "/contoh/mangga-pecahan",
      ].includes(entry.url)
    )
      continue;
    if (audit && (rows.length - 1) % 10 === 0)
      console.log("Terbuka " + rows.length + "/" + cases.length + " " + entry.url);
    await page.setViewportSize({ width: 375, height: 812 });
    const { screen, source, pack, round, before } = await openBlank(page, entry);
    for (const { question: q } of round.tasks) {
      const former = pack.tasks.find((t) => t.question.lessonId === q.lessonId)!.question;
      expect(former.expected).not.toBe(q.expected);
      await emptyPaper(page, q.lessonId);
      if (pairShots && source.lessonId === q.lessonId && entry.url.startsWith("/belajar/")) {
        await page.setViewportSize({ width: 375, height: 812 });
        await screen.screenshot({ path: ".cache/open-art/" + source.lessonId + ".png" });
      }
      await measure(page);
      await screen.locator(".open-method input").fill(workingFor(q));
      await expect(screen.locator(".open-value input")).toHaveValue("");
      await screen.locator(".open-value input").fill(numeral(q.expected));
      await screen.locator(".open-check").tap();
      await expect(screen.locator(".open-round"), q.lessonId).toHaveAttribute("data-outcome", "alone");
      await expect(screen.locator(".why-card")).toBeVisible();
      await measure(page);
      await screen.locator(".open-next").tap();
    }
    await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
    await measure(page);
    await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
    await expect(page.locator(".solo-start")).toBeFocused();
    expect(await memory(page)).toBe(before);
    rows.push(
      [
        entry.url,
        source.lessonId,
        ...round.tasks.map((t) => t.question.lessonId),
        "ya",
        "ya",
        "ya",
        sizes.length,
      ].join(","),
    );
  }
  writeFeedbackReport(rows, "hitung-sendiri");
});

async function sketch(page: Page, lines: Stroke[], height = 144) {
  const paper = dialog(page).locator(".open-form .work-ink");
  await paper.scrollIntoViewIfNeeded();
  const rect = (await paper.boundingBox())!;
  const px = ([x, y]: Point): Point => [rect.x + (x * rect.width) / 288, rect.y + (y * rect.height) / height];
  for (const line of lines) {
    if (line.length === 1) await page.touchscreen.tap(...px(line[0]!));
    else {
      await page.mouse.move(...px(line[0]!));
      await page.mouse.down();
      for (const p of line.slice(1)) await page.mouse.move(...px(p), { steps: 3 });
      await page.mouse.up();
    }
  }
}

test("drawing evidence covers all topics without a preselected method", async ({ page }) => {
  test.setTimeout(audit ? 240000 : 60000);
  const rows = ["Materi,Jejak buatan sendiri,Jawaban bebas,Awal tanpa contoh,Ukuran per tahap"];
  for (const entry of cases.filter((c) => c.url.startsWith("/belajar/"))) {
    if (
      !audit &&
      !["/belajar/menghitung", "/belajar/pembagian", "/belajar/rata-rata", "/belajar/median"].includes(
        entry.url,
      )
    )
      continue;
    await page.setViewportSize({ width: 375, height: 812 });
    const { screen, source, round } = await openBlank(page, entry);
    for (const { question: q } of round.tasks) {
      await emptyPaper(page, q.lessonId);
      const target = source.lessonId === q.lessonId;
      if (target) {
        const strokes = exampleStrokes(lessonScene(q), q.seed);
        await sketch(page, strokes);
        await expect(screen.locator(".ink-line,.ink-dot")).toHaveCount(strokes.length);
        await expect(screen.locator(".open-method input")).toHaveValue("");
        await expect(screen.locator(".open-value input")).toHaveValue("");
        if (q.lessonId === "median") {
          const order = await screen.locator(".work-ink text").allTextContents();
          expect(order.map(Number)).toEqual([...q.model.values].sort((a, b) => a - b));
        }
        if (q.lessonId === "pembagian" || q.lessonId === "faktor") {
          await expect(screen.locator(".ink-move")).toHaveCount(strokes.length);
          await expect(screen.locator(".ink-move polyline")).toHaveCount(1);
        }
        if (pairShots) await screen.screenshot({ path: ".cache/open-art/" + source.lessonId + "-ink.png" });
        await measure(page);
      } else await screen.locator(".open-method input").fill(workingFor(q));
      await screen.locator(".open-value input").fill(numeral(q.expected));
      await screen.locator(".open-check").tap();
      await expect(screen.locator(".open-round"), q.lessonId).toHaveAttribute("data-outcome", "alone");
      if (target) {
        await measure(page);
        rows.push([q.lessonId, "ya", "ya", "ya", sizes.length].join(","));
        break;
      }
      await screen.locator(".open-next").tap();
    }
    await screen.locator(".solo-close").tap();
  }
  writeFeedbackReport(rows, "coretan");
});

test("an occupied seat and two bus stories can be solved by touch with no typing", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before, source, round } = await openBlank(page);
  const topics = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const paper = screen.locator(".work-ink");
    const group = screen.locator(".open-form .pair-picture");
    const topic = await group.getAttribute("data-topic");
    topics.add(topic!);
    // Read the people actually painted, independently of the generator.
    const movingOut = await group.locator('[data-trip="off"]').count();
    const visible = await group
      .locator(movingOut ? "[data-person]:not(.pair-travellers [data-person])" : "[data-person]")
      .evaluateAll((people) =>
        people.map((person) => {
          const b = person.getBoundingClientRect(),
            r = person.closest("svg")!.getBoundingClientRect();
          return [
            [
              ((b.left + b.width / 2 - r.left) * 288) / r.width,
              ((b.top + b.height / 2 - r.top) * 144) / r.height,
            ] as Point,
          ];
        }),
      );
    expect(visible.length).toBeGreaterThan(0);
    await sketch(page, visible);
    await expect(paper.locator(".ink-dot")).toHaveCount(visible.length);
    const stamp = screen.getByRole("button", { name: "Buat satu titik jawaban" });
    const location = (await stamp.boundingBox())!;
    for (let i = 0; i < visible.length; i++)
      await page.touchscreen.tap(location.x + location.width / 2, location.y + location.height / 2);
    await expect(screen.locator(".open-dots i")).toHaveCount(visible.length);
    await expect(screen.locator(".open-method input")).toHaveValue("");
    await expect(screen.locator(".open-check")).toBeInViewport({ ratio: 1 });
    await screen.locator(".open-check").tap();
    await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "alone");
    await screen.locator(".open-next").tap();
  }
  expect(topics).toEqual(new Set(["menghitung", "menjumlah", "mengurangi"]));
  await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "alone");
  await screen.getByRole("button", { name: "Hasil campuran", exact: true }).tap();
  await screen.locator(".open-start").tap();
  const repeat = openSet(source, round).tasks[0]!.question;
  await emptyPaper(page, repeat.lessonId);
  await screen.locator(".open-value input").fill(numeral(repeat.expected));
  await screen.locator(".open-method input").fill("9 + 9");
  await screen.locator(".open-check").tap();
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "answer");
  await screen.locator(".open-fix").tap();
  await expect(screen.locator(".pair-saved")).toBeVisible();
  await expect(screen.locator(".open-value input")).toHaveCount(0);
  await screen.locator(".open-method input").fill(workingFor(repeat));
  await screen.locator(".open-check").tap();
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "together");
  await expect(screen.locator(".open-paper")).toHaveAttribute("data-match", "true");
  expect(await memory(page)).toBe(before);
});

test("open work distinguishes an answer alone, an example and a repaired number after reopening", async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { source, round, screen, before } = await openBlank(page);
  const [first, second, third] = round.tasks.map((t) => t.question);
  const submit = () => screen.locator(".open-check").tap();
  const next = () => screen.locator(".open-next").tap();
  const value = screen.locator(".open-value input");
  const expression = screen.locator(".open-method input");
  await sketch(page, [
    [[17, 9]],
    [
      [20, 20],
      [100, 90],
    ],
  ]);
  await screen.getByRole("button", { name: "Batalkan coretan terakhir" }).tap();
  await expect(screen.locator(".ink-line")).toHaveCount(0);
  await expect(screen.locator(".ink-dot")).toHaveCount(1);
  await screen.getByRole("button", { name: "Hapus semua coretan" }).tap();
  await expect(screen.locator(".ink-dot")).toHaveCount(0);
  await value.fill("3+4");
  await submit();
  await expect(screen.locator(".open-alert")).toBeVisible();
  await value.fill(numeral(first!.expected));
  await submit();
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "answer");
  await expect(screen.locator(".open-paper")).toHaveAttribute("data-match", "false");
  await next();
  await emptyPaper(page, second!.lessonId);
  await expression.fill(workingFor(second!));
  await value.fill(numeral(second!.expected));
  await screen.locator(".open-hint").tap();
  await expect(screen.locator(".open-demo .why-card")).toBeVisible();
  await screen.locator(".open-demo-step").tap();
  await measure(page);
  await page.keyboard.press("Escape");
  await page.locator(".solo-start").tap();
  await expect(screen.locator(".open-demo")).toBeVisible();
  await screen.locator(".open-back").tap();
  await expect(expression).toHaveValue(workingFor(second!));
  await expect(value).toHaveValue(numeral(second!.expected));
  await submit();
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "together");
  await next();
  await emptyPaper(page, third!.lessonId);
  await expression.fill(workingFor(third!));
  for (let miss = 1; miss <= 2; miss++) {
    await value.fill(String(third!.expected + miss));
    await submit();
    await expect(screen.locator(".open-paper")).toHaveAttribute("data-match", "true");
    await expect(screen.locator(".repair-play")).toBeVisible();
    await screen.locator(".open-fix").tap();
    if (miss === 2) await screen.locator(".open-back").tap();
    await expect(screen.locator(".open-method-kept")).toBeVisible();
    await expect(expression).toHaveValue(workingFor(third!));
    await expect(value).toHaveValue(String(third!.expected + miss));
  }
  await value.fill(String(third!.expected));
  await submit();
  await next();
  await expect(screen.locator(".open-record[data-status=answer]")).toHaveCount(1);
  await expect(screen.locator(".open-record[data-status=together]")).toHaveCount(2);
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(0);
  await expect(screen.locator(".tale-start")).toHaveCount(0);
  await measure(page);
  await screen.locator(".open-again").tap();
  const another = openSet(source, round);
  await emptyPaper(page, another.tasks[0]!.question.lessonId);
  expect(await memory(page)).toBe(before);
});

async function enterStory(page: Page, entry = cases[0]!) {
  const { screen, source, round, before } = await openBlank(page, entry);
  for (const { question: q } of round.tasks) {
    await screen.locator(".open-method input").fill(workingFor(q));
    await screen.locator(".open-value input").fill(numeral(q.expected));
    await screen.locator(".open-check").tap();
    await screen.locator(".open-next").tap();
  }
  await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "alone");
  await screen.locator(".tale-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Cerita bergambar");
  return { screen, source, round, book: openSet(source, round), before };
}

async function storyPages(page: Page, q: Question, inspect = false, photo = false) {
  const sheet = dialog(page);
  const info = dailyStory(q);
  for (const [i, label] of [info.first, info.then, info.ask].entries()) {
    const picture = sheet.locator(".story-picture");
    await expect(picture).toHaveAttribute("data-frame", String(i));
    await expect(picture).toHaveAttribute("data-topic", q.lessonId);
    await expect(picture).toContainText(label);
    await expect(
      sheet.locator(
        ".mixed-choice,.solo-method,.solo-number,.why-card,.step-coach,.match-hand,[data-coach-match],select,datalist,input[type=radio],audio",
      ),
    ).toHaveCount(0);
    if (i < 2) await expect(sheet.locator("input,.work-ink,.open-check")).toHaveCount(0);
    else await emptyPaper(page, q.lessonId);
    if (photo) {
      await page.setViewportSize({ width: 375, height: 812 });
      await sheet.screenshot({ path: ".cache/tale-art/" + q.lessonId + "-" + i + ".png" });
    }
    if (inspect) await measure(page);
    if (i < 2) await sheet.locator(".tale-forward").tap();
  }
}

const chapters = [
  ["belajar", "/belajar/"],
  ["bermain", "/cpa/"],
  ...["mobil", "motor", "mangga", "stroberi", "semangka"].map(
    (theme) => [theme, "/contoh/" + theme + "-"] as const,
  ),
] as const;
for (const [section, prefix] of chapters) {
  test(
    "daily picture stories across " + section + " accept open responses without sound",
    async ({ page }) => {
      test.setTimeout(audit ? 540000 : 60000);
      page.setDefaultTimeout(9000);
      const rows = [
        "Halaman,Materi asal,Cerita 1,Cerita 2,Cerita 3,Tanpa pilihan,Jawaban dan cara tepat,Hasil berbeda,Tampilan per adegan",
      ];
      const group = cases.filter((c) => c.url.startsWith(prefix));
      expect(group).not.toHaveLength(0);
      for (const [index, entry] of group.entries()) {
        if (!audit && index > 0) continue;
        if (audit && index % 5 === 0) console.log(section + " " + (index + 1) + "/" + group.length);
        await page.setViewportSize({ width: 375, height: 812 });
        const { screen, source, round, book, before } = await enterStory(page, entry);
        for (const { question: q } of book.tasks) {
          const same = round.tasks.find((x) => x.question.lessonId === q.lessonId)!.question;
          expect(q.expected).not.toBe(same.expected);
          const draw = section === "belajar" && q.lessonId === source.lessonId;
          await storyPages(page, q, true, pairShots && draw);
          if (draw) {
            await page.setViewportSize({ width: 375, height: 812 });
            const marks = exampleStrokes({ ...lessonScene(q), story: true }, q.seed);
            await sketch(page, marks);
            await expect(screen.locator(".ink-dot,.ink-line")).toHaveCount(marks.length);
            if (pairShots) await screen.screenshot({ path: ".cache/tale-art/" + q.lessonId + "-ink.png" });
          } else await screen.locator(".open-method input").fill(workingFor(q));
          await expect(screen.locator(".open-value input")).toHaveValue("");
          await screen.locator(".open-value input").fill(dailyResult(q));
          await screen.locator(".open-check").tap();
          await expect(screen.locator(".open-round"), q.lessonId).toHaveAttribute("data-outcome", "alone");
          await expect(screen.locator(".open-trace b")).toContainText(dailyResult(q));
          await expect(screen.locator(".tale-ending")).toHaveText(dailyStory(q).label);
          await expect(screen.locator(".why-card")).toBeVisible();
          await measure(page);
          await screen.locator(".open-next").tap();
        }
        await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
        await expect(screen.locator(".open-summary .story-picture")).toHaveCount(3);
        await measure(page);
        await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
        await expect(page.locator(".solo-start")).toHaveText("Hasil cerita");
        expect(await memory(page)).toBe(before);
        rows.push(
          [
            entry.url,
            source.lessonId,
            ...book.tasks.map((t) => t.question.lessonId),
            "ya",
            "ya",
            "ya",
            sizes.length,
          ].join(","),
        );
      }
      writeFeedbackReport(rows, "cerita-" + section);
    },
  );
}

test("daily stories remember mistakes across replays and only credit independent work", async ({ page }) => {
  test.setTimeout(55000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { source, book, before, screen } = await enterStory(page);
  const [first, second, third] = book.tasks.map((t) => t.question);
  const tapNow = (selector: string) => screen.locator(selector).tap();
  const value = screen.locator(".open-value input"),
    method = screen.locator(".open-method input");
  await storyPages(page, first!);
  await method.fill(workingFor(first!));
  await value.fill(String(first!.expected + 1));
  await tapNow(".tale-replay");
  await tapNow(".tale-forward");
  await tapNow(".tale-prev");
  await expect(screen.locator(".story-picture")).toHaveAttribute("data-frame", "0");
  await page.keyboard.press("Escape");
  await expect(page.locator(".solo-start")).toHaveText("Teruskan cerita");
  await page.locator(".solo-start").tap();
  await tapNow(".tale-prev");
  await expect(method).toHaveValue(workingFor(first!));
  await expect(value).toHaveValue(String(first!.expected + 1));
  for (let miss = 1; miss <= 2; miss++) {
    await value.fill(String(first!.expected + miss));
    await tapNow(".open-check");
    await expect(screen.locator(".open-paper")).toHaveAttribute("data-match", "true");
    await expect(screen.locator(".repair-play")).toBeVisible();
    await measure(page);
    if (pairShots) await screen.screenshot({ path: ".cache/tale-art/wrong.png" });
    await tapNow(".open-fix");
    if (miss === 2) {
      await expect(screen.locator(".open-demo .story-picture")).toHaveAttribute(
        "data-topic",
        first!.lessonId,
      );
      await expect(screen.locator(".open-demo .why-math strong")).not.toHaveText(String(first!.expected));
      await tapNow(".open-demo-step");
      await measure(page);
      if (pairShots) await screen.screenshot({ path: ".cache/tale-art/example.png" });
      await tapNow(".open-back");
    }
    await expect(screen.locator(".open-method-kept")).toBeVisible();
    await expect(method).toHaveValue(workingFor(first!));
    await expect(value).toHaveValue(String(first!.expected + miss));
  }
  await value.fill(String(first!.expected));
  await tapNow(".open-check");
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "together");
  await tapNow(".open-next");
  await storyPages(page, second!);
  await value.fill(dailyResult(second!));
  await tapNow(".open-check");
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "answer");
  await tapNow(".open-next");
  await storyPages(page, third!);
  await method.fill(workingFor(third!));
  await value.fill(dailyResult(third!));
  await tapNow(".tale-replay");
  await tapNow(".tale-forward");
  await tapNow(".tale-forward");
  await tapNow(".open-check");
  await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "alone");
  await tapNow(".open-next");
  expect(
    await screen
      .locator(".open-record")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-status"))),
  ).toEqual(["together", "answer", "alone"]);
  await measure(page);
  if (pairShots) await screen.screenshot({ path: ".cache/tale-art/recap.png" });
  await expect(screen.locator(".two-start")).toHaveCount(0);
  await screen.getByRole("button", { name: "Hasil hitungmu" }).tap();
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
  await tapNow(".tale-start");
  await storyPages(page, openSet(source, book).tasks[0]!.question);
  expect(await memory(page)).toBe(before);
});

test("daily stories can be read directly from pictures and answered entirely by touch", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before } = await enterStory(page);
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await screen.locator(".tale-forward").tap();
    await screen.locator(".tale-forward").tap();
    const art = screen.locator(".story-picture .pair-stage .solo-art");
    // No access to an answer key. Count only the relevant objects.
    const dots = await art
      .locator('[data-stay] [data-thing="bird"],[data-thing="fish"],[data-thing="duck"]')
      .evaluateAll((items) =>
        items.map((el) => {
          const box = el.getBoundingClientRect(),
            r = el.closest("svg")!.getBoundingClientRect();
          return [
            [
              ((box.left + box.width / 2 - r.left) * 288) / r.width,
              ((box.top + box.height / 2 - r.top) * 144) / r.height,
            ] as Point,
          ];
        }),
      );
    seen.add((await screen.locator(".story-picture").getAttribute("data-topic"))!);
    expect(dots.length).toBeGreaterThan(0);
    await sketch(page, dots);
    await expect(screen.locator(".open-value input")).toHaveValue("");
    const mark = (await screen.getByRole("button", { name: "Buat satu titik jawaban" }).boundingBox())!;
    for (const _ of dots) await page.touchscreen.tap(mark.x + mark.width / 2, mark.y + mark.height / 2);
    await expect(screen.locator(".open-dots i")).toHaveCount(dots.length);
    await expect(screen.locator(".open-check")).toBeInViewport({ ratio: 1 });
    await screen.locator(".open-check").tap();
    await expect(screen.locator(".open-round")).toHaveAttribute("data-outcome", "alone");
    await screen.locator(".open-next").tap();
  }
  expect(seen).toEqual(new Set(["menghitung", "menjumlah", "mengurangi"]));
  await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "alone");
  await screen.locator(".open-again").tap();
  await expect(screen.locator(".story-picture")).toHaveAttribute("data-frame", "0");
  expect(await memory(page)).toBe(before);
});

async function enterTwoSteps(page: Page, entry = cases[0]!) {
  const { screen, source, book, before } = await enterStory(page, entry);
  for (const { question: q } of book.tasks) {
    await screen.locator(".tale-forward").tap();
    await screen.locator(".tale-forward").tap();
    await screen.locator(".open-method input").fill(workingFor(q));
    await screen.locator(".open-value input").fill(dailyResult(q));
    await screen.locator(".open-check").tap();
    await screen.locator(".open-next").tap();
  }
  if (pairShots && entry.url === "/belajar/menghitung")
    await screen.screenshot({ path: ".cache/two-art/mulai.png" });
  await screen.locator(".two-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Cerita dua langkah");
  return { screen, source, book, before, set: twoStepSet(source, book) };
}

async function inspectLinked(page: Page, photo?: string) {
  const screen = dialog(page);
  await expect(
    screen.locator(
      ".solo-method,.solo-number,.mixed-choice,.why-card,.link-math,.step-coach,.match-hand,[data-coach-match],select,datalist,input[type=radio],audio",
    ),
  ).toHaveCount(0);
  if (photo) {
    await page.setViewportSize({ width: 375, height: 812 });
    await screen.screenshot({ path: ".cache/two-art/" + photo + ".png" });
  }
  await measure(page);
}

async function solveLinked(page: Page, q: Question, layout = false, photo = false) {
  const screen = dialog(page);
  const round = screen.locator(".link-round");
  await expect(round).toHaveAttribute("data-topic", q.lessonId);
  for (let i = 0; i < 3; i++) {
    await expect(screen.locator(".tale-pages")).toHaveAttribute("data-scene", String(i));
    await expect(screen.locator("input,.open-check")).toHaveCount(0);
    if (layout) await inspectLinked(page, photo && i === 2 ? q.lessonId + "-event" : undefined);
    await screen.locator(".tale-forward").tap();
  }
  const input = screen.locator(".open-value input");
  for (const i of [0, 1]) {
    await expect(input).toHaveValue("");
    await expect(input).toHaveAttribute("aria-label", "Jawaban langkah " + (i + 1));
    await expect(screen.locator(".open-check")).toBeDisabled();
    await expect(screen.locator(".solo-heading")).toBeFocused();
    if (i) {
      await expect(screen.locator(".second-picture")).toContainText(dailyResult(q));
      await expect(screen.locator(".open-fix,[data-outcome],.link-trace,[data-saved=true]")).toHaveCount(0);
    }
    if (layout) await inspectLinked(page, photo ? q.lessonId + "-" + i : undefined);
    await input.fill(dailyResult(q, i ? lastValue(q) : q.expected));
    await screen.locator(".open-check").tap();
  }
  await expect(round).toHaveAttribute("data-outcome", "alone");
  await expect(screen.locator(".link-expression strong")).toHaveText(dailyResult(q, lastValue(q)));
  if (layout) await measure(page);
  if (photo) {
    await page.setViewportSize({ width: 375, height: 812 });
    await screen.screenshot({ path: ".cache/two-art/" + q.lessonId + "-done.png" });
  }
  await screen.locator(".open-next").tap();
}

for (const [section, prefix] of chapters) {
  test(
    "two-step stories across " + section + " carry an open response into a second event",
    async ({ page }) => {
      test.setTimeout(audit ? 660000 : 65000);
      page.setDefaultTimeout(10000);
      const rows = [
        "Halaman,Materi asal,Cerita 1,Cerita 2,Cerita 3,Dua hasil bebas,Diperiksa bersama,Tanpa suara dan pilihan,Tampilan per tahap",
      ];
      const group = cases.filter((c) => c.url.startsWith(prefix));
      for (const [index, entry] of group.entries()) {
        if (!audit && index > 0) break;
        if (audit && index % 5 === 0) console.log(section + " " + (index + 1) + "/" + group.length);
        await page.setViewportSize({ width: 375, height: 812 });
        const { screen, set, source, before } = await enterTwoSteps(page, entry);
        for (const { question: q } of set.tasks)
          await solveLinked(
            page,
            q,
            true,
            pairShots && section === "belajar" && q.lessonId === source.lessonId,
          );
        await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
        await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "alone");
        await measure(page);
        await screen.getByRole("button", { name: "Hasil cerita", exact: true }).tap();
        await expect(screen.locator(".two-start")).toBeVisible();
        await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
        expect(await memory(page)).toBe(before);
        rows.push(
          [
            entry.url,
            source.lessonId,
            ...set.tasks.map((t) => t.question.lessonId),
            "ya",
            "ya",
            "ya",
            sizes.length,
          ].join(","),
        );
      }
      writeFeedbackReport(rows, "dua-langkah-" + section);
    },
  );
}

test("two linked answers stay private until check, keep correct work and credit help across retries", async ({
  page,
}) => {
  test.setTimeout(80000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, set, before, source } = await enterTwoSteps(page);
  const go = (selector: string) => screen.locator(selector).tap();
  const value = screen.locator(".open-value input");
  const pair = screen.locator(".link-round");
  const shot = async (name: string) => {
    await measure(page);
    await page.setViewportSize({ width: 320, height: 568 });
    if (pairShots) await screen.screenshot({ path: ".cache/two-art/" + name + ".png" });
  };
  for (const [i, { question: q }] of set.tasks.entries()) {
    for (let n = 0; n < 3; n++) await go(".tale-forward");
    if (i === 0) {
      await value.fill("2x");
      await go(".open-check");
      await expect(value).toHaveAttribute("aria-invalid", "true");
      await expect(pair).toHaveAttribute("data-stage", "first");
      await sketch(page, [[[94, 45]]]);
    }
    const first = q.expected + Number(i !== 1);
    const last = i === 0 ? followEvent(secondEvent(q), first) : lastValue(q) + Number(i === 1);
    await value.fill(String(first));
    await go(".open-check");
    await expect(
      screen.locator(".link-trace,.link-expression,.why-card,.open-fix,[data-saved=true]"),
    ).toHaveCount(0);
    await expect(screen.locator(".second-picture")).toContainText(dailyResult(q, first));
    await value.fill(String(last));
    if (i === 0) {
      await sketch(page, [[[69, 32]], [[134, 52]]]);
      await go(".link-track button");
      await expect(value).toHaveValue(String(first));
      await expect(screen.locator(".ink-dot")).toHaveCount(1);
      await go(".open-check");
      await go(".tale-replay");
      await go(".tale-forward");
      await go(".tale-prev");
      await page.keyboard.press("Escape");
      await expect(page.locator(".solo-start")).toHaveText("Teruskan dua langkah");
      await page.locator(".solo-start").tap();
      await go(".tale-prev");
      await expect(screen.locator(".ink-dot")).toHaveCount(2);
      await expect(value).toHaveValue(String(last));
    }
    await go(".open-check");
    await expect(pair).toHaveAttribute("data-stage", "retry");
    await expect(screen.locator(".link-trace")).toHaveAttribute("data-carried", String(i === 0));
    await expect(screen.locator(".link-trace > div").nth(0)).toHaveAttribute("data-right", String(i === 1));
    await expect(screen.locator(".link-trace > div").nth(1)).toHaveAttribute("data-right", String(i === 2));
    await shot(["terbawa", "kedua", "pertama"][i]!);
    await go(".open-fix");
    if (i === 0) {
      await go(".open-check");
      await go(".open-check");
      await go(".open-fix");
      await shot("contoh-awal");
      await go(".link-example-turn");
      await expect(screen.locator(".open-demo .link-expression strong")).not.toHaveText(
        dailyResult(q, lastValue(q)),
      );
      await shot("contoh");
      await go(".open-back");
      await expect(value).toHaveValue(String(first));
      await value.fill(dailyResult(q));
      await go(".open-check");
      await expect(value).toHaveValue(String(last));
    } else {
      await expect(screen.locator(".link-track [data-saved=true]")).toHaveText(String(i));
      await expect(screen.locator(".link-track button")).toHaveCount(0);
    }
    await value.fill(dailyResult(q, i === 2 ? q.expected : lastValue(q)));
    await go(".open-check");
    await expect(pair).toHaveAttribute("data-outcome", "together");
    await go(".open-next");
  }
  await expect(screen.locator(".open-record[data-status=together]")).toHaveCount(3);
  await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
  await expect(page.locator(".solo-start")).toHaveText("Hasil dua langkah");
  await expect(page.locator(".free-start")).toHaveCount(0);
  await page.locator(".solo-start").tap();
  await go(".open-again");
  const fresh = twoStepSet(source, set);
  await expect(pair).toHaveAttribute("data-topic", fresh.tasks[0]!.question.lessonId);
  await expect(pair).toHaveAttribute("data-stage", "page-0");
  for (let n = 0; n < 3; n++) await go(".tale-forward");
  await go(".open-hint");
  await go(".open-back");
  const next = fresh.tasks[0]!.question;
  for (const v of [next.expected, lastValue(next)]) {
    await value.fill(String(v));
    await page.keyboard.press("Enter");
  }
  await expect(pair).toHaveAttribute("data-outcome", "together");
  expect(await memory(page)).toBe(before);
});

test("two linked picture events can be solved entirely by touch from the objects shown", async ({ page }) => {
  test.setTimeout(65000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before } = await enterTwoSteps(page);
  const seen = new Set();
  const action = screen.locator(".open-check");
  const photo = async (label: string) => {
    if (pairShots) await screen.screenshot({ path: ".cache/two-art/" + label + ".png" });
  };
  const stamp = async (count: number) => {
    const pen = screen.getByRole("button", { name: "Buat satu titik jawaban" });
    for (let i = 0; i < count; i++) await pen.tap();
    await expect(screen.locator(".open-dots i")).toHaveCount(count);
    await expect(action).toBeInViewport({ ratio: 0.99 });
  };
  for (let i = 0; i < 3; i++) {
    for (let n = 0; n < 3; n++) await screen.locator(".tale-forward").tap();
    const picture = screen.locator(".open-form .pair-stage .solo-art");
    const first = await picture
      .locator('[data-stay] [data-thing="bird"],[data-thing="fish"],[data-thing="duck"]')
      .count();
    expect(first).toBeGreaterThan(0);
    const topic = await screen.locator(".link-round").getAttribute("data-topic");
    seen.add(topic);
    await stamp(first);
    if (topic === "menjumlah") await photo("titik-awal");
    await action.tap();
    const carry = await picture.locator("[data-from-first] [data-thing]").count();
    const leaving = await picture.locator("[data-from-first] [data-leaving]").count();
    const change = await picture.locator("[data-change] [data-thing]").count();
    expect(carry).toBe(first);
    expect(change).toBeGreaterThan(0);
    expect(leaving).toBe(topic === "menjumlah" ? change : 0);
    await stamp(carry - leaving + (leaving ? 0 : change));
    await screen.locator(".open-stamps button").last().tap();
    await screen.locator(".open-stamps button").first().tap();
    if (topic === "menjumlah") await photo("titik-akhir");
    await action.tap();
    await expect(screen.locator(".link-round")).toHaveAttribute("data-outcome", "alone");
    await photo(topic === "menjumlah" ? "titik-tepat" : "tepat-" + topic);
    await expect(screen.locator(".open-next")).toBeInViewport({ ratio: 1 });
    await screen.locator(".open-next").tap();
  }
  expect(seen).toEqual(new Set(["menghitung", "menjumlah", "mengurangi"]));
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
  await photo("ringkasan");
  expect(await memory(page)).toBe(before);
});

async function enterFree(page: Page, entry = cases[0]!) {
  const { screen, set, source, before } = await enterTwoSteps(page, entry);
  for (const { question } of set.tasks) await solveLinked(page, question);
  if (pairShots && entry.url === "/belajar/menghitung")
    await screen.screenshot({ path: ".cache/free-art/mulai.png" });
  await screen.locator(".free-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Cerita mandiri");
  return { screen, source, before, set: twoStepSet(source, set) };
}

async function freeShot(page: Page, label: string) {
  if (!pairShots) return;
  await dialog(page).screenshot({ path: ".cache/free-art/" + label + ".png" });
}

async function solveFree(page: Page, q: Question, layout = false, photo = false) {
  const screen = dialog(page),
    round = screen.locator(".free-round");
  await expect(round).toHaveAttribute("data-topic", q.lessonId);
  await expect(round).toHaveAttribute("data-stage", "work");
  await expect(screen.locator(".solo-heading")).toBeFocused();
  await expect(
    screen.locator(
      ".solo-path,.link-track,.tale-steps,.tale-forward,.link-math,.solo-method,.solo-number,.mixed-choice,.why-card,.step-coach,.open-method,.match-hand,.pick-hand,[data-coach-match],select,datalist,input[type=radio],audio",
    ),
  ).toHaveCount(0);
  await expect(screen.locator("input")).toHaveCount(1);
  await expect(screen.locator(".open-value input")).toHaveValue("");
  await expect(screen.locator(".open-check")).toBeDisabled();
  await expect(screen.locator(".tale-question")).toHaveCount(1);
  await expect(screen.locator(".pair-stage")).not.toContainText("?");
  await expect(screen.locator(".work-ink")).toHaveAttribute("viewBox", "0 0 288 220");
  if (photo) {
    await page.setViewportSize({ width: 375, height: 812 });
    await freeShot(page, q.lessonId);
  }
  if (layout) await measure(page);
  if (photo || (layout && q.seed % 2 === 0)) {
    if (photo) await page.setViewportSize({ width: 375, height: 812 });
    await sketch(page, sampleWork(q), 220);
  } else {
    await screen.locator(".free-type").tap();
    await screen.locator(".open-method input").fill(planFor(q));
  }
  await screen.locator(".open-value input").fill(dailyResult(q, lastValue(q)));
  if (photo) await freeShot(page, q.lessonId + "-ink");
  await screen.locator(".open-check").tap();
  await expect(round).toHaveAttribute("data-outcome", "alone");
  await expect(screen.locator(".link-expression strong")).toHaveText(dailyResult(q, lastValue(q)));
  if (layout) await measure(page);
  if (photo) {
    await page.setViewportSize({ width: 375, height: 812 });
    await freeShot(page, q.lessonId + "-done");
  }
  await screen.locator(".open-next").tap();
}

for (const [section, prefix] of chapters) {
  test(
    "free stories across " + section + " work without a given order, suggestions or sound",
    async ({ page }) => {
      test.setTimeout(audit ? 800000 : 75000);
      page.setDefaultTimeout(10000);
      const rows = [
        "Halaman,Materi asal,Cerita A,Cerita B,Cerita C,Satu jawaban bebas,Tanpa penanda atau pilihan,Cara dan hasil tepat,Tampilan per tahap",
      ];
      const group = cases.filter((c) => c.url.startsWith(prefix));
      for (const [index, entry] of group.entries()) {
        if (!audit && index > 0) break;
        if (audit && index % 5 === 0) console.log(section + " " + (index + 1) + "/" + group.length);
        await page.setViewportSize({ width: 375, height: 812 });
        const { screen, source, before, set } = await enterFree(page, entry);
        for (const { question: q } of set.tasks)
          await solveFree(
            page,
            q,
            true,
            pairShots && section === "belajar" && q.lessonId === source.lessonId,
          );
        await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
        await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "alone");
        await measure(page);
        await screen.getByRole("button", { name: "Hasil dua langkah", exact: true }).tap();
        await expect(screen.locator(".free-start")).toBeVisible();
        await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
        expect(await memory(page)).toBe(before);
        rows.push(
          [
            entry.url,
            source.lessonId,
            ...set.tasks.map((t) => t.question.lessonId),
            "ya",
            "ya",
            "ya",
            sizes.length,
          ].join(","),
        );
      }
      writeFeedbackReport(rows, "urutan-" + section);
    },
  );
}

test("free story keeps answers, work and help distinct through resume and repeat", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 375, height: 812 });
  const { screen, set, before, source } = await enterFree(page);
  const [one, two, three] = set.tasks.map((t) => t.question) as [Question, Question, Question];
  const value = screen.locator(".open-value input"),
    round = screen.locator(".free-round");
  const go = (css: string) => screen.locator(css).tap();
  await value.fill("???");
  await go(".open-check");
  await expect(value).toHaveAttribute("aria-invalid", "true");
  await value.fill(dailyResult(one, lastValue(one)));
  await go(".open-check");
  await expect(round).toHaveAttribute("data-outcome", "answer");
  await expect(screen.locator(".link-math")).toHaveCount(0);
  await freeShot(page, "hasil-saja");
  await measure(page);
  await go(".free-show");
  await expect(screen.locator(".link-math")).toBeVisible();
  await go(".open-next");
  await sketch(page, [sampleWork(two)[0]!], 220);
  await value.fill(dailyResult(two));
  await page.keyboard.press("Enter");
  await expect(round).toHaveAttribute("data-stage", "retry");
  await expect(screen.locator(".free-focus")).toBeVisible();
  await expect(screen.locator(".link-math,.open-value,.open-next")).toHaveCount(0);
  await freeShot(page, "terlewat");
  await measure(page);
  await go(".open-fix");
  await expect(value).toHaveValue(dailyResult(two));
  await expect(screen.locator(".ink-dot")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(screen).toHaveCount(0);
  await expect(page.locator(".solo-start")).toHaveText("Teruskan cerita mandiri");
  await page.locator(".solo-start").tap();
  await expect(value).toHaveValue(dailyResult(two));
  await expect(screen.locator(".ink-dot")).toHaveCount(1);
  await go(".open-check");
  await expect(screen.locator(".open-fix")).toBeVisible();
  await go(".open-hint");
  await expect(round).toHaveAttribute("data-stage", "example");
  await expect(screen.locator(".open-demo .link-expression strong")).not.toHaveText(
    dailyResult(two, lastValue(two)),
  );
  await measure(page);
  await freeShot(page, "contoh");
  await go(".free-replay button");
  await expect(screen.locator(".ink-dot,.ink-line")).toHaveCount(1);
  await go(".open-back");
  await expect(value).toHaveValue(dailyResult(two));
  await go('[aria-label="Batalkan coretan terakhir"]');
  await expect(screen.locator(".ink-dot")).toHaveCount(0);
  await go(".free-type");
  await screen.locator(".open-method input").fill(planFor(two));
  await value.fill(dailyResult(two, lastValue(two)));
  await go(".open-check");
  await expect(round).toHaveAttribute("data-outcome", "together");
  await go(".open-next");
  await sketch(page, sampleWork(three), 220);
  await value.fill(dailyResult(three, lastValue(three)));
  await go(".open-check");
  await expect(round).toHaveAttribute("data-outcome", "alone");
  await go(".free-view");
  await freeShot(page, "ulang-jejak");
  await go(".free-replay button");
  await expect(screen.locator(".free-replay .ink-dot")).toHaveCount(1);
  await go(".open-next");
  for (const s of ["alone", "answer", "together"])
    await expect(screen.locator(".open-record[data-status=" + s + "]")).toHaveCount(1);
  await measure(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await freeShot(page, "ringkasan");
  await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
  await expect(page.locator(".solo-start")).toHaveText("Hasil cerita mandiri");
  await expect(page.locator(".detect-start")).toHaveCount(0);
  await page.locator(".solo-start").tap();
  await go(".open-again");
  const q = twoStepSet(source, set).tasks[0]!.question;
  await expect(round).toHaveAttribute("data-topic", q.lessonId);
  await expect(value).toHaveValue("");
  await expect(screen.locator(".ink-dot,.ink-line,.open-method")).toHaveCount(0);
  await go(".open-hint");
  await go(".open-back");
  await value.fill(dailyResult(q, lastValue(q)));
  await go(".open-check");
  await go(".open-fix");
  await expect(screen.locator(".free-right")).toBeVisible();
  await sketch(page, sampleWork(q), 220);
  await go(".open-check");
  await expect(round).toHaveAttribute("data-outcome", "together");
  expect(await memory(page)).toBe(before);
});

// Only use what is actually drawn. No expected answer, question model,
// predetermined coordinates, labels or narration for the three responses.
test("free story touch counts ducks, birds and fish from one unnumbered picture", async ({ page }) => {
  test.setTimeout(85000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before } = await enterFree(page);
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const art = screen.locator(".open-form .pair-stage .solo-art");
    const { top, extra, out, kind } = await art.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const positions = (selector: string) =>
        Array.from(el.querySelectorAll(selector), (obj) => {
          const r = obj.getBoundingClientRect();
          return [
            ((r.left + r.width / 2 - box.left) * 288) / box.width,
            ((r.top + r.height / 2 - box.top) * 220) / box.height,
          ] as [number, number];
        });
      const top = positions(
        '[data-facts] [data-stay] [data-thing="bird"], [data-facts] [data-thing="fish"],[data-facts] [data-thing="duck"]',
      );
      const extra = positions("[data-happening] [data-thing]");
      const kind = el.querySelector("[data-happening] [data-thing]")!.getAttribute("data-thing")!;
      return { top, extra, kind, out: kind === "fish" };
    });
    expect(top.length).toBeGreaterThan(0);
    expect(extra.length).toBeGreaterThan(0);
    seen.add(kind);
    const marks: Stroke[] = top.map((p) => [p]);
    for (const [x, y] of extra)
      marks.push(
        out
          ? [
              [x - 13, y + 13],
              [x + 13, y - 13],
            ]
          : [[x, y]],
      );
    await sketch(page, marks, 220);
    await expect(screen.locator(".open-check")).toBeDisabled();
    const count = top.length + (out ? -extra.length : extra.length);
    for (let n = 0; n < count; n++) await screen.locator(".open-stamps button").first().tap();
    await expect(screen.locator(".open-dots i")).toHaveCount(count);
    await expect(screen.locator(".open-check")).toBeInViewport({ ratio: 0.99 });
    await freeShot(page, "titik-" + kind);
    await screen.locator(".open-check").tap();
    await expect(screen.locator(".free-round")).toHaveAttribute("data-outcome", "alone");
    await screen.locator(".open-next").tap();
  }
  expect(seen).toEqual(new Set(["fish", "bird", "duck"]));
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
  expect(await memory(page)).toBe(before);
});

test("free story accepts a child moving fish out before counting the arrivals, and replays in their order", async ({
  page,
}) => {
  test.setTimeout(85000);
  const { screen, set } = await enterFree(page);
  const fish = set.tasks.find((t) => t.question.lessonId === "menjumlah")!.question;
  for (const { question } of set.tasks) {
    if (question === fish) break;
    await solveFree(page, question);
  }
  const [tank = 0, bag = 0] = fish.model.values,
    leave = secondEvent(fish).amount;
  const note = tank + " − " + leave + " = " + (tank - leave) + "; " + (tank - leave) + " + " + bag;
  const marks = sampleWork(fish);
  await sketch(page, [...marks.slice(0, tank), ...marks.slice(-leave), ...marks.slice(tank, -leave)], 220);
  await screen.locator(".free-type").tap();
  await screen.locator(".open-method input").fill(note);
  await screen.locator(".open-value input").fill(String(tank - leave + bag));
  await freeShot(page, "urutan-lain");
  await page.keyboard.press("Enter");
  await expect(screen.locator(".free-round")).toHaveAttribute("data-outcome", "alone");
  await expect(screen.locator(".free-work")).toContainText(note);
  await screen.locator(".free-view").tap();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const replay = screen.locator(".free-replay");
  await replay.locator("button").tap();
  await expect(replay.locator("button")).toHaveText("Jeda");
  await expect(replay.locator(".ink-line")).toHaveCount(leave);
  await expect(replay.locator(".ink-dot")).toHaveCount(tank + bag);
  await expect(replay.locator("button")).toHaveText("Coretanku");
  await expect(screen.locator(".free-work")).toContainText(note);
});

async function photoCase(page: Page, name: string) {
  if (detectiveShots) await dialog(page).screenshot({ path: ".cache/detective-art/" + name + ".png" });
}
async function enterDetective(page: Page, entry = cases[0]!) {
  const { screen, set, source, before } = await enterFree(page, entry);
  for (const { question } of set.tasks) await solveFree(page, question);
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
  if (entry.url === "/belajar/menghitung" && page.viewportSize()?.width === 375)
    await photoCase(page, "mulai");
  await screen.locator(".detect-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Detektif cerita");
  return { screen, set: detectiveSet(source, set), before, source };
}
async function solveDetective(page: Page, q: DetectiveQuestion, layout = false, shot = false) {
  const screen = dialog(page);
  const work = screen.locator(".free-round");
  await expect(work).toHaveAttribute("data-topic", q.lessonId);
  await expect(work).toHaveAttribute("data-stage", "work");
  await expect(screen.locator(".solo-heading")).toBeFocused();
  await expect(screen.locator(".detect-picture")).toHaveAttribute("data-mode", q.clues.mode);
  await expect(
    screen.locator(
      ".solo-path,.link-track,.tale-steps,.tale-forward,.solo-method,.solo-number,.mixed-choice,.why-card,.step-coach,.detect-proof,.free-focus,.link-math,[data-review],[data-correct],[aria-pressed=true],audio,select,datalist,input[type=radio],.pair-stage button",
    ),
  ).toHaveCount(0);
  await expect(screen.locator(".open-form input")).toHaveCount(1);
  await expect(screen.locator(".open-value input")).toHaveValue("");
  await expect(screen.locator(".open-check")).toBeDisabled();
  await expect(screen.locator(".tale-question")).toHaveCount(1);
  await expect(screen.locator(".pair-stage")).not.toContainText("?");
  await expect(screen.locator(".work-ink")).toHaveAttribute("viewBox", "0 0 288 248");
  for (const side of [0, 1])
    await expect(screen.locator('.detect-item[data-position="' + side + '"]').first()).toBeVisible();
  await expect(screen.locator(".pair-stage .solo-art")).toHaveAttribute("aria-label", factsFor(q).accessible);
  if (shot) {
    await page.setViewportSize({ width: 375, height: 812 });
    await photoCase(page, q.lessonId);
  }
  if (layout) await measure(page);
  if (shot || (layout && q.seed % 2 === 0)) {
    if (shot) await page.setViewportSize({ width: 375, height: 812 });
    await sketch(page, sampleWork(q), 248);
  } else {
    await screen.locator(".free-type").tap();
    await screen.locator(".open-method input").fill(planFor(q));
  }
  await expect(screen.locator(".open-check")).toBeDisabled();
  await screen.locator(".open-value input").fill(dailyResult(q, lastValue(q)));
  if (shot) await photoCase(page, q.lessonId + "-ink");
  await screen.locator(".open-check").tap();
  await expect(work).toHaveAttribute("data-outcome", "alone");
  await expect(screen.locator(".detect-keep").first()).toBeVisible();
  await expect(screen.locator(".detect-skip").first()).toBeVisible();
  await expect(screen.locator(".link-expression strong")).toHaveText(dailyResult(q, lastValue(q)));
  if (shot) await photoCase(page, q.lessonId + "-done");
  if (layout) await measure(page);
  await screen.locator(".open-next").tap();
}
for (const [section, prefix] of chapters) {
  test(
    "detective stories across " + section + " require filtering pictures, quantities and groups",
    async ({ page }) => {
      test.setTimeout(audit ? 920000 : 80000);
      page.setDefaultTimeout(12000);
      const rows = [
        "Halaman,Materi asal,Benda,Angka,Kelompok,Tanpa petunjuk awal,Tanpa pilihan atau suara,Jejak dan hasil tepat,Tampilan per tahap",
      ];
      const group = cases.filter((c) => c.url.startsWith(prefix));
      for (const [i, entry] of group.entries()) {
        if (!audit && i > 0) break;
        if (audit && i % 5 === 0) console.log(section + " " + (i + 1) + "/" + group.length);
        await page.setViewportSize({ width: 375, height: 812 });
        const { screen, source, before, set } = await enterDetective(page, entry);
        expect(set.tasks.map((t) => t.question.clues.mode)).toEqual(["pictures", "numbers", "teams"]);
        for (const { question: q } of set.tasks)
          await solveDetective(
            page,
            q,
            true,
            detectiveShots && section === "belajar" && q.lessonId === source.lessonId,
          );
        await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
        await expect(screen.locator(".detect-start")).toHaveCount(0);
        await measure(page);
        await screen.getByRole("button", { name: "Hasil cerita mandiri", exact: true }).tap();
        await expect(screen.locator(".detect-start")).toBeVisible();
        await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
        expect(await memory(page)).toBe(before);
        rows.push(
          [
            entry.url,
            source.lessonId,
            ...set.tasks.map((t) => t.question.lessonId),
            "ya",
            "ya",
            "ya",
            sizes.length,
          ].join(","),
        );
      }
      writeFeedbackReport(rows, "pilah-" + section);
    },
  );
}

// Read the actual animal drawings and compare the visible badge shapes.
// No arithmetic generator, position key, sound, text or suggested answer.
test("detective story filters animals by picture and badge and answers with dots", async ({ page }) => {
  test.setTimeout(100000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before } = await enterDetective(page);
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const puzzle = screen.locator(".open-form .detect-picture");
    const { base, others, chosen, kind } = await puzzle.evaluate((el) => {
      const box = el.querySelector(".solo-art")!.getBoundingClientRect();
      const center = (item: Element): [number, number] => {
        const r = item.getBoundingClientRect();
        return [
          ((r.left + r.width / 2 - box.left) * 288) / box.width,
          ((r.top + r.height / 2 - box.top) * 248) / box.height,
        ];
      };
      const kind = el.querySelector(".detect-aim [data-thing]")!.getAttribute("data-thing")!;
      const badge = el.querySelector(".detect-aim [data-badge]")?.getAttribute("d");
      const base = Array.from(
        el.querySelectorAll(
          '[data-facts] [data-stay] [data-thing="bird"],[data-facts] [data-thing="fish"],[data-facts] [data-thing="duck"]',
        ),
        center,
      );
      const all = Array.from(el.querySelectorAll("[data-happening] [data-thing]"));
      const relevant = all.filter(
        (obj) =>
          obj.getAttribute("data-thing") === kind &&
          obj.closest(".detect-item")!.querySelector("[data-badge]")?.getAttribute("d") === badge,
      );
      return { base, chosen: relevant.map(center), others: all.length - relevant.length, kind };
    });
    expect(base.length).toBeGreaterThan(0);
    expect(chosen.length).toBeGreaterThan(0);
    expect(others).toBeGreaterThan(0);
    seen.add(kind);
    const marks: Stroke[] = [...base, ...chosen].map((p) => [p]);
    await sketch(page, marks, 248);
    await expect(screen.locator(".open-check")).toBeDisabled();
    const count = base.length + (kind === "fish" ? -chosen.length : chosen.length);
    for (let k = 0; k < count; k++) await screen.locator(".open-stamps button").first().tap();
    await expect(screen.locator(".open-dots i")).toHaveCount(count);
    await expect(screen.locator(".open-check")).toBeInViewport({ ratio: 0.99 });
    await photoCase(page, "titik-" + kind);
    await screen.locator(".open-check").tap();
    await expect(screen.locator(".free-round")).toHaveAttribute("data-outcome", "alone");
    await screen.locator(".open-next").tap();
  }
  expect(seen).toEqual(new Set(["duck", "fish", "bird"]));
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
  expect(await memory(page)).toBe(before);
});

function incidental(q: DetectiveQuestion): Stroke {
  const p = factPoints(q).find((p) => p.side !== q.clues.side)!;
  return [[p.x, p.y + (q.clues.above ? 0 : 144)]];
}
test("detective story invites a second look, separates after two misses and remembers help", async ({
  page,
}) => {
  test.setTimeout(100000);
  const { screen, before, set, source } = await enterDetective(page);
  const [one, two, three] = set.tasks.map((t) => t.question) as [
    DetectiveQuestion,
    DetectiveQuestion,
    DetectiveQuestion,
  ];
  const value = screen.locator(".open-value input"),
    work = screen.locator(".free-round");
  const go = (css: string) => screen.locator(css).tap();
  const amount = dailyResult(one, one.clues.extra);
  await sketch(page, [incidental(one)], 248);
  await value.fill(amount);
  await go(".open-check");
  await expect(screen.locator('.detect-picture[data-focus="inspect"] .free-focus')).toBeVisible();
  await expect(screen.locator(".link-math,.open-next,.open-hint,[data-review]")).toHaveCount(0);
  await photoCase(page, "periksa");
  await measure(page);
  await go(".open-fix");
  await expect(value).toHaveValue(amount);
  await expect(screen.locator(".ink-dot")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(screen).toHaveCount(0);
  await expect(page.locator(".solo-start")).toHaveText("Teruskan detektif");
  await page.locator(".solo-start").tap();
  await expect(value).toHaveValue(amount);
  await expect(screen.locator(".ink-dot")).toHaveCount(1);
  await go(".open-check");
  await expect(screen.locator('.detect-picture[data-focus="separate"] .detect-skip').first()).toBeVisible();
  await expect(screen.locator(".detect-keep").first()).toBeVisible();
  await expect(screen.locator(".link-math,.open-next")).toHaveCount(0);
  await measure(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await photoCase(page, "pisahkan");
  await go(".open-hint");
  await expect(work).toHaveAttribute("data-stage", "example");
  await expect(screen.locator(".link-expression strong")).not.toHaveText(dailyResult(one, lastValue(one)));
  await expect(screen.locator(".detect-proof")).toHaveCount(1);
  await photoCase(page, "contoh");
  await measure(page);
  await go(".free-replay button");
  await expect(screen.locator(".ink-dot,.ink-line")).toHaveCount(1);
  await go(".open-back");
  await expect(value).toHaveValue(amount);
  await expect(screen.locator("[data-review],.free-focus")).toHaveCount(0);
  await go('[aria-label="Hapus semua coretan"]');
  await sketch(page, sampleWork(one), 248);
  await value.fill(dailyResult(one, lastValue(one)));
  await go(".open-check");
  await expect(work).toHaveAttribute("data-outcome", "together");
  await go(".open-next");
  await page.setViewportSize({ width: 375, height: 812 });
  await value.fill(dailyResult(two, lastValue(two)));
  await go(".open-check");
  await expect(work).toHaveAttribute("data-outcome", "answer");
  await expect(screen.locator(".link-math,.detect-proof")).toHaveCount(0);
  await photoCase(page, "hasil-saja");
  await go(".free-show");
  await expect(screen.locator(".detect-proof")).toBeVisible();
  await go(".open-next");
  await solveDetective(page, three);
  for (const status of ["alone", "answer", "together"])
    await expect(screen.locator('.open-record[data-status="' + status + '"]')).toHaveCount(1);
  await expect(screen.locator(".ask-start")).toHaveCount(0);
  await photoCase(page, "ringkasan");
  await measure(page);
  await go(".solo-close");
  await expect(page.locator(".solo-start")).toHaveText("Hasil detektif");
  await page.locator(".solo-start").tap();
  await go(".open-again");
  const fresh = detectiveSet(source, set).tasks[0]!.question;
  await expect(screen.locator(".pair-stage .solo-art")).toHaveAttribute(
    "aria-label",
    factsFor(fresh).accessible,
  );
  await expect(value).toHaveValue("");
  await expect(screen.locator(".ink-dot,.ink-line,.open-method,[data-review]")).toHaveCount(0);
  await solveDetective(page, fresh);
  expect(await memory(page)).toBe(before);
});
test("detective story does not credit extra marks with a correct note or treat arithmetic slips as filtering mistakes", async ({
  page,
}) => {
  test.setTimeout(100000);
  const { screen, before, set } = await enterDetective(page);
  const [one, two, three] = set.tasks.map((t) => t.question) as [
    DetectiveQuestion,
    DetectiveQuestion,
    DetectiveQuestion,
  ];
  const value = screen.locator(".open-value input"),
    work = screen.locator(".free-round");
  const go = (css: string) => screen.locator(css).tap();
  await sketch(page, [...sampleWork(one), incidental(one)], 248);
  await go(".free-type");
  await screen.locator(".open-method input").fill(planFor(one));
  await value.fill(dailyResult(one, lastValue(one)));
  await go(".open-check");
  await expect(work).toHaveAttribute("data-outcome", "answer");
  await expect(screen.locator(".detect-skip").first()).toBeVisible();
  await photoCase(page, "tanda-berlebih");
  await go(".open-fix");
  await expect(screen.locator(".free-right")).toBeVisible();
  await go('[aria-label="Batalkan coretan terakhir"]');
  await go(".open-check");
  await expect(work).toHaveAttribute("data-outcome", "together");
  await go(".open-next");
  await sketch(page, sampleWork(two), 248);
  await value.fill(dailyResult(two, two.clues.extra));
  await go(".open-check");
  await expect(screen.locator(".free-miss")).toContainText("Cara tepat");
  await expect(screen.locator("[data-review],.free-focus")).toHaveCount(0);
  await photoCase(page, "cek-angka");
  await go(".open-fix");
  await value.fill(dailyResult(two, lastValue(two)));
  await go(".open-check");
  await expect(work).toHaveAttribute("data-outcome", "together");
  await go(".open-next");
  await go(".open-hint");
  await go(".open-back");
  await sketch(page, sampleWork(three), 248);
  await value.fill(dailyResult(three, lastValue(three)));
  await go(".open-check");
  await expect(work).toHaveAttribute("data-outcome", "together");
  expect(await memory(page)).toBe(before);
});

test("detective story keeps tagged numbers legible and spots frogs in the original pond", async ({
  page,
}) => {
  test.setTimeout(100000);
  const { screen, set } = await enterDetective(page);
  const [one, two, three] = set.tasks.map((t) => t.question) as [
    DetectiveQuestion,
    DetectiveQuestion,
    DetectiveQuestion,
  ];
  await solveDetective(page, one);
  const value = screen.locator(".open-value input"),
    go = (selector: string) => screen.locator(selector).tap();
  const change = two.clues.above ? 0 : 144,
    tag = factPoints(two)[two.clues.side]!;
  const base = sampleWork(two).filter((s) => s[0]![1] < change || s[0]![1] >= change + 104);
  await sketch(page, [[[tag.x, tag.y + change]], ...base], 248);
  await expect(screen.locator(".ink-dot path")).toHaveCount(2);
  await expect(screen.locator(".open-check")).toBeDisabled();
  await value.fill(dailyResult(two, lastValue(two)));
  await photoCase(page, "tandai-angka");
  await go(".open-check");
  await expect(screen.locator(".free-round")).toHaveAttribute("data-outcome", "alone");
  await go(".open-next");
  const [x, cy] = frogPoints(three)[0]!,
    y = cy + (three.clues.above ? 104 : 0);
  await sketch(page, [...sampleWork(three), [[x, y]]], 248);
  await value.fill(String(lastValue(three) + 1));
  await go(".open-check");
  await expect(screen.locator('.detect-picture[data-focus="situation"] .free-focus')).toBeVisible();
  await go(".open-fix");
  await go(".open-check");
  await expect(screen.locator("[data-facts] .detect-skip")).toHaveCount(frogPoints(three).length);
  await photoCase(page, "kolam");
  await go(".open-fix");
  await go('[aria-label="Batalkan coretan terakhir"]');
  await sketch(
    page,
    [
      [
        [x - 10, y + 10],
        [x + 10, y - 10],
      ],
    ],
    248,
  );
  await value.fill(dailyResult(three, lastValue(three)));
  await go(".open-check");
  await expect(screen.locator(".free-round")).toHaveAttribute("data-outcome", "together");
  await expect(screen.locator(".link-expression")).toBeVisible();
});

async function plainPhoto(page: Page, label: string) {
  if (plainShots) await dialog(page).screenshot({ path: ".cache/plain-art/" + label + ".png" });
}
async function startPlain(page: Page, source: Question, guided: InquirySet) {
  const screen = dialog(page);
  await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  await screen.getByRole("button", { name: "Tanya sendiri", exact: true }).tap();
  await expect(screen).toHaveAttribute("aria-label", "Tanya sendiri");
  await expect(screen.locator(".ask-envelope,.ask-guide,.ask-pin,.every-key")).toHaveCount(0);
  return independentInquirySet(source, guided);
}
async function enterPlain(page: Page) {
  const { screen, source, set, before } = await enterInquiry(page);
  for (const story of set.stories) await solveInquiry(page, story);
  return { screen, source, before, set: await startPlain(page, source, set) };
}

async function wordPhoto(page: Page, name: string) {
  if (wordShots) await dialog(page).screenshot({ path: ".cache/word-art/" + name + ".png" });
}
async function beginWords(page: Page, source: Question, previous: InquirySet) {
  const screen = dialog(page);
  await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  await screen.getByRole("button", { name: "Kata-kataku", exact: true }).tap();
  await expect(screen).toHaveAttribute("aria-label", "Kata-kataku");
  return independentInquirySet(source, previous);
}
async function reachWords(page: Page, scribe = false) {
  const { source, set, screen, before } = await enterPlain(page);
  for (const story of set.stories) await solveInquiry(page, story);
  await page.setViewportSize({ width: 375, height: 812 });
  if (scribe) await screen.getByRole("checkbox", { name: "Diketik pendamping" }).check();
  await wordPhoto(page, scribe ? "pendamping" : "mulai");
  return { screen, source, before, set: await beginWords(page, source, set) };
}
async function noPoint(page: Page) {
  const screen = dialog(page);
  await expect(screen.locator(".ask-page")).toHaveAttribute("data-format", "word-inquiry");
  await expect(
    screen.locator(
      ".work-ink,.ask-envelope,.ask-edit,.ask-undo,.ask-type,.ask-skip,.ask-gesture,.ask-pin,.ask-guide,.ask-demo,.every-key,.mixed-choice,.solo-method,.open-method,.solo-number,.pair-stage button,select,datalist,audio,[data-correct],[data-missing],input[type=radio]",
    ),
  ).toHaveCount(0);
  await expect(screen).not.toContainText(/tunjuk|ketuk gambar|amplop|sentuh gambar/i);
  const field = screen.locator(".word-field textarea");
  await expect(field).toBeVisible();
  const typesOverIcon = await field.evaluate((el) => {
    const icon = el.previousElementSibling!.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      icon.width > 0 &&
      icon.right + 2 >
        el.getBoundingClientRect().left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth)
    );
  });
  expect(typesOverIcon).toBe(false);
}
async function solveWords(page: Page, story: Mystery, layout = false, take = false, reverse = false) {
  const { q } = story,
    screen = dialog(page);
  const art = screen.locator(".open-form .ask-picture .solo-art");
  const input = screen.getByRole("textbox", { name: "Pertanyaanmu" });
  const send = screen.getByRole("button", { name: "Tanya", exact: true });
  const value = screen.locator(".open-value input");
  await noPoint(page);
  await expect(art).toHaveAttribute("aria-label", publicStory(story, []));
  await expect(input).toHaveValue("");
  await expect(send).toBeDisabled();
  await expect(value).toHaveValue("");
  if (layout) await measure(page);
  if (take) {
    await page.setViewportSize({ width: 375, height: 812 });
    await wordPhoto(page, q.lessonId);
  }
  const asked: Needed[] = [];
  for (const part of reverse ? story.missing.slice().reverse() : story.missing) {
    const request = childRequest(q, part, reverse);
    await input.fill(request);
    await expect(art).toHaveAttribute("aria-label", publicStory(story, asked));
    await expect(send).toBeEnabled();
    if (take && !asked.length) await wordPhoto(page, q.lessonId + "-tanya");
    if (reverse) await input.press("Enter");
    else await send.tap();
    asked.push(part);
    await expect(input).toHaveValue("");
    const line = screen.locator(".word-reply").last();
    await expect(line.locator("span")).toHaveText(request);
    await expect(line.locator("strong")).toHaveText(detail(q, part).reply);
    await expect(art).toHaveAttribute("aria-label", publicStory(story, asked));
    await expect(value).toHaveValue("");
    if (layout) await measure(page);
    if (take) await page.setViewportSize({ width: 375, height: 812 });
  }
  if (take) await wordPhoto(page, q.lessonId + "-info");
  await value.fill(dailyResult(q, lastValue(q)));
  await screen.locator(".open-check").tap();
  await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
  await expect(screen.locator(".word-reply")).toHaveCount(asked.length);
  if (!asked.length) await expect(screen.locator(".free-right").last()).toContainText("cukup");
  if (layout) await measure(page);
  if (take) {
    await page.setViewportSize({ width: 375, height: 812 });
    await wordPhoto(page, q.lessonId + "-hasil");
  }
  await screen.locator(".open-next").tap();
}

async function askPhoto(page: Page, label: string) {
  if (askShots) await dialog(page).screenshot({ path: ".cache/ask-art/" + label + ".png" });
}
async function enterInquiry(page: Page, entry = cases[0]!) {
  const { screen, set, source, before } = await enterDetective(page, entry);
  for (const { question } of set.tasks) await solveDetective(page, question);
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(3);
  await expect(screen.locator(".ask-start")).toBeVisible();
  if (entry.url === "/belajar/menghitung" && page.viewportSize()?.width === 375)
    await askPhoto(page, "mulai");
  await screen.locator(".ask-start").tap();
  await expect(screen).toHaveAttribute("aria-label", "Apa yang kurang?");
  return { screen, source, before, set: inquirySet(source, set) };
}
async function markEnvelope(page: Page, story: Mystery, part: Subject) {
  const screen = dialog(page);
  const position = await screen.locator(".ask-picture .solo-art").evaluate(
    (el, { opening, index }) => {
      const box = el.getBoundingClientRect();
      const target = opening
        ? el.querySelector("[data-facts] .ask-envelope")
        : el.querySelectorAll("[data-happening] .detect-item")[index]!.querySelector(".ask-envelope");
      const item = target!.getBoundingClientRect();
      return [
        ((item.left + item.width / 2 - box.left) * 288) / box.width,
        ((item.top + item.height / 2 - box.top) * 248) / box.height,
      ] as [number, number];
    },
    { opening: part === "opening", index: part === "other" ? 1 - story.q.clues.side : story.q.clues.side },
  );
  await sketch(page, [[position]], 248);
  await expect(screen.locator(".ask-pin")).toHaveCount(1);
}
async function solveInquiry(page: Page, story: Mystery, layout = false, take = false, reverse = false) {
  const screen = dialog(page),
    q = story.q,
    round = screen.locator(".ask-round");
  const art = screen.locator(".ask-picture .solo-art");
  const value = screen.locator(".open-value input");
  await expect(round).toHaveAttribute("data-topic", q.lessonId);
  await expect(round).toHaveAttribute("data-stage", "work");
  await expect(screen.locator(".solo-heading")).toBeFocused();
  await expect(
    screen.locator(
      ".ask-guide,.ask-pin,.solo-path,.solo-number,.solo-method,.tale-steps,.why-card,.link-math,.ask-receipt,.mixed-choice,.detect-proof,.step-coach,.pair-stage button,[data-correct],[data-review],audio,select,datalist,input[type=radio]",
    ),
  ).toHaveCount(0);
  await expect(art).toHaveAttribute("aria-label", publicStory(story, []));
  const photo = story.unmarked ? plainPhoto : askPhoto;
  if (story.unmarked) {
    await expect(
      screen.locator(".every-key,.ask-guide,.ask-envelope,.ask-skip,.ask-unfold,.ask-pin,[data-missing]"),
    ).toHaveCount(0);
    await expect(art).not.toHaveAttribute("aria-label", /amplop/i);
  } else
    await expect(art.locator(".ask-envelope")).toHaveCount(story.missing.length + Number(story.sealedOther));
  await expect(value).toHaveValue("");
  await expect(screen.locator(".ask-send")).toBeDisabled();
  await expect(screen.locator(".open-check")).toBeDisabled();
  if (layout) await measure(page);
  if (take) {
    await page.setViewportSize({ width: 375, height: 812 });
    await photo(page, q.lessonId);
  }
  const done: Needed[] = [];
  for (const part of reverse ? story.missing.slice().reverse() : story.missing) {
    const visible = await art.locator(".every-count").count();
    if (story.unmarked) {
      await sketch(page, [[everydayPoint(q, part)]], 248);
      await expect(screen.locator(".ask-pin")).toHaveCount(1);
      await expect(art.locator(".every-count")).toHaveCount(visible);
    } else await markEnvelope(page, story, part);
    await expect(art).toHaveAttribute("aria-label", publicStory(story, done));
    if (take && !done.length) await photo(page, q.lessonId + "-tanya");
    await screen.locator(".ask-send").tap();
    done.push(part);
    await expect(screen.locator(".ask-message .ask-receipt")).toContainText(detail(q, part).ask);
    await expect(screen.locator(".ask-message .ask-receipt strong")).toHaveText(detail(q, part).reply);
    await expect(art).toHaveAttribute("aria-label", publicStory(story, done));
    if (story.unmarked) {
      await expect(screen.locator(".ask-pin,.ask-guide,.ask-envelope")).toHaveCount(0);
      await expect(art.locator(".every-count")).toHaveCount(visible + 1);
    } else
      await expect(art.locator(".ask-envelope")).toHaveCount(
        story.missing.length + Number(story.sealedOther) - done.length,
      );
    await expect(screen.locator(".open-check")).toBeDisabled();
    await expect(value).toHaveValue("");
    if (layout) await measure(page);
    if (take) await page.setViewportSize({ width: 375, height: 812 });
  }
  if (take) await photo(page, q.lessonId + "-info");
  await value.fill(dailyResult(q, lastValue(q)));
  await screen.locator(".open-check").tap();
  await expect(round).toHaveAttribute("data-stage", "done");
  await expect(screen.locator(".link-expression strong")).toHaveText(dailyResult(q, lastValue(q)));
  if (layout) await measure(page);
  if (take) {
    await page.setViewportSize({ width: 375, height: 812 });
    await photo(page, q.lessonId + "-hasil");
  }
  if (done.length) {
    await screen.locator(".ask-swap").tap();
    await expect(screen.locator(".ask-original .ask-total")).toHaveText(dailyResult(q, lastValue(q)));
    const swap = screen.locator(".ask-swap");
    await expect(swap).toHaveAttribute("aria-expanded", "true");
    expect(
      await swap.evaluate((el) => {
        const b = el.getBoundingClientRect();
        const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return el.contains(top);
      }),
    ).toBe(true);
    await expect(screen.locator(".ask-difference strong")).toHaveText(
      dailyResult(q, comparison(q, done[0]!).changed),
    );
    await screen.locator(".ask-swap").tap();
    await expect(screen.locator(".ask-difference strong")).toHaveText(dailyResult(q, lastValue(q)));
  } else await expect(screen.locator(".ask-swap,.ask-receipt")).toHaveCount(0);
  await screen.locator(".open-next").tap();
}
for (const [section, prefix] of chapters) {
  test(
    "missing stories across " + section + " require sufficient information before a free answer",
    async ({ page }) => {
      const wordRows = [
        "Halaman,Materi asal,Data awal,Perubahan,Dua data,Sudah cukup,Tanpa menunjuk pilihan atau suara,Pertanyaan dan hitungan tepat,Tampilan per tahap",
      ];
      // Each route replays every prerequisite and three sets of four stories.
      // Budget for the full chapter, including the 30 routes in Belajar.
      const group = cases.filter((c) => c.url.startsWith(prefix));
      test.setTimeout(audit ? Math.max(990000, group.length * 60000) : 95000);
      page.setDefaultTimeout(12000);
      const rows = [
        "Halaman,Materi asal,Data awal,Perubahan,Dua data,Sudah cukup,Tanpa pilihan atau suara,Data dan hitungan tepat,Tampilan per tahap",
      ];
      const plainRows = [
        "Halaman,Materi asal,Data awal,Perubahan,Dua data,Sudah cukup,Tanpa penanda atau pilihan atau suara,Data dan hitungan tepat,Tampilan per tahap",
      ];
      for (const [i, entry] of group.entries()) {
        if (!audit && i > 0) break;
        if (audit && i % 5 === 0) console.log(section + " " + (i + 1) + "/" + group.length);
        await page.setViewportSize({ width: 375, height: 812 });
        const { screen, source, before, set } = await enterInquiry(page, entry);
        for (const story of set.stories) {
          const take =
            askShots &&
            section === "belajar" &&
            !!story.missing.length &&
            story.q.lessonId === source.lessonId;
          await solveInquiry(page, story, true, take, i % 2 === 1);
        }
        await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(4);
        await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
        await measure(page);
        await page.setViewportSize({ width: 375, height: 812 });
        if (entry.url === "/belajar/menghitung") await plainPhoto(page, "mulai");
        const own = await startPlain(page, source, set);
        for (const story of own.stories) {
          const take =
            plainShots &&
            section === "belajar" &&
            !!story.missing.length &&
            story.q.lessonId === source.lessonId;
          await solveInquiry(page, story, true, take, i % 2 === 0);
        }
        await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(4);
        await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
        await measure(page);
        const written = await beginWords(page, source, own);
        for (const story of written.stories) {
          const take =
            wordShots &&
            section === "belajar" &&
            !!story.missing.length &&
            story.q.lessonId === source.lessonId;
          await solveWords(page, story, true, take, i % 2 === 1);
        }
        await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
        await measure(page);
        const writtenTopics = ["opening", "change", "opening+change", ""].map(
          (mask) => written.stories.find((s) => s.missing.join("+") === mask)!.q.lessonId,
        );
        wordRows.push([entry.url, source.lessonId, ...writtenTopics, "ya", "ya", sizes.length].join(","));
        await screen.getByRole("button", { name: "Hasil Tanya sendiri", exact: true }).tap();
        await expect(screen.locator(".words-start")).toBeVisible();
        await screen.getByRole("button", { name: "Hasil Apa yang kurang?", exact: true }).tap();
        await expect(screen.locator(".independent-start")).toBeVisible();
        const unmarkedTopics = ["opening", "change", "opening+change", ""].map(
          (mask) => own.stories.find((s) => s.missing.join("+") === mask)!.q.lessonId,
        );
        plainRows.push([entry.url, source.lessonId, ...unmarkedTopics, "ya", "ya", sizes.length].join(","));
        await screen.getByRole("button", { name: "Hasil detektif", exact: true }).tap();
        await expect(screen.locator(".ask-start")).toBeVisible();
        await screen.getByRole("button", { name: "Selesai", exact: true }).tap();
        expect(await memory(page)).toBe(before);
        const topics = ["opening", "change", "opening+change", ""].map(
          (mask) => set.stories.find((s) => s.missing.join("+") === mask)!.q.lessonId,
        );
        rows.push([entry.url, source.lessonId, ...topics, "ya", "ya", sizes.length].join(","));
      }
      writeFeedbackReport(rows, "tanya-" + section);
      writeFeedbackReport(plainRows, "mandiri-tanya-" + section);
      writeFeedbackReport(wordRows, "kata-kataku-" + section);
    },
  );
}

// Solve the animal stories from the pictured animals and shapes, without
// consulting the generator, opening coordinates, numbers or written cues.
test("missing story reads the illustrations, asks only about matching animals and answers with dots", async ({
  page,
}) => {
  test.setTimeout(110000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before } = await enterInquiry(page);
  const asks: number[] = [];
  for (let i = 0; i < 4; i++) {
    const picture = screen.locator(".open-form .ask-picture");
    let touched = 0;
    for (;;) {
      const visible = await picture.evaluate((el) => {
        const box = el.querySelector(".solo-art")!.getBoundingClientRect();
        const kind = el.querySelector(".detect-aim [data-thing]")!.getAttribute("data-thing")!;
        const shape = el.querySelector(".detect-aim [data-badge]")?.getAttribute("d");
        const matching = Array.from(el.querySelectorAll("[data-happening] .detect-item")).filter(
          (g) =>
            g.querySelector("[data-badge]")?.getAttribute("d") === shape &&
            !!g.querySelector('[data-thing="' + kind + '"]'),
        );
        const closed =
          matching.find((g) => !!g.querySelector(".ask-envelope"))?.querySelector(".ask-envelope") ??
          el.querySelector("[data-facts] .ask-envelope");
        const r = closed?.getBoundingClientRect();
        const tap = r
          ? ([
              ((r.left + r.width / 2 - box.left) * 288) / box.width,
              ((r.top + r.height / 2 - box.top) * 248) / box.height,
            ] as [number, number])
          : null;
        const start = el.querySelectorAll(
          '[data-facts] [data-stay] [data-thing="bird"],[data-facts] [data-thing="fish"],[data-facts] [data-thing="duck"]',
        ).length;
        const change = matching.reduce(
          (n, g) => n + g.querySelectorAll('[data-thing="' + kind + '"]').length,
          0,
        );
        return {
          tap,
          count: start + (kind === "fish" ? -change : change),
          skip: !!el.querySelector(".ask-envelope"),
        };
      });
      if (visible.tap) {
        if (touched++ >= 2) throw Error("Still missing a fact");
        await sketch(page, [[visible.tap]], 248);
        await screen.locator(".ask-send").tap();
        await expect(screen.locator(".ask-receipt")).toBeVisible();
        continue;
      }
      if (!touched) {
        expect(visible.skip).toBe(true);
        await askPhoto(page, "cukup");
      }
      expect(visible.count).toBeGreaterThan(0);
      for (let n = 0; n < visible.count; n++) await screen.locator(".open-stamps button").first().tap();
      await expect(screen.locator(".open-dots i")).toHaveCount(visible.count);
      await askPhoto(page, "titik-" + (i + 1));
      await screen.locator(".open-check").tap();
      await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
      await screen.locator(".open-next").tap();
      asks.push(touched);
      break;
    }
  }
  expect(asks.sort()).toEqual([0, 1, 1, 2]);
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(4);
  expect(await memory(page)).toBe(before);
});

test("missing story resists a lucky guess, displays one answer per question, and preserves help and work through resume", async ({
  page,
}) => {
  test.setTimeout(110000);
  const { screen, set, before, source } = await enterInquiry(page);
  const act = (css: string) => screen.locator(css).tap();
  const value = screen.locator(".open-value input");
  for (const story of set.stories) {
    const { q, missing } = story;
    const n = dailyResult(q, lastValue(q));
    await page.setViewportSize({ width: 375, height: 812 });
    if (missing.length === 2) {
      await value.fill(n);
      await act(".open-check");
      await expect(screen.locator(".ask-message")).toHaveAttribute("data-message", "early");
      await expect(screen.locator(".ask-guide,.ask-receipt,.open-next,.link-math,.free-right")).toHaveCount(
        0,
      );
      await askPhoto(page, "menebak");
      await value.fill("");
      await markEnvelope(page, story, "other");
      await act(".ask-send");
      await expect(screen.locator(".ask-skip")).toBeVisible();
      await expect(screen.locator(".ask-envelope")).toHaveCount(3);
      await expect(screen.locator(".ask-guide")).toBeVisible();
      await askPhoto(page, "petunjuk");
      await measure(page);
      await page.setViewportSize({ width: 375, height: 812 });
      await markEnvelope(page, story, "change");
      await act(".ask-send");
      await expect(screen.locator(".ask-envelope")).toHaveCount(2);
      await expect(screen.locator(".ask-receipt strong")).toHaveText(detail(q, "change").reply);
      await askPhoto(page, "satu-terbuka");
      await act(".ask-edit");
      await sketch(page, [[[69, 54]]], 248);
      await expect(screen.locator(".ink-dot")).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(page.locator(".solo-start")).toHaveText("Teruskan bertanya");
      await page.locator(".solo-start").tap();
      await expect(screen.locator(".ink-dot")).toHaveCount(1);
      await expect(screen.locator(".ask-envelope")).toHaveCount(2);
      await act(".ask-undo");
      await act(".ask-edit");
      await value.fill(n);
      await act(".open-check");
      await expect(screen.locator(".ask-message")).toHaveAttribute("data-message", "early");
      await markEnvelope(page, story, "opening");
      await act(".ask-send");
      await expect(screen.locator(".ask-envelope")).toHaveCount(1);
      await expect(value).toHaveValue(n);
      await act(".open-check");
      await expect(screen.locator(".ask-receipt")).toHaveCount(2);
    } else if (missing[0] === "change") {
      await act(".open-hint");
      await expect(screen.locator(".open-demo .ask-guide")).toBeVisible();
      await act(".ask-demo");
      await expect(screen.locator(".open-demo .link-expression strong")).not.toHaveText(n);
      await askPhoto(page, "contoh");
      await act(".open-back");
      await expect(screen.locator(".ask-receipt,.ask-guide")).toHaveCount(0);
      await markEnvelope(page, story, "change");
      await act(".ask-send");
      await value.fill(n);
      await act(".open-check");
    } else if (missing[0] === "opening") {
      await markEnvelope(page, story, "opening");
      await act(".ask-send");
      await value.fill(dailyResult(q, lastValue(q) + 1));
      await act(".open-check");
      await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "retry");
      await expect(screen.locator(".free-right")).toContainText("sudah cukup");
      await askPhoto(page, "hitung-lagi");
      await measure(page);
      await act(".open-fix");
      await expect(screen.locator(".ask-receipt strong")).toHaveText(detail(q, "opening").reply);
      await value.fill(n);
      await act(".open-check");
    } else {
      await value.fill(n);
      await act(".open-check");
    }
    await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
    await act(".open-next");
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await askPhoto(page, "ringkasan");
  await expect(screen.locator(".independent-start")).toHaveCount(0);
  for (const [index, story] of set.stories.entries()) {
    const row = screen.locator(".open-record").nth(index);
    const info = story.missing.length === 0 || (story.missing[0] === "opening" && story.missing.length === 1);
    const math = story.missing.length === 0;
    await expect(row.locator("[data-ok]").first()).toHaveAttribute("data-ok", String(info));
    await expect(row.locator("[data-ok]").last()).toHaveAttribute("data-ok", String(math));
  }
  await act(".solo-close");
  await expect(page.locator(".solo-start")).toHaveText("Hasil bertanya");
  await page.locator(".solo-start").tap();
  await act(".open-again");
  const next = inquirySet(source, set).stories[0]!;
  await solveInquiry(page, next);
  expect(await memory(page)).toBe(before);
});

test("missing story accepts an original question, has a neutral fallback, and supports a keyboard mark", async ({
  page,
}) => {
  test.setTimeout(115000);
  const { screen, set } = await enterInquiry(page);
  const go = (css: string) => screen.locator(css).tap();
  const field = screen.locator(".ask-write textarea");
  const value = screen.locator(".open-value input");
  for (const story of set.stories) {
    const { q, missing } = story;
    if (missing.length === 2) {
      await go(".ask-type");
      await field.fill("Berapa?");
      await page.keyboard.press("Enter");
      await expect(screen.locator(".ask-message")).toHaveAttribute("data-message", "unclear");
      await expect(screen.locator(".ask-envelope")).toHaveCount(3);
    }
    for (const part of missing) {
      if (part === "change" && missing.length === 1) {
        const [x, y] = [q.clues.side === 0 ? 74 : 214, q.clues.above ? 52 : 192];
        await screen.locator(".work-ink").focus();
        for (let i = 0; i < Math.abs(x - 144) / 10; i++)
          await page.keyboard.press(x < 144 ? "ArrowLeft" : "ArrowRight");
        for (let i = 0; i < Math.abs(y - 72) / 10; i++)
          await page.keyboard.press(y < 72 ? "ArrowUp" : "ArrowDown");
        await page.keyboard.press("Space");
        await expect(screen.locator(".ask-pin")).toHaveCount(1);
        await go(".ask-send");
      } else {
        await go(".ask-type");
        await field.fill(detail(q, part).ask);
        if (missing.length === 1) await askPhoto(page, "tulis");
        await measure(page);
        await page.setViewportSize({ width: 375, height: 812 });
        await field.press("Enter");
      }
      await expect(screen.locator(".ask-receipt strong")).toHaveText(detail(q, part).reply);
    }
    await value.fill(dailyResult(q, lastValue(q)));
    await value.press("Enter");
    await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
    if (missing.length === 1 && missing[0] === "change") {
      await go(".ask-swap");
      await askPhoto(page, "berubah");
      await measure(page);
      await expect(screen.locator(".ask-difference strong")).not.toHaveText(dailyResult(q, lastValue(q)));
    }
    await go(".open-next");
  }
  await expect(screen.locator(".open-record[data-status=alone]")).toHaveCount(4);
});

// Follow the illustrated quantities, with no access to the problem generator,
// answer strings, stored coordinates, target values or the language of the prompt.
test("independent inquiry uses only animal symbols, team shapes and the dots on the page", async ({
  page,
}) => {
  test.setTimeout(115000);
  await page.setViewportSize({ width: 320, height: 568 });
  const { screen, before } = await enterPlain(page);
  const asks: number[] = [];
  for (let i = 0; i < 4; i++) {
    const picture = screen.locator(".open-form .ask-picture");
    let n = 0;
    for (;;) {
      await expect(screen.locator(".ask-envelope,.ask-guide,.ask-pin,.every-key")).toHaveCount(0);
      const seen = await animalPicture(picture);
      if (seen.mark) {
        expect(++n).toBeLessThanOrEqual(2);
        await sketch(page, [[seen.mark]], 248);
        await screen.locator(".ask-send").tap();
        await expect(screen.locator(".ask-receipt")).toBeVisible();
        continue;
      }
      if (!n) {
        expect(seen.ignore).toBe(true);
        await plainPhoto(page, "cukup");
      }
      expect(seen.total).toBeGreaterThan(0);
      for (let j = 0; j < seen.total; j++) await screen.locator(".open-stamps button").first().tap();
      await expect(screen.locator(".open-dots i")).toHaveCount(seen.total);
      await expect(screen.locator(".open-check")).toBeInViewport({ ratio: 0.98 });
      await plainPhoto(page, "titik-" + (i + 1));
      await screen.locator(".open-check").tap();
      await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
      await screen.locator(".open-next").tap();
      asks.push(n);
      break;
    }
  }
  expect(asks.sort()).toEqual([0, 1, 1, 2]);
  await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  await expect(screen.locator(".independent-start")).toHaveCount(0);
  await plainPhoto(page, "mandiri");
  expect(await memory(page)).toBe(before);
});

test("independent inquiry never points at the solution after errors and resumes exactly where the child stopped", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 812 });
  const { set, screen, before, source } = await enterPlain(page);
  const go = (s: string) => screen.locator(s).tap();
  const input = screen.locator(".open-value input");
  const label = screen.locator(".ask-message");
  const counts = screen.locator(".open-form .every-count");
  const absent = async () =>
    expect(
      screen.locator(
        ".ask-envelope,.open-form .ask-guide,.open-form .ask-pin,.open-form .every-key,.open-form .link-math",
      ),
    ).toHaveCount(0);
  for (const story of set.stories) {
    await page.setViewportSize({ width: 375, height: 812 });
    const { q, missing } = story;
    const tapPart = async (p: Subject) => {
      await sketch(page, [[everydayPoint(q, p)]], 248);
      await go(".ask-send");
    };
    const n = dailyResult(q, lastValue(q));
    const start = await counts.count();
    if (missing.length === 2) {
      await input.fill(n);
      await go(".open-check");
      await expect(label).toHaveAttribute("data-message", "early");
      await absent();
      await plainPhoto(page, "tebakan");
      await tapPart("other");
      await expect(screen.locator(".ask-skip")).toHaveCount(1);
      await expect(screen.locator(".open-hint")).toHaveAttribute("data-revisit", "true");
      await expect(counts).toHaveCount(start);
      await absent();
      await plainPhoto(page, "periksa-lagi");
      await measure(page);
      await page.setViewportSize({ width: 375, height: 812 });
      await tapPart("change");
      await expect(counts).toHaveCount(start + 1);
      await plainPhoto(page, "satu");
      await tapPart("change");
      await expect(label).toHaveAttribute("data-message", "shown");
      await go(".ask-edit");
      await sketch(
        page,
        [
          [
            [148, 66],
            [178, 68],
          ],
        ],
        248,
      );
      await page.keyboard.press("Escape");
      await expect(page.locator(".solo-start")).toHaveText("Lanjut Tanya sendiri");
      await page.locator(".solo-start").tap();
      await expect(input).toHaveValue(n);
      await expect(screen.locator(".ink-line")).toHaveCount(1);
      await expect(counts).toHaveCount(start + 1);
      await go(".ask-undo");
      await go(".ask-edit");
      await go(".open-check");
      await expect(label).toHaveAttribute("data-message", "early");
      await absent();
      await tapPart("opening");
      await expect(counts).toHaveCount(start + 2);
    } else if (missing[0] === "change") {
      await go(".open-hint");
      await expect(screen.locator(".ask-envelope")).toHaveCount(0);
      await expect(screen.locator(".open-demo .every-key")).toBeVisible();
      await plainPhoto(page, "contoh");
      await go(".ask-demo");
      await expect(screen.locator(".open-demo .link-expression strong")).not.toHaveText(n);
      await go(".open-back");
      await absent();
      await expect(counts).toHaveCount(start);
      await go(".ask-type");
      const field = screen.getByRole("textbox", { name: "Pertanyaanmu" });
      await field.fill("berapa semuanya?");
      await field.press("Enter");
      await expect(label).toHaveAttribute("data-message", "unclear");
      await expect(counts).toHaveCount(start);
      await go(".ask-type");
      await field.fill(detail(q, "change").ask);
      await plainPhoto(page, "tulis");
      await field.press("Enter");
      await expect(counts).toHaveCount(start + 1);
    } else if (missing[0] === "opening") {
      // Navigate on the same unmarked surface with the arrow keys.
      const [x, y] = everydayPoint(q, "opening");
      await screen.locator(".work-ink").focus();
      for (let i = 0; i < Math.round(Math.abs(x - 144) / 10); i++)
        await page.keyboard.press(x < 144 ? "ArrowLeft" : "ArrowRight");
      for (let i = 0; i < Math.round(Math.abs(y - 72) / 10); i++)
        await page.keyboard.press(y < 72 ? "ArrowUp" : "ArrowDown");
      await page.keyboard.press("Space");
      await go(".ask-send");
      await expect(counts).toHaveCount(start + 1);
      await input.fill(dailyResult(q, lastValue(q) + 1));
      await go(".open-check");
      await expect(screen.locator(".free-right")).toContainText("sudah cukup");
      await plainPhoto(page, "hitung");
      await go(".open-fix");
      await expect(counts).toHaveCount(start + 1);
    } else {
      await tapPart("other");
      await expect(label).toHaveAttribute("data-message", "enough");
      await expect(counts).toHaveCount(start);
      await plainPhoto(page, "sudah-cukup");
    }
    await input.fill(n);
    await go(".open-check");
    await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
    if (missing.length === 2) {
      await go(".ask-swap");
      await plainPhoto(page, "ubah");
    }
    await go(".open-next");
  }
  await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "complete");
  for (const [i, { missing }] of set.stories.entries()) {
    const row = screen.locator(".open-record").nth(i);
    await expect(row.locator("[data-ok]").first()).toHaveAttribute(
      "data-ok",
      String(missing.length === 1 && missing[0] === "opening"),
    );
    await expect(row.locator("[data-ok]").last()).toHaveAttribute("data-ok", String(!missing.length));
  }
  await plainPhoto(page, "hasil");
  await go(".solo-close");
  await expect(page.locator(".solo-start")).toHaveText("Hasil Tanya sendiri");
  await page.locator(".solo-start").tap();
  await go(".open-again");
  await solveInquiry(page, independentInquirySet(source, set).stories[0]!);
  expect(await memory(page)).toBe(before);
});

test("own words send original questions with no pointing and can finish a complete story with no questions", async ({
  page,
}) => {
  test.setTimeout(175000);
  const { screen, set, before } = await reachWords(page);
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [i, story] of set.stories.entries()) {
    const art = screen.locator(".open-form .solo-art");
    const beforeTap = await art.innerHTML();
    await art.tap();
    expect(await art.innerHTML()).toBe(beforeTap);
    await noPoint(page);
    if (!story.missing.length) await wordPhoto(page, "cukup");
    await solveWords(page, story, true, false, i % 2 === 0);
  }
  await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  await wordPhoto(page, "mandiri");
  await screen.getByRole("button", { name: "Hasil Tanya sendiri", exact: true }).tap();
  await expect(screen.locator(".words-start")).toBeVisible();
  await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  expect(await memory(page)).toBe(before);
});
test("own words preserve a child draft and accept two precise requests without giving away the answer", async ({
  page,
}) => {
  test.setTimeout(180000);
  const { screen, set, before, source } = await reachWords(page, true);
  const go = (s: string) => screen.locator(s).tap();
  const field = screen.locator(".word-field textarea");
  const value = screen.locator(".open-value input");
  const reply = screen.locator(".word-message");
  for (const story of set.stories) {
    await page.setViewportSize({ width: 375, height: 812 });
    const { q, missing } = story;
    const answer = dailyResult(q, lastValue(q));
    const art = screen.locator(".open-form .solo-art");
    const untouched = await art.innerHTML();
    const ask = async (s: string) => {
      await field.fill(s);
      await field.press("Enter");
    };
    if (missing.length === 2) {
      await ask("berapa?");
      await expect(reply).toHaveAttribute("data-message", "subject");
      await wordPhoto(page, "pendek");
      await ask(factsFor(q).ask);
      await expect(reply).toHaveAttribute("data-message", /result|separate/);
      await ask("ini yang itu ya?");
      await expect(field).toHaveValue("ini yang itu ya?");
      await expect(screen.locator(".open-hint")).toHaveAttribute("data-revisit", "true");
      await expect(screen.locator(".word-reply")).toHaveCount(0);
      expect(await art.innerHTML()).toBe(untouched);
      await wordPhoto(page, "ulangi");
      await measure(page);
      await page.setViewportSize({ width: 375, height: 812 });
      await go(".open-hint");
      await expect(screen.locator(".open-demo .work-ink,.ask-pin,.ask-guide,.ask-envelope")).toHaveCount(0);
      await wordPhoto(page, "contoh");
      await go(".ask-demo");
      await expect(screen.locator(".word-demo-total>strong")).not.toContainText("= " + answer);
      await wordPhoto(page, "contoh-isi");
      await go(".open-back");
      await expect(field).toHaveValue("ini yang itu ya?");
      await value.fill(answer);
      await go(".open-check");
      await expect(reply).toHaveAttribute("data-message", "early");
      expect(await art.innerHTML()).toBe(untouched);
      await wordPhoto(page, "tebak");
      await page.keyboard.press("Escape");
      await expect(page.locator(".solo-start")).toHaveText("Lanjut Kata-kataku");
      await page.locator(".solo-start").tap();
      await expect(value).toHaveValue(answer);
      await expect(field).toHaveValue("ini yang itu ya?");
      const both = missing
        .slice()
        .reverse()
        .map((p) => childRequest(q, p).replace(/\?$/, "") + "?")
        .join(" ");
      await ask(both);
      await expect(screen.locator(".word-reply")).toHaveCount(2);
      await wordPhoto(page, "dua");
    } else if (missing.length === 1) {
      if (missing[0] === "opening") {
        await ask("yang itu?");
        await expect(reply).toHaveAttribute("data-message", "request");
        await ask(childRequest(q, "opening"));
      } else {
        const text = childRequest(q, "change");
        await ask(text);
        await ask(text);
        await expect(reply).toHaveAttribute("data-message", "shown");
        await wordPhoto(page, "ulang-data");
        await value.fill(dailyResult(q, lastValue(q) + 1));
        await go(".open-check");
        await expect(screen.locator(".free-right")).toContainText("sudah cukup");
        await go(".open-fix");
      }
    }
    await noPoint(page);
    await value.fill(answer);
    await go(".open-check");
    await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
    await go(".open-next");
  }
  await expect(screen.locator(".open-summary")).toHaveAttribute("data-outcome", "complete");
  await expect(screen.locator(".open-key")).toContainText("Diketik pendamping");
  await expect(screen.locator(".word-rephrased")).toHaveCount(1);
  for (const [i, { missing }] of set.stories.entries()) {
    const row = screen.locator(".open-record").nth(i);
    await expect(row.locator("[data-ok=false]")).toHaveCount(
      missing.length === 2 || missing[0] === "change" ? 2 : 0,
    );
  }
  await wordPhoto(page, "hasil");
  await go(".solo-close");
  await expect(page.locator(".solo-start")).toHaveText("Hasil Kata-kataku");
  await page.locator(".solo-start").tap();
  await go(".open-again");
  await solveWords(page, independentInquirySet(source, set).stories[0]!);
  expect(await memory(page)).toBe(before);
});
async function animalPicture(picture: Locator) {
  return picture.evaluate((el) => {
    const svg = el.querySelector(".solo-art")!;
    const bounds = svg.getBoundingClientRect();
    const shape = el.querySelector(".detect-aim [data-badge]")?.getAttribute("d");
    const subject = el.querySelector(".detect-aim [data-thing]")!.getAttribute("data-thing")!;
    const kind = '[data-thing="' + subject + '"]';
    const actions = [...svg.querySelectorAll("[data-happening] .detect-item")];
    const event = actions.find(
      (child) =>
        child.querySelector(kind) && child.querySelector("[data-badge]")?.getAttribute("d") === shape,
    )!;
    const objects = [...svg.querySelectorAll("[data-facts] " + kind)];
    const numbers = [...svg.querySelectorAll("[data-facts] .every-count")];
    function center(node: Element) {
      const r = node.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }
    const amount = (node?: Element) => node?.querySelectorAll("circle").length || 0;
    const known = objects.map((obj) =>
      amount(numbers.find((num) => Math.abs(center(num).x - center(obj).x) < bounds.width / 5)),
    );
    const change = amount(event.querySelector(".every-count") ?? undefined);
    const ask = objects[known.indexOf(0)] ?? (!change ? event.querySelector(kind) : null);
    const mark = ask
      ? ([
          ((center(ask).x - bounds.x) * 288) / bounds.width,
          ((center(ask).y - bounds.y) * 248) / bounds.height,
        ] as [number, number])
      : null;
    const [a = 0, b = 0] = known;
    const total = subject === "duck" ? a + change : subject === "fish" ? a + b - change : a - b + change;
    const team = el.querySelector(".detect-aim [data-badge]")?.getAttribute("data-badge");
    return {
      subject,
      team,
      needs: ask ? (known.includes(0) ? "start" : "event") : undefined,
      mark,
      total,
      ignore: actions.some((g) => g !== event && !g.querySelector(".every-count")),
    };
  });
}

// Use the drawings as a reader would. Only the visible animals, badges
// and dots determine what to ask, whether to stop and how much to enter.
test("own words read the animal pictures and count the replies with dots", async ({ page }) => {
  test.setTimeout(180000);
  const { screen, before } = await reachWords(page);
  const sends: number[] = [];
  const posted: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posted.push(r.url());
  });
  const text = screen.getByRole("textbox", { name: "Pertanyaanmu" });
  const picture = screen.locator(".open-form .ask-picture");
  for (let i = 0; i < 4; i++) {
    await noPoint(page);
    let n = 0;
    for (;;) {
      const seen = await animalPicture(picture);
      if (!seen.needs) {
        if (!n) expect(seen.ignore).toBe(true);
        expect(seen.total).toBeGreaterThan(0);
        for (let j = 0; j < seen.total; j++)
          await screen.getByRole("button", { name: "Buat satu titik jawaban" }).tap();
        await expect(screen.locator(".open-dots i")).toHaveCount(seen.total);
        await wordPhoto(page, "cerita-" + (i + 1));
        await screen.locator(".open-check").tap();
        await expect(screen.locator(".ask-round")).toHaveAttribute("data-stage", "done");
        await screen.locator(".open-next").tap();
        sends.push(n);
        break;
      }
      expect(++n).toBeLessThanOrEqual(2);
      const phrase: Record<string, [string, string]> = {
        duck: ["Aku mau tau, semula di kolam ada berapa itik?", "Ada berapa bebek yang dateng lagi?"],
        fish: [
          "Kalau yang di kantong, ikannya ada berapa?",
          "Aku ingin tahu ikan yang pindah ke toples ada berapa",
        ],
        bird: ["Mula-mula burungnya ada berapa ya?", "Burung yang datang buat hinggap ada berapa?"],
      };
      const action = seen.needs === "event";
      const request =
        (action && seen.team ? "Kelompok " + seen.team + ", " : "") + phrase[seen.subject]![action ? 1 : 0];
      await text.fill(request);
      await text.press("Enter");
      await expect(screen.locator(".word-reply").last().locator("span")).toHaveText(request);
    }
  }
  expect(sends.sort()).toEqual([0, 1, 1, 2]);
  await expect(screen.locator(".open-record [data-ok=true]")).toHaveCount(8);
  expect(await memory(page)).toBe(before);
  expect(posted).toEqual([]);
});
