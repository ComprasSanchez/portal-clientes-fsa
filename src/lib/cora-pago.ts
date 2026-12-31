// Pago online del pedido del mes de CORA (mismo criterio que la app).
import type { ParentOrder } from "@/lib/order-tracking";
import { CicloError } from "@/lib/portal-ciclos";
import type { ProductoDelMes } from "@/types/portal-pedido-mensual";

/** En qué anda el pago en esta pantalla. */
export type EstadoPago =
  | "inicial"
  | "abriendo"
  | "sinStock"
  | "verificando"
  | "aprobado"
  | "pendiente"
  | "rechazado"
  | "noPagable"
  | "error";

const CONFIRMADOS = new Set([
  "ACCEPTED",
  "CONFIRMED",
  "IN_PREPARATION",
  "PARTIALLY_PREPARED",
  "PREPARED",
]);

/** Número del pedido confirmado por el pago (null = sin número). `undefined` = todavía no. */
export function pedidoPagado(pedidos: ParentOrder[]): string | null | undefined {
  const pagado = pedidos.find((p) => p.status && CONFIRMADOS.has(p.status.toUpperCase()));
  return pagado ? (pagado.code ?? null) : undefined;
}

export type GruposDePago = {
  pagados: string[];
  aPagar: string[];
  /** No tienen precio o quedaron afuera del pago: los coordina el equipo. */
  aCoordinar: string[];
  total: number;
};

const redondear = (n: number) => Math.round(n * 100) / 100;

// Igual que cronicos: redondea cada línea y su descuento, así coincide con lo que se cobra.
function totalLinea(item: ProductoDelMes): number {
  if (!item.precioBase) return redondear((item.precio ?? 0) * item.plannedUnits);
  const subtotal = item.precioBase * item.plannedUnits;
  return redondear(subtotal) - redondear(subtotal * (item.descuentoPct / 100));
}

/** Lo que se paga online y lo que se coordina. Pagado una vez, el resto se coordina. */
export function gruposDePago(productos: ProductoDelMes[]): GruposDePago {
  const yaPago = productos.some((p) => p.pagado);
  const aPagar = yaPago ? [] : productos.filter((p) => (p.precio ?? 0) > 0);
  const nombres = (items: ProductoDelMes[]) => items.map((p) => p.productoNombre || "Producto");
  return {
    pagados: nombres(productos.filter((p) => p.pagado)),
    aPagar: nombres(aPagar),
    aCoordinar: nombres(productos.filter((p) => !p.pagado && !aPagar.includes(p))),
    total: redondear(aPagar.reduce((suma, p) => suma + totalLinea(p), 0)),
  };
}

const NO_PAGABLE = new Set(["PAGO_PEDIDO_SIN_PRODUCTOS_PAGABLES", "PAGO_PEDIDO_SIN_STOCK"]);

/** Qué mostrar cuando no se pudo armar el pago. */
export function estadoPorErrorDePago(error: unknown): "aprobado" | "noPagable" | "error" {
  const code = error instanceof CicloError ? error.code : undefined;
  if (code === "PAGO_PEDIDO_YA_PAGADO") return "aprobado";
  return code && NO_PAGABLE.has(code) ? "noPagable" : "error";
}
