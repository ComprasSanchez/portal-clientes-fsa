"use client";

import { useState } from "react";
import { CircleAlert, Rocket } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import Card from "@/components/atoms/card/card";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import { DonaIndicador } from "@/components/molecules/socios/dona-indicador/dona-indicador";
import ParaSubir from "@/components/molecules/socios/para-subir/para-subir";
import RankingLista from "@/components/molecules/socios/ranking-lista/ranking-lista";
import { ColaboradorRankingSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import {
  ALCANCES_RANKING,
  METRICAS_RANKING,
  colorVosRanking,
  donasRanking,
  filasRanking,
  filaVosRanking,
  paraSubirRanking,
  type AlcanceRanking,
  type MetricaRanking,
} from "@/lib/portal-ranking-colaborador";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { usePeriodoVentas } from "@/lib/use-periodo-ventas";
import { usePortalRankingEmpresa } from "@/lib/use-portal-ranking-empresa";
import { SociosVentasEncabezado } from "./SociosVentasEncabezado";
import styles from "./SociosColaboradorRankingEmpresaView.module.scss";

/** Ventas → Ranking de la empresa: los primeros por tickets o por venta y tu puesto. */
export function SociosColaboradorRankingEmpresaView() {
  const estado = usePeriodoVentas("colaboradores-ventas-ranking-empresa");
  const [alcance, setAlcance] = useState<AlcanceRanking>("empresa");
  const [metrica, setMetrica] = useState<MetricaRanking>("tickets");
  const { perfil, isLoading: isPerfilLoading } = usePortalPerfilContext();
  const { data, loading, error } = usePortalRankingEmpresa({
    periodo: estado.periodo,
    sucursal: perfil?.sucursalFavorita ?? undefined,
    enabled: !isPerfilLoading,
  });
  const bloque = data?.[alcance]?.[metrica] ?? null;
  // Solo el ranking elegido en los filtros.
  const paraSubir = data ? paraSubirRanking(data).filter((item) => item.id === `${alcance}-${metrica}`) : [];

  return (
    <div className={styles.view}>
      <SociosVentasEncabezado seccion="Ranking de la empresa" estado={estado} disabled={loading} />
      {(loading || isPerfilLoading) && !data ? (
        <ColaboradorRankingSkeleton />
      ) : error ? (
        <Alert icon={<CircleAlert size={18} />}>{error}</Alert>
      ) : data ? (
        <div className={`${styles.contenido} ${loading ? styles.refreshing : ""}`}>
          <section className={styles.puestos} aria-label="Tus puestos">
            {donasRanking(data).map((dona) => (
              <DonaIndicador
                key={dona.id}
                titulo={dona.titulo}
                porcentaje={dona.porcentaje}
                principal={dona.principal}
                secundario={dona.secundario}
                disabled={dona.deshabilitada}
                detalle={dona.detalle}
              />
            ))}
          </section>
          <div className={styles.filtros}>
            <SegmentedControl
              options={ALCANCES_RANKING}
              value={alcance}
              onChange={setAlcance}
              ariaLabel="Ranking de"
            />
            <SegmentedControl
              options={METRICAS_RANKING}
              value={metrica}
              onChange={setMetrica}
              ariaLabel="Ordenar el ranking por"
            />
          </div>
          <Card>
            {bloque && bloque.top.length > 0 ? (
              <RankingLista
                filas={filasRanking(bloque, metrica)}
                vos={filaVosRanking(bloque, metrica)}
                colorVos={colorVosRanking(bloque)}
                ariaLabel={`Ranking de ${alcance === "empresa" ? "la empresa" : "tu sucursal"} por ${metrica}`}
              />
            ) : (
              <p className={styles.sinDatos}>No hay ventas para el período elegido.</p>
            )}
          </Card>
          {paraSubir.length > 0 ? (
            <ParaSubir titulo="Para subir de puesto" icon={<Rocket size={20} />} items={paraSubir} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
