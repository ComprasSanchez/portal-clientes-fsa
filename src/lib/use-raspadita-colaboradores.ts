"use client";

import { useCallback, useEffect, useState } from "react";
import { obtenerRaspadita, rasparTarjeta } from "@/lib/raspadita-colaboradores";
import type { MiRaspadita } from "@/types/portal-raspadita";

// Se puede habilitar antes de lo previsto: con la página abierta, se consulta cada tanto.
const ESPERA_MAXIMA_MS = 5 * 60_000;

export type UseRaspaditaColaboradores = {
  raspadita: MiRaspadita | null;
  /** Está en el listado: ve la sección. Ante un error, no. */
  participa: boolean;
  isLoading: boolean;
  /** Pide el premio; lanza RaspaditaError si no se puede. */
  raspar: () => Promise<MiRaspadita>;
};

/** "Sorteo fin de año". Quién participa lo decide el servidor (listado por DNI). */
export function useRaspaditaColaboradores(): UseRaspaditaColaboradores {
  const [raspadita, setRaspadita] = useState<MiRaspadita | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reintentos, setReintentos] = useState(0);

  useEffect(() => {
    let cancelado = false;
    obtenerRaspadita()
      .then((r) => !cancelado && setRaspadita(r))
      .catch(() => undefined)
      .finally(() => !cancelado && setIsLoading(false));
    return () => {
      cancelado = true;
    };
  }, [reintentos]);

  // Con la página abierta, se habilita sola a la hora indicada (y reintenta si el reloj del equipo adelanta).
  useEffect(() => {
    if (raspadita?.estado !== "PROXIMA") return;
    const falta = Date.parse(raspadita.desde) - Date.now();
    const id = window.setTimeout(
      () => setReintentos((n) => n + 1),
      Math.min(Math.max(falta + 1_000, 15_000), ESPERA_MAXIMA_MS),
    );
    return () => window.clearTimeout(id);
  }, [raspadita]);

  const raspar = useCallback(async () => {
    const nueva = await rasparTarjeta();
    setRaspadita(nueva);
    return nueva;
  }, []);

  return {
    raspadita,
    participa: raspadita !== null && raspadita.estado !== "NO_PARTICIPA",
    isLoading,
    raspar,
  };
}
