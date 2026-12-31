"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchPedidoMensual } from "@/lib/portal-ciclos";
import type { PedidoMensual } from "@/types/portal-pedido-mensual";

/** Productos y entrega del pedido del mes. */
export function useCoraPedidoMensual(cicloId: string) {
  const [data, setData] = useState<PedidoMensual | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const pedido = await fetchPedidoMensual(cicloId);
        if (signal?.aborted) return;
        setData(pedido);
        setError(null);
      } catch (requestError) {
        if (!signal?.aborted) setError(requestError);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [cicloId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const refresh = useCallback(() => load(), [load]);

  return { data, loading, error, refresh };
}
