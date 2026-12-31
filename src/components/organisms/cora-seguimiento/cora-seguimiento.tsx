"use client";

import { useEffect } from "react";
import { PackageX } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import AvisoAhora from "@/components/molecules/cora/aviso-ahora/aviso-ahora";
import DataList from "@/components/molecules/data-list/data-list";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import PageTitlebar from "@/components/molecules/page-titlebar/page-titlebar";
import Timeline from "@/components/molecules/timeline/timeline";
import CoraRecetaPedido from "@/components/organisms/cora-receta-pedido/cora-receta-pedido";
import { TrackingViewSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import { mesAbierto } from "@/lib/cora-pedido-mensual";
import {
  cuandoTeEscribo,
  datosDelPedido,
  formatFechaNumerica,
  isRetiroEnSucursal,
  pasosDelPedido,
  pasosSeguimiento,
  productosDelPedido,
  textoAhora,
  textoEntrega,
} from "@/lib/cora-pedidos";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { useAuthLogisticaTracking } from "@/lib/use-auth-logistica-tracking";
import { useCoraRecetas } from "@/lib/use-cora-recetas";
import { usePortalExpedienteActual } from "@/lib/use-portal-expediente-actual";
import type { NavigateHome } from "@/types/home";
import styles from "./cora-seguimiento.module.scss";

const ACTUALIZAR_CADA_MS = 60_000;
const TELEFONO = process.env.NEXT_PUBLIC_FSA_PHONE_PORTAL;

type CoraSeguimientoProps = {
  cicloId: string | null;
  onNavigate: NavigateHome;
};

/** Seguimiento de un pedido de CORA: qué pasa ahora, los pasos, los productos y la entrega. */
export default function CoraSeguimiento({ cicloId, onNavigate }: CoraSeguimientoProps) {
  const expedientes = usePortalExpedientesContext();
  const actual = usePortalExpedienteActual({ enabled: true });
  const seguimiento = useAuthLogisticaTracking({ cicloId });
  const recetas = useCoraRecetas();
  const { refreshSilently } = seguimiento;

  useEffect(() => {
    if (!cicloId) return;
    void refreshSilently();
    const intervalo = window.setInterval(() => {
      if (!document.hidden) void refreshSilently();
    }, ACTUALIZAR_CADA_MS);
    return () => window.clearInterval(intervalo);
  }, [cicloId, refreshSilently]);

  const titlebar = (
    <PageTitlebar
      tone="cora"
      title="Seguimiento"
      backLabel="Volver a mis pedidos"
      onBack={() => onNavigate("mi-historial")}
    />
  );

  const expediente = expedientes.items.find(
    (e) =>
      e.cicloActual?.cicloId === cicloId || e.ciclosPasados?.some((c) => c.cicloId === cicloId),
  );

  if (expedientes.isLoading && !expediente) {
    return (
      <section className={styles.vista}>
        {titlebar}
        <TrackingViewSkeleton variant="cora" />
      </section>
    );
  }

  if (expedientes.error) {
    return (
      <section className={styles.vista}>
        {titlebar}
        <Alert color="warning">
          {expedientes.error.includes("Valida tu cuenta")
            ? expedientes.error
            : "No pudimos cargar tu pedido. Probá de nuevo en unos minutos."}
        </Alert>
      </section>
    );
  }

  if (!expediente || !cicloId) {
    return (
      <section className={styles.vista}>
        {titlebar}
        <EmptyState
          tone="cora"
          icon={PackageX}
          title="No encontramos este pedido"
          text="Volvé a tus pedidos para ver los que tenés en curso."
          action={
            <PortalButton tone="cora" size="sm" onClick={() => onNavigate("mi-historial")}>
              Ver mis pedidos
            </PortalButton>
          }
        />
      </section>
    );
  }

  const esActual = expediente.cicloActual?.cicloId === cicloId;
  const ciclo = esActual
    ? expediente.cicloActual
    : expediente.ciclosPasados?.find((c) => c.cicloId === cicloId);
  // El detalle solo viene del pedido más reciente.
  const detalle =
    actual.expedienteData?.expedienteId === expediente.expedienteId ? actual.detalle : null;
  const productos =
    detalle?.cicloActual?.ciclo.id === cicloId ? productosDelPedido(detalle) : [];

  const fecha = formatFechaNumerica(ciclo?.fechaInicioCiclo ?? expediente.openedAt);
  const pasos = pasosDelPedido(seguimiento.parentOrders, expediente.medioEntrega);
  const sinPasos = seguimiento.isLoading || Boolean(seguimiento.error);
  const terminado = !sinPasos && (pasos.cancelado || pasos.actual >= pasos.pasos.length);
  const ahora = sinPasos
    ? null
    : textoAhora(pasos, expediente.medioEntrega, cuandoTeEscribo(expediente.nextActionAt));
  const sucursal = detalle?.sucursalEntrega;
  const entrega = textoEntrega(expediente.medioEntrega, sucursal, detalle?.domicilioEntrega);
  const comoLlegar =
    isRetiroEnSucursal(expediente.medioEntrega) &&
    sucursal?.latitud != null &&
    sucursal.longitud != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${sucursal.latitud},${sucursal.longitud}`
      : null;
  const datos = detalle ? datosDelPedido(detalle) : [];
  const receta = esActual ? recetas.recetaDe(expediente.expedienteId) : undefined;
  const subirReceta = esActual && !terminado ? recetas.subir : undefined;

  return (
    <section className={styles.vista}>
      {titlebar}

      <header className={styles.encabezado}>
        <div>
          <h1 className={styles.titulo}>{fecha ? `Pedido del ${fecha}` : "Tu pedido"}</h1>
          {seguimiento.resolvedOrderNumber ? (
            <p className={styles.texto}>N° {seguimiento.resolvedOrderNumber}</p>
          ) : null}
        </div>
        {esActual && mesAbierto(expediente) ? (
          <PortalButton
            tone="cora"
            size="sm"
            onClick={() => onNavigate("pedido-mensual", { cicloId })}
          >
            Revisar este mes
          </PortalButton>
        ) : null}
      </header>

      {ahora ? <AvisoAhora etiqueta="Ahora" titulo={ahora} /> : null}

      <div className={styles.columnas}>
        <div className={styles.columna}>
          <Card tone="cora">
            <h2 className={styles.subtitulo}>¿En qué anda tu pedido?</h2>
            {seguimiento.isLoading ? (
              <div className="h-40 animate-pulse rounded-2xl bg-(--cora-step-pending)" />
            ) : seguimiento.error ? (
              <p className={styles.texto}>
                No pudimos consultar en qué paso está. Probá de nuevo en unos minutos.
              </p>
            ) : (
              <Timeline
                tone="cora"
                steps={pasosSeguimiento(pasos, formatFechaNumerica(ciclo?.fechaInicioCiclo))}
              />
            )}
          </Card>
        </div>

        <div className={styles.columna}>
          {productos.length > 0 ? (
            <Card tone="cora">
              <h2 className={styles.subtitulo}>Qué pediste</h2>
              <ul className={styles.productos}>
                {productos.map((p, i) => (
                  <li key={`${i}:${p.nombre}`}>
                    <span>{p.nombre}</span>
                    <span className={styles.cantidad}>x{p.cantidad}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card tone="cora">
            <h2 className={styles.subtitulo}>Cómo lo recibís</h2>
            <p className={styles.destacado}>{entrega.titulo}</p>
            {entrega.detalle ? <p className={styles.texto}>{entrega.detalle}</p> : null}
            {comoLlegar ? (
              <a href={comoLlegar} target="_blank" rel="noopener noreferrer" className={styles.link}>
                Cómo llegar
              </a>
            ) : null}
          </Card>

          {receta || subirReceta ? (
            <Card tone="cora">
              <CoraRecetaPedido expediente={expediente} receta={receta} onUpload={subirReceta} />
            </Card>
          ) : null}

          {datos.length > 0 ? (
            <Card tone="cora">
              <h2 className={styles.subtitulo}>Tus datos</h2>
              <DataList tone="cora" items={datos} />
            </Card>
          ) : null}

          {TELEFONO ? (
            <a
              href={`https://wa.me/${TELEFONO}?text=${encodeURIComponent(
                `Hola, tengo una consulta por mi pedido de CORA${fecha ? ` del ${fecha}` : ""}.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              ¿Algo no está bien? Escribime
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
