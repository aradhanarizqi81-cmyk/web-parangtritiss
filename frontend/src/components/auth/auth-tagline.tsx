import type { ReactNode } from "react";

/**
 * Blok tagline yang tampil di area video pada desktop.
 *
 * Hanya dirender kalau halaman mengirim prop `tagline` ke AuthLayout, dan
 * disembunyikan di layar kecil supaya header foto mobile tetap ringkas.
 */
export default function AuthTagline({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <div className="max-w-md text-white">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sand">
        {eyebrow}
      </p>
      <p className="mt-4 font-raleway text-[40px] font-light leading-[1.12] lg:text-[56px]">
        {children}
      </p>
    </div>
  );
}
