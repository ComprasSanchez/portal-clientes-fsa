"use client";

import PortalButton from "@/components/atoms/button/button";
import PedidoCard from "@/components/molecules/cora/pedido-card/pedido-card";
import PedidoPasos from "@/components/molecules/cora/pedido-pasos/pedido-pasos";
import CoraRecetaPedido from "@/components/organisms/cora-receta-pedido/cora-receta-pedido";
import { mesAbierto } from "@/lib/cora-pedido-mensual";
import { useCoraPedidoResumen } from "@/lib/use-cora-pedido-resumen";
import type { NavigateHome } from "@/types/home";
import type { PortalExpedienteActualDetalle } from "@/types/portal-expediente-actual";
import type { PortalExpedienteItem } from "@/types/portal-expedientes";
import type { PortalReceta } from "@/types/portal-recetas";

type CoraPedidoEnCursoProps = {
  expediente: PortalExpedienteItem;
  /** Detalle del pedido, solo si es el más reciente. */
  detalle: PortalExpedienteActualDetalle | null;
  receta?: PortalReceta;
  /** Sin valor no se ofrece subir receta. */
  onUploadReceta?: (expedienteId: string, file: File) => Promise<void>;
  onNavigate: NavigateHome;
};

/** Tarjeta de un pedido en curso, con su avance, su receta y el acceso al seguimiento. */
export default function CoraPedidoEnCurso({
  expediente,
  detalle,
  receta,
  onUploadReceta,
  onNavigate,
}: CoraPedidoEnCursoProps) {
  const resumen = useCoraPedidoResumen(expediente, detalle);
  const cicloId = expediente.cicloActual?.cicloId;
  const sinPasos = resumen.loading || Boolean(resumen.error);
  const terminado =
    !sinPasos && (resumen.pasos.cancelado || resumen.pasos.actual >= resumen.pasos.pasos.length);

  return (
    <PedidoCard
      fecha={resumen.fecha}
      titular={sinPasos ? "Tu pedido" : resumen.titular}
      estado={sinPasos ? null : resumen.pasos.estado}
      cancelado={resumen.pasos.cancelado}
      productos={resumen.productos}
      pasos={
        resumen.loading ? (
          <div className="h-8 animate-pulse rounded-full bg-(--cora-step-pending)" />
        ) : resumen.error ? (
          <p className="cora-read text-(--tone-muted)">
            No pudimos consultar en qué paso está. Probá de nuevo en unos minutos.
          </p>
        ) : resumen.pasos.cancelado ? null : (
          <PedidoPasos pasos={resumen.pasos.pasos} actual={resumen.pasos.actual} />
        )
      }
      receta={
        <CoraRecetaPedido
          expediente={expediente}
          receta={receta}
          onUpload={terminado ? undefined : onUploadReceta}
        />
      }
      acciones={
        cicloId ? (
          <>
            <PortalButton tone="cora" size="sm" onClick={() => onNavigate("pedidos", { cicloId })}>
              Ver seguimiento
            </PortalButton>
            {mesAbierto(expediente) ? (
              <PortalButton
                tone="cora"
                size="sm"
                variant="secondary"
                onClick={() => onNavigate("pedido-mensual", { cicloId })}
              >
                Revisar este mes
              </PortalButton>
            ) : null}
          </>
        ) : null
      }
    />
  );
}
