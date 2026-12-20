// Run after npm run build. The browser uses isolated guest state and a disposable database.
import { globSync, mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { chromium } from "@playwright/test";
import { createApp } from "../server/app.mjs";

const urls = globSync("dist/**/index.html")
  .map((name) => name.slice(4, -10).replace(/\/$/, "") || "/")
  .sort();
if (!urls.length) throw Error("Jalankan npm run build dahulu.");
const sizes = [
  [320, 100],
  [375, 100],
  [375, 200],
  [768, 100],
  [1366, 100],
];
const server = await createApp({ database: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:" + server.address().port,
    reducedMotion: "reduce",
    hasTouch: true,
  });
  let sound = 0;
  await page.exposeFunction("noteSound", () => {
    sound++;
  });
  await page.addInitScript(() => {
    Math.random = () => 0.000017;
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    HTMLMediaElement.prototype.play = async () => {
      await window.noteSound();
    };
  });
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/api/pemandu")) sound++;
  });
  const problems = [];
  page.on("pageerror", (e) => problems.push(page.url() + " " + e.message));
  const rows = [
    [
      "Halaman",
      "Suara otomatis",
      "Tombol suara",
      "Kontrol kecil",
      "Gambar pilihan cara",
      ...sizes.map(([w, z]) => "Lebih lebar (px) " + w + " / " + z + "%"),
    ],
  ];
  for (const path of urls) {
    sound = 0;
    await page.setViewportSize({ width: 320, height: 812 });
    const res = await page.goto(path);
    await page.waitForFunction(() => !document.querySelector("astro-island[client=load][ssr]"));
    await page.evaluate(() => document.fonts.ready);
    if (!res.ok() || (await page.locator("h1").count()) !== 1) problems.push([path, "halaman"]);
    const overflow = [];
    let info;
    for (const [width, zoom] of sizes) {
      await page.setViewportSize({ width, height: 812 });
      overflow.push(
        await page.evaluate((zoom) => {
          document.documentElement.style.fontSize = zoom + "%";
          return Math.max(0, document.documentElement.scrollWidth - innerWidth);
        }, zoom),
      );
      if (width === 375 && zoom === 100)
        info = await page.evaluate(() => {
          const controls = [...document.querySelectorAll("main button,main a,main summary")].filter(
            (el) => el.checkVisibility() && el.getBoundingClientRect().height > 0,
          );
          const speakers = controls.filter((el) =>
            el.matches(".listen-action,.guide-toggle,.count-voice,.guide-repeat,.play-reasons"),
          ).length;
          const small = controls.filter(
            (el) =>
              !el.closest("p") &&
              Math.min(el.getBoundingClientRect().width, el.getBoundingClientRect().height) < 43.95,
          );
          const sketches = document.querySelectorAll(".practice .reason-read .reason-drawing").length;
          const lesson = !!document.querySelector(".practice");
          return { speakers, small: small.map((el) => el.outerHTML.slice(0, 90)), sketches, lesson };
        });
    }
    rows.push([path, sound, info.speakers, info.small.length, info.sketches, ...overflow]);
    if (
      sound ||
      info.speakers > 1 ||
      info.small.length ||
      (info.lesson && info.sketches !== 3) ||
      overflow.some(Boolean)
    ) {
      problems.push({ path, sound, info, overflow });
    }
  }
  mkdirSync("docs/audit-sd/tanpa-suara", { recursive: true });
  writeFileSync("docs/audit-sd/tanpa-suara/layar.csv", rows.map((row) => row.join(",")).join("\n") + "\n");
  console.log(urls.length, "halaman,", urls.length * sizes.length, "tampilan,", problems.length, "masalah.");
  if (problems.length) {
    console.log(problems.slice(0, 12));
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
