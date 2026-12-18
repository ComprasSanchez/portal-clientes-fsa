"use client";

import type { PeriodoVentas } from "@/lib/portal-ventas-colaborador";
import { useVentasColaborador } from "@/lib/use-ventas-colaborador";
import type { PortalResumenColaboradorResponse } from "@/types/portal-colaborador";

type UsePortalVentasColaboradorOptions = {
  enabled?: boolean;
  periodo?: PeriodoVentas;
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

/** Resumen de Ventas (GET /resumen). */
export const usePortalVentasColaborador = (
  options: UsePortalVentasColaboradorOptions = {},
): UsePortalVentasColaboradorResult => {
  const { data, isLoading, error, refresh } = useVentasColaborador<PortalResumenColaboradorResponse>(
    "resumen",
    GENERIC_ERROR,
    options,
  );
  return { ventas: data, isLoading, error, refresh };
};
