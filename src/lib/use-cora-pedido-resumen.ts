"use client";

import {
  cuandoTeEscribo,
  formatFechaNumerica,
  pasosDelPedido,
  productosDelPedido,
  resumenProductos,
} from "@/lib/cora-pedidos";
import { useAuthLogisticaTracking } from "@/lib/use-auth-logistica-tracking";
import type { PortalExpedienteActualDetalle } from "@/types/portal-expediente-actual";
import type { PortalExpedienteItem } from "@/types/portal-expedientes";

/** Lo que se muestra de un pedido en curso; los productos solo vienen en el pedido más reciente. */
export function useCoraPedidoResumen(
  expediente: PortalExpedienteItem,
  detalle: PortalExpedienteActualDetalle | null,
) {
  const { parentOrders, isLoading, error } = useAuthLogisticaTracking({
    cicloId: expediente.cicloActual?.cicloId,
  });
  const pasos = pasosDelPedido(parentOrders, expediente.medioEntrega);

  const productos = detalle ? productosDelPedido(detalle) : [];

  const cuando = pasos.actual === 1 ? cuandoTeEscribo(expediente.nextActionAt) : null;
  const fecha = formatFechaNumerica(expediente.cicloActual?.fechaInicioCiclo ?? expediente.openedAt);

  return {
    fecha: fecha ? `Pedido del ${fecha}` : "Tu pedido",
    titular: cuando && !error ? `Te escribo ${cuando} para coordinar` : pasos.titular,
    pasos,
    productos: resumenProductos(productos) || expediente.titulo || null,
    loading: isLoading,
    error,
  };
}
