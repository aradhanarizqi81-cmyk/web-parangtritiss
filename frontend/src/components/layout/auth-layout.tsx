"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AUTH_VISUALS } from "@/lib/auth/visuals";

/**
 * Kerangka bersama halaman auth (/login, /register, /staff/login).
 *
 * Desktop: video memenuhi layar dengan panel form 400px menempel di kanan.
 * Mobile: foto statis setinggi 176px sebagai header, panel solid selebar layar
 * di bawahnya. Video hanya dirender setelah matchMedia memastikan layar lebar
 * dan pengguna tidak meminta reduced-motion, jadi perangkat mobile tidak pernah
 * mengunduh berkas video.
 */
export default function AuthLayout({
  title,
  description,
  tagline,
  videoSrc = AUTH_VISUALS.videoSrc,
  poster = AUTH_VISUALS.poster,
  overlayClass = AUTH_VISUALS.overlayClass,
  backHref = "/",
  backLabel = "Beranda",
  children,
}: {
  title: string;
  description: string;
  tagline?: ReactNode;
  videoSrc?: string;
  poster?: string;
  overlayClass?: string;
  backHref?: string;
  backLabel?: string;
  children: ReactNode;
}) {
  const [canPlayVideo, setCanPlayVideo] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

    const sync = () => setCanPlayVideo(desktop.matches && motion.matches);

    sync();
    desktop.addEventListener("change", sync);
    motion.addEventListener("change", sync);

    return () => {
      desktop.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <section className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-[var(--auth-surface)] md:flex-row md:items-stretch">
      {/* Latar desktop: gambar selalu ada, video hanya saat diizinkan. */}
      <div aria-hidden="true" className="absolute inset-0 hidden md:block">
        <Image
          src={poster}
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 100vw, 1px"
          className="object-cover"
        />
        {canPlayVideo ? (
          <video
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${overlayClass}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-950/80 via-teal-950/25 to-transparent" />
      </div>

      {/* Header foto mobile; video tidak dirender di sini. */}
      <div className="relative h-44 w-full shrink-0 overflow-hidden md:hidden">
        <Image
          src={poster}
          alt=""
          fill
          priority
          sizes="(max-width: 767px) 100vw, 1px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-teal-950/55 via-teal-950/15 to-transparent" />
        <Link
          href={backHref}
          className="absolute left-4 top-4 inline-flex min-h-9 items-center gap-1.5 rounded-[var(--auth-radius)] px-2 text-sm font-medium text-white transition-colors hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <span aria-hidden="true">←</span>
          {backLabel}
        </Link>
      </div>

      {/* Tagline di area video, hanya desktop. */}
      {tagline ? (
        <div className="relative z-10 hidden flex-1 flex-col justify-end p-10 pb-12 md:flex lg:p-16">
          {tagline}
        </div>
      ) : null}

      {/* Panel form: kartu membulat, inset dari tepi video di desktop.
          Di mobile kartu menumpuk sedikit ke atas foto agar sudut atasnya
          terlihat; sudut bawah menyatu dengan akhir halaman. */}
      <div className="relative z-10 -mt-6 flex w-full flex-1 flex-col rounded-t-[var(--auth-card-radius)] bg-[var(--auth-surface)] px-5 pb-10 pt-6 md:mt-4 md:mb-4 md:mr-4 md:ml-auto md:min-h-[calc(100dvh-2rem)] md:w-[400px] md:flex-none md:rounded-[var(--auth-card-radius)] md:bg-[var(--auth-panel)] md:px-8 md:py-8">
        <Link
          href={backHref}
          className="hidden min-h-9 items-center gap-1.5 self-start rounded-[var(--auth-radius)] text-sm font-medium text-[var(--auth-muted)] transition-colors hover:text-[var(--auth-link)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25 md:inline-flex"
        >
          <span aria-hidden="true">←</span>
          {backLabel}
        </Link>

        <div className="mt-7 md:my-auto">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--auth-primary)] text-xs font-semibold text-[var(--auth-on-primary)]"
            >
              P
            </span>
            <p className="text-sm font-semibold tracking-tight text-[var(--auth-title)]">
              Pantai Parangtritis
            </p>
          </div>

          <h1 className="mt-5 text-2xl font-semibold leading-tight tracking-[-0.01em] text-[var(--auth-title)]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--auth-text)]">
            {description}
          </p>

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
