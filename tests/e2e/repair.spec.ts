import { test, expect, type Page } from "@playwright/test";
import { audit, writeFeedbackReport } from "../feedback-report.mjs";
import { games, generateChallenge } from "../../src/learning/cpa/engine";
import { numeral } from "../../src/learning/curriculum/story";
import { tap, ready, cases, openExercise, answer, sizes, silentExercises } from "./feedback";

silentExercises();

async function measure(page: Page) {
  let min = Infinity;
  for (const [width, scale] of sizes) {
    await page.setViewportSize({ width, height: 812 });
    const smallest = await page.evaluate((scale) => {
      document.documentElement.style.fontSize = scale + "%";
      const area = document.querySelector(".visual-review,.repair")!;
      let min = Infinity;
      const check = (ok: boolean, what: string) => {
        if (!ok) throw Error(location.pathname + " @" + innerWidth + " " + scale + "% " + what);
      };
      check(document.documentElement.scrollWidth <= innerWidth + 1, "page overflow");
      check(area.getBoundingClientRect().width > 0, "feedback hidden");
      const mixed = document.querySelector<HTMLElement>(".partial-review");
      if (mixed) {
        const held = mixed.querySelector(".part-kept")!.getBoundingClientRect();
        const fix = mixed.querySelector(".part-change")!.getBoundingClientRect();
        check(held.bottom <= fix.top && held.height > 0, "held answer must appear first");
        for (const el of mixed.querySelectorAll(".part-link,.kept-number,.change-number,.known-result")) {
          check(el.scrollWidth <= el.clientWidth + 1 && el.clientHeight > 0, "wrap " + el.className);
        }
      }
      for (const el of document.querySelectorAll(".repair-play,.repair-back,.cpa-review .feedback-next")) {
        const b = el.getBoundingClientRect();
        min = Math.min(min, b.width, b.height);
        check(b.width >= 44 && b.height >= 44 && b.left >= 0 && b.right <= innerWidth + 1, "button");
      }
      for (const svg of area.querySelectorAll<SVGSVGElement>(
        ".repair-art>svg,.method-still>svg:not(.guide-icon)",
      )) {
        const r = svg.getBoundingClientRect(),
          parent = svg.parentElement!.getBoundingClientRect();
        check(
          r.width >= 110 && r.height >= 35 && r.left >= parent.left - 1 && r.right <= parent.right + 1,
          "drawing " + r.width + " x " + r.height,
        );
        const b = svg.getBBox(),
          v = svg.viewBox.baseVal;
        check(
          b.x >= -2 && b.y >= -3 && b.x + b.width <= v.width + 2 && b.y + b.height <= v.height + 4,
          "SVG " + [b.x, b.y, b.x + b.width, b.y + b.height].join("/"),
        );
      }
      return min;
    }, scale);
    min = Math.min(min, smallest);
  }
  return min;
}

// Exercise the real reduced-motion buttons through their last step, including the manual reset.
// Do not advance the problem or edit the field while the model is playing.
async function replay(page: Page) {
  return page.evaluate(async () => {
    const area = document.querySelector(".visual-review,.repair")!;
    const snapshot = () =>
      JSON.stringify(
        [...document.querySelectorAll<HTMLInputElement>("input")].map((e) => [e.value, e.checked]),
      ) + JSON.stringify(localStorage);
    const before = snapshot();
    const buttons = area.querySelectorAll<HTMLButtonElement>(".repair-play");
    for (const button of buttons) {
      const end = Math.max(
        0,
        ...Array.from(button.querySelectorAll<SVGGElement>("[data-beat]"), (el) => Number(el.dataset.beat)),
      );
      if (end <= 0 || end > 40) throw Error("Invalid clip " + end);
      for (let frame = 0; frame <= end; frame++) {
        button.click();
        await new Promise<void>((done) => queueMicrotask(done));
        if (button.dataset.preview !== (frame === end ? undefined : String(frame)))
          throw Error(location.pathname + " frame " + frame + "/" + end);
        if (snapshot() !== before) throw Error("Changed the submission or progress");
      }
    }
    return buttons.length;
  });
}

