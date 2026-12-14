"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { User, ValidationErrors } from "@/lib/api/types";
import AuthLayout from "@/components/layout/auth-layout";
import AuthTagline from "@/components/auth/auth-tagline";
import { AuthField, AuthPasswordField } from "@/components/auth/auth-field";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setFormError(null);

    const payload: Record<string, string> = {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    };

    if (phone.trim() !== "") {
      payload.phone = phone.trim();
    }

    try {
      await apiRequest<{ data: User }>("/api/auth/register", payload);

      // Sama seperti login: layout root tidak di-refetch pada navigasi klien,
      // jadi muat ulang penuh diperlukan agar header memakai sesi baru.
      window.location.replace("/profile");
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
      title="Buat akun wisatawan"
      description="Daftarkan akun untuk memulai pendaftaran kunjungan dan mengelola informasi perjalananmu."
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

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <AuthField
          id="name"
          name="name"
          type="text"
          label="Nama lengkap"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name?.[0]}
          placeholder="Nama sesuai identitas"
        />

        <AuthField
          id="email"
          name="email"
          type="email"
          label="Alamat email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email?.[0]}
          placeholder="nama@email.com"
        />

        <AuthField
          id="phone"
          name="phone"
          type="tel"
          label="Nomor telepon"
          labelSuffix="(opsional)"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          error={errors.phone?.[0]}
          placeholder="Contoh: 08xxxxxxxxxx"
        />

        <AuthPasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password?.[0]}
          hint="Gunakan password yang kuat dan tidak mudah ditebak."
          placeholder="Minimal 8 karakter"
        />

        <AuthPasswordField
          id="password_confirmation"
          name="password_confirmation"
          label="Konfirmasi password"
          autoComplete="new-password"
          required
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
          error={errors.password_confirmation?.[0]}
          placeholder="Masukkan ulang password"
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
              Buat akun
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-sm text-[var(--auth-muted)]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--auth-link)] underline-offset-4 hover:underline"
        >
          Masuk
        </Link>
      </p>

      <p className="mt-4 border-t border-[var(--auth-input-border)] pt-4 text-xs leading-5 text-[var(--auth-muted)]">
        Dengan membuat akun, kamu dapat mengakses layanan pendaftaran kunjungan
        wisatawan.
      </p>
    </AuthLayout>
  );
}
