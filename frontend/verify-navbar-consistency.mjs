import { chromium } from "@playwright/test";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3000";
const EMAIL = "visitor@parangtritis.test";
const PASSWORD = "password";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function state(page) {
  return page.evaluate(() => {
    const nav = document.querySelector("nav.site-nav");
    if (!nav) return { missing: true };
    const style = getComputedStyle(nav);
    return {
      path: location.pathname,
      variant: nav.dataset.variant,
      scrolled: nav.dataset.scrolled,
      background: style.backgroundColor,
      backdrop: style.backdropFilter || style.webkitBackdropFilter,
      transition: style.transitionProperty,
    };
  });
}

const browser = await chromium.launch();

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // 1. Beranda anonim: tone dasar + histeresis ambang.
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  let s = await state(page);
  check("beranda: navbar transparan di atas", s.variant === "transparent", JSON.stringify(s));
  check("beranda: scrolled awal false", s.scrolled === "false", JSON.stringify(s));
  check(
    "scrim dasar stabil (alpha 0.55)",
    s.background === "rgba(8, 41, 50, 0.55)",
    s.background,
  );
  check(
    "beranda: transisi background aktif",
    (s.transition ?? "").includes("background-color"),
    s.transition,
  );

  for (const y of [30, 50, 60]) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(250);
    s = await state(page);
    const expected = y > 48 ? "true" : "false";
    check(`scroll ${y}px → scrolled=${expected}`, s.scrolled === expected, JSON.stringify(s));
  }

  await page.evaluate(() => window.scrollTo(0, 20));
  await page.waitForTimeout(250);
  s = await state(page);
  check("histeresis: 20px masih scrolled=true", s.scrolled === "true", JSON.stringify(s));

  await page.evaluate(() => window.scrollTo(0, 4));
  await page.waitForTimeout(250);
  s = await state(page);
  check("histeresis: 4px kembali scrolled=false", s.scrolled === "false", JSON.stringify(s));

  // 2. Login wisatawan. Tujuan default adalah /profile (solid).
  await page.goto(BASE + "/login", { waitUntil: "networkidle", timeout: 60000 });
  await page.fill("#email", EMAIL);
  await page.fill("#password", PASSWORD);
  await Promise.all([
    page.waitForURL((url) => !url.pathname.includes("login"), { timeout: 30000 }),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForLoadState("networkidle");
  s = await state(page);
  check(
    "setelah login: di /profile dengan navbar solid",
    s.path === "/profile" && s.variant === "solid",
    JSON.stringify(s),
  );
  check(
    "setelah login: header memakai data akun",
    await page.locator("button.site-nav-menu-btn").isVisible(),
  );

  // 3. Status scroll tidak terbawa lewat navigasi klien /profile → /.
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.waitForTimeout(250);
  s = await state(page);
  check("sebelum pindah: /profile scrolled=true", s.scrolled === "true", JSON.stringify(s));

  await page.locator('.site-nav-links a[href="/"]').first().click();
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  s = await state(page);
  check(
    "navigasi klien ke /: transparan & scrolled=false",
    s.variant === "transparent" && s.scrolled === "false",
    JSON.stringify(s),
  );
  check(
    "navigasi klien ke /: data akun tetap ada",
    await page.locator("button.site-nav-menu-btn").isVisible(),
  );

  // 4. Tone stabil 3 detik setelah login (di beranda).
  const samples = [];
  for (let i = 0; i < 6; i += 1) {
    samples.push(await state(page));
    await page.waitForTimeout(500);
  }
  const variants = new Set(samples.map((item) => item.variant));
  const scrolled = new Set(samples.map((item) => item.scrolled));
  check(
    "wisatawan di /: tone stabil 3 detik",
    variants.size === 1 && [...variants][0] === "transparent",
    [...variants].join(","),
  );
  check(
    "wisatawan di /: scrolled stabil 3 detik",
    scrolled.size === 1,
    [...scrolled].join(","),
  );

  // 5. Logout dari /: cukup refresh, navbar tetap transparan.
  await page.locator("button.site-nav-menu-btn").click();
  await page.locator(".site-nav-dropdown-item", { hasText: "Keluar" }).first().click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  s = await state(page);
  check(
    "logout dari /: tetap di / dan transparan",
    s.path === "/" && s.variant === "transparent",
    JSON.stringify(s),
  );
  check(
    "logout: header kembali ke tamu",
    await page.locator('a[href="/login"]').first().isVisible(),
  );

  // 6. Mobile 390px.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  s = await state(page);
  check("mobile /: navbar transparan", s.variant === "transparent", JSON.stringify(s));
  check(
    "mobile: toggle menu terlihat",
    await page.locator(".site-nav-menu-toggle").isVisible(),
  );

  // 7. Reduced motion: durasi direduksi jadi ~0 oleh CSS global.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "networkidle" });
  const duration = await page.evaluate(() => {
    const nav = document.querySelector("nav.site-nav");
    return nav ? getComputedStyle(nav).transitionDuration : null;
  });
  const negligible = duration === "0s" || duration === "0ms" || duration === "1e-05s";
  check("reduced motion: transisi ~0", negligible, String(duration));

  // 8. CLS saat memuat beranda di HP.
  const clsPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await clsPage.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await clsPage.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
  await clsPage.waitForTimeout(1000);
  const cls = await clsPage.evaluate(() => window.__cls);
  check("CLS beranda < 0.1", cls < 0.1, String(cls));
  await clsPage.close();

  await page.close();
} finally {
  await browser.close();
}

const failed = results.filter((item) => !item.ok);
console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lulus.`);
if (failed.length > 0) process.exitCode = 1;
