import { test, expect, type Page } from "@playwright/test";
import { audit, writeFeedbackReport } from "../feedback-report.mjs";
import { numeral } from "../../src/learning/curriculum/story";
import { answer, cases, openExercise, ready, silentExercises, sizes, tap } from "./feedback";

silentExercises();

async function checkTrail(page: Page, field: "number" | "method") {
  const trail = page.locator(".retry-trail");
  await expect(trail).toHaveAttribute("data-field", field);
  await expect(trail).toBeInViewport({ ratio: 0.98 });
  await expect(page.locator("[data-previous=true]")).toHaveCount(1);
  await expect(page.locator(".partial-review")).toHaveCount(0);
  for (const [width, scale] of sizes) {
    await page.setViewportSize({ width, height: 812 });
    await trail.evaluate((cue, scale) => {
      document.documentElement.style.fontSize = scale + "%";
      const figure = cue.querySelector<HTMLElement>(".trail-choose > svg:not(.guide-icon),.change-number")!;
      const r = figure.getBoundingClientRect(),
        box = cue.getBoundingClientRect();
      if (
        document.documentElement.scrollWidth > innerWidth + 1 ||
        r.left < box.left - 1 ||
        r.right > box.right + 1 ||
        r.width < 90 ||
        r.height < 24 ||
        figure.scrollWidth > figure.clientWidth + 1
      )
        throw Error(
          [
            location.pathname,
            innerWidth,
            scale,
            "retry",
            r.width,
            r.height,
            figure.scrollWidth,
            figure.clientWidth,
          ].join(" "),
        );
    }, scale);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
}

test("complete each exercise by changing only the requested part", async ({ page }) => {
  test.setTimeout(audit ? 400000 : 60000);
  const rows = ["Halaman,Diperbaiki,Ukuran petunjuk diuji,Berhasil dengan satu perubahan"];
  for (const { url, q } of cases) {
    if (!audit && !["/belajar/menghitung", "/cpa/ambil", "/contoh/mangga-menjumlah"].includes(url)) continue;
    for (const fix of ["method", "number"] as const) {
      await openExercise(page, url);
      const correct = numeral(q.expected);
      const buttons = page.locator(".number-option button[aria-pressed]");
      const other = await buttons.evaluateAll(
        (all, correct) => all.map((el) => el.getAttribute("aria-label")!).find((v) => v !== correct)!,
        correct,
      );
      await answer(
        page,
        fix === "method" ? (q.correctReason + 1) % 3 : q.correctReason,
        fix === "method" ? correct : other,
      );
      const panel = page.locator(".partial-review");
      await expect(panel).toHaveAttribute("data-fix", fix);
      const retry = page.locator(".repair-back");
      await retry.tap();
      await checkTrail(page, fix);
      if (fix === "method") {
        await expect(page.locator(".number-option [aria-pressed=true]")).toHaveAttribute(
          "aria-label",
          correct,
        );
        await page.locator(".method-row label").nth(q.correctReason).tap();
      } else {
        await expect(page.locator(".method-row input").nth(q.correctReason)).toBeChecked();
        await buttons.and(page.getByRole("button", { name: correct, exact: true })).tap();
      }
      await expect(page.locator(".retry-trail,[data-previous=true]")).toHaveCount(0);
      await page
        .locator(
          ".practice form button[type=submit],.cpa-game form button[type=submit],.example-answer button[type=submit]",
        )
        .tap();
      await expect(page.locator(".why-card>span[data-ok=true]"), url).toHaveCount(2);
      rows.push([url, fix === "method" ? "alasan" : "angka", sizes.length, "ya"].join(","));
    }
  }
  for (const fix of ["method", "number"] as const) {
    await ready(page, "/lab/story-problem");
    const objects = page.locator(".story-problem__strip .story-item");
    const target = await objects.count();
    const options = page.locator(".story-problem__number-grid label");
    const total = options.filter({ hasText: new RegExp("^" + target + "$") });
    const events = page.locator(".story-problem__event-grid label");
    await events.nth(fix === "method" ? 1 : 0).tap();
    await (fix === "method" ? total : options.first()).tap();
    await tap(page, "Cek jawaban");
    await expect(page.locator(".partial-review")).toHaveAttribute("data-fix", fix);
    const play = page.locator(".repair-play");
    await play.tap();
    await expect(play).toHaveAttribute("data-preview", "0");
    await page.locator(".repair-back").tap();
    await checkTrail(page, fix);
    await expect(page.locator("fieldset input:checked")).toHaveCount(1);
    await expect((fix === "method" ? total : events.first()).locator("input")).toBeChecked();
    await (fix === "method" ? events.first() : total).tap();
    await tap(page, "Cek jawaban");
    await expect(page.locator(".why-card .story-item")).toHaveCount(target);
    await expect(page.locator(".repair,.retry-trail,[data-previous=true]")).toHaveCount(0);
    rows.push(["/lab/story-problem", fix === "method" ? "alasan" : "angka", sizes.length, "ya"].join(","));
  }
  writeFeedbackReport(rows, "coba-lagi");
});

test("one silent replay moves from the retained method to the missing objects, stops and resets", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openExercise(page, "/belajar/menghitung");
  await answer(page, 1, "4");
  const panel = page.locator(".partial-review");
  const play = panel.locator(".repair-play");
  await expect(play).toHaveCount(1);
  await play.tap();
  await expect(panel).toHaveAttribute("data-phase", "look");
  await expect(panel.locator(".part-kept [data-state=now]").first()).toBeVisible();
  await expect(panel).toHaveAttribute("data-phase", "compare", { timeout: 7000 });
  await expect(panel.locator(".repair-art [data-state=now]").first()).toBeVisible();
  await play.tap();
  await expect(panel).not.toHaveAttribute("data-phase");
  await expect(page.locator(".practice input[name=answer]")).toHaveValue("4");
  await expect(page.locator(".practice .method-row input").nth(1)).toBeChecked();
  await play.tap();
  await tap(page, "Ubah angka");
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".retry-trail")).toBeVisible();
});
