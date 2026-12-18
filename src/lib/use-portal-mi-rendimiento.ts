"use client";

import type { PeriodoVentas } from "@/lib/portal-ventas-colaborador";
import { useVentasColaborador } from "@/lib/use-ventas-colaborador";
import type { PortalMiRendimientoResponse } from "@/types/portal-colaborador";

type UsePortalMiRendimientoOptions = {
  enabled?: boolean;
  periodo?: PeriodoVentas;
  sucursal?: string;
};

const GENERIC_ERROR =
  "No pudimos cargar cómo te fue ahora mismo. Intentá nuevamente en unos minutos.";

/** Cómo te fue (GET /mi-rendimiento). */
export const usePortalMiRendimiento = (options: UsePortalMiRendimientoOptions = {}) => {
  const { data, isLoading, error, refresh } = useVentasColaborador<PortalMiRendimientoResponse>(
    "mi-rendimiento",
    GENERIC_ERROR,
    options,
  );
  return { data, loading: isLoading, error, refresh };
};
