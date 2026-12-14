import { afterEach, describe, expect, it, vi } from "vitest";
import {
  formatPeriod,
  getPublicPromos,
  toPublicPromo,
  todayInJakarta,
} from "./promos";

afterEach(() => {
  vi.unstubAllGlobals();
});

const today = "2026-11-24";

function payload(overrides: Record<string, unknown> = {}) {
  return {
    name: "Promo Nataru",
    description: "Liburan akhir tahun.",
    discount_label: "Diskon 15%",
    start_at: "2026-12-24",
    end_at: "2027-01-03",
    period_label: "24 Des 2026 – 3 Jan 2027",
    display_status: "upcoming",
    display_status_label: "Segera hadir",
    ...overrides,
  };
}

describe("todayInJakarta", () => {
  it("memakai tanggal WIB, bukan UTC", () => {
    expect(todayInJakarta(new Date("2026-11-24T17:30:00Z"))).toBe("2026-11-25");
    expect(todayInJakarta(new Date("2026-11-24T16:59:00Z"))).toBe("2026-11-24");
  });
});

describe("toPublicPromo", () => {
  it("menerima promo mendatang yang melintasi tahun", () => {
    expect(toPublicPromo(payload(), today)).toMatchObject({
      name: "Promo Nataru",
      display_status: "upcoming",
      start_at: "2026-12-24",
      end_at: "2027-01-03",
    });
  });

  it("menerima promo yang sedang berlangsung", () => {
    const promo = toPublicPromo(
      payload({
        start_at: "2026-11-20",
        end_at: "2026-11-30",
        display_status: "ongoing",
        display_status_label: "Sedang berlangsung",
      }),
      today,
    );

    expect(promo?.display_status).toBe("ongoing");
  });

  it("menolak promo kedaluwarsa", () => {
    expect(
      toPublicPromo(
        payload({
          start_at: "2026-11-01",
          end_at: "2026-11-23",
          display_status: "ongoing",
        }),
        today,
      ),
    ).toBeNull();
  });

  it("menolak rentang tanggal terbalik dan tanggal tidak valid", () => {
    expect(
      toPublicPromo(payload({ start_at: "2027-01-03", end_at: "2026-12-24" }), today),
    ).toBeNull();
    expect(toPublicPromo(payload({ start_at: "2026-02-30" }), today)).toBeNull();
    expect(toPublicPromo(payload({ end_at: "24-12-2026" }), today)).toBeNull();
  });

  it("menolak payload tanpa nama atau status yang dikenal", () => {
    expect(toPublicPromo(payload({ name: "  " }), today)).toBeNull();
    expect(toPublicPromo(payload({ display_status: "draft" }), today)).toBeNull();
    expect(toPublicPromo(null, today)).toBeNull();
  });

  it("mengisi label yang kosong dengan nilai wajar", () => {
    const promo = toPublicPromo(
      payload({ period_label: "", display_status_label: null }),
      today,
    );

    expect(promo?.period_label).toBe("24 Des 2026 – 3 Jan 2027");
    expect(promo?.display_status_label).toBe("Segera hadir");
  });
});

describe("formatPeriod", () => {
  it("menampilkan tanggal lengkap dua tahun berbeda", () => {
    const period = formatPeriod("2026-12-24", "2027-01-03");

    expect(period).toMatch(/24 Des 2026/);
    expect(period).toMatch(/3 Jan 2027/);
  });
});

describe("getPublicPromos", () => {
  it("memetakan payload endpoint publik ke kartu promo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            data: [
              payload({
                start_at: "2020-01-01",
                end_at: "2099-12-31",
                period_label: "1 Jan 2020 – 31 Des 2099",
              }),
            ],
          }),
      }),
    );

    const promos = await getPublicPromos();

    expect(promos).toHaveLength(1);
    expect(promos[0]).toMatchObject({
      name: "Promo Nataru",
      period_label: "1 Jan 2020 – 31 Des 2099",
    });
  });

  it("mengembalikan kosong ketika API gagal", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(getPublicPromos()).resolves.toEqual([]);
  });

  it("mengembalikan kosong ketika respons tidak berisi data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ message: "ok" }),
      }),
    );

    await expect(getPublicPromos()).resolves.toEqual([]);
  });
});
