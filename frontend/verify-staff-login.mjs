import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3000";
const EXPECTED_VIDEO = "/videos/From Klickpin.com- 12 Classy.mp4";
const EXPECTED_POSTER =
  "https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?auto=format&fit=crop&w=2400&q=85";
const EXPECTED_OVERLAY = "from-teal-950/50 via-teal-900/30 to-teal-800/15";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function watchVideo(page) {
  const failures = [];
  page.on("response", (response) => {
    if (response.status() >= 400 && /\.mp4(?:$|\?)/.test(response.url())) {
      failures.push(`${response.status()} ${response.url()}`);
    }
  });
  return failures;
}

async function background(page) {
  return page.evaluate(() => {
    const video = document.querySelector("section video");
    const overlay = document.querySelector("section div.bg-gradient-to-br");
    return {
      video: video?.getAttribute("src") ?? null,
      poster: video?.getAttribute("poster") ?? null,
      overlay: overlay?.className ?? null,
    };
  });
}

async function loginStaff(page, email, expectedPath) {
  await page.goto(`${BASE}/staff/login`, { waitUntil: "networkidle", timeout: 60000 });
  await page.fill("#email", email);
  await page.fill("#password", "password");
  await Promise.all([
    page.waitForURL((url) => url.pathname === expectedPath, {
      timeout: 30000,
      waitUntil: "domcontentloaded",
    }),
    page.click('button[type="submit"]'),
  ]);
  return page.url();
}

const browser = await chromium.launch();

try {
  // 1. Sumber video, poster, dan overlay identik di wisatawan dan petugas.
  const loginPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const touristFailures = watchVideo(loginPage);
  await loginPage.goto(`${BASE}/login`, { waitUntil: "networkidle", timeout: 60000 });
  const tourist = await background(loginPage);
  check(
    "login wisatawan: video/poster/overlay sesuai konfigurasi bersama",
    tourist.video === EXPECTED_VIDEO &&
      tourist.poster === EXPECTED_POSTER &&
      (tourist.overlay ?? "").includes(EXPECTED_OVERLAY),
    JSON.stringify(tourist),
  );

  const staffPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const staffFailures = watchVideo(staffPage);
  await staffPage.goto(`${BASE}/staff/login`, { waitUntil: "networkidle", timeout: 60000 });
  const staff = await background(staffPage);
  check(
    "login petugas: video/poster/overlay sama persis dengan wisatawan",
    staff.video === tourist.video &&
      staff.poster === tourist.poster &&
      staff.overlay === tourist.overlay,
    JSON.stringify(staff),
  );

  // 2. Teks card petugas: label ganda hilang dan warna tidak gelap.
  const labelCount = await staffPage.locator("text=/Akses pegawai/i").count();
  check("card petugas: label 'Akses pegawai' hanya satu kali", labelCount === 1, String(labelCount));

  const classes = await staffPage.evaluate(() => {
    const toggle = document.querySelector('button[aria-label="Tampilkan password"]');
    const link = Array.from(document.querySelectorAll("a")).find((item) =>
      item.textContent?.includes("Masuk melalui portal wisatawan"),
    );
    return {
      toggle: toggle?.className ?? "",
      link: link?.className ?? "",
    };
  });
  check(
    "toggle password memakai teks terang",
    classes.toggle.includes("text-white/80") && !classes.toggle.includes("text-ocean"),
    classes.toggle,
  );
  check(
    "link portal wisatawan memakai teks terang",
    classes.link.includes("text-teal-200") && !classes.link.includes("text-ocean"),
    classes.link,
  );

  await staffPage.fill("#email", "bukan-email");
  await staffPage.fill("#password", "salah");
  await staffPage.click('button[type="submit"]');
  await staffPage.locator("#email-error").waitFor();
  const fieldClass = (await staffPage.locator("#email-error").getAttribute("class")) ?? "";
  check(
    "error field petugas memakai merah terang",
    fieldClass.includes("text-red-300") && !fieldClass.includes("text-danger"),
    fieldClass,
  );

  await staffPage.route("**/api/auth/login", (route) =>
    route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ message: "Server auth sedang tidak tersedia." }),
    }),
  );
  await staffPage.fill("#email", "nobody@example.test");
  await staffPage.fill("#password", "salah");
  await staffPage.click('button[type="submit"]');
  await staffPage.locator('[data-testid="staff-login-error"]').waitFor({ timeout: 20000 });
  const formClass =
    (await staffPage.locator('[data-testid="staff-login-error"]').getAttribute("class")) ?? "";
  check(
    "error form petugas tidak memakai warning gelap",
    formClass.includes("text-red-100") && !formClass.includes("warning"),
    formClass,
  );

  // 3. Halaman akses ditolak ikut latar yang sama.
  const deniedContext = await browser.newContext();
  const deniedPage = await deniedContext.newPage();
  const deniedFailures = watchVideo(deniedPage);
  await deniedPage.goto(`${BASE}/login`, { waitUntil: "networkidle", timeout: 60000 });
  await deniedPage.fill("#email", "visitor@parangtritis.test");
  await deniedPage.fill("#password", "password");
  await Promise.all([
    deniedPage.waitForURL((url) => url.pathname === "/profile", {
      timeout: 30000,
      waitUntil: "domcontentloaded",
    }),
    deniedPage.click('button[type="submit"]'),
  ]);
  await deniedPage.goto(`${BASE}/staff/login`, { waitUntil: "networkidle", timeout: 60000 });
  await deniedPage.locator('[data-testid="staff-portal-denied"]').waitFor();
  const denied = await background(deniedPage);
  check(
    "akses ditolak: video/poster/overlay sama dengan login wisatawan",
    denied.video === tourist.video &&
      denied.poster === tourist.poster &&
      denied.overlay === tourist.overlay,
    JSON.stringify(denied),
  );
  await deniedContext.close();

  // 4. Role petugas masih sampai ke area masing-masing.
  const roles = [
    ["admin@parangtritis.test", "/admin"],
    ["cashier@parangtritis.test", "/counter"],
    ["gate@parangtritis.test", "/gate"],
  ];
  for (const [email, expectedPath] of roles) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const url = await loginStaff(page, email, expectedPath);
    check(`login staff ${email} → ${expectedPath}`, new URL(url).pathname === expectedPath, url);
    await context.close();
  }

  // 5. Form lama tidak lagi memakai login palsu.
  const legacy = readFileSync(new URL("./src/components/auth/staff-login-form.tsx", import.meta.url), "utf8");
  check(
    "form staff lama: setTimeout login palsu dihapus",
    !legacy.includes("setTimeout"),
  );
  check(
    "form staff lama: memanggil BFF /api/auth/login",
    legacy.includes('apiRequest<{ data: User }>("/api/auth/login"'),
  );
  check(
    "form staff lama: teks diselaraskan",
    !legacy.includes("Kata sandi") && !legacy.includes("Masuk sebagai petugas"),
  );

  const allVideoFailures = [...touristFailures, ...staffFailures, ...deniedFailures];
  check("tidak ada permintaan video 404", allVideoFailures.length === 0, allVideoFailures.join(" | "));

  await loginPage.close();
  await staffPage.close();
} finally {
  await browser.close();
}

const failed = results.filter((item) => !item.ok);
console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lulus.`);
if (failed.length > 0) process.exitCode = 1;
