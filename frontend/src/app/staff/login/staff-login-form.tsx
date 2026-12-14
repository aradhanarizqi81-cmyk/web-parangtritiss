"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthField, AuthPasswordField } from "@/components/auth/auth-field";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { User, ValidationErrors } from "@/lib/api/types";
import { roleLabel, staffDestination } from "@/lib/auth/roles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Form masuk portal operasional.
 *
 * Role tidak pernah dikirim dari form: identitas diverifikasi backend lewat
 * `POST /api/auth/login`, dan tujuan pengalihan dihitung dari role pada
 * respons yang sudah terverifikasi itu. Tidak ada URL pengalihan yang diterima
 * dari pengguna, sehingga tidak ada open redirect.
 */
export default function StaffLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const emailError = errors.email?.[0];
  const passwordError = errors.password?.[0];

  function validate(): ValidationErrors {
    const found: ValidationErrors = {};
    const value = email.trim();

    if (value === "") {
      found.email = ["Email wajib diisi."];
    } else if (!EMAIL_PATTERN.test(value)) {
      found.email = ["Format email tidak valid."];
    }

    if (password === "") {
      found.password = ["Password wajib diisi."];
    }

    return found;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = validate();

    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError(null);
      return;
    }

    setPending(true);
    setErrors({});
    setFormError(null);

    try {
      const response = await apiRequest<{ data: User }>("/api/auth/login", {
        email: email.trim(),
        password,
      });

      const destination = staffDestination(response.data.role);

      if (!destination) {
        // Backend sudah membuat sesi sebelum role diketahui di sini. Cabut
        // dulu supaya akun wisatawan tidak tertinggal dalam keadaan setengah
        // masuk hanya karena mencoba lewat portal operasional.
        try {
          await apiRequest("/api/auth/logout", {});
        } catch {
          // Penolakan tetap ditampilkan walau pencabutan sesi gagal.
        }

        setFormError(
          `Akun ini terdaftar sebagai ${roleLabel(response.data.role)}, sehingga tidak dapat memakai portal operasional. Silakan masuk lewat portal wisatawan.`,
        );
        setPending(false);
        return;
      }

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
    <form onSubmit={onSubmit} method="post" noValidate>
      {formError ? (
        <div
          data-testid="staff-login-error"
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

      <div className="space-y-4">
        <AuthField
          id="email"
          name="email"
          type="email"
          inputMode="email"
          label="Email dinas"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
          placeholder="nama@email.com"
        />

        <AuthPasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={passwordError}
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
              Memeriksa kredensial...
            </>
          ) : (
            <>
              Masuk ke portal
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </div>

      <p className="mt-6 text-sm text-[var(--auth-muted)]">
        Anda wisatawan?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--auth-link)] underline-offset-4 hover:underline"
        >
          Masuk melalui portal wisatawan
        </Link>
      </p>
    </form>
  );
}
