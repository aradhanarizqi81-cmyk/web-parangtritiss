"use client";

import { useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Field auth bersama untuk /login, /register, dan /staff/login.
 *
 * Semua input memakai tinggi minimum 44px dan token --auth-* supaya tampilan
 * panel terang konsisten. Id tetap dikendalikan halaman pemanggil karena
 * id/name field juga dipakai validasi dan pengujian.
 */
export const authInputClasses =
  "w-full min-h-11 min-w-0 rounded-[var(--auth-radius)] border border-[var(--auth-input-border)] bg-[var(--auth-input-bg)] px-3.5 py-2.5 text-base text-[var(--auth-title)] outline-none transition placeholder:text-[var(--auth-muted)] focus:border-[var(--auth-input-focus)] focus:ring-2 focus:ring-accent/25 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm";

type SharedFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "type"
> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelSuffix?: ReactNode;
};

type AuthFieldProps = SharedFieldProps & {
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
};

function describedBy(id: string, error?: string, hint?: string) {
  const ids: string[] = [];

  if (hint) {
    ids.push(`${id}-hint`);
  }

  if (error) {
    ids.push(`${id}-error`);
  }

  return ids.length > 0 ? ids.join(" ") : undefined;
}

function FieldLabel({
  htmlFor,
  label,
  labelSuffix,
}: {
  htmlFor: string;
  label: string;
  labelSuffix?: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[var(--auth-text)]"
    >
      {label}
      {labelSuffix ? (
        <span className="text-xs font-normal text-[var(--auth-muted)]">
          {labelSuffix}
        </span>
      ) : null}
    </label>
  );
}

function FieldHint({ id, hint }: { id: string; hint?: string }) {
  if (!hint) {
    return null;
  }

  return (
    <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-[var(--auth-muted)]">
      {hint}
    </p>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) {
    return null;
  }

  return (
    <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-[var(--auth-error)]">
      {error}
    </p>
  );
}

export function AuthField({
  id,
  label,
  error,
  hint,
  labelSuffix,
  className,
  ...props
}: AuthFieldProps) {
  return (
    <div>
      <FieldLabel htmlFor={id} label={label} labelSuffix={labelSuffix} />
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(authInputClasses, className)}
        {...props}
      />
      <FieldHint id={id} hint={hint} />
      <FieldError id={id} error={error} />
    </div>
  );
}

export function AuthPasswordField({
  id,
  label,
  error,
  hint,
  labelSuffix,
  className,
  ...props
}: SharedFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <FieldLabel htmlFor={id} label={label} labelSuffix={labelSuffix} />
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(authInputClasses, "pr-28", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-controls={id}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          className="absolute inset-y-0 right-0 my-1 mr-1 rounded-[var(--auth-radius)] px-3 text-xs font-semibold text-[var(--auth-link)] transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
        >
          {visible ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
      <FieldHint id={id} hint={hint} />
      <FieldError id={id} error={error} />
    </div>
  );
}
