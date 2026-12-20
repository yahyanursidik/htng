import { test, expect, type Page } from "@playwright/test";
import { games, generateChallenge } from "../../src/learning/cpa/engine";
import { numeral } from "../../src/learning/curriculum/story";

test.use({ hasTouch: true, viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });

const ready = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator("astro-island[client=load][ssr]")).toHaveCount(0);
};
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.000017;
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    HTMLMediaElement.prototype.play = async () => {
      sessionStorage.setItem("unexpected-audio", "played");
    };
  });
  await page.route("**/api/pemandu", async (route) => {
    if (route.request().method() === "POST") throw Error("An action requested speech with guidance off");
    await route.fulfill({ json: { mode: "local" } });
  });
});
test.afterEach(async ({ page }) => {
  expect(await page.evaluate(() => sessionStorage.getItem("unexpected-audio"))).toBeNull();
});

// Only touch the pictured next action, quantities and sample patterns.
// No spoken prompt, keyboard input, stored answer key or written button labels.
test("orchard, two retries and five completed questions by picture and number", async ({ page }) => {
  test.setTimeout(60000);
  await ready(page, "/");
  for (let step = 0; step < 3; step++) {
    const scene = page.locator(".orchard");
    await expect(scene.locator(".orchard-route [data-now=true]")).toHaveCount(1);
    while (await scene.locator(".orchard-scene button:has(.pick-hand)").count()) {
      await scene.locator(".orchard-scene button:has(.pick-hand)").tap();
    }
    const count = await scene.locator(".picked-fruit").count();
    const buttons = scene.locator(".fruit-choices button");
    await expect(buttons).toHaveCount(3);
    const dotCounts = await buttons.evaluateAll((nodes) => nodes.map((n) => n.querySelectorAll("i").length));
    if (!step) {
      await buttons.nth(dotCounts.findIndex((n) => n !== count)).tap();
      await expect(scene.locator(".picked-fruit b")).toHaveCount(count);
    }
    await buttons.nth(dotCounts.indexOf(count)).tap();
    await scene.locator(".orchard-continue [data-next]").first().tap();
  }
  await expect(page).toHaveURL(/belajar\/menghitung\/?$/);
  const panel = page.locator(".practice");
  await expect(panel).toHaveAttribute("aria-busy", "false");
  const marks = panel.locator(".mark-apple");
  for (let round = 0; round < 5; round++) {
    const current = panel.locator(".practice-path");
    await expect(current).toHaveAttribute("data-current", "0");
    await expect(marks.first()).toBeVisible();
    const total = await marks.count();
    for (let i = 0; i < total; i++) {
      const next = panel.locator(".mark-apple:has(.pick-hand)");
      await expect(next).toHaveCount(1);
      await next.tap();
      await expect(marks.nth(i)).toHaveText(String(i + 1));
    }
    await expect(current).toHaveAttribute("data-current", "1");
    const numbers = panel.locator(".digit-choices button");
    const choices = panel.locator(".reason-read label");
    const diagrams = choices.locator(".reason-drawing");
    const patterns = await diagrams.evaluateAll((els) =>
      els.map((el) => [...el.querySelectorAll("text")].map((n) => n.textContent).join(",")),
    );
    const marksOnce = Array.from({ length: total }, (_, i) => (i === total - 1 ? "?" : String(i + 1)));
    const oneToOne = patterns.indexOf(marksOnce.join(","));
    expect(oneToOne).toBeGreaterThanOrEqual(0);
    if (!round) {
      await numbers.filter({ has: page.locator(".choice-dots rect") }).tap();
      await diagrams.nth(oneToOne).tap();
      await panel.locator("#periksa").tap();
      await expect(panel.locator(".visual-review>span")).toHaveCount(2);
      await expect(panel.locator(".visual-review>span").first()).toHaveAttribute("data-ok", "false");
      await expect(panel.locator(".visual-review>span").last()).toHaveAttribute("data-ok", "true");
      await panel.locator(".coach-controls button").first().tap();
      await expect(marks.filter({ has: page.locator(".pick-hand") })).toHaveCount(1);
    }
    await numbers.filter({ hasText: new RegExp("^" + total + "$") }).tap();
    if (round === 1) {
      await expect(current).toHaveAttribute("data-current", "2");
      await diagrams.nth((oneToOne + 1) % 3).tap();
      await panel.locator("#periksa").tap();
      await expect(panel.locator(".visual-review>span").last()).toHaveAttribute("data-ok", "false");
      await panel.locator(".coach-controls button").first().tap();
      await expect(panel.locator("input[name=answer]")).toHaveValue(String(total));
    }
    await diagrams.nth(oneToOne).tap();
    await expect(current).toHaveAttribute("data-current", "3");
    await panel.locator("#periksa").tap();
    await expect(panel.locator(".coaching.done")).toBeVisible();
    await panel.locator(".continue-lesson").tap();
  }
  await expect(page.locator(".finish-track [data-complete=true]")).toHaveCount(5);
  await page.locator(".practice-summary a[href='/belajar/menjumlah']").tap();
  await expect(page.locator(".practice .question-sign")).toContainText("+");
});

