"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import AdminSidebar, { ADMIN_DRAWER_ID } from "./AdminSidebar";

/**
 * Kerangka area dasbor: sidebar tetap di desktop, laci di mobile, dan bilah
 * atas tipis yang menjadi satu-satunya jalan membuka menu di layar kecil.
 *
 * Header publik sengaja tidak dirender di sini (lihat `isChromelessPath`),
 * jadi tanpa bilah ini pengguna mobile tidak punya tombol apa pun untuk
 * membuka sidebar.
 */
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  const dismiss = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Laci tidak boleh tertinggal terbuka setelah pindah halaman.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  // Kunci gulir latar selama laci terbuka, dan tutup saat layar melebar ke
  // desktop agar tidak ada dua sidebar yang tampil bersamaan.
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const desktop = window.matchMedia("(min-width: 1024px)");
    function onChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    desktop.addEventListener("change", onChange);

    return () => {
      document.body.style.overflow = previous;
      desktop.removeEventListener("change", onChange);
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-app">
      <AdminSidebar open={open} onClose={close} onDismiss={dismiss} />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3 px-4 py-2">
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls={ADMIN_DRAWER_ID}
              aria-label={open ? "Tutup menu dasbor" : "Buka menu dasbor"}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-line text-ocean transition-colors hover:bg-surface-soft"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {open ? (
                  <>
                    <path d="M6 6l12 12" />
                    <path d="M18 6L6 18" />
                  </>
                ) : (
                  <>
                    <path d="M4 7h16" />
                    <path d="M4 12h16" />
                    <path d="M4 17h16" />
                  </>
                )}
              </svg>
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                Dasbor Admin
              </p>
              <p className="truncate text-xs text-muted">
                Pantai Parangtritis
              </p>
            </div>
          </div>
        </header>

        <section
          aria-label="Konten dasbor"
          className="px-4 py-6 sm:px-8 lg:px-10 lg:py-8"
        >
          {children}
        </section>
      </div>
    </div>
  );
}
