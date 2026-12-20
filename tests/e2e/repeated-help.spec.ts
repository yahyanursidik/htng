import { test, expect, type Page } from "@playwright/test";
import { audit, writeFeedbackReport } from "../feedback-report.mjs";
import { numeral } from "../../src/learning/curriculum/story";
import { games } from "../../src/learning/cpa/engine";
import { answer, cases, openExercise, ready, silentExercises, sizes, tap } from "./feedback";

silentExercises();

// Visit every step including the reset, without changing any saved attempt,
// selected option, constructed model or input. The last tap only moves focus.
async function walk(page: Page, field: "number" | "method" | "move", level: 2 | 3) {
  return page.evaluate(
    async ({ field, level }) => {
      const root = document.querySelector<HTMLElement>(".step-coach")!;
      const check = (ok: boolean, what: string) => {
        if (!ok) throw Error([location.pathname, field, level, what].join(" "));
      };
      check(!!root && root.dataset.field === field && Number(root.dataset.level) === level, "missing guide");
      const steps = Number(root.dataset.steps);
      const match =
        field === "move"
          ? document.querySelector<HTMLElement>(".game-board [data-point=true]")!
          : root.parentElement!.querySelector<HTMLElement>("[data-coach-match=true]")!;
      const hand = match.querySelector<HTMLElement>(".match-hand");
      const snapshot = () =>
        JSON.stringify(
          [...document.querySelectorAll<HTMLInputElement>("input")].map((el) => [el.value, el.checked]),
        ) +
        JSON.stringify(localStorage) +
        document.querySelector(".game-board")?.innerHTML;
      const before = snapshot();
      const press = async (selector: string) => {
        root.querySelector<HTMLButtonElement>(selector)!.click();
        await new Promise<void>((done) => queueMicrotask(done));
        check(before === snapshot(), "replay changed a selection or saved an attempt");
      };
      check(steps >= 1 && steps <= 40, "steps " + steps);
      check(root.dataset.end === String(level === 3), "initial state");
      if (level === 3) {
        check(field === "move" || !!hand?.offsetWidth, "missing hand on third try");
        await press(".step-previous");
      }
      const first = Number(root.dataset.preview);
      check(first < steps, "no step to take");
      const seen = new Set<string>();
      for (let k = first; k <= steps; k++) {
        check(Number(root.dataset.preview) === k, "frame " + k);
        check(root.querySelectorAll(".step-meter [data-lit=true]").length === k, "progress " + k);
        if (field !== "move") check(!!hand?.offsetWidth === (k === steps), "hand out of sequence " + k);
        seen.add(
          root.querySelector(".step-sketch")!.innerHTML + root.querySelector(".step-equation")!.textContent,
        );
        if (k < steps) await press(k % 2 ? ".step-sketch" : ".step-next");
      }
      check(seen.size >= 2, "picture did not change");
      const result = root.querySelector(".step-equation b")?.textContent;
      await press(".step-next");
      check(
        match === document.activeElement || match.contains(document.activeElement),
        "last tap did not point to a choice",
      );
      return {
        steps,
        result,
        target: match.getAttribute("aria-label") ?? match.querySelector("input")?.value,
      };
    },
    { field, level },
  );
}

async function measure(page: Page) {
  for (const [width, scale] of sizes) {
    await page.setViewportSize({ width, height: 812 });
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale + "%";
      const guide = document.querySelector<HTMLElement>(".step-coach")!;
      const error = (what: string) => {
        throw Error([location.pathname, guide.dataset.field, innerWidth, scale, what].join(" "));
      };
      if (document.documentElement.scrollWidth > innerWidth + 1) error("page overflow");
      for (const el of guide.querySelectorAll<HTMLElement>("button,.step-equation,.step-equation b")) {
        const r = el.getBoundingClientRect();
        if (r.left < -1 || r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2 || !r.height)
          error(el.className + " " + [r.width, r.height, el.scrollWidth].join("/"));
        if (el.tagName === "BUTTON" && (r.width < 44 || r.height < 44)) error("small button");
      }
      const target = guide.parentElement!.querySelector<HTMLElement>("[data-coach-match=true] .match-hand");
      if (target && (!target.offsetWidth || target.getBoundingClientRect().right > innerWidth + 1))
        error("hidden hand");
      const art = guide.querySelector<HTMLElement>(".step-sketch")!;
      if (art.clientWidth < 148) error("small picture " + art.clientWidth);
    }, scale);
  }
  await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
}

