"use client";

import { useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import { DonaIndicador } from "@/components/molecules/socios/dona-indicador/dona-indicador";
import { MetasColaborador } from "@/components/molecules/socios/metas-colaborador/metas-colaborador";
import { PeriodoFilter } from "@/components/molecules/socios/periodo-filter/periodo-filter";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import { ColaboradorVentasSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import {
  donasPrincipales,
  donasSecundarias,
  hoyCordoba,
  metasDeResumen,
  tituloMetas,
  ultimosMeses,
  type DonaVentas,
  type ModoPeriodo,
  type PeriodoVentas,
} from "@/lib/portal-ventas-colaborador";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { usePortalVentasColaborador } from "@/lib/use-portal-ventas-colaborador";
import styles from "./SociosColaboradorVentasView.module.scss";

const MODOS = [
  { value: "dia" as const, label: "Día" },
  { value: "mes" as const, label: "Mes" },
];

const renderDona = (dona: DonaVentas, size: "md" | "lg") => (
  <DonaIndicador
    key={dona.id}
    size={size}
    titulo={dona.titulo}
    porcentaje={dona.porcentaje}
    principal={dona.principal}
    secundario={dona.secundario}
    disabled={dona.deshabilitada}
    detalle={dona.detalle}
  />
);

export function SociosColaboradorVentasView() {
  const hoy = useMemo(() => hoyCordoba(), []);
  const meses = useMemo(() => ultimosMeses(hoy), [hoy]);
  const [periodo, setPeriodo] = useState<PeriodoVentas>({
    modo: "mes",
    valor: hoy.slice(0, 7),
  });
  // Pestaña elegida; el período cambia recién al tocar "Filtrar".
  const [modo, setModo] = useState<ModoPeriodo>("mes");
  // El perfil ya está cargado en el contexto; se espera para no pedir dos veces.
  const { perfil, isLoading: isPerfilLoading } = usePortalPerfilContext();
  const { ventas, isLoading, error } = usePortalVentasColaborador({
    periodo,
    sucursal: perfil?.sucursalFavorita ?? undefined,
    enabled: !isPerfilLoading,
  });


  const metas = ventas ? metasDeResumen(ventas, periodo) : [];

  return (
    <div className={styles.view}>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Mis ventas</h1>
      </header>

      <PeriodoFilter
        key={`${modo}|${periodo.modo}|${periodo.valor}`}
        modo={modo}
        valor={periodo.modo === modo ? periodo.valor : ""}
        valorInicial={modo === "dia" ? hoy : meses[0].value}
        meses={meses}
        minDia={`${meses[meses.length - 1].value}-01`}
        maxDia={hoy}
        disabled={isLoading}
        onApply={(valor) => setPeriodo({ modo, valor })}
      >
        <SegmentedControl
          options={MODOS}
          value={modo}
          onChange={setModo}
          ariaLabel="Ver ventas por"
        />
      </PeriodoFilter>

      {(isLoading || isPerfilLoading) && !ventas ? (
        <ColaboradorVentasSkeleton />
      ) : error ? (
        <Alert icon={<CircleAlert size={18} />}>{error}</Alert>
      ) : ventas ? (
        <div
          className={`${styles.content} ${isLoading ? styles.refreshing : ""}`}
        >
          <section className={styles.donasPrincipales} aria-label="Indicadores principales">
            {donasPrincipales(ventas, periodo).map((dona) => renderDona(dona, "lg"))}
          </section>
          <section className={styles.donasSecundarias} aria-label="Más indicadores">
            {donasSecundarias(ventas, periodo).map((dona) => renderDona(dona, "md"))}
          </section>
          {metas.length > 0 ? <MetasColaborador titulo={tituloMetas(periodo)} metas={metas} /> : null}
        </div>
      ) : null}
    </div>
  );
}