test("separate number, reason and combined repairs on every two-part exercise", async ({ page }) => {
  test.setTimeout(audit ? 360000 : 160000);
  const report = ["Halaman,Kesalahan,Peragaan selesai,Lebar dan skala diuji,Tombol terkecil (px)"];
  const partial = [
    "Halaman,Tetap,Dicoba lagi,Pilihan lama,Langkah peragaan,Lebar dan skala diuji,Tombol terkecil (px)",
  ];
  for (const { url, q } of cases) {
    await openExercise(page, url);
    const numbers = await page
      .locator("form .number-option button[aria-pressed]")
      .evaluateAll((buttons) => buttons.map((b) => b.getAttribute("aria-label")!));
    const correct = numeral(q.expected);
    const wrong = numbers.filter((v) => v !== correct);
    expect(numbers, url).toContain(correct);
    expect(wrong.length, url).toBeGreaterThanOrEqual(2);
    for (const [kind, numberOK, reasonOK, offset, alternative] of [
      ["angka", false, true, 0],
      ["alasan", true, false, 1],
      ["keduanya", false, false, 2],
      ...(audit
        ? ([
            ["angka", false, true, 0, true],
            ["alasan", true, false, 2, true],
          ] as const)
        : []),
    ] as const) {
      const value = numberOK ? correct : wrong[offset || alternative ? 1 : 0]!;
      const selected = (q.correctReason + offset) % 3;
      await answer(page, selected, value);
      const verdict = await page.evaluate(
        ({ correct, known, solution }) => {
          const panel = document.querySelector(".visual-review")!;
          const expected = document
            .querySelectorAll(".method-row .reason-drawing")
            [correct]!.cloneNode(true) as Element;
          // Only an already confirmed digit may replace the blank in the original illustration.
          if (known)
            for (const digit of expected.querySelectorAll("text")) {
              if (digit.textContent === "?") digit.textContent = solution;
            }
          const replay = panel.querySelector(".repair-method .repair-art .reason-drawing");
          return {
            results: [...panel.querySelectorAll<HTMLElement>(":scope>span")].map(
              (el) => el.dataset.ok === "true",
            ),
            sample: replay ? replay.innerHTML === expected.innerHTML : undefined,
            kept: panel.querySelector(".part-kept .reason-drawing")?.innerHTML === expected.innerHTML,
            fix: panel.getAttribute("data-fix"),
            steps: Number(panel.querySelector(".repair-play")?.getAttribute("data-steps")),
          };
        },
        {
          correct: q.correctReason,
          known: numberOK,
          solution: String(
            ("lessonId" in q ? q.lessonId : q.gameId) === "desimal"
              ? Math.round(q.expected * 10)
              : q.expected,
          ),
        },
      );
      expect(verdict.results, url + " " + kind).toEqual([numberOK, reasonOK]);
      expect(verdict.sample, url + " " + kind).toBe(reasonOK ? undefined : true);
      const fix = numberOK ? "method" : reasonOK ? "number" : null;
      expect(verdict.fix, url).toBe(fix);
      expect(verdict.kept, url).toBe(reasonOK);
      const done = await replay(page);
      expect(done, url).toBe(Number(!numberOK) + Number(!reasonOK));
      const min = await measure(page);
      if (!alternative) report.push([url, kind, done, sizes.length, min].join(","));
      if (fix)
        partial.push(
          [
            url,
            numberOK ? "angka" : "alasan",
            kind,
            numberOK ? selected + 1 : numbers.indexOf(value) + 1,
            verdict.steps,
            sizes.length,
            min,
          ].join(","),
        );
      const after = await page.evaluate(async () => {
        const form = document.querySelector<HTMLFormElement>(
          ".practice form,.example-answer,.cpa-game form",
        )!;
        const retry = document.querySelector<HTMLButtonElement>(
          ".coach-controls>button,.review-block>button,.cpa-review .feedback-next",
        )!;
        const cue = document.querySelector(
          ".partial-review .repair-art .reason-drawing,.partial-review .change-number",
        )?.innerHTML;
        retry.click();
        await new Promise<void>((done) => queueMicrotask(done));
        const trail = form.querySelector<HTMLElement>(".retry-trail");
        if (trail) {
          const copy = trail.querySelector(".reason-drawing,.change-number");
          if (!cue || copy?.innerHTML !== cue) throw Error(location.pathname + " lost visual on retry");
          if (document.documentElement.scrollWidth > innerWidth + 1)
            throw Error(location.pathname + " retry overflow");
        }
        const coach = form.querySelector<HTMLElement>(".step-coach");
        const previous = form.querySelector("[data-previous=true]");
        return [
          form.querySelector<HTMLInputElement>("input:not([type=radio])")!.value,
          [...form.querySelectorAll<HTMLInputElement>("input[type=radio]")].findIndex((el) => el.checked),
          !!document.querySelector(".visual-review"),
          trail?.dataset.field ?? coach?.dataset.field ?? null,
          coach?.dataset.level,
          previous?.getAttribute("aria-label") ?? previous?.querySelector("input")?.value,
        ];
      });
      expect(after, url + " " + kind).toEqual([
        numberOK ? value : "",
        reasonOK ? selected : -1,
        false,
        fix ?? "number",
        alternative ? "3" : fix ? undefined : "2",
        numberOK ? String(selected) : value,
      ]);
    }
  }
  writeFeedbackReport(report);
  writeFeedbackReport(partial, "sebagian-tepat");
});

