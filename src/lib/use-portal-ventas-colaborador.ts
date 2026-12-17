"use client";

import { useCallback, useEffect, useState } from "react";
import type { PeriodoVentas } from "@/lib/portal-ventas-colaborador";
import type { PortalResumenColaboradorResponse } from "@/types/portal-colaborador";

type UsePortalVentasColaboradorOptions = {
  enabled?: boolean;
  /** Día (YYYY-MM-DD) o mes (YYYY-MM). Sin período, el servidor devuelve el mes en curso. */
  periodo?: PeriodoVentas;
  /** cod_sucursal de la sucursal favorita del perfil. */
  sucursal?: string;
};

export type UsePortalVentasColaboradorResult = {
  ventas: PortalResumenColaboradorResponse | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const GENERIC_ERROR =
  "No pudimos cargar tus ventas ahora mismo. Intentá nuevamente en unos minutos.";
const RANGE_ERROR =
  "Revisá la fecha elegida e intentá nuevamente.";
const FORBIDDEN_ERROR = "Esta sección está disponible solo para colaboradores.";
const OPERADOR_ERROR =
  "No encontramos ventas asociadas a tu legajo. Si creés que es un error, consultá con RRHH.";

export const usePortalVentasColaborador = ({
  enabled = true,
  periodo,
  sucursal,
}: UsePortalVentasColaboradorOptions = {}): UsePortalVentasColaboradorResult => {
  // Primitivos para que un objeto nuevo con el mismo período no vuelva a pedir.
  const modo = periodo?.modo;
  const fecha = periodo?.valor;
  const [ventas, setVentas] = useState<PortalResumenColaboradorResponse | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const loadVentas = useCallback(
    async (signal?: AbortSignal) => {
      if (!enabled) {
        setVentas(null);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (modo && fecha) {
          params.set("periodo", modo);
          params.set("fecha", fecha);
        }
        if (sucursal) params.set("sucursal", sucursal);
        const query = params.toString();

        const response = await fetch(
          `/api/portal/me/colaborador/resumen${query ? `?${query}` : ""}`,
          { cache: "no-store", signal },
        );

        if (response.status === 401) {
          setVentas(null);
          return;
        }

        if (response.status === 403) {
          setVentas(null);
          setError(FORBIDDEN_ERROR);
          return;
        }

        // 404: sin legajo o sin operador · 409: el legajo tiene más de un operador.
        if (response.status === 404 || response.status === 409) {
          setVentas(null);
          setError(OPERADOR_ERROR);
          return;
        }

        if (response.status === 400) {
          setVentas(null);
          setError(RANGE_ERROR);
          return;
        }

        if (!response.ok) {
          throw new Error(GENERIC_ERROR);
        }

        setVentas((await response.json()) as PortalResumenColaboradorResponse);
      } catch {
        if (signal?.aborted) return;
        setError(GENERIC_ERROR);
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [enabled, modo, fecha, sucursal],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadVentas(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadVentas]);

  return {
    ventas,
    isLoading,
    error,
    refresh: async () => {
      await loadVentas();
    },
  };
};
