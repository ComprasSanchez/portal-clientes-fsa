"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  const router = useRouter();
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
  const aplicar = (nuevo: PeriodoVentas) =>
    router.replace(hrefVentas(view, nuevo), { scroll: false });

  return { hoy, meses, periodo, clavePeriodo, modo, setModo, aplicar };
}

export type PeriodoVentasState = ReturnType<typeof usePeriodoVentas>;
