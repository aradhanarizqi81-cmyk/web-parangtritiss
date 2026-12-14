const path = require("path");
const { chromium } = require(path.resolve(__dirname, "../../frontend/node_modules/playwright"));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto("file:///" + path.join(__dirname, "slides.html").replace(/\\/g, "/"), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  const result = await page.evaluate(async () => {
    const out = { slides: [], image: null };
    const photo = document.querySelector(".cover .photo");
    const bg = getComputedStyle(photo).backgroundImage;
    const url = (bg.match(/url\("?(.*?)"?\)/) || [])[1];
    out.image = await new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve({ url, w: im.naturalWidth, h: im.naturalHeight });
      im.onerror = () => resolve({ url, error: true });
      im.src = url;
    });

    document.querySelectorAll(".slide").forEach((slide, idx) => {
      const issues = [];
      const check = (el, kind) => {
        if (!el) return;
        if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) {
          issues.push({
            type: "overflow-" + kind,
            cls: String(el.className || "").slice(0, 60),
            text: (el.textContent || "").trim().slice(0, 80),
            scroll: [el.scrollWidth, el.scrollHeight],
            client: [el.clientWidth, el.clientHeight]
          });
        }
      };
      slide.querySelectorAll(".fnode").forEach((e) => check(e, "node"));
      slide.querySelectorAll(".erd-node").forEach((e) => check(e, "erd"));
      slide.querySelectorAll(".card,.stat,.tl .item,.pstep").forEach((e) => check(e, "card"));

      slide.querySelectorAll(".fnode.decision").forEach((d) => {
        const r = d.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(d);
        const tr = range.getBoundingClientRect();
        if (tr.width > r.width * 0.72 || tr.height > r.height * 0.72) {
          issues.push({
            type: "diamond-text",
            text: (d.textContent || "").trim(),
            textBox: [Math.round(tr.width), Math.round(tr.height)],
            diamond: [Math.round(r.width), Math.round(r.height)]
          });
        }
      });

      const sr = slide.getBoundingClientRect();
      slide.querySelectorAll("table").forEach((t) => {
        const r = t.getBoundingClientRect();
        if (r.bottom > sr.bottom - 10) {
          issues.push({ type: "table-bottom", bottom: Math.round(r.bottom - sr.top), slideHeight: Math.round(sr.height) });
        }
      });
      out.slides.push({ slide: idx + 1, issues });
    });
    return out;
  });

  console.log("Cover image:", result.image);
  const bad = result.slides.filter((s) => s.issues.length);
  console.log("Slides with issues:", bad.length);
  bad.forEach((s) => console.log("slide", s.slide, JSON.stringify(s.issues)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