function otherNumbers(page: Page, value: string) {
  return page
    .locator(".number-option button[aria-pressed]")
    .evaluateAll(
      (buttons, expected) => buttons.map((b) => b.getAttribute("aria-label")!).filter((v) => v !== expected),
      value,
    );
}

test("rebuild both fields after repeated misses, match by touch and finish the same question", async ({
  page,
}) => {
  test.setTimeout(audit ? 400000 : 75000);
  const rows = [
    "Halaman,Langkah angka,Langkah alasan,Ukuran per bagian,Cocok setelah tiga kali,Coba sendiri",
  ];
  for (const { url, q } of cases) {
    if (
      !audit &&
      ![
        "/belajar/menghitung",
        "/belajar/desimal",
        "/belajar/bilangan-negatif",
        "/belajar/tambah-pecahan",
        "/cpa/ambil",
        "/contoh/mangga-menjumlah",
      ].includes(url)
    )
      continue;
    await openExercise(page, url);
    const value = numeral(q.expected);
    const wrong = await otherNumbers(page, value);
    const first = (q.correctReason + 1) % 3;
    const submit = page.locator(
      ".practice form button[type=submit],.cpa-game form button[type=submit],.example-answer button[type=submit]",
    );
    const retry = page.locator(".repair-back");
    for (let k = 0; k < 2; k++) {
      await answer(page, first, wrong[0]!);
      await retry.click();
      if (!k) await expect(page.locator(".step-coach")).toHaveCount(0);
    }
    const number = await walk(page, "number", 2);
    expect(number.target, url).toBe(value);
    expect(number.result?.split(/[ /%°]/)[0]?.replaceAll(".", ""), url).toBe(value);
    await measure(page);
    // Switch to a different distractor: support belongs to the concept, not a button.
    await page.locator('.number-option [aria-label="' + wrong[1] + '"]').click();
    const method = await walk(page, "method", 2);
    expect(method.target, url).toBe(String(q.correctReason));
    await measure(page);
    await page
      .locator(".method-row label")
      .nth((q.correctReason + 2) % 3)
      .click();
    await submit.click();
    await retry.click();
    expect((await walk(page, "number", 3)).target, url).toBe(value);
    await page.locator("[data-coach-match=true]").tap();
    expect((await walk(page, "method", 3)).target, url).toBe(String(q.correctReason));
    await page.locator("[data-coach-match=true]").tap();
    await expect(page.locator(".step-coach,[data-coach-match=true]")).toHaveCount(0);
    await submit.tap();
    await expect(page.locator(".why-card>span[data-ok=true]"), url).toHaveCount(2);
    if (url.startsWith("/belajar/")) {
      const item = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("mathyahya.guest.curriculum.v1")!).at(-1),
      );
      expect(item).toMatchObject({ independent: false, answerCorrect: true, reasonCorrect: true });
      expect(item.hints).toBeGreaterThan(0);
    }
    rows.push([url, number.steps, method.steps, sizes.length, "ya", "ya"].join(","));
  }
  writeFeedbackReport(rows, "salah-berulang");
});

