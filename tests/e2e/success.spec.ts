import { test, expect, type Page } from "@playwright/test";
import { audit, writeFeedbackReport } from "../feedback-report.mjs";
import { numeral } from "../../src/learning/curriculum/story";
import { finishLab, tap, ready, cases, openExercise, answer, sizes, silentExercises } from "./feedback";

silentExercises();

async function verify(page: Page, expected?: number) {
  const card = page.locator(".why-card");
  await expect(card).toBeVisible({ timeout: 3000 });
  await expect(card.locator(":scope>span[data-ok=true]")).toHaveCount(2);
  await expect(page.locator(".repair-play")).toHaveCount(0);
  const result = await card.locator(".why-math strong").textContent();
  if (expected !== undefined)
    expect(result?.split(/[ /%°]/)[0]?.replaceAll(".", ""), page.url()).toBe(numeral(expected));
  const frames = await card.evaluate(async (button) => {
    const snapshot = () =>
      JSON.stringify(
        [...document.querySelectorAll<HTMLInputElement>("input")].map((e) => [e.checked, e.value]),
      ) + JSON.stringify(localStorage);
    const initial = snapshot();
    const picture = button.querySelector(".why-picture")!;
    const end = Number(button.dataset.steps);
    if (!Number.isInteger(end) || end < 1 || end > 25) throw Error("Invalid step count " + end);
    const last = button.textContent;
    const seen = new Set<string>();
    const tick = () => new Promise<void>((done) => queueMicrotask(done));
    for (let i = 0; i <= end; i++) {
      (button as HTMLButtonElement).click();
      await tick();
      if (button.dataset.preview !== (i === end ? undefined : String(i)))
        throw Error(location.pathname + " replay " + i);
      if (snapshot() !== initial) throw Error("Changed a saved answer");
      if (/[?…]|NaN|undefined|Infinity/.test(button.textContent!))
        throw Error(location.pathname + " incomplete");
      if (button.querySelector("strong")!.dataset.complete !== String(i === end))
        throw Error("Premature tick");
      seen.add(picture.innerHTML);
    }
    if (seen.size < 2 || last !== button.textContent) throw Error(location.pathname + " incomplete replay");
    return end;
  });
  let smallest = Infinity;
  for (const [width, scale] of sizes) {
    await page.setViewportSize({ width, height: 812 });
    const size = await card.evaluate((button, scale) => {
      document.documentElement.style.fontSize = scale + "%";
      const check = (ok: boolean, what: string) => {
        if (!ok) throw Error(location.pathname + " " + innerWidth + " at " + scale + "% " + what);
      };
      const r = button.getBoundingClientRect();
      check(
        r.left >= -1 && r.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1,
        "page overflow",
      );
      const play = button.querySelector(".why-control")!.getBoundingClientRect();
      check(play.width >= 44 && play.height >= 44, "small replay");
      const drawings = button.querySelectorAll<SVGSVGElement>(".why-picture svg:not(svg svg)");
      check(drawings.length > 0, "no drawing");
      for (const el of button.querySelectorAll(
        ".why-picture svg:not(svg svg),.why-math>*,.why-control,.solution-count b",
      )) {
        const b = el.getBoundingClientRect();
        check(
          b.width > 0 &&
            b.height > 0 &&
            b.left >= r.left - 1 &&
            b.right <= r.right + 1 &&
            b.bottom <= r.bottom + 1,
          "clipped " + el.tagName + " " + [b.width, b.height, b.left, b.right],
        );
      }
      for (const svg of drawings) {
        const b = svg.getBBox(),
          v = svg.viewBox.baseVal;
        check(
          b.width > 0 &&
            b.height > 0 &&
            b.x >= -2 &&
            b.y >= -3 &&
            b.x + b.width <= v.width + 2 &&
            b.y + b.height <= v.height + 4,
          "SVG " + [b.x, b.y, b.x + b.width, b.y + b.height].join("/"),
        );
      }
      return Math.min(play.width, play.height);
    }, scale);
    smallest = Math.min(size, smallest);
  }
  return { frames, smallest };
}

test("correct number and method explain the actual result on every exercise", async ({ page }) => {
  test.setTimeout(audit ? 260000 : 135000);
  const report = ["Halaman,Hasil,Langkah,Ukuran layar dan skala diuji,Tombol putar (px)"];
  for (const { url, q } of cases) {
    await openExercise(page, url);
    const value = numeral(q.expected);
    await answer(page, q.correctReason, value);
    const { frames, smallest } = await verify(page, q.expected);
    report.push([url, '"' + value + '"', frames, sizes.length, smallest].join(","));
    await expect(
      page
        .locator(".practice-result .continue-lesson,.feedback-next,.example-actions [data-ready=true]")
        .last(),
      url,
    ).toBeVisible();
  }
  writeFeedbackReport(report, "jawaban-tepat");
});

test("a child can stop replay or let it finish once and advance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openExercise(page, "/belajar/menghitung");
  await answer(page, 1, "6");
  const card = page.locator(".why-card");
  await expect(card).toBeInViewport({ ratio: 1 });
  await card.tap();
  await page.waitForFunction(
    () => document.querySelector(".why-card")?.getAttribute("data-preview") === "1",
    undefined,
    { timeout: 5000 },
  );
  await card.tap();
  await expect(card).toHaveAttribute("aria-pressed", "false");
  await expect(card.locator(".last-count")).toHaveText("6");
  await card.tap();
  await page.waitForFunction(
    () => document.querySelector(".why-card")?.getAttribute("data-preview") === "2",
    undefined,
    { timeout: 5000 },
  );
  await expect(card).toHaveAttribute("aria-pressed", "false", { timeout: 6500 });
  await expect(card.locator(".last-count")).toHaveText("6");
  await tap(page, "Soal berikutnya");
  await expect(card).toHaveCount(0);
});

test("silent orchard and four quizzes can replay a completed answer", async ({ page }) => {
  test.setTimeout(60000);
  await ready(page, "/");
  for (let i = 0; i < 3; i++) {
    const next = page.locator(".orchard-scene button:has(.pick-hand)");
    while (await next.count()) await next.tap();
    const target = await page.locator(".picked-fruit").count();
    await tap(page, target + " apel");
    await verify(page, target);
    if (i < 2) await page.locator(".orchard-continue button").first().tap();
  }
  for (const path of ["", "/pengurangan", "/perkalian", "/pembagian"]) {
    await ready(page, "/tabel" + path);
    await tap(page, "Tebak hasil");
    const [a, , b] = (await page.locator(".example-math .table-equation span").allTextContents()).map(Number);
    const target =
      path === "" ? a! + b! : path === "/pengurangan" ? a! - b! : path === "/perkalian" ? a! * b! : a! / b!;
    await tap(page, String(target));
    await verify(page, target);
    await tap(page, "Soal berikutnya");
    await expect(page.locator(".why-card")).toHaveCount(0);
  }
});

test("seven lab endings keep the chosen objects, start and strategy", async ({ page }) => {
  test.setTimeout(65000);
  for (const id of [
    "ten-frame",
    "number-line",
    "symbolic-addition",
    "story-problem",
    "explain-strategy",
    "transfer",
    "place-value",
  ]) {
    const total = await finishLab(page, id);
    await verify(page, id === "explain-strategy" ? undefined : total);
    if (id === "story-problem" || id === "transfer")
      await expect(page.locator(".why-card .story-item")).toHaveCount(total);
    await expect(page.locator(".lab-finish a")).toHaveCount(2);
  }
});
