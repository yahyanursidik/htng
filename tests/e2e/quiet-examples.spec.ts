import { test, expect, type Page } from "@playwright/test";
import { examples, workedExample } from "../../src/learning/visual-examples/engine";
import { exampleStory } from "../../src/learning/visual-examples/story";

test.use({ hasTouch: true, viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
const ready = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator("astro-island[client=load][ssr]")).toHaveCount(0);
};
const tap = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).tap();

test("catalogues offer one sound control, stay silent on navigation and remember mute", async ({
  page,
}) => {
  const lines: string[] = [];
  await page.route("**/api/pemandu", (route) => {
    const request = route.request();
    if (request.method() === "GET") return route.fulfill({ json: { mode: "local" } });
    lines.push(request.postDataJSON().text);
    return route.fulfill({ status: 503 });
  });
  for (const route of [
    "/belajar",
    "/cpa",
    "/contoh",
    "/lab",
    "/belajar/kelas-1",
    "/kalkulator",
    "/bersusun",
    "/tabel",
  ]) {
    await ready(page, route);
    await expect(page.locator("main .guide-toggle:visible")).toHaveCount(1);
    await expect(page.locator("main .listen-action:visible")).toHaveCount(0);
  }
  expect(lines).toEqual([]);
  await ready(page, "/belajar");
  await tap(page, "Pandu aku");
  await expect.poll(() => lines.length).toBe(1);
  await expect(page.locator(".class-tile .listen-action")).toHaveCount(6);
  await ready(page, "/cpa");
  await expect(page.locator(".guide-toggle")).toHaveAttribute("aria-pressed", "true");
  await tap(page, "Matikan suara");
  await expect(page.locator("main .listen-action")).toHaveCount(0);
  await ready(page, "/contoh/mobil-menjumlah");
  await tap(page, "Mulai");
  await tap(page, "Tambah satu");
  await tap(page, "Coba latihan");
  await tap(page, "2");
  await expect(page.locator("input:checked")).toHaveCount(0);
  expect(lines).toHaveLength(1);
});

test("all 60 illustrations finish on the expected picture and leave the exercise empty", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const entry of examples) {
    const story = exampleStory(entry, workedExample(entry));
    await ready(page, "/contoh/" + entry.id);
    const player = page.locator(".story-player");
    await expect(player.locator(".story-equation")).toHaveCount(0);
    await player.locator(".story-advance").evaluate((el) => (el as HTMLButtonElement).click());
    await expect(player).toHaveAttribute("data-step", "1");
    await player.evaluate(async (el, n) => {
      for (let i = 1; i < n; i++) {
        el.querySelector<HTMLButtonElement>(".story-advance")!.click();
        await new Promise<void>((r) => requestAnimationFrame(() => r()));
      }
    }, story.frames.length);
    await expect(player.locator(".story-equation")).toHaveText(story.equation!);
    await expect(player.locator(".story-track b").last()).toHaveText(story.frames.at(-1)!.value);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), entry.id).toBe(
      true,
    );
    await player.locator(".story-next").click();
    await expect(page.getByLabel("Jawaban bilangan")).toHaveValue("");
    await expect(page.locator(".reason-read .reason-drawing")).toHaveCount(3);
    await expect(page.locator(".story-player")).toHaveAttribute("data-step", "0");
    expect(errors, entry.id).toEqual([]);
  }
});

test("fractions keep their area and a partial count is never presented as the answer", async ({
  page,
}) => {
  await ready(page, "/contoh/semangka-pecahan-senilai");
  const lower = page.locator(".fraction-panels .example-group").last();
  await tap(page, "Cocokkan");
  await expect(lower.locator(".example-whole g")).toHaveCount(4);
  await tap(page, "Satu langkah");
  await tap(page, "Satu langkah");
  await expect(lower.locator(".example-whole g")).toHaveCount(8);
  await expect(lower.locator(".example-whole text")).toHaveCount(1);
  await expect(lower.locator("p")).toHaveText("?/8");
  await tap(page, "Ulangi gambar");
  await expect(page.locator(".story-player")).toHaveAttribute("data-step", "0");
});

test("calculator previews never count as answers, and pausing a column stops it", async ({ page }) => {
  await ready(page, "/kalkulator");
  for (const [i, count, expected] of [
    [0, 5, "5"],
    [1, 5, "3"],
    [2, 6, "6"],
    [3, 6, "3"],
  ] as const) {
    await page.locator(".calc-start button").nth(i).tap();
    const scene = page.locator(".calc-preview");
    await expect(page.getByTestId("calculator-result")).toHaveCount(0);
    await expect(scene.locator(".table-apple")).toHaveCount(count);
    for (let n = 0; n < 4 && (await scene.locator(".story-advance").count()); n++)
      await scene.locator(".story-advance").tap();
    await expect(scene.locator(".story-track b").last()).toHaveText(expected);
    await expect(scene.locator(".table-apple")).toHaveCount(count);
  }
  await tap(page, "17 ÷ 4");
  await tap(page, "Hitung");
  for (let i=0;i<6;i++) await tap(page, "Bagikan");
  const parts=page.locator(".calc-piles .split-part");
  await expect(parts).toHaveText(["1/4","1/4","1/4","1/4"]);
  const widths=await parts.evaluateAll(items=>items.map(el=>el.getBoundingClientRect().width));
  expect(Math.max(...widths)-Math.min(...widths)).toBeLessThan(1);
  await ready(page, "/bersusun");
  const add = page.locator("#add .column-solution");
  await add.getByRole("button", { name: "Putar contoh" }).tap();
  await expect(add.locator(".exchange-model")).toContainText("10 satuan");
  await add.getByRole("button", { name: "Jeda" }).tap();
  await page.waitForTimeout(2300);
  await expect(add).toHaveAttribute("data-step", "1");
  await add.getByRole("button", { name: "Ulangi gambar" }).tap();
  await expect(add).toHaveAttribute("data-step", "0");
});

test("manual numbers are never transmitted, even in a division error or when speech is unavailable", async ({
  page,
}) => {
  const requests: string[] = [];
  const lines: string[] = [];
  page.on("request", (req) => requests.push(req.url() + " " + (req.postData() ?? "")));
  await page.route("**/api/pemandu", (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: { mode: "local" } });
    lines.push(req.postDataJSON().text);
    return route.fulfill({ status: 503 });
  });
  await page.route("**/kata-hitung.json", (route) => route.fulfill({ status: 404 }));
  await ready(page, "/kalkulator");
  await tap(page, "Pandu aku");
  await page.getByLabel("Bilangan pertama").fill("817391");
  await page.getByLabel("Operasi", { exact: true }).selectOption("divide");
  await page.getByLabel("Bilangan kedua").fill("0");
  await tap(page, "Hitung");
  await expect(page.locator(".calculator__alert")).toContainText("817391");
  await page.getByLabel("Bilangan kedua").fill("7");
  await tap(page, "Hitung");
  await tap(page, "Dengar hasil");
  await expect(page.locator(".calculator__result [role=alert]")).toBeVisible();
  await tap(page, "Satu langkah");
  await expect(page.locator(".calc-scene [role=alert]")).toHaveCount(0);
  expect(lines.every((text) => !text.match(/\d/))).toBe(true);
  expect(requests.join(" ")).not.toContain("817391");
  expect(requests.some((line) => line.includes("kata-hitung.json"))).toBe(true);
});
