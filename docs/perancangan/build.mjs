import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildDocument } from "./src/doc.mjs";
import { validate } from "./src/svg.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(__dirname, "../../frontend/node_modules/playwright"));

const OUT = path.join(__dirname, "out");
const IMG = path.join(OUT, "gambar");
const PDF = path.join(OUT, "Perancangan-Database-Parangtritis.pdf");
const HTML = path.join(OUT, "preview.html");
const QA = path.join(OUT, "qa-report.json");

fs.rmSync(IMG, { recursive: true, force: true });
fs.mkdirSync(IMG, { recursive: true });

const doc = buildDocument();
fs.writeFileSync(HTML, doc.html, "utf8");

const geo = [];
for (const f of doc.figures) {
  for (const issue of validate(f.canvas)) geo.push({ figure: f.slug, ...issue });
}
if (geo.length) {
  console.log(`Geometri: ${geo.length} masalah`);
  geo.slice(0, 40).forEach((g) => console.log("  -", JSON.stringify(g)));
} else {
  console.log("Geometri: OK (tidak ada kotak bertumpuk / garis menembus kotak)");
}

const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
await page.goto(`file:///${HTML.replace(/\\/g, "/")}`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);

// --- audit layout -------------------------------------------------------
const audit = await page.evaluate(() => {
  const issues = [];
  document.querySelectorAll(".sheet").forEach((sheet, idx) => {
    const sr = sheet.getBoundingClientRect();
    if (sheet.scrollHeight > sheet.clientHeight + 1) {
      issues.push({ kind: "page-overflow", page: idx + 1, scroll: sheet.scrollHeight, client: sheet.clientHeight });
    }
    sheet.querySelectorAll("h1,h2,h3,p,li,td,th,figcaption,.fig").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;
      if (r.bottom > sr.bottom - 4 || r.right > sr.right - 2 || r.left < sr.left - 2) {
        issues.push({
          kind: "out-of-bounds",
          page: idx + 1,
          tag: el.tagName,
          text: (el.textContent || "").trim().slice(0, 60),
          rect: [Math.round(r.left - sr.left), Math.round(r.top - sr.top), Math.round(r.width), Math.round(r.height)],
        });
      } else if (!sheet.classList.contains("land") && r.bottom > sr.bottom - 46 && !el.closest(".foot")) {
        issues.push({
          kind: "near-footer",
          page: idx + 1,
          tag: el.tagName,
          text: (el.textContent || "").trim().slice(0, 50),
          bottom: Math.round(sr.bottom - r.bottom),
        });
      }
    });
    sheet.querySelectorAll("svg").forEach((svg) => {
      const vb = svg.viewBox.baseVal;
      svg.querySelectorAll("text").forEach((t) => {
        const b = t.getBBox();
        if (b.x < -1 || b.y < -1 || b.x + b.width > vb.width + 1 || b.y + b.height > vb.height + 1) {
          issues.push({ kind: "svg-text-clip", page: idx + 1, text: (t.textContent || "").slice(0, 50), box: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] });
        }
      });
    });
  });
  return issues;
});
fs.writeFileSync(QA, JSON.stringify(audit, null, 2), "utf8");

// --- export gambar ------------------------------------------------------
const figures = page.locator("figure.fig");
const figCount = await figures.count();
for (let i = 0; i < figCount; i++) {
  const fig = figures.nth(i);
  const slug = await fig.getAttribute("data-slug");
  if (!slug) continue;
  const canvas = fig.locator(".canvas");
  await canvas.screenshot({ path: path.join(IMG, `${slug}.png`), animations: "disabled" });
  const svg = await canvas.locator("svg").evaluate((el) => el.outerHTML);
  fs.writeFileSync(path.join(IMG, `${slug}.svg`), svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), "utf8");
}

// --- PDF ----------------------------------------------------------------
await page.emulateMedia({ media: "print" });
await page.pdf({ path: PDF, printBackground: true, preferCSSPageSize: true });
await page.emulateMedia({ media: "screen" });

await browser.close();

const pdfBytes = fs.readFileSync(PDF);
const pdfPages = (pdfBytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`PDF  : ${PDF}`);
console.log(`Gambar: ${figCount} (PNG + SVG) di ${IMG}`);
console.log(`Halaman: ${doc.pages.length} sheet, ${pdfPages} halaman PDF, issue layout: ${audit.length}`);
audit.slice(0, 25).forEach((i) => console.log("  -", JSON.stringify(i)));
