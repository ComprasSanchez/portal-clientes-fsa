"use client";

import { useCallback, useEffect, useState } from "react";
import { pedirResumenQr } from "@/lib/marketing-qr";
import type { ResumenQr } from "@/types/marketing";

// Escaneos de QR y cuentas nuevas del período elegido.
export function usePortalMarketingQr(desde: string, hasta: string) {
  const [data, setData] = useState<ResumenQr | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const resumen = await pedirResumenQr(desde, hasta, signal);
        if (!signal?.aborted) setData(resumen);
      } catch (e) {
        if (signal?.aborted) return;
        setData(null);
        setError(e instanceof Error ? e.message : "No pudimos traer los números.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [desde, hasta],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { data, loading, error, refresh: () => load() };
}