test("miss counts stay separate when alternating, and disappear on a new question", async ({ page }) => {
  test.setTimeout(audit ? 400000 : 30000);
  for (const { url, q } of cases) {
    const firstLesson = url === "/belajar/menghitung";
    if (!audit && !firstLesson) continue;
    await openExercise(page, url);
    const value = numeral(q.expected);
    const wrong = await otherNumbers(page, value);
    const first = (q.correctReason + 1) % 3,
      second = (q.correctReason + 2) % 3;
    for (const [n, i, field, level] of [
      [wrong[0]!, q.correctReason, "number", 1],
      [value, first, "method", 1],
      [wrong[1]!, q.correctReason, "number", 2],
      [value, second, "method", 2],
      [value, first, "method", 3],
    ] as const) {
      await answer(page, i, n);
      await page.locator(".repair-back").tap();
      if (level === 1) {
        await expect(page.locator(".step-coach")).toHaveCount(0);
        await expect(page.locator(".retry-trail")).toHaveAttribute("data-field", field);
      } else {
        const guide = await walk(page, field, level);
        expect(guide.target, url).toBe(field === "number" ? value : String(q.correctReason));
      }
      if (field === "method") {
        await expect(page.locator(".number-option [aria-pressed=true]")).toHaveAttribute("aria-label", value);
        await expect(page.locator(".method-row input:checked")).toHaveCount(0);
      } else {
        await expect(page.locator(".number-option [aria-pressed=true]")).toHaveCount(0);
        await expect(page.locator(".method-row input").nth(q.correctReason)).toBeChecked();
      }
    }
    await page.locator("[data-coach-match=true]").tap();
    await page
      .locator(
        ".practice form button[type=submit],.cpa-game form button[type=submit],.example-answer button[type=submit]",
      )
      .tap();
    await expect(page.locator(".why-card>span[data-ok=true]"), url).toHaveCount(2);
    if (!firstLesson) continue;
    await page.locator(".continue-lesson").tap();
    await expect(page.locator(".step-coach,.retry-trail,[data-coach-match]")).toHaveCount(0);
    await answer(page, 0, "0");
    await expect(page.locator(".repair-back")).not.toHaveAttribute("data-help");
    await page.locator(".repair-back").tap();
    await expect(page.locator(".step-coach")).toHaveCount(0);
  }
});

test("two requests to fix a concrete board give a single legal move without doing it", async ({ page }) => {
  test.setTimeout(90000);
  for (const game of games) {
    await ready(page, "/cpa/" + game.id);
    await tap(page, "Periksa susunan");
    await tap(page, "Coba lagi");
    const board = page.locator(".game-board");
    const old = await board.innerText();
    for (const level of [2, 3] as const) {
      await tap(page, "Periksa susunan");
      await walk(page, "move", level);
      await tap(page, "Coba lagi");
      await expect(board.locator("[data-point=true]")).toBeFocused();
      expect(await board.innerText()).toBe(old);
    }
    await board.locator("[data-point=true]").tap();
    await expect(page.locator(".step-coach")).toHaveCount(0);
  }
});

test("the lab keeps its model and lets the child finish after three misses", async ({ page }) => {
  test.setTimeout(90000);
  for (const id of [
    "ten-frame",
    "number-line",
    "symbolic-addition",
    "place-value",
    "story-problem",
    "transfer",
  ]) {
    await page.setViewportSize({ width: 375, height: 812 });
    await ready(page, "/lab/" + id);
    if (id === "ten-frame") {
      const source = page.locator(".source-counter");
      while (await source.count()) await source.first().tap();
    } else if (id === "number-line") {
      await page.locator(".number-line__start-choice label").first().tap();
      const jump = page.locator(".number-line__jump-control button");
      while (await jump.count()) await jump.tap();
    } else if (id === "place-value") {
      await tap(page, "Gabungkan puluhan");
      await tap(page, "Gabungkan satuan");
    } else if (id === "story-problem") {
      await page.locator(".story-problem__event-grid label").first().tap();
    }
    const transfer = id === "transfer";
    const submit = transfer ? "Cek pilihan" : "Cek jawaban";
    const wrong = transfer
      ? page.locator(".method-row label").filter({ has: page.locator(".story-match b", { hasText: "8" }) })
      : page.locator("fieldset").last().locator("label").first();
    for (const level of [1, 2, 3] as const) {
      if (level === 1 || id === "story-problem") await wrong.tap();
      await tap(page, submit);
      const button = page.locator(".repair-back");
      if (level > 1) await expect(button, id).toHaveAttribute("data-help", String(level));
      await button.tap();
      if (level === 1) continue;
      if (id === "story-problem") await expect(page.locator("[name=story-event]").first()).toBeChecked();
      await walk(page, transfer ? "method" : "number", level);
      if (level === 2) await measure(page);
    }
    await page.locator("[data-coach-match=true]").tap();
    await tap(page, submit);
    await expect(page.locator(".lab-finish"), id).toBeVisible();
  }
});

