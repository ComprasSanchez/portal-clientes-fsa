"use client";

import { useCallback, useEffect, useState } from "react";
import { mensajeErrorCalendario } from "@/lib/fin-de-anio";
import { obtenerMisFotos, type FotoPapaNoel } from "@/lib/fotos-papa-noel";

/** Mis fotos con Papá Noel. Se piden cada vez que se abre la vista (los links vencen). */
export function usePortalFotosPapaNoel() {
  const [data, setData] = useState<FotoPapaNoel[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const { fotos } = await obtenerMisFotos();
      setData(fotos);
    } catch (e) {
      setError(e instanceof Error ? e.message : mensajeErrorCalendario(null));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
