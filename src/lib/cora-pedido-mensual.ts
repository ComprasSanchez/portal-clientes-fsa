// Reglas de "Mi pedido mensual" de CORA (mismo criterio que la app).
import { isRetiroEnSucursal } from "@/lib/cora-pedidos";
import { CicloError } from "@/lib/portal-ciclos";
import type { PortalExpedienteItem } from "@/types/portal-expedientes";
import type { NuevoProductoMensual, PedidoMensual } from "@/types/portal-pedido-mensual";

const CICLOS_ABIERTOS = new Set(["PENDIENTE", "EN_GESTION"]);

/** El mes actual del pedido todavía se puede cambiar ("Revisar este mes"). */
export const mesAbierto = (expediente: Pick<PortalExpedienteItem, "cicloActual">) =>
  Boolean(
    expediente.cicloActual && CICLOS_ABIERTOS.has(expediente.cicloActual.estado.toUpperCase()),
  );

/** El mes ya cerró (410 `PORTAL_CICLO_CERRADO`): no se puede cambiar más. */
export const esMesCerrado = (error: unknown) =>
  error instanceof CicloError && (error.status === 410 || error.code === "PORTAL_CICLO_CERRADO");

const CON_MENSAJE = new Set([
  "CATALOGO_PRODUCTO_NO_DISPONIBLE",
  "CATALOGO_PRODUCTO_NO_VERIFICADO",
  "PAGO_PEDIDO_PRODUCTO_YA_PAGADO",
]);

/** Errores que ya vienen escritos para el cliente (ej. qué producto ya no está disponible). */
export const mensajeParaCliente = (error: unknown): string | null =>
  error instanceof CicloError && error.code && CON_MENSAJE.has(error.code) ? error.message : null;

export type ProductoAgregado = NuevoProductoMensual & { key: string };

/** Con el id vacío todavía falta elegir la sucursal o el domicilio. */
export type EntregaElegida =
  | { retiro: true; sucursalId: string }
  | { retiro: false; domicilioId: string };

/** Lo que el cliente cambió y todavía no guardó. */
export type BorradorMensual = {
  /** Envases por producto del mes; 0 = no lo lleva este mes. */
  cantidades: Record<string, number>;
  agregados: ProductoAgregado[];
  entrega: EntregaElegida | null;
};

export const BORRADOR_VACIO: BorradorMensual = { cantidades: {}, agregados: [], entrega: null };

/** Productos del mes que todavía lleva (los salteados ya no se muestran). */
export const productosDelMes = (pedido: PedidoMensual) =>
  pedido.cicloItems.filter((i) => i.status.toUpperCase() !== "SKIPPED");

/** La entrega que tiene hoy el pedido. */
export const entregaGuardada = (pedido: PedidoMensual): EntregaElegida =>
  isRetiroEnSucursal(pedido.medioEntrega)
    ? { retiro: true, sucursalId: pedido.sucursalEntregaId ? String(pedido.sucursalEntregaId) : "" }
    : { retiro: false, domicilioId: pedido.domicilioEntregaId ?? "" };

export const faltaElegirEntrega = (entrega: EntregaElegida | null) =>
  Boolean(entrega && !(entrega.retiro ? entrega.sucursalId : entrega.domicilioId));

export type CambioMensual =
  | { tipo: "saltear"; itemId: string }
  | { tipo: "cantidad"; itemId: string; cantidad: number }
  | { tipo: "agregar"; producto: NuevoProductoMensual }
  | { tipo: "sucursal"; sucursalEntregaId: number }
  | { tipo: "domicilio"; domicilioId: string };

/** Llamadas a hacer para guardar el borrador, en orden. */
export function cambiosAGuardar(pedido: PedidoMensual, borrador: BorradorMensual): CambioMensual[] {
  const cambios: CambioMensual[] = [];
  for (const item of productosDelMes(pedido)) {
    const cantidad = borrador.cantidades[item.id];
    if (cantidad === undefined || cantidad === item.plannedUnits) continue;
    cambios.push(
      cantidad === 0
        ? { tipo: "saltear", itemId: item.id }
        : { tipo: "cantidad", itemId: item.id, cantidad },
    );
  }
  for (const agregado of borrador.agregados) {
    cambios.push({
      tipo: "agregar",
      producto: {
        treatmentItemId: agregado.treatmentItemId,
        productoIdOrSkuExt: agregado.productoIdOrSkuExt,
        productoNombre: agregado.productoNombre,
        marcaNombre: agregado.marcaNombre,
        cantidadEnvasesPorCiclo: agregado.cantidadEnvasesPorCiclo,
      },
    });
  }

  const { entrega } = borrador;
  if (!entrega || faltaElegirEntrega(entrega)) return cambios;
  // Al pasar a envío puede quedar guardada la sucursal vieja: también cuenta el medio de entrega.
  const cambiaMedio = entrega.retiro !== isRetiroEnSucursal(pedido.medioEntrega);
  if (entrega.retiro) {
    if (cambiaMedio || Number(entrega.sucursalId) !== pedido.sucursalEntregaId) {
      cambios.push({ tipo: "sucursal", sucursalEntregaId: Number(entrega.sucursalId) });
    }
  } else if (cambiaMedio || entrega.domicilioId !== pedido.domicilioEntregaId) {
    cambios.push({ tipo: "domicilio", domicilioId: entrega.domicilioId });
  }
  return cambios;
}

/** "Quitás 1 producto · sumás 2 productos · cambia la entrega". */
export function resumenCambios(cambios: CambioMensual[]): string {
  const cuenta = (tipo: CambioMensual["tipo"]) => cambios.filter((c) => c.tipo === tipo).length;
  const parte = (n: number, uno: string, varios: string) =>
    n === 0 ? null : n === 1 ? uno : varios.replace("N", String(n));
  const texto = [
    parte(cuenta("saltear"), "quitás 1 producto", "quitás N productos"),
    parte(cuenta("cantidad"), "cambiás 1 cantidad", "cambiás N cantidades"),
    parte(cuenta("agregar"), "sumás 1 producto", "sumás N productos"),
    cuenta("sucursal") || cuenta("domicilio") ? "cambia la entrega" : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
