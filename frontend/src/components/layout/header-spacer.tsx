"use client";

import { usePathname } from "next/navigation";
import { isChromelessPath } from "@/lib/layout/paths";

/**
 * Ruang in-flow pengganti header fixed. Dipisah dari SiteHeader agar bisa
 * dirender langsung (tanpa menunggu data user) dan mengikuti pathname di
 * client, sehingga tinggi halaman tidak melompat saat header selesai dimuat.
 *
 * Tinggi mengikuti navbar sebenarnya: mobile 12 + 56 = 68px,
 * desktop 16 + 64 = 80px.
 */
export default function HeaderSpacer() {
  const pathname = usePathname();

  if (!pathname || isChromelessPath(pathname)) return null;
  if (pathname === "/") return null;

  return <div aria-hidden="true" className="h-[68px] shrink-0 md:h-20" />;
}
