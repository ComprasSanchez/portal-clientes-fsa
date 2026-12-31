import type {
  PortalCreateExpedienteRequest,
  PortalCreateExpedienteResponse,
} from "@/types/portal-expediente-mutations";

/** No se pudo crear; `message` viene escrito para el cliente (ej. qué producto ya no está). */
export class CrearPedidoError extends Error {}

export async function crearPedido(
  pedido: PortalCreateExpedienteRequest,
): Promise<PortalCreateExpedienteResponse> {
  const response = await fetch("/api/portal/me/expedientes", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(pedido),
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const { message } = (data ?? {}) as { message?: unknown };
    throw new CrearPedidoError(
      response.status < 500 && typeof message === "string"
        ? message
        : "No pudimos hacer el pedido. Probá de nuevo en unos minutos.",
    );
  }
  return (data ?? {}) as PortalCreateExpedienteResponse;
}
