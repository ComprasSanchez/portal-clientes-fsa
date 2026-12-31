"use client";

import { useCallback, useEffect, useState } from "react";
import type { PortalReceta, PortalRecetasResponse } from "@/types/portal-recetas";

/** Recetas de todos los pedidos de CORA del cliente. */
export function usePortalRecetas({ enabled = true }: { enabled?: boolean } = {}) {
  const [data, setData] = useState<PortalReceta[] | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (!enabled) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/portal/me/recetas?accountKind=CLIENTE", {
          cache: "no-store",
          signal,
        });
        if (!response.ok) throw new Error("No pudimos cargar tus recetas.");
        const payload = (await response.json()) as PortalRecetasResponse;
        setData(Array.isArray(payload?.items) ? payload.items : []);
      } catch (requestError) {
        if (signal?.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "No pudimos cargar tus recetas.",
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [enabled],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const refresh = useCallback(() => load(), [load]);

  return { data, loading, error, refresh };
}

/** Sube una receta a un pedido ya creado. */
export async function subirRecetaPedido(expedienteId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `/api/portal/me/expedientes/${encodeURIComponent(expedienteId)}/recetas`,
    { method: "POST", body: formData },
  );
  if (!response.ok) {
    throw new Error("No pudimos subir tu receta. Probá de nuevo en unos minutos.");
  }
}
