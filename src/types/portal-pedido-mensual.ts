/** Producto del pedido del mes (`GET /portal/me/ciclos/:cicloId/items`). */
export type ProductoDelMes = {
  id: string;
  treatmentItemId: string | null;
  productId: string;
  productoNombre?: string | null;
  marcaNombre?: string | null;
  /** PLANNED | DISPENSED | SKIPPED */
  status: string;
  /** Envases este mes. */
  plannedUnits: number;
  /** Precio con descuento; null si no se pudo calcular. */
  precio: number | null;
  precioBase: number | null;
  descuentoPct: number;
  /** Ya lo pagó online: no se puede sacar ni cambiar. */
  pagado?: boolean;
};

export type PedidoMensual = {
  cicloItems: ProductoDelMes[];
  /** Productos del pedido que no están en este mes (se pueden volver a sumar). */
  treatmentItemsNotInCycle: {
    id: string;
    productoNombre?: string | null;
    marcaNombre?: string | null;
  }[];
  medioEntrega: string | null;
  sucursalEntregaId: number | null;
  domicilioEntregaId: string | null;
};

/** `POST /portal/me/ciclos/:cicloId/items`. */
export type NuevoProductoMensual = {
  /** Producto del pedido que no está en este mes: se suma solo por este mes. */
  treatmentItemId?: string;
  productoIdOrSkuExt?: string;
  productoNombre: string;
  marcaNombre?: string;
  cantidadEnvasesPorCiclo: number;
};

/** `POST /portal/me/ciclos/:cicloId/pago/preferencia`. */
export type PagoIniciado = {
  initPoint: string;
  /** Lo que se cobra ahora. */
  total: number | null;
  /** Quedan en el pedido, pero no se pagan online. */
  productosACoordinar: { producto: string; cantidad: number; motivo: string }[];
};
