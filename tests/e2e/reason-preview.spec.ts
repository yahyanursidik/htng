import { test, expect, type Page } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });
async function visit(page: Page, route: string) {
  await page.addInitScript(() => {
    Math.random = () => 0.000017;
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    HTMLMediaElement.prototype.play = async () => {
      sessionStorage.setItem("played", "1");
    };
  });
  await page.route("**/api/pemandu", (route) => {
    expect(route.request().method()).not.toBe("POST");
    return route.fulfill({ json: { mode: "local" } });
  });
  await page.goto(route);
  await expect(page.locator("astro-island[client=load][ssr]")).toHaveCount(0);
}

test("a silent preview moves the actual fruit, plays once and never selects or submits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await visit(page, "/contoh/mangga-menjumlah");
  await page.getByRole("button", { name: "Latihan", exact: true }).tap();
  const rows = page.locator(".method-row");
  const first = rows.filter({ hasText: "Hitung kedua kelompok bersama." });
  const start = first.locator(".method-play");
  await expect(first.locator("[data-object=mangga]")).toHaveCount(5);
  const fruit = first.locator("[data-effect=move]:has([data-object=mangga])").last();
  await start.tap();
  await expect(start).toHaveAttribute("aria-pressed", "true");
  await expect(fruit).not.toHaveCSS("transform", "none");
  await expect(fruit).toHaveCSS("transform", "none");
  await expect(start).toHaveAttribute("aria-pressed", "false", { timeout: 7500 });
  await expect(rows.locator("input:checked")).toHaveCount(0);
  await expect(page.locator("#example-answer")).toHaveValue("");
  await start.press("Enter");
  await rows.last().locator(".method-play").tap();
  await expect(first).not.toHaveAttribute("data-preview");
  await expect(page.locator(".method-row[data-preview]")).toHaveCount(1);
  await rows.last().locator(".method-play").tap();
  await expect(page.locator(".method-row[data-preview]")).toHaveCount(0);
  await expect(rows.locator("input:checked")).toHaveCount(0);
  await expect(page.locator(".visual-review")).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem("played"))).toBeNull();
});

test("without motion, the child advances one piece at a time and keeps the previous choice", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page, "/belajar/pembagian");
  const panel = page.locator(".practice");
  const rows = panel.locator(".method-row");
  await panel.locator(".number-option button[aria-label='3']").tap();
  await rows.first().locator(".reason-drawing").tap();
  const share = rows.filter({ hasText: "Seluruh benda dibagi sama banyak" });
  const move = share.locator("[data-effect=move]");
  const next = share.locator(".method-play");
  await expect(move).toHaveCount(9);
  await next.tap();
  await expect(share).toHaveAttribute("data-preview", "0");
  await expect(move.first()).toHaveCSS("transition-duration", "0s");
  await expect(share.locator("[data-state=before]")).toHaveCount(9);
  for (let i = 1; i <= 3; i++) await next.tap();
  await expect(share).toHaveAttribute("data-preview", "3");
  await expect(share.locator("[data-state=before]")).toHaveCount(6);
  const pos = await move.evaluateAll((items) =>
    items.map((el) => {
      const r = el.getBoundingClientRect();
      return [Math.round(r.x), Math.round(r.y)];
    }),
  );
  expect(new Set(pos.slice(0, 3).map((p) => p[0])).size).toBe(3);
  expect(pos[0]![1]!).toBeGreaterThan(pos[3]![1]!);
  for (let i = 4; i <= 9; i++) await next.tap();
  await expect(share).not.toHaveAttribute("data-preview");
  await expect(rows.first().locator("input")).toBeChecked();
  await expect(panel.locator("input[name=answer]")).toHaveValue("3");
  await expect(panel.locator(".practice-result .coaching")).toHaveCount(0);
  await share.locator(".reason-drawing").tap();
  await expect(share.locator("input")).toBeChecked();
  await panel.locator("#periksa").tap();
  await expect(panel.locator(".coaching.done")).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("played"))).toBeNull();
});

test("illustrated methods in the lab reproduce the two addends without changing the response", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await visit(page, "/lab/explain-strategy");
  const jumps = page.locator(".method-row").filter({ hasText: "Mulai lalu maju" });
  const target = await page.locator(".jump-route b").allTextContents();
  expect(target.length).toBeGreaterThan(1);
  expect(await jumps.locator("svg.method-picture text").allTextContents()).toEqual(target);
  await jumps.locator(".method-play").press("Space");
  await expect(jumps).toHaveAttribute("data-preview", "0");
  await jumps.locator("label").tap();
  await expect(jumps).not.toHaveAttribute("data-preview");
  await expect(jumps.locator("input")).toBeChecked();
});
