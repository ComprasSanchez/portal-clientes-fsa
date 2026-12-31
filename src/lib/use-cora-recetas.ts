"use client";

import { useMemo } from "react";
import { ultimaRecetaPorPedido } from "@/lib/cora-recetas";
import { RECETA_UPLOAD_ENABLED } from "@/lib/feature-flags";
import { subirRecetaPedido, usePortalRecetas } from "@/lib/use-portal-recetas";

/** La última receta de cada pedido; `subir` queda sin valor si no se puede ofrecer. */
export function useCoraRecetas() {
  const { data, refresh } = usePortalRecetas({ enabled: RECETA_UPLOAD_ENABLED });
  const porPedido = useMemo(() => (data ? ultimaRecetaPorPedido(data) : null), [data]);

  const subir = async (expedienteId: string, file: File) => {
    await subirRecetaPedido(expedienteId, file);
    await refresh();
  };

  return {
    recetaDe: (expedienteId: string) => porPedido?.get(expedienteId),
    subir: porPedido ? subir : undefined,
  };
}
