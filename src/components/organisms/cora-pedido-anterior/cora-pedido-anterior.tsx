"use client";

import { PackageX } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import DataList from "@/components/molecules/data-list/data-list";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import PageTitlebar from "@/components/molecules/page-titlebar/page-titlebar";
import Timeline from "@/components/molecules/timeline/timeline";
import { TrackingViewSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import { filasAnteriores, formatFechaNumerica } from "@/lib/cora-pedidos";
import { formatPortalCurrency } from "@/lib/portal-compras";
import { getPedidoEntregaLabel, getPedidoTimelineSteps } from "@/lib/portal-pedidos";
import { usePortalPedido } from "@/lib/use-portal-pedido";
import type { NavigateHome } from "@/types/home";
import styles from "@/components/organisms/cora-seguimiento/cora-seguimiento.module.scss";

type CoraPedidoAnteriorProps = {
  idPedido: string;
  onNavigate: NavigateHome;
};

/** Detalle de un pedido de CORA ya terminado, con "Repetir". */
export default function CoraPedidoAnterior({ idPedido, onNavigate }: CoraPedidoAnteriorProps) {
  const { pedido, isLoading, error } = usePortalPedido(idPedido);
  const fila = pedido ? filasAnteriores([pedido])[0] : null;
  const fecha = formatFechaNumerica(pedido?.fecha);

  return (
    <section className={styles.vista}>
      <PageTitlebar
        tone="cora"
        title="Detalle del pedido"
        backLabel="Volver a mis pedidos"
        onBack={() => onNavigate("mi-historial", { vista: "anteriores" })}
      />

      {isLoading ? (
        <TrackingViewSkeleton variant="cora" />
      ) : error ? (
        <Alert color="warning">No pudimos cargar tu pedido. Probá de nuevo en unos minutos.</Alert>
      ) : !pedido || !fila ? (
        <EmptyState
          tone="cora"
          icon={PackageX}
          title="No encontramos este pedido"
          text="Volvé a tus pedidos para ver los anteriores."
        />
      ) : (
        <>
          <header className={styles.encabezado}>
            <div>
              <h1 className={styles.titulo}>{fecha ? `Pedido del ${fecha}` : "Tu pedido"}</h1>
              <p className={styles.texto}>N° {pedido.id_pedido}</p>
            </div>
            {fila.repetir.length > 0 ? (
              <PortalButton
                tone="cora"
                size="sm"
                variant="accent"
                onClick={() =>
                  onNavigate("crear-pedido", { repetir: JSON.stringify(fila.repetir) })
                }
              >
                Repetir
              </PortalButton>
            ) : null}
          </header>

          <div className={styles.columnas}>
            <Card tone="cora">
              <h2 className={styles.subtitulo}>Seguimiento</h2>
              <Timeline tone="cora" steps={getPedidoTimelineSteps(pedido)} />
            </Card>

            <div className={styles.columna}>
              {fila.repetir.length > 0 ? (
                <Card tone="cora">
                  <h2 className={styles.subtitulo}>Qué pediste</h2>
                  <ul className={styles.productos}>
                    {fila.repetir.map((p, i) => (
                      <li key={`${i}:${p.id}`}>
                        <span>{p.nombre}</span>
                        <span className={styles.cantidad}>x{p.cantidad}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}

              <Card tone="cora">
                <h2 className={styles.subtitulo}>Más datos</h2>
                <DataList
                  tone="cora"
                  items={[
                    { label: "Entrega", value: getPedidoEntregaLabel(pedido) },
                    ...(pedido.importe > 0
                      ? [{ label: "Total", value: formatPortalCurrency(pedido.importe) }]
                      : []),
                  ]}
                />
              </Card>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
