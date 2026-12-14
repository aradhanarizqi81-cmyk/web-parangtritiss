import { test, expect } from "@playwright/test";
import { authStatePath } from "./env";
import { screenshotPath } from "./support";

/**
 * Perilaku header/navigasi: laci mobile (drawer) vs baris nav desktop.
 * Memvalidasi perbaikan P2-1 (sebelumnya header membungkus sampai ~5 baris).
 */

test.describe("Navigasi header", () => {
  test("drawer mobile: buka, backdrop, Escape, dan menutup saat viewport melebar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForTimeout(500);

    const menuButton = page.getByRole("button", { name: /menu navigasi/i });
    const drawer = page.locator("#site-header-drawer");

    await expect(menuButton).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(drawer).toHaveCount(0);

    await menuButton.click();
    await expect(drawer).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(
      await page.evaluate(() => document.body.style.overflow),
      "scroll body terkunci saat laci terbuka",
    ).toBe("hidden");

    await page.screenshot({
      path: screenshotPath("navigation", "drawer-open", "390x844", "screen"),
      caret: "initial",
    });

    // Escape menutup laci.
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden",
    );

    // Klik backdrop menutup laci.
    await menuButton.click();
    await expect(drawer).toBeVisible();
    await page.mouse.click(20, 400);
    await expect(drawer).toHaveCount(0);

    // Melebarkan viewport ke desktop menutup laci dan melepas kunci scroll.
    await menuButton.click();
    await expect(drawer).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden",
    );
    await expect(
      page.getByRole("navigation", { name: "Navigasi utama" }).first(),
    ).toBeVisible();
  });

  test("header bertumpuk wajar di mobile (tinggi <= 110px)", async ({ page }) => {
    for (const width of [360, 375, 430]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await page.waitForTimeout(400);

      const box = await page.locator("header").first().boundingBox();
      expect(box, `header ada di ${width}px`).not.toBeNull();
      expect(box!.height, `tinggi header di ${width}px`).toBeLessThanOrEqual(110);
    }
  });

  test("nav desktop dan tombol menu bergantian di breakpoint md (768px)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: /menu navigasi/i })).toBeVisible();

    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(
      page.getByRole("button", { name: /menu navigasi/i }),
    ).toBeHidden();
    await expect(
      page.getByRole("navigation", { name: "Navigasi utama" }).first(),
    ).toBeVisible();
  });
});

/**
 * Sidebar dasbor sebelumnya selalu `fixed w-64` tanpa tombol pembuka, sehingga
 * di layar kecil area konten tersisa beberapa puluh piksel dan tidak ada jalan
 * membuka menu. Test ini menjaga kontrak baru: laci di mobile, panel tetap di
 * desktop, dan tidak ada overflow horizontal.
 */
test.describe("Sidebar dasbor admin", () => {
  test.use({ storageState: authStatePath("admin") });

  test("laci mobile: buka, backdrop, Escape, tautan, lalu panel desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/admin");
    await page.waitForTimeout(500);

    // Label tombol berubah "Buka"/"Tutup" saat laci terbuka, jadi kaitkan
    // locator ke `aria-controls` yang stabil.
    const toggle = page.locator(
      'button[aria-controls="admin-sidebar-drawer"]',
    );
    const drawer = page.locator("#admin-sidebar-drawer");

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAccessibleName(/buka menu dasbor/i);
    await expect(drawer).toHaveCount(0);

    // Buka: panel tampil, fokus pindah ke dalam, gulir latar terkunci.
    await toggle.click();
    await expect(drawer).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden",
    );

    await page.screenshot({
      path: screenshotPath("navigation", "admin-drawer-open", "390x844", "screen"),
      caret: "initial",
    });

    // Backdrop menutup laci dan melepas kunci gulir.
    await page.mouse.click(370, 400);
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden",
    );

    // Escape menutup laci dan mengembalikan fokus ke tombol pemicu.
    await toggle.click();
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(toggle).toBeFocused();

    // Tautan di laci berpindah halaman dan laci ikut tertutup.
    await toggle.click();
    await drawer.getByRole("link", { name: "Kunjungan" }).click();
    await expect(page).toHaveURL(/\/admin\/laporan\/kunjungan$/);
    await expect(drawer).toHaveCount(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // Di desktop panel tetap terlihat dan tombol menu hilang.
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(toggle).toBeHidden();
    await expect(
      page.getByRole("navigation", { name: "Navigasi dasbor" }),
    ).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden",
    );
  });

  test("konten memakai lebar penuh di 360px, bukan tersisa di samping sidebar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/admin");
    await page.waitForTimeout(500);

    // Bug lama: `ml-64` selalu aktif sehingga konten hanya tersisa ~56px.
    const content = page.getByRole("region", { name: "Konten dasbor" });
    const box = await content.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(320);
    expect(box!.x).toBeLessThanOrEqual(1);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
