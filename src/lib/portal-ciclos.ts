import type { CambioMensual } from "@/lib/cora-pedido-mensual";
import type {
  PagoIniciado,
  PedidoMensual,
} from "@/types/portal-pedido-mensual";
import type { ParentOrder } from "@/lib/order-tracking";

/** Error al ver o cambiar el pedido del mes. */
export class CicloError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
    message = `HTTP ${status}`,
  ) {
    super(message);
    this.name = "CicloError";
  }
}

async function pedir<T>(
  cicloId: string,
  sufijo: string,
  method: "GET" | "POST" | "PATCH" = "GET",
  body?: unknown,
): Promise<T | null> {
  const response = await fetch(
    `/api/portal/me/ciclos/${encodeURIComponent(cicloId)}/${sufijo}?accountKind=CLIENTE`,
    {
      method,
      cache: "no-store",
      ...(body !== undefined
        ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
        : {}),
    },
  );
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const { code, message } = (data ?? {}) as { code?: unknown; message?: unknown };
    throw new CicloError(
      response.status,
      typeof code === "string" ? code : undefined,
      typeof message === "string" ? message : undefined,
    );
  }
  return data as T | null;
}

export async function fetchPedidoMensual(cicloId: string): Promise<PedidoMensual> {
  const data = await pedir<Partial<PedidoMensual>>(cicloId, "items");
  return {
    cicloItems: data?.cicloItems ?? [],
    treatmentItemsNotInCycle: data?.treatmentItemsNotInCycle ?? [],
    medioEntrega: data?.medioEntrega ?? null,
    sucursalEntregaId: data?.sucursalEntregaId ?? null,
    domicilioEntregaId: data?.domicilioEntregaId ?? null,
  };
}

/** Guarda un cambio del pedido del mes. */
export function guardarCambio(cicloId: string, cambio: CambioMensual) {
  switch (cambio.tipo) {
    case "saltear":
      return pedir(cicloId, `items/${encodeURIComponent(cambio.itemId)}/skipped`, "PATCH");
    case "cantidad":
      return pedir(cicloId, `items/${encodeURIComponent(cambio.itemId)}/cantidad`, "PATCH", {
        plannedUnits: cambio.cantidad,
      });
    case "agregar":
      return pedir(cicloId, "items", "POST", cambio.producto);
    case "sucursal":
      return pedir(cicloId, "sucursal-entrega", "POST", {
        sucursalEntregaId: cambio.sucursalEntregaId,
      });
    case "domicilio":
      return pedir(cicloId, "domicilio", "POST", { domicilioId: cambio.domicilioId });
  }
}

/** Devuelve el número de pedido, si ya lo tiene. */
export async function confirmarPedidoMensual(cicloId: string): Promise<string | null> {
  const data = await pedir<{ code?: string | null }>(cicloId, "confirmar", "POST");
  return data?.code ?? null;
}

/** Arma el pago; al terminar, Mercado Pago vuelve al portal. */
export async function iniciarPago(cicloId: string): Promise<PagoIniciado> {
  const data = await pedir<Partial<PagoIniciado>>(cicloId, "pago/preferencia", "POST", {
    volverA: "portal",
  });
  if (!data?.initPoint) throw new CicloError(502);
  return {
    initPoint: data.initPoint,
    total: data.total ?? null,
    productosACoordinar: data.productosACoordinar ?? [],
  };
}

export async function fetchSeguimiento(cicloId: string): Promise<ParentOrder[]> {
  const response = await fetch(`/api/logistica/${encodeURIComponent(cicloId)}/parent-orders`, {
    cache: "no-store",
  });
  if (!response.ok) throw new CicloError(response.status);
  const data: unknown = await response.json();
  return Array.isArray(data) ? (data as ParentOrder[]) : [];
}
