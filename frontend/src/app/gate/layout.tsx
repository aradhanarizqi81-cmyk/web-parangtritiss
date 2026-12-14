import type { ReactNode } from "react";
import SiteHeader from "@/components/site-header";
import LogoutButton from "@/components/logout-button";

// Header situs memakai cookie sesi, jadi layout ini mengikuti pola dinamis
// yang sama dengan halaman di dalamnya.
export const instant = false;

export default function GateLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-app">
      <SiteHeader />
      <div className="border-b border-line bg-surface/80 print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-muted">Portal Gerbang</p>
          <LogoutButton />
        </div>
      </div>
      {children}
    </div>
  );
}
