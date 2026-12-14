"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/card";

type LevelKey = "sepi" | "lumayan_ramai" | "sangat_ramai" | "unknown";
type CrowdPayload = {
  level?: string;
  label?: string | { label?: string; icon?: string; color?: string };
  persen?: number | string | null;
};

const LEVEL_STYLES: Record<
  LevelKey,
  { bg: string; icon: string; fallbackLabel: string }
> = {
  sepi: { bg: "#15803d", icon: "✓", fallbackLabel: "Sepi" },
  lumayan_ramai: { bg: "#b45309", icon: "!", fallbackLabel: "Lumayan Ramai" },
  sangat_ramai: { bg: "#b91c1c", icon: "▲", fallbackLabel: "Sangat Ramai" },
  unknown: { bg: "#475569", icon: "–", fallbackLabel: "Belum ada data" },
};

function normalizeLabel(raw: CrowdPayload["label"], fallback: string): string {
  if (typeof raw === "string") return raw;
  return raw?.label ?? fallback;
}

function normalizeLevel(raw: string | undefined): LevelKey {
  const key = (raw ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (key === "sepi") return "sepi";
  if (key === "lumayan_ramai" || key === "sedang") return "lumayan_ramai";
  if (key === "sangat_ramai" || key === "ramai") return "sangat_ramai";
  return "unknown";
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function CrowdStatusCard() {
  const [crowd, setCrowd] = useState<CrowdPayload | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const url = `${API_BASE}/api/v1/crowd-status`;

    async function load() {
      let res: Response;
      try {
        res = await fetch(url, {
          headers: { Accept: "application/json" },
          credentials: "include",
        });
      } catch (networkError) {
        console.error("[CrowdStatusCard] Gagal terhubung ke API (jaringan/CORS)", {
          url,
          error: networkError,
        });
        if (!cancelled) setErrorMessage("Tidak dapat terhubung ke server API (jaringan/CORS)");
        return;
      }

      if (!res.ok) {
        console.error("[CrowdStatusCard] Respons HTTP gagal", {
          url,
          status: res.status,
          statusText: res.statusText,
        });
        if (!cancelled) {
          setErrorMessage(`Server API mengembalikan HTTP ${res.status} ${res.statusText}`.trim());
        }
        return;
      }

      try {
        const json = await res.json();
        if (!cancelled) {
          setCrowd((json?.data ?? json) as CrowdPayload);
          setErrorMessage(null);
        }
      } catch (parseError) {
        console.error("[CrowdStatusCard] Gagal mengurai JSON", {
          url,
          status: res.status,
          error: parseError,
        });
        if (!cancelled) setErrorMessage("Respons API bukan JSON yang valid");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const level: LevelKey = crowd ? normalizeLevel(crowd.level) : "unknown";
  const style = LEVEL_STYLES[level];
  const label = errorMessage
    ? errorMessage
    : crowd
      ? normalizeLabel(crowd.label, style.fallbackLabel)
      : "Memuat…";
  const persen =
    crowd?.persen !== undefined && crowd?.persen !== null
      ? `${crowd.persen}% penuh`
      : null;

  return (
    <Card className="p-5 sm:p-6 border border-line">
      <div className="flex items-start gap-3">
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 text-xl font-bold text-white"
          style={{ backgroundColor: style.bg }}
          aria-hidden="true"
        >
          {style.icon}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-foreground">
            Status Keramaian
          </p>
          <p className="text-sm font-medium text-foreground">{label}</p>
          {persen && <p className="text-xs text-muted">{persen}</p>}
        </div>
      </div>
    </Card>
  );
}