test("touch and retry the same silent problem without losing the correct field", async ({ page }) => {
  await ready(page, "/belajar/menghitung");
  const panel = page.locator(".practice");
  const submit = panel.locator("#periksa");
  const value = panel.locator("input[name=answer]");
  const radio = panel.locator(".method-row input");
  const select = async (n: number) =>
    panel
      .locator(".digit-choices button")
      .filter({ hasText: new RegExp("^" + n + "$") })
      .tap();
  await select(4);
  await panel.locator(".method-row label").first().tap();
  await submit.tap();
  const review = panel.locator(".visual-review");
  await expect(review).toBeInViewport({ ratio: 1 });
  await expect(review.locator("[data-gap=missing]")).toHaveCount(2);
  await expect(review.locator("[data-gap=double]")).toHaveCount(1);
  const clips = review.locator(".repair-play");
  await clips.first().tap();
  await clips.first().tap();
  await expect(clips.first()).toHaveAttribute("data-preview", "1");
  await clips.last().tap();
  await expect(clips.first()).not.toHaveAttribute("data-preview");
  await expect(clips.last()).toHaveAttribute("data-preview", "0");
  await expect(radio.first()).toBeChecked();
  await expect(value).toHaveValue("4");
  await tap(page, "Ubah angka");
  await expect(value).toHaveValue("");
  await expect(panel.locator(".method-row input:checked")).toHaveCount(0);
  await select(6);
  await panel.locator(".method-row label").last().tap();
  await submit.tap();
  await expect(review.locator("[data-gap=skipped]")).toHaveCount(1);
  await tap(page, "Pilih cara");
  await expect(value).toHaveValue("6");
  await panel.locator(".method-row label").nth(1).tap();
  await submit.tap();
  await expect(panel.locator(".coaching.done")).toBeVisible();
  await expect(clips).toHaveCount(0);
});

test("replay runs once, stops on request and clears on editing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await ready(page, "/belajar/menghitung");
  const field = page.locator(".practice [name=answer]");
  await field.fill("8");
  await page.locator(".practice .method-row label").first().click();
  await page.locator("#periksa").click();
  const clip = page.locator(".repair-play").first();
  await expect(clip.locator("[data-gap=extra]")).toHaveCount(2);
  await clip.click();
  // Sample the animation on render frames. The default assertion polling can skip a 370 ms step.
  await page.waitForFunction(
    () => document.querySelector(".repair-play")?.getAttribute("data-preview") === "1",
    undefined,
    { timeout: 5000 },
  );
  await clip.click();
  await expect(clip).not.toHaveAttribute("data-preview");
  await clip.click();
  await expect(clip).toHaveAttribute("data-preview", "0");
  await expect(clip).not.toHaveAttribute("data-preview", { timeout: 8500 });
  await expect(field).toHaveValue("8");
  await clip.click();
  await field.fill("6");
  await expect(page.locator(".repair-play")).toHaveCount(0);
});

