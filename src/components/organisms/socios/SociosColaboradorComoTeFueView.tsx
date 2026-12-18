"use client";

import { CircleAlert, Lightbulb, Target } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import Callout from "@/components/molecules/callout/callout";
import BarrasVerticales from "@/components/molecules/barras-verticales/barras-verticales";
import ListaVariaciones from "@/components/molecules/lista-variaciones/lista-variaciones";
import SliderHorizontal from "@/components/molecules/slider-horizontal/slider-horizontal";
import { TarjetaComoTeFueCard } from "@/components/molecules/socios/tarjeta-como-te-fue/tarjeta-como-te-fue";
import { ColaboradorComoTeFueSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import { tarjetasComoTeFue } from "@/lib/portal-ventas-colaborador";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { usePeriodoVentas } from "@/lib/use-periodo-ventas";
import { usePortalMiRendimiento } from "@/lib/use-portal-mi-rendimiento";
import { SociosVentasEncabezado } from "./SociosVentasEncabezado";
import styles from "./SociosColaboradorComoTeFueView.module.scss";

// Título de la tarjeta, valor y dona, y las 5 secciones de abajo.
const FILAS_TARJETA = 7;

/** Ventas → Cómo te fue: venta, tickets y ticket promedio desde /mi-rendimiento. */
export function SociosColaboradorComoTeFueView() {
  const estado = usePeriodoVentas("colaboradores-ventas-como-te-fue");
  const { periodo } = estado;
  const { perfil, isLoading: isPerfilLoading } = usePortalPerfilContext();
  const { data, loading, error } = usePortalMiRendimiento({
    periodo,
    sucursal: perfil?.sucursalFavorita ?? undefined,
    enabled: !isPerfilLoading,
  });

  return (
    <div className={styles.view}>
      <SociosVentasEncabezado seccion="Cómo te fue" estado={estado} disabled={loading} />
      {(loading || isPerfilLoading) && !data ? (
        <ColaboradorComoTeFueSkeleton />
      ) : error ? (
        <Alert icon={<CircleAlert size={18} />}>{error}</Alert>
      ) : data ? (
        <div className={loading ? styles.refreshing : undefined}>
          <SliderHorizontal ariaLabel="Cómo te fue" filas={FILAS_TARJETA}>
            {tarjetasComoTeFue(data, periodo).map((tarjeta) => (
              <TarjetaComoTeFueCard key={tarjeta.id} tarjeta={tarjeta}>
                {/* Siempre las 5 secciones (aunque alguna quede vacía) para que las tarjetas queden alineadas. */}
                <div>
                  {tarjeta.barras.length > 0 ? (
                    <BarrasVerticales items={tarjeta.barras} ariaLabel={`${tarjeta.titulo} comparada`} />
                  ) : null}
                </div>
                <div>
                  {tarjeta.comparaciones.length > 0 ? <ListaVariaciones items={tarjeta.comparaciones} /> : null}
                </div>
                <div>
                  {tarjeta.paraMejorar.length > 0 ? (
                    <Callout titulo="Para mejorar" color="info" icon={<Lightbulb size={18} />}>
                      {tarjeta.paraMejorar.map((parrafo) => (
                        <p key={parrafo}>{parrafo}</p>
                      ))}
                    </Callout>
                  ) : null}
                </div>
                <div>
                  {tarjeta.plan ? (
                    <Callout titulo="Tu plan" color="success" icon={<Target size={18} />}>
                      <p>
                        {tarjeta.plan.map((trozo, index) =>
                          trozo.negrita ? <strong key={index}>{trozo.texto}</strong> : trozo.texto,
                        )}
                      </p>
                    </Callout>
                  ) : null}
                </div>
                <div>
                  {tarjeta.enElTiempo ? (
                    <BarrasVerticales
                      titulo={tarjeta.enElTiempo.titulo}
                      ariaLabel={tarjeta.enElTiempo.titulo}
                      items={tarjeta.enElTiempo.barras}
                    />
                  ) : null}
                </div>
              </TarjetaComoTeFueCard>
            ))}
          </SliderHorizontal>
        </div>
      ) : null}
    </div>
  );
}
