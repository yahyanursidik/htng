import { test, expect, type Page } from "@playwright/test";
import { audit } from "../feedback-report.mjs";
import { lessons } from "../../src/learning/curriculum/catalog";
import { generateQuestion } from "../../src/learning/curriculum/engine";
import { games, generateChallenge } from "../../src/learning/cpa/engine";
import { examples, exercise } from "../../src/learning/visual-examples/engine";

export function silentExercises() {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
  expectSilence();
}
export const tap = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).tap();
export async function ready(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => !document.querySelector("astro-island[client=load][ssr]"));
}
function expectSilence() {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Math.random = () => 0.000017;
      Object.defineProperty(window, "speechSynthesis", { value: undefined });
      HTMLMediaElement.prototype.play = async () => {
        sessionStorage.setItem("unexpected-play", "1");
      };
    });
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().endsWith("/api/pemandu")) throw Error("Unexpected narration");
    });
    page.on("pageerror", (e) => {
      throw e;
    });
  });
  test.afterEach(async ({ page }) => {
    expect(await page.evaluate(() => sessionStorage.getItem("unexpected-play"))).toBeNull();
  });
}
export const sizes = audit
  ? ([
      [320, 100],
      [375, 100],
      [375, 200],
      [768, 100],
      [1366, 100],
    ] as const)
  : ([[320, 100]] as const);

export const cases = [
  ...lessons.map((l) => ({ url: "/belajar/" + l.id, q: generateQuestion(l.id, 17) })),
  ...games.map((g) => ({ url: "/cpa/" + g.id, q: generateChallenge(g.id, 0) })),
  ...examples.map((e) => ({ url: "/contoh/" + e.id, q: exercise(e, 0).question })),
];

export async function openExercise(page: Page, url: string) {
  await ready(page, url);
  // The mode buttons may still be disabled for a frame after hydration.
  // A real click waits for the chosen activity to be ready.
  if (url.startsWith("/cpa/")) await page.locator(".cpa-phases button").last().click();
  if (url.startsWith("/contoh/")) await page.locator(".example-modes>button").last().click();
  await page.waitForFunction(
    () =>
      !!document.querySelector(
        ".practice #periksa:enabled,.cpa-game form [type=submit]:enabled,.example-answer [type=submit]:enabled",
      ),
  );
  await page.evaluate(() => document.fonts.ready);
}
export async function answer(page: Page, selected: number, value: string) {
  await page.evaluate(
    async ({ selected, value }) => {
      const form = document.querySelector<HTMLFormElement>(".practice form,.example-answer,.cpa-game form")!;
      form.querySelector<HTMLButtonElement>('.number-option button[aria-label="' + value + '"]')!.click();
      await new Promise<void>((done) => queueMicrotask(done));
      form.querySelectorAll<HTMLInputElement>("input[type=radio]")[selected]!.click();
      await new Promise<void>((done) => queueMicrotask(done));
      form.querySelector<HTMLButtonElement>("button[type=submit]")!.click();
    },
    { selected, value },
  );
}

export async function finishLab(page: Page, id: string) {
  await ready(page, "/lab/" + id);
  let total = 10;
  if (id === "ten-frame") {
    const source = page.locator(".source-counter");
    while (await source.count()) await source.first().tap();
  } else if (id === "number-line" || id === "symbolic-addition") {
    const [a, b] = (await page.locator("h1").first().innerText()).match(/\d+/g)!.map(Number);
    total = a! + b!;
    if (id === "number-line") {
      await page.locator(".number-line__start-choice label").first().tap();
      const jump = page.locator(".number-line__jump-control button");
      while (await jump.count()) await jump.tap();
    }
  } else if (id === "story-problem") {
    total = await page.locator(".story-problem__strip .story-item").count();
    await page.locator(".story-problem__event-grid label").first().tap();
  } else if (id === "place-value") {
    total = 37;
    await tap(page, "Gabungkan puluhan");
    await tap(page, "Gabungkan satuan");
  }
  if (id === "transfer") {
    const choices = page.locator(".story-match");
    total = await choices.first().locator(".story-item").count();
    await choices.filter({ has: page.locator("b", { hasText: String(total) }) }).tap();
    await tap(page, "Cek pilihan");
  } else if (id === "explain-strategy") {
    await page.locator(".method-row label").filter({ hasText: "Hitung semua" }).first().tap();
    await tap(page, "Cek cara");
  } else {
    await page
      .locator("fieldset")
      .last()
      .locator("label")
      .filter({ hasText: new RegExp("^" + total + "$") })
      .tap({ timeout: 2500 });
    await tap(page, "Cek jawaban");
  }

  return total;
}
