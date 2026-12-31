"use client";

import { useCallback, useEffect, useState } from "react";
import { MERCADOPAGO_PAGO_ENABLED } from "@/lib/feature-flags";
import type { PortalPrecioProducto, PortalPreciosProductosResponse } from "@/types/portal-productos";

const MAXIMO = 100;

/** Precios de productos que ya conocemos por id; los que no se venden por web no vienen. */
export function usePreciosProductos(ids: string[]) {
  const [data, setData] = useState<PortalPrecioProducto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clave = MERCADOPAGO_PAGO_ENABLED
    ? [...new Set(ids)]
        .filter((id) => /^\d{1,15}$/.test(id))
        .slice(0, MAXIMO)
        .join(",")
    : "";

  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (!clave) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/portal/me/productos/precios?ids=${clave}`, {
          cache: "no-store",
          signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = (await response.json()) as PortalPreciosProductosResponse;
        if (!signal?.aborted) setData(Array.isArray(body?.data) ? body.data : []);
      } catch {
        if (!signal?.aborted) setError("No pudimos cargar los precios.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [clave],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const refresh = useCallback(() => load(), [load]);

  return { data, loading, error, refresh };
}
