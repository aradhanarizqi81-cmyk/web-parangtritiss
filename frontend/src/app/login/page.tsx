"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { User, ValidationErrors } from "@/lib/api/types";
import { staffDestination } from "@/lib/auth/roles";
import AuthLayout from "@/components/layout/auth-layout";
import AuthTagline from "@/components/auth/auth-tagline";
import { AuthField, AuthPasswordField } from "@/components/auth/auth-field";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setFormError(null);

    try {
      const response = await apiRequest<{ data: User }>("/api/auth/login", {
        email,
        password,
      });

      const destination = staffDestination(response.data.role) ?? "/profile";

      // Layout root dipertahankan saat navigasi klien, sehingga data user di
      // header masih dari sesi sebelum login. Muat ulang penuh menjamin navbar
      // langsung ter-render dengan cookie baru, tanpa refresh kedua yang berkedip.
      window.location.replace(destination);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors ?? {});
        setFormError(error.errors ? null : error.message);
      } else {
        setFormError("Terjadi kesalahan yang tidak terduga.");
      }

      setPending(false);
    }
  }

  return (
    <AuthLayout
      title="Masuk akun"
      description="Masuk untuk melanjutkan pengelolaan kunjungan wisata."
      tagline={
        <AuthTagline eyebrow="Bantul, Yogyakarta">
          Temukan
          <br />
          ketenangan di <span className="font-semibold">tepi selatan.</span>
        </AuthTagline>
      }
    >
      {formError ? (
        <div
          role="alert"
          aria-live="polite"
          className="mb-5 flex gap-3 rounded-[var(--auth-radius)] border border-[var(--auth-error)] bg-[var(--auth-error-bg)] px-3.5 py-3 text-sm leading-6 text-[var(--auth-error)]"
        >
          <span aria-hidden="true" className="font-semibold">
            !
          </span>
          <p>{formError}</p>
        </div>
      ) : null}

      <form onSubmit={onSubmit} method="post" className="space-y-4" noValidate>
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Alamat email"
          autoComplete="email"
          required
          autoFocus={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email?.[0]}
          placeholder="nama@email.com"
        />

        <AuthPasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password?.[0]}
          placeholder="Masukkan password"
        />

        <button
          type="submit"
          disabled={pending}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--auth-radius)] bg-[var(--auth-primary)] px-5 text-sm font-semibold text-[var(--auth-on-primary)] transition-colors hover:bg-[var(--auth-primary-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
              Memproses...
            </>
          ) : (
            <>
              Masuk ke akun
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-sm text-[var(--auth-muted)]">
        Belum terdaftar?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--auth-link)] underline-offset-4 hover:underline"
        >
          Daftar
        </Link>
      </p>

      <p className="mt-4 border-t border-[var(--auth-input-border)] pt-4 text-xs leading-5 text-[var(--auth-muted)]">
        Pegawai Parangtritis?{" "}
        <Link
          href="/staff/login"
          className="font-semibold text-[var(--auth-link)] underline-offset-4 hover:underline"
        >
          Masuk lewat portal operasional
        </Link>
      </p>
    </AuthLayout>
  );
}
