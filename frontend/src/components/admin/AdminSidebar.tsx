"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import LogoutButton from "@/components/logout-button";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/laporan/kunjungan", label: "Kunjungan" },
  { href: "/admin/laporan/transaksi", label: "Transaksi" },
  { href: "/admin/laporan/kendaraan", label: "Kendaraan" },
  { href: "/admin/promos", label: "Promo" },
  { href: "/admin/laporan/identitas", label: "Identitas" },
];

export const ADMIN_DRAWER_ID = "admin-sidebar-drawer";

/*
 * Ikon ditulis sebagai JSX, bukan string HTML. Versi sebelumnya memakai
 * `dangerouslySetInnerHTML` dengan atribut camelCase (`strokeLinecap`), yang
 * di HTML mentah tidak dikenali sehingga ujung garis ikon tidak terbulat.
 */
const ICONS: Record<string, ReactNode> = {
  Dashboard: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
      <path d="M14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5z" />
      <path d="M4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4z" />
      <path d="M14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
    </svg>
  ),
  Kunjungan: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Transaksi: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14l6-6M9.5 8.5h.01M14.5 13.5h.01" />
      <path d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14l-3-2-2 2-2-2-2 2-2-2-3 2V5z" />
    </svg>
  ),
  Kendaraan: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
      <path d="M3 17V7a1 1 0 011-1h8a1 1 0 011 1v10M3 17h2m12 0h2m-2 0V9a1 1 0 011-1h2.6a1 1 0 01.7.3l3.4 3.4a1 1 0 01.3.7V17h-2" />
    </svg>
  ),
  Promo: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 7h.01M3 7a4 4 0 014-4h5a2 2 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7z" />
    </svg>
  ),
  Identitas: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  pathname,
  onNavigate,
  onDismiss,
  dismissRef,
}: {
  pathname: string;
  onNavigate?: () => void;
  onDismiss?: () => void;
  dismissRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-3 border-b border-white/10 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/60">
            Parangtritis
          </p>
          <p className="mt-1 text-base font-semibold text-white">
            Dasbor Admin
          </p>
        </div>

        {onDismiss ? (
          <button
            ref={dismissRef}
            type="button"
            onClick={onDismiss}
            aria-label="Tutup menu dasbor"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-white/20 text-white transition-colors hover:bg-white/10"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Navigasi dasbor"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3"
      >
        {LINKS.map((link) => {
          const active = isActive(pathname, link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-ivory text-ocean"
                  : "text-sand/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span aria-hidden="true" className="shrink-0">
                {ICONS[link.label]}
              </span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <LogoutButton variant="portal" className="w-full justify-center" />
      </div>
    </>
  );
}

/**
 * Sidebar dasbor. Di layar >= 1024px tampil tetap di kiri; di bawahnya
 * menjadi laci yang dibuka dari tombol di bilah atas `AdminShell`.
 *
 * `onClose` dipakai saat tautan diklik (navigasi sudah memindahkan halaman),
 * sedangkan `onDismiss` dipakai untuk backdrop/tombol tutup/Escape dan
 * mengembalikan fokus ke tombol pemicu.
 */
export default function AdminSidebar({
  open,
  onClose,
  onDismiss,
}: {
  open: boolean;
  onClose: () => void;
  onDismiss: () => void;
}) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDivElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);

  // Fokus masuk ke panel saat laci dibuka.
  useEffect(() => {
    if (open) dismissRef.current?.focus();
  }, [open]);

  // Escape menutup laci dan mengembalikan fokus ke tombol pemicu.
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onDismiss();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onDismiss]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-ocean-950 text-sand lg:flex">
        <SidebarContent pathname={pathname} />
      </aside>

      {open && typeof document !== "undefined"
        ? createPortal(
            <>
              <div
                className="fixed inset-0 z-[60] bg-ocean-950/45 lg:hidden"
                aria-hidden="true"
                onClick={onDismiss}
              />

              <div
                id={ADMIN_DRAWER_ID}
                ref={drawerRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label="Menu dasbor"
                className="fixed inset-y-0 left-0 z-[70] flex w-72 max-w-[85vw] flex-col bg-ocean-950 text-sand shadow-2xl outline-none lg:hidden"
              >
                <SidebarContent
                  pathname={pathname}
                  onNavigate={onClose}
                  onDismiss={onDismiss}
                  dismissRef={dismissRef}
                />
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
