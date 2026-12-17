"use client";

import { CircleAlert } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import { DonaIndicador } from "@/components/molecules/socios/dona-indicador/dona-indicador";
import { MetasColaborador } from "@/components/molecules/socios/metas-colaborador/metas-colaborador";
import { ColaboradorVentasSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import {
  donasPrincipales,
  donasSecundarias,
  metasDeResumen,
  tituloMetas,
  type DonaVentas,
} from "@/lib/portal-ventas-colaborador";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { usePeriodoVentas } from "@/lib/use-periodo-ventas";
import { usePortalVentasColaborador } from "@/lib/use-portal-ventas-colaborador";
import { SociosVentasEncabezado } from "./SociosVentasEncabezado";
import styles from "./SociosColaboradorVentasView.module.scss";

const renderDona = (dona: DonaVentas, size: "md" | "lg") => (
  <DonaIndicador
    key={dona.id}
    size={size}
    titulo={dona.titulo}
    porcentaje={dona.porcentaje}
    principal={dona.principal}
    secundario={dona.secundario}
    disabled={dona.deshabilitada}
    ayuda={dona.ayuda}
    detalle={dona.detalle}
  />
);

export function SociosColaboradorVentasView() {
  const estado = usePeriodoVentas("colaboradores-ventas");
  const { periodo } = estado;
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
      <SociosVentasEncabezado seccion="Resumen" estado={estado} disabled={isLoading} />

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
