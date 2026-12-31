// Reglas de "Nuevo pedido" de CORA (mismos 3 pasos que la app).
import type { EntregaElegida } from "@/lib/cora-pedido-mensual";
import { hoyArgentina, type ProductoRepetido } from "@/lib/cora-pedidos";
import type { PortalCreateExpedienteRequest } from "@/types/portal-expediente-mutations";
import type {
  PortalPrecioProducto,
  PortalProductoOption,
  PortalProductoRecurrente,
} from "@/types/portal-productos";
import type { PortalPerfilContacto } from "@/types/portal-profile";

export const PASOS_NUEVO_PEDIDO = ["Tu pedido", "Entrega", "Revisá y confirmá"];

export const FRECUENCIA_DEFAULT = 30;
export const FRECUENCIAS = [15, 30, 45, 60, 90];

export type ProductoElegido = {
  id: string;
  nombre: string;
  laboratorio: string;
  cantidad: number;
  /** Cada cuántos días lo necesita; 0 mientras escribe otro valor. */
  periodoDias: number;
  precio?: number | null;
  precioBase?: number | null;
  descuentoPct?: number;
};

export type ContactoElegible = PortalPerfilContacto & { id: string; valor: string };

export const desdeRepetidos = (repetidos: ProductoRepetido[]): ProductoElegido[] =>
  repetidos.map((p) => ({ ...p, laboratorio: "", periodoDias: FRECUENCIA_DEFAULT }));

export const desdeRecurrente = ({ id, nombre }: PortalProductoRecurrente): ProductoElegido => ({
  id,
  nombre,
  laboratorio: "",
  cantidad: 1,
  periodoDias: FRECUENCIA_DEFAULT,
});

export const desdeBuscador = (p: PortalProductoOption): ProductoElegido => ({
  id: p.id,
  nombre: p.nombre,
  laboratorio: p.laboratorio,
  cantidad: 1,
  periodoDias: FRECUENCIA_DEFAULT,
  precio: p.precio,
  precioBase: p.precioBase,
  descuentoPct: p.descuentoPct,
});

/** Completa el precio de los que llegaron sin él (los de siempre y los de "Repetir"). */
export const conPrecios = (
  productos: ProductoElegido[],
  precios: PortalPrecioProducto[],
): ProductoElegido[] =>
  productos.map((p) =>
    typeof p.precio === "number" ? p : { ...p, ...precios.find((precio) => precio.id === p.id) },
  );

/** Suma de los que tienen precio; `parcial` si a alguno le falta. Sin precios, `null`. */
export function totalConPrecio(productos: ProductoElegido[]) {
  const conPrecio = productos.filter((p) => typeof p.precio === "number");
  if (conPrecio.length === 0) return null;
  return {
    total: conPrecio.reduce((suma, p) => suma + (p.precio ?? 0) * p.cantidad, 0),
    parcial: conPrecio.length < productos.length,
  };
}

/** Celulares confirmados, el principal primero; si no hay ninguno, los mails confirmados. */
export function contactosParaEscribir(
  contactos: PortalPerfilContacto[] | undefined,
): ContactoElegible[] {
  const confirmados = (contactos ?? [])
    .filter((c): c is ContactoElegible => Boolean(c.id && c.valor && c.verificado))
    .sort((a, b) => Number(Boolean(b.principal)) - Number(Boolean(a.principal)));
  const celulares = confirmados.filter((c) => c.tipo === "TELEFONO");
  return celulares.length > 0 ? celulares : confirmados;
}

/** "WhatsApp 351 789-8815" o "Mail ...". */
export const textoContacto = (c: ContactoElegible) =>
  `${c.tipo === "TELEFONO" ? "WhatsApp" : "Mail"} ${c.valor}`;

/** Hoy en Argentina, "2026-12-31". */
export const hoyIso = () => hoyArgentina().toISOString().slice(0, 10);

/** Qué falta para poder seguir desde este paso. */
export function faltaParaSeguir(
  paso: number,
  pedido: {
    productos: ProductoElegido[];
    conReceta: boolean;
    recetaHabilitada: boolean;
    entrega: EntregaElegida;
    dia: string;
    contacto: ContactoElegible | undefined;
  },
): string | null {
  if (pedido.productos.length === 0 && !pedido.conReceta) {
    return pedido.recetaHabilitada
      ? "Elegí al menos un producto o subí tu receta."
      : "Elegí al menos un producto.";
  }
  if (pedido.productos.some((p) => !Number.isInteger(p.periodoDias) || p.periodoDias < 1)) {
    return "Decinos cada cuántos días necesitás cada producto.";
  }
  if (paso === 0) return null;
  if (pedido.entrega.retiro && !pedido.entrega.sucursalId) return "Elegí la sucursal.";
  if (!pedido.entrega.retiro && !pedido.entrega.domicilioId) {
    return "Elegí a qué domicilio te lo envío.";
  }
  if (!pedido.dia || pedido.dia < hoyIso()) return "Elegí qué día te escribo.";
  if (!pedido.contacto) return "Necesitás un celular confirmado.";
  return null;
}

export function armarPedido(pedido: {
  productos: ProductoElegido[];
  entrega: EntregaElegida;
  dia: string;
  contactoId: string;
  afiliacionId: string | null;
}): PortalCreateExpedienteRequest {
  const { productos, entrega } = pedido;
  const primero = productos[0]?.nombre.trim();
  return {
    titulo: primero ? `Pedido desde CORA - ${primero}` : "Pedido generado en CORA",
    contactoId: pedido.contactoId,
    afiliacionOSId: pedido.afiliacionId,
    anticipacionDias: 0,
    medioEntrega: entrega.retiro ? "RETIRA_SUCURSAL" : "ENVIO_DOMICILIO",
    domicilioEntregaId: entrega.retiro ? null : entrega.domicilioId,
    sucursalEntregaId: entrega.retiro ? Number(entrega.sucursalId) : null,
    medioPago: null,
    fechaInicioCicloBase: hoyIso(),
    proximaFechaEntregaForzada: pedido.dia,
    items: productos.map((p) => ({
      productoIdOrSkuExt: p.id,
      productoNombre: p.nombre,
      marcaNombre: p.laboratorio || undefined,
      activo: true,
      periodoDias: p.periodoDias,
      cantidadEnvasesPorCiclo: p.cantidad,
    })),
  };
}
