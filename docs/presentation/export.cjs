const fs = require("fs");
const path = require("path");
const { chromium } = require(path.resolve(__dirname, "../../frontend/node_modules/playwright"));

const DIR = __dirname;
const PDF = path.join(DIR, "Sistem-Tiket-Kunjungan-Parangtritis.pdf");
const PREVIEW = path.join(DIR, "preview");

(async () => {
  const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2
  });

  const fileUrl = "file:///" + path.join(DIR, "slides.html").replace(/\\/g, "/");
  await page.goto(fileUrl, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);

  const slides = page.locator(".slide");
  const count = await slides.count();
  console.log("Slide count:", count);

  const issues = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll(".slide").forEach((slide, idx) => {
      const sr = slide.getBoundingClientRect();
      const walk = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const outside =
            r.left < sr.left - 1 ||
            r.right > sr.right + 1 ||
            r.top < sr.top - 1 ||
            r.bottom > sr.bottom + 1;
          if (outside) {
            out.push({
              type: "outside",
              slide: idx + 1,
              tag: el.tagName,
              cls: String(el.className || "").slice(0, 70),
              text: (el.textContent || "").trim().slice(0, 70),
              box: [Math.round(r.left - sr.left), Math.round(r.top - sr.top), Math.round(r.width), Math.round(r.height)]
            });
          }
          const cs = getComputedStyle(el);
          if (
            el.children.length === 0 &&
            el.tagName !== "SVG" &&
            (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) &&
            cs.overflow !== "visible"
          ) {
            out.push({
              type: "clipped",
              slide: idx + 1,
              tag: el.tagName,
              cls: String(el.className || "").slice(0, 70),
              text: (el.textContent || "").trim().slice(0, 70),
              scroll: [el.scrollWidth, el.scrollHeight],
              client: [el.clientWidth, el.clientHeight]
            });
          }
        }
        Array.from(el.children).forEach(walk);
      };
      walk(slide);
    });
    return out;
  });

  fs.writeFileSync(path.join(DIR, "layout-report.json"), JSON.stringify(issues, null, 2));
  console.log("Layout issues:", issues.length);
  issues.slice(0, 30).forEach((i) => console.log(JSON.stringify(i)));

  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: PDF,
    width: "1280px",
    height: "720px",
    printBackground: true,
    preferCSSPageSize: true
  });
  console.log("PDF written:", PDF);

  await page.emulateMedia({ media: "screen" });
  fs.mkdirSync(PREVIEW, { recursive: true });
  for (let i = 0; i < count; i++) {
    const el = slides.nth(i);
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(60);
    const num = String(i + 1).padStart(2, "0");
    await el.screenshot({ path: path.join(PREVIEW, `slide-${num}.png`), animations: "disabled" });
  }
  console.log("Preview PNGs:", count);

  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