test("each concrete board suggests one legal move while keeping the child's arrangement", async ({
  page,
}) => {
  test.setTimeout(65000);
  for (const game of games) {
    await page.setViewportSize({ width: 375, height: 812 });
    await ready(page, "/cpa/" + game.id);
    const board = page.locator(".game-board");
    const original = await board.innerText();
    await tap(page, "Periksa susunan");
    await expect(page.locator(".repair-play [data-model]")).toHaveAttribute(
      "data-model",
      generateChallenge(game.id, 0).mode,
    );
    expect(await replay(page)).toBe(1);
    await measure(page);
    expect(await board.innerText()).toBe(original);
    await tap(page, "Coba lagi");
    await expect(board.locator("[data-point=true]")).toBeFocused();
    await expect(page.locator(".repair")).toHaveCount(0);
  }
});

test("orchard and all four table quizzes pair a missed answer without choosing the result", async ({
  page,
}) => {
  await ready(page, "/");
  const next = page.locator(".orchard-scene button:has(.pick-hand)");
  while (await next.count()) await next.tap();
  const choices = page.locator(".fruit-choices button");
  await choices.first().tap();
  await expect(page.locator(".repair [data-gap=missing]")).toHaveCount(1);
  expect(await replay(page)).toBe(1);
  await measure(page);
  await choices.nth(1).tap();
  await expect(page.locator(".repair")).toHaveCount(0);
  for (const path of ["", "/pengurangan", "/perkalian", "/pembagian"]) {
    await page.setViewportSize({ width: 375, height: 812 });
    await ready(page, "/tabel" + path);
    await tap(page, "Tebak hasil");
    const [a, , b] = (await page.locator(".example-math .table-equation span").allTextContents()).map(Number);
    const target =
      path === "" ? a! + b! : path === "/pengurangan" ? a! - b! : path === "/perkalian" ? a! * b! : a! / b!;
    const options = page.locator(".choice-answer");
    const values = (await options.allTextContents()).map(Number);
    const wrong = values.findIndex((v) => v !== target);
    await options.nth(wrong).tap();
    expect(await replay(page)).toBe(1);
    await measure(page);
    await expect(options.nth(wrong)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".table-quiz .table-equation strong")).toHaveText("?");
    await options.nth(values.indexOf(target)).tap();
    await expect(page.locator(".repair")).toHaveCount(0);
    await expect(page.locator(".guess-feedback")).toContainText("Tepat!");
  }
});

test("lab feedback preserves the story, the built model and valid alternative strategies", async ({
  page,
}) => {
  test.setTimeout(65000);
  for (const id of [
    "ten-frame",
    "number-line",
    "symbolic-addition",
    "story-problem",
    "place-value",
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
    } else if (id === "story-problem") {
      await page.locator(".story-problem__event-grid label").last().tap();
    } else if (id === "place-value") {
      await tap(page, "Gabungkan puluhan");
      await tap(page, "Gabungkan satuan");
    }
    if (id === "transfer") {
      await page
        .locator(".method-row label")
        .filter({ has: page.locator(".story-match b", { hasText: "8" }) })
        .tap();
      await tap(page, "Cek pilihan");
    } else {
      await page.locator("fieldset").last().locator("label").first().tap();
      await tap(page, "Cek jawaban");
    }
    const repair = page.locator(".repair");
    await expect(repair, id).toBeVisible();
    expect(await replay(page), id).toBe(id === "story-problem" ? 2 : 1);
    await measure(page);
    await repair.locator(".repair-back").tap();
    await expect(page.locator("fieldset input:checked:focus")).toHaveCount(1);
  }
  await ready(page, "/lab/explain-strategy");
  await page.locator(".method-row label").filter({ hasText: "Hitung semua" }).first().tap();
  await tap(page, "Cek cara");
  await expect(page.locator(".repair")).toHaveCount(0);
  await expect(page.locator(".lab-finish")).toBeVisible();
});