test("all 14 games indicate a legal next move even when silent", async ({ page }) => {
  test.setTimeout(120000);
  for (const game of games) {
    await ready(page, "/cpa/" + game.id);
    const board = page.locator(".game-board");
    for (let i = 0; i < 32; i++) {
      const target = board.locator("[data-point=true]");
      await expect(target, game.id).toHaveCount(1);
      const done = await target.evaluate((e) => !!e.closest(".board-actions"));
      await target.tap();
      if (done) break;
    }
    await expect(board).toHaveAttribute("data-confirmed", "true");
    await page.locator(".feedback-next").tap();
    const player = page.locator(".story-player");
    for (let i = 0; i < 32 && (await player.locator(".story-advance").count()); i++)
      await player.locator(".story-advance").tap();
    await player.locator(".story-next").tap();
    const q = generateChallenge(game.id, 0);
    await page.locator(".cpa-game .number-option button[aria-label='" + numeral(q.expected) + "']").tap();
    await expect(page.locator(".reason-read .reason-drawing")).toHaveCount(3);
    await page.locator(".reason-read .reason-drawing").nth(q.correctReason).tap();
    await page.locator(".cpa-game form button[type=submit]").tap();
    await expect(page.locator(".visual-review [data-ok=true]")).toHaveCount(2);
  }
});

test("calculator accepts tap-only operands and updates their collections", async ({ page }) => {
  await ready(page, "/kalkulator");
  const sets = page.locator(".operand-objects");
  for (const i of [0, 0, 0, 1, 1]) await sets.nth(i).locator("button").last().tap();
  await expect(sets.first().locator(".orchard-apple")).toHaveCount(3);
  await expect(sets.last().locator(".orchard-apple")).toHaveCount(2);
  await expect(page.locator(".calc-sentence")).toHaveText("3+2=?");
  await page.locator(".calculator__form [type=submit]").tap();
  await expect(page.getByTestId("calculator-result")).toHaveText("3 + 2 = 5");
  await sets.first().locator("button").first().tap();
  await expect(page.getByTestId("calculator-result")).toHaveCount(0);
  await expect(sets.first().locator(".orchard-apple")).toHaveCount(2);
  await page.locator(".calc-ops button").nth(2).tap();
  await page.locator(".calculator__form [type=submit]").tap();
  await expect(page.getByTestId("calculator-result")).toHaveText("2 × 2 = 4");
});

test("lab choices cannot appear selected while the page is still loading", async ({ page }) => {
  // Hold back the client scripts. The server-rendered illustrations are already visible.
  await page.route("**/*", (route) =>
    route.request().resourceType() === "script" ? route.abort() : route.continue(),
  );
  for (const lab of ["story-problem", "explain-strategy", "transfer"]) {
    await page.goto("/lab/" + lab);
    await expect(page.locator(".method-row label").first()).toBeVisible();
    await expect(page.locator("fieldset input").first()).toBeDisabled();
    await expect(page.locator("fieldset input:checked")).toHaveCount(0);
    await expect(page.locator("button[class*=__primary]")).toBeDisabled();
  }
});

test("story objects, strategy sketches and the next lab are accessible by touch", async ({ page }) => {
  await ready(page, "/lab/story-problem");
  const count = await page.locator(".story-problem__strip .story-item").count();
  await page.locator(".story-problem__event-grid label").first().tap();
  await page
    .locator(".story-problem__number-grid label")
    .filter({ hasText: new RegExp("^" + count + "$") })
    .tap();
  await page.locator(".story-problem__primary-action").tap();
  await page.locator(".lab-finish a").last().tap();
  await expect(page).toHaveURL(/lab\/explain-strategy\/?$/);
  await expect(page.locator(".explain-strategy__choices input").first()).toBeEnabled();
  await expect(page.locator(".reason-read .method-picture")).toHaveCount(2);
  await page
    .locator(".method-picture")
    .filter({ has: page.locator("path") })
    .tap();
  await page.locator(".explain-strategy__primary").tap();
  await page.locator(".lab-finish a").last().tap();
  await expect(page).toHaveURL(/lab\/transfer\/?$/);
  await expect(page.locator(".transfer__choices input").first()).toBeEnabled();
  const choices = page.locator(".story-match");
  await expect(choices).toHaveCount(2);
  const total = await choices.first().locator(".story-item").count();
  await choices.filter({ has: page.locator("b", { hasText: String(total) }) }).tap();
  await expect(page.locator(".transfer__choices input:checked")).toHaveCount(1);
  await page.locator(".transfer__primary").tap();
  await expect(page.locator(".lab-finish a").last()).toHaveAttribute("href", "/lab/place-value");
});

test("picture hints in an example lead back to a choice and never fill it in", async ({ page }) => {
  await ready(page, "/contoh/mangga-menjumlah");
  await page.locator(".example-modes>button").last().tap();
  const hints = page.locator(".example-actions button").first();
  await hints.tap();
  await page.locator(".picture-hint").tap();
  await expect(page.locator(".example-stage .story-player")).toBeInViewport();
  await hints.tap();
  const drawing = page.locator(".picture-hint .reason-drawing");
  await expect(drawing).toBeVisible();
  const method = await drawing.evaluate((el) => el.innerHTML);
  await page.locator(".picture-hint").tap();
  await expect(page.locator(".example-answer input:checked")).toHaveCount(0);
  const choices = page.locator(".example-answer .reason-drawing");
  const index = (await choices.evaluateAll((items) => items.map((el) => el.innerHTML))).indexOf(method);
  expect(index).toBeGreaterThanOrEqual(0);
  await hints.tap();
  const value = await page.locator(".picture-hint b").innerText();
  await page.locator(".picture-hint").tap();
  await expect(page.locator("#example-answer")).toHaveValue("");
  await page.locator(".example-answer .number-option [aria-label='" + value + "']").tap();
  await choices.nth(index).tap();
  await page.locator(".example-answer [type=submit]").tap();
  await expect(page.locator(".visual-review>span[data-ok=true]")).toHaveCount(2);
  await page.locator(".example-actions button[data-ready=true]").tap();
  await expect(page.locator(".example-hint,.visual-review,.example-answer input:checked")).toHaveCount(0);
  await expect(page.locator("#example-answer")).toHaveValue("");
});
