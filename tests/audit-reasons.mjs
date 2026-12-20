// Run against the production build, with an in-memory server and no shared browser state.
import { globSync, mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { chromium } from "@playwright/test";
import { createApp } from "../server/app.mjs";

const routes = globSync("dist/{belajar,cpa,contoh}/*/index.html")
  .filter((file) => !file.includes("/kelas-"))
  .map((file) => file.slice(4, -11))
  .concat(["/lab/story-problem", "/lab/explain-strategy", "/lab/transfer"])
  .sort();
if (routes.length < 107) throw Error("Jalankan npm run build terlebih dahulu.");
const server = await createApp({ database: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:" + server.address().port,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const sizes = [
    [320, 100],
    [375, 100],
    [375, 200],
    [768, 100],
    [1366, 100],
  ];
  const report = [
    [
      "Halaman",
      "Pilihan",
      "Peragaan selesai",
      "Tombol terkecil (px)",
      "Suara",
      "Pilihan berubah",
      "Masalah tampilan",
    ],
  ];
  const issues = [];
  let sound = 0,
    total = 0,
    steps = 0;
  await page.exposeFunction("played", () => {
    sound++;
  });
  await page.addInitScript(() => {
    Math.random = () => 0.000017;
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    HTMLMediaElement.prototype.play = async () => {
      await window.played();
    };
  });
  page.on("pageerror", (e) => issues.push([page.url(), e.message]));
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/pemandu")) sound++;
  });
  for (const route of routes) {
    sound = 0;
    const expected = route.startsWith("/lab/") ? 2 : 3;
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    await page.waitForFunction(() => !document.querySelector("astro-island[client=load][ssr]"));
    if (route.startsWith("/cpa/")) await page.getByRole("button", { name: "Simbol", exact: true }).click();
    if (route.startsWith("/contoh/"))
      await page.getByRole("button", { name: "Latihan", exact: true }).click();
    await page.evaluate(() => document.fonts.ready);
    const result = await page.evaluate(async () => {
      const options = [...document.querySelectorAll(".method-row")];
      const choice = () => options.map((r) => r.querySelector("input").checked).join();
      const initial = choice();
      let done = 0,
        changed = false,
        frames = 0;
      for (const row of options) {
        const button = row.querySelector(".method-play");
        const end = Math.max(
          0,
          ...Array.from(row.querySelectorAll("[data-beat]"), (node) => Number(node.dataset.beat)),
        );
        if (!end || end > 40) continue;
        let valid = true;
        for (let frame = 0; frame <= end; frame++) {
          button.click();
          await new Promise(queueMicrotask);
          if (frame < end) {
            valid &&= row.dataset.preview === String(frame) && !!row.querySelector('[data-state="before"]');
          } else valid &&= !row.hasAttribute("data-preview") && !row.querySelector('[data-state="before"]');
          if (choice() !== initial) changed = true;
          frames++;
        }
        if (valid) done++;
      }
      return { count: options.length, changed, done, frames };
    });
    let min = Infinity;
    const layout = [];
    for (const [width, scale] of sizes) {
      await page.setViewportSize({ width, height: 812 });
      const { smallest, bad } = await page.evaluate((scale) => {
        document.documentElement.style.fontSize = scale + "%";
        let smallest = Infinity;
        const bad = [];
        if (document.documentElement.scrollWidth > innerWidth) bad.push("lebar halaman");
        for (const row of document.querySelectorAll(".method-row")) {
          const btn = row.querySelector(".method-play").getBoundingClientRect();
          const label = row.querySelector("label").getBoundingClientRect();
          const art = row.querySelector(".reason-drawing,.method-picture,.story-match");
          const pic = art.getBoundingClientRect();
          smallest = Math.min(smallest, btn.width, btn.height, label.width, label.height);
          if (
            btn.left < label.right ||
            pic.left < label.left - 1 ||
            pic.right > label.right + 1 ||
            pic.width < 110 ||
            pic.height < 35
          )
            bad.push("gambar atau kontrol");
          if (art instanceof SVGSVGElement) {
            const b = art.getBBox(),
              v = art.viewBox.baseVal;
            if (b.x < -2 || b.x + b.width > v.width + 2 || b.y < -3 || b.y + b.height > v.height + 4)
              bad.push("batas SVG " + [b.x, b.y, b.x + b.width, b.y + b.height].map(Math.round).join("/"));
          }
        }
        return { smallest, bad };
      }, scale);
      min = Math.min(min, smallest);
      if (bad.length) layout.push([width, scale, ...bad]);
    }
    if (
      result.count !== expected ||
      result.done !== expected ||
      result.changed ||
      min < 44 ||
      sound ||
      layout.length
    )
      issues.push({ route, ...result, min, sound, layout });
    report.push([route, result.count, result.done, min, sound, Number(result.changed), layout.length]);
    total += result.done;
    steps += result.frames;
  }
  const dir = "docs/audit-sd/pilihan-cara";
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/uji-pilihan.csv", report.map((r) => r.join(",")).join("\n") + "\n");
  console.log({
    pages: routes.length,
    views: routes.length * sizes.length,
    previews: total,
    steps,
    issues: issues.length,
  });
  if (issues.length) {
    console.log(JSON.stringify(issues.slice(0, 15)));
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
