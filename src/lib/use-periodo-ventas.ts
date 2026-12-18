"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  hoyCordoba,
  hrefVentas,
  periodoDeParams,
  ultimosMeses,
  type ModoPeriodo,
  type PeriodoVentas,
} from "@/lib/portal-ventas-colaborador";
import type { SociosView } from "@/types/socios";

/** Período de una sub-sección de Ventas: vive en la URL y se comparte entre sub-secciones. */
export function usePeriodoVentas(view: SociosView) {
  const hoy = useMemo(() => hoyCordoba(), []);
  const meses = useMemo(() => ultimosMeses(hoy), [hoy]);
  const searchParams = useSearchParams();
  const periodo = useMemo(() => periodoDeParams(searchParams, hoy), [searchParams, hoy]);
  const clavePeriodo = `${periodo.modo}|${periodo.valor}`;
  // Pestaña elegida; el período cambia recién al tocar "Filtrar".
  const [modo, setModo] = useState<ModoPeriodo>(periodo.modo);
  const [clavePrevia, setClavePrevia] = useState(clavePeriodo);
  if (clavePeriodo !== clavePrevia) {
    setClavePrevia(clavePeriodo);
    setModo(periodo.modo);
  }
  // Cambio solo de la URL, sin ir al servidor: Next sincroniza `useSearchParams` con el history nativo.
  const aplicar = (nuevo: PeriodoVentas) => window.history.replaceState(null, "", hrefVentas(view, nuevo));

  return { hoy, meses, periodo, clavePeriodo, modo, setModo, aplicar };
}

export type PeriodoVentasState = ReturnType<typeof usePeriodoVentas>;
