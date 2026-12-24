/** Resultado del pago que Mercado Pago agrega al volver (`pagoStatus`). */
export type PagoStatus = "approved" | "rejected" | "pending";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ESTADOS = new Set<PagoStatus>(["approved", "rejected", "pending"]);

/** Link a "Mi pedido mensual" de la app con el resultado del pago; sin datos válidos, al Inicio de CORA. */
export function linkVueltaPago(cicloId?: string, pagoStatus?: string): string {
  if (!cicloId || !UUID.test(cicloId)) return "sociosa://cora/inicio";
  const estado = ESTADOS.has(pagoStatus as PagoStatus) ? (pagoStatus as PagoStatus) : "pending";
  return `sociosa://cora/pedidos/mensual/${cicloId}?pagoStatus=${estado}`;
}

/** Texto según el resultado del pago. */
export function textoVueltaPago(pagoStatus?: string): string {
  if (pagoStatus === "approved") return "¡Listo! Recibimos tu pago.";
  if (pagoStatus === "rejected") return "El pago no se pudo hacer.";
  return "Estamos esperando la confirmación de tu pago.";
}
