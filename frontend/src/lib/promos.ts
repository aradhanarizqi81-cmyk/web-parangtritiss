import { laravelFetch } from "@/lib/api/server";

export type PublicPromo = {
  name: string;
  description: string | null;
  discount_label: string | null;
  start_at: string;
  end_at: string;
  period_label: string;
  display_status: "ongoing" | "upcoming";
  display_status_label: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Tanggal kalender WIB, bukan tanggal UTC dari `toISOString()`. */
export function todayInJakarta(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${value("year")}-${value("month")}-${value("day")}`;
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function formatDate(raw: string): string {
  const [year, month, day] = raw.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatPeriod(start: string, end: string): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

function nonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

/**
 * Memvalidasi payload publik dan mengembalikan hanya data yang layak render.
 * Filter utama ada di backend; ini pertahanan kedua agar respons yang
 * malformed tidak merusak beranda.
 */
export function toPublicPromo(
  value: unknown,
  today: string = todayInJakarta(),
): PublicPromo | null {
  if (!value || typeof value !== "object") return null;

  const promo = value as Record<string, unknown>;

  if (typeof promo.name !== "string" || !promo.name.trim()) return null;
  if (!isValidIsoDate(promo.start_at) || !isValidIsoDate(promo.end_at)) return null;
  if (promo.start_at > promo.end_at || promo.end_at < today) return null;
  if (promo.display_status !== "ongoing" && promo.display_status !== "upcoming") {
    return null;
  }

  const fallbackLabel =
    promo.display_status === "ongoing" ? "Sedang berlangsung" : "Segera hadir";

  return {
    name: promo.name.trim(),
    description:
      typeof promo.description === "string" && promo.description.trim()
        ? promo.description.trim()
        : null,
    discount_label:
      typeof promo.discount_label === "string" && promo.discount_label.trim()
        ? promo.discount_label.trim()
        : null,
    start_at: promo.start_at,
    end_at: promo.end_at,
    period_label: nonEmptyString(
      promo.period_label,
      formatPeriod(promo.start_at, promo.end_at),
    ),
    display_status: promo.display_status,
    display_status_label: nonEmptyString(promo.display_status_label, fallbackLabel),
  };
}

/**
 * Mengambil promo dari endpoint publik Laravel. Kegagalan API ditangani di sini
 * supaya section promo tidak pernah membuat beranda gagal render.
 */
export async function getPublicPromos(): Promise<PublicPromo[]> {
  const result = await laravelFetch<{ data?: unknown }>("/api/v1/promos");

  if (!result.ok || !result.data || !Array.isArray(result.data.data)) {
    return [];
  }

  const today = todayInJakarta();

  return result.data.data
    .map((item) => toPublicPromo(item, today))
    .filter((item): item is PublicPromo => item !== null);
}
