"use client";

import type { PeriodoVentas } from "@/lib/portal-ventas-colaborador";
import { useVentasColaborador } from "@/lib/use-ventas-colaborador";
import type { PortalRankingResponse } from "@/types/portal-colaborador";

type UsePortalRankingEmpresaOptions = {
  enabled?: boolean;
  periodo?: PeriodoVentas;
  sucursal?: string;
};

const GENERIC_ERROR =
  "No pudimos cargar el ranking ahora mismo. Intentá nuevamente en unos minutos.";

/** Ranking de la empresa (GET /ranking). */
export const usePortalRankingEmpresa = (options: UsePortalRankingEmpresaOptions = {}) => {
  const { data, isLoading, error, refresh } = useVentasColaborador<PortalRankingResponse>(
    "ranking",
    GENERIC_ERROR,
    options,
  );
  return { data, loading: isLoading, error, refresh };
};
