"use client";

import Breadcrumb from "@/components/molecules/breadcrumb/breadcrumb";
import { PeriodoFilter } from "@/components/molecules/socios/periodo-filter/periodo-filter";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import { hrefVentas } from "@/lib/portal-ventas-colaborador";
import type { PeriodoVentasState } from "@/lib/use-periodo-ventas";
import { SociosVentasBienvenida } from "./SociosVentasBienvenida";
import styles from "./SociosVentasEncabezado.module.scss";

const MODOS = [
  { value: "dia" as const, label: "Día" },
  { value: "mes" as const, label: "Mes" },
];

type SociosVentasEncabezadoProps = {
  /** Nombre de la sub-sección (ej. "Resumen"): último ítem del breadcrumb y título. */
  seccion: string;
  estado: PeriodoVentasState;
  disabled?: boolean;
};

/** Encabezado común de las sub-secciones de Ventas. */
export function SociosVentasEncabezado({ seccion, estado, disabled = false }: SociosVentasEncabezadoProps) {
  const { hoy, meses, periodo, clavePeriodo, modo, setModo, aplicar } = estado;
  return (
    <>
      <SociosVentasBienvenida />
      <header className={styles.pageHeader}>
        <Breadcrumb
          items={[
            { label: "Colaboradores" },
            { label: "Ventas", href: hrefVentas("colaboradores-ventas", periodo) },
            { label: seccion },
          ]}
        />
        <h1 className={styles.pageTitle}>{seccion}</h1>
      </header>

      <PeriodoFilter
        key={`${modo}|${clavePeriodo}`}
        modo={modo}
        valor={periodo.modo === modo ? periodo.valor : ""}
        valorInicial={modo === "dia" ? hoy : meses[0].value}
        meses={meses}
        minDia={`${meses[meses.length - 1].value}-01`}
        maxDia={hoy}
        disabled={disabled}
        onApply={(valor) => aplicar({ modo, valor })}
      >
        <SegmentedControl options={MODOS} value={modo} onChange={setModo} ariaLabel="Ver ventas por" />
      </PeriodoFilter>
    </>
  );
}
