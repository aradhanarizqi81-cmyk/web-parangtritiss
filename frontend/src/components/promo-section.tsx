import { getPublicPromos, type PublicPromo } from "@/lib/promos";

/**
 * Kartu promo ringkas untuk hero beranda.
 *
 * Backend sudah mengurutkan promo aktif lebih dulu, lalu yang segera hadir,
 * jadi cukup menampilkan item pertama. Detail panjang tidak ditampilkan di
 * sini agar kartu tetap kecil dan tidak mendesak tombol "Jelajahi".
 */
function HeroPromoCard({ promo }: { promo: PublicPromo }) {
  const isUpcoming = promo.display_status === "upcoming";

  return (
    <div className="flex min-h-[56px] max-w-[280px] items-center border border-white/25 bg-teal-900/70 px-3 py-2 text-white">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex px-1.5 py-0.5 text-[10px] font-medium tracking-[0.04em] ${
              isUpcoming ? "bg-teal-100 text-teal-900" : "bg-white/15 text-white"
            }`}
          >
            {promo.display_status_label}
          </span>
          {promo.discount_label ? (
            <span className="text-[11px] font-bold text-teal-100">
              {promo.discount_label}
            </span>
          ) : null}
        </div>
        <p className="mt-1 truncate text-[12px] font-medium leading-snug">
          {promo.name}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-white/70">
          {promo.period_label}
        </p>
      </div>
    </div>
  );
}

/**
 * Section promo wisatawan. Dibuat sebagai server component agar request ke
 * Laravel terjadi di server dan tidak memerlukan token maupun CORS browser.
 */
export async function PromoSection() {
  const promos = await getPublicPromos();
  const promo = promos[0];

  if (!promo) {
    return null;
  }

  return <HeroPromoCard promo={promo} />;
}

/** Placeholder dengan ukuran yang sama dengan kartu promo kompak. */
export function PromoSectionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[56px] max-w-[280px] items-center border border-white/25 bg-teal-900/70 px-3 py-2"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <div className="h-4 w-20 bg-white/20" />
          <div className="h-3 w-16 bg-white/15" />
        </div>
        <div className="mt-2 h-3 w-40 max-w-full bg-white/15" />
        <div className="mt-1 h-2 w-28 max-w-full bg-white/10" />
      </div>
    </div>
  );
}
