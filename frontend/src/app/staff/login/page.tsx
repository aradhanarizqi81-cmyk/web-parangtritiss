import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/logout-button";
import { buttonClasses } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/guard";
import { roleLabel, staffDestination } from "@/lib/auth/roles";
import StaffLoginForm from "./staff-login-form";
import AuthLayout from "@/components/layout/auth-layout";
import AuthTagline from "@/components/auth/auth-tagline";

// Halaman ini membaca cookie sesi lalu memvalidasinya ke Laravel, jadi tidak
// boleh dirender saat build (pola yang sama dengan /profile).
export const instant = false;

export const metadata: Metadata = {
  title: "Portal Operasional | Pantai Parangtritis",
  description:
    "Pintu masuk khusus administrator, petugas loket, dan petugas gerbang Pantai Parangtritis.",
};

export default async function StaffLoginPage() {
  const user = await getCurrentUser();
  const destination = user ? staffDestination(user.role) : null;

  // Pegawai yang sudah masuk langsung diantar ke areanya. Tujuan ini hanya
  // berasal dari role yang diverifikasi backend, dan halaman tujuan tidak
  // pernah mengalihkan kembali ke sini, sehingga tidak ada lingkaran redirect.
  if (destination) {
    redirect(destination);
  }

  // Wisatawan yang masih masuk tidak dibiarkan mencoba kredensial lain di
  // portal operasional; tampilkan penolakan yang jelas beserta jalan keluar.
  if (user) {
    return (
      <div data-testid="staff-portal-denied">
        <AuthLayout
          title="Portal khusus pegawai"
          description="Portal operasional hanya untuk administrator, petugas loket, dan petugas gerbang."
        >
          <div className="space-y-4">
            <p className="inline-flex rounded-full border border-[var(--auth-error)] bg-[var(--auth-error-bg)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--auth-error)]">
              Akses ditolak
            </p>
            <p className="text-sm leading-6 text-[var(--auth-text)]">
              Akun{" "}
              <span className="font-semibold text-[var(--auth-title)]">
                {user.email}
              </span>{" "}
              terdaftar sebagai {roleLabel(user.role)}. Portal operasional hanya
              untuk administrator, petugas loket, dan petugas gerbang.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/profile" className={buttonClasses({ size: "md" })}>
                Buka area wisatawan
              </Link>
              <LogoutButton />
            </div>
          </div>
        </AuthLayout>
      </div>
    );
  }

  return (
    <AuthLayout
      title="Masuk petugas"
      description="Gunakan email dan password akun dinas Anda untuk melanjutkan ke portal operasional."
      tagline={
        <AuthTagline eyebrow="Akses pegawai">
          Kelola layanan
          <br />
          pantai <span className="font-semibold">dalam satu portal.</span>
        </AuthTagline>
      }
    >
      <StaffLoginForm />
    </AuthLayout>
  );
}
