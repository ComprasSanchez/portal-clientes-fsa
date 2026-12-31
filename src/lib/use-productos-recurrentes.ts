"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  PortalProductoRecurrente,
  PortalProductosRecurrentesResponse,
} from "@/types/portal-productos";

/** Los productos que el cliente compra siempre. */
export function useProductosRecurrentes() {
  const [data, setData] = useState<PortalProductoRecurrente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/portal/me/productos-recurrentes", {
        cache: "no-store",
        signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = (await response.json()) as PortalProductosRecurrentesResponse;
      setData(Array.isArray(body?.data) ? body.data : []);
    } catch {
      if (!signal?.aborted) setError("No pudimos cargar tus productos de siempre.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const refresh = useCallback(() => load(), [load]);

  return { data, loading, error, refresh };
}