test("a story with two errors guides the event before the total, without a false check", async ({ page }) => {
  await ready(page, "/lab/story-problem");
  const event = page.locator(".story-problem__event-grid label");
  const number = page.locator(".story-problem__number-grid label");
  const retry = async () => {
    await tap(page, "Cek jawaban");
    await page.locator(".repair-back").tap();
  };
  await event.first().tap();
  await number.first().tap();
  await retry();
  await event.last().tap();
  await number.first().tap();
  await retry();
  await expect(page.locator(".trail-kept,.step-coach,.story-problem__answers input:checked")).toHaveCount(0);
  await event.last().tap();
  await walk(page, "number", 2);
  await number.first().tap();
  await retry();
  await walk(page, "method", 2);
  await expect(page.locator(".step-equation b")).toHaveCount(0);
  await page.locator("[data-coach-match=true]").tap();
  await walk(page, "number", 3);
  await page.locator("[data-coach-match=true]").tap();
  await tap(page, "Cek jawaban");
  await expect(page.locator(".lab-finish")).toBeVisible();
});

test("orchard and all table operations let the child choose the result and reset on advance", async ({
  page,
}) => {
  await ready(page, "/");
  const next = page.locator(".orchard-scene button:has(.pick-hand)");
  while (await next.count()) await next.tap();
  const choices = page.locator(".fruit-choices button");
  await choices.first().tap();
  await choices.first().tap();
  await walk(page, "number", 2);
  await measure(page);
  await choices.last().tap();
  await walk(page, "number", 3);
  await page.locator("[data-coach-match=true]").tap();
  await page.locator(".orchard-continue button").tap();
  await expect(page.locator(".step-coach,[data-coach-match]")).toHaveCount(0);
  for (const path of ["", "/pengurangan", "/perkalian", "/pembagian"]) {
    await ready(page, "/tabel" + path);
    await tap(page, "Tebak hasil");
    const [a, , b] = (await page.locator(".example-math .table-equation span").allTextContents()).map(Number);
    const target =
      path === "" ? a! + b! : path === "/pengurangan" ? a! - b! : path === "/perkalian" ? a! * b! : a! / b!;
    const choices = page.locator(".choice-answer");
    const wrong = (await choices.allTextContents()).findIndex((s) => Number(s) !== target);
    const match = page.locator(".choice-answer[data-match=true]");
    for (const level of [1, 2, 3]) {
      await choices.nth(wrong).tap();
      await expect(page.locator(".guess-options")).toHaveAttribute("data-help", String(level));
      await expect(page.locator(".table-quiz .table-equation strong")).toHaveText("?");
      if (level === 1) await expect(match).toHaveCount(0);
      if (level === 3) {
        await expect(match).toHaveText(String(target));
        await expect(match).toHaveAttribute("aria-pressed", "false");
      }
    }
    await match.tap();
    await tap(page, "Soal berikutnya");
    await expect(match).toHaveCount(0);
    await expect(page.locator(".guess-options")).toHaveAttribute("data-help", "0");
  }
});
