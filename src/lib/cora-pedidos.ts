// Reglas de los pedidos de CORA: pasos, textos y pedidos anteriores (mismo criterio que la app).
import {
  formatContactLabel,
  getMappedLabel,
  PAY_TYPE_LABELS,
  TIME_CONTACT_LABELS,
} from "@/lib/domain-labels";
import type { ParentOrder } from "@/lib/order-tracking";
import type { TimelineStep } from "@/components/molecules/timeline/timeline";
import { isPedidoRetiro } from "@/lib/portal-pedidos";
import type { PortalExpedienteItem } from "@/types/portal-expedientes";
import type { PedidoNormalizado } from "@/types/portal-pedidos";
import type {
  PortalExpedienteActualDetalle,
  PortalExpedienteActualDomicilioEntrega,
  PortalExpedienteActualSucursalEntrega,
} from "@/types/portal-expediente-actual";

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/* ── Fechas (hora de Argentina, UTC-3) ───────────────────────────────────── */

const MS_DIA = 86_400_000;
const AR_OFFSET_MS = 3 * 60 * 60 * 1000;
const dosDigitos = (n: number) => String(n).padStart(2, "0");

/** El día en Argentina, como fecha UTC a la medianoche. "2026-12-17" es ese día. */
function diaArgentina(value: string | null | undefined): Date | null {
  if (!value) return null;
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? Date.parse(`${value}T00:00:00Z`)
    : Date.parse(value) - AR_OFFSET_MS;
  return Number.isNaN(ms) ? null : new Date(Math.floor(ms / MS_DIA) * MS_DIA);
}

const diaMes = (d: Date) => `${dosDigitos(d.getUTCDate())}/${dosDigitos(d.getUTCMonth() + 1)}`;

/** "16/12/2026". */
export function formatFechaNumerica(value: string | null | undefined): string | null {
  const d = diaArgentina(value);
  return d ? `${diaMes(d)}/${d.getUTCFullYear()}` : null;
}

/** "jueves 17/12". */
export const formatDiaLargo = (d: Date) => `${DIAS[d.getUTCDay()]} ${diaMes(d)}`;

export const hoyArgentina = (ahora = Date.now()) =>
  new Date(Math.floor((ahora - AR_OFFSET_MS) / MS_DIA) * MS_DIA);

/** Cuándo escribe CORA: "hoy", "mañana" o "el jueves 17/12". Si ya pasó, "hoy". */
export function cuandoTeEscribo(nextActionAt: string | null | undefined, ahora = Date.now()) {
  const dia = diaArgentina(nextActionAt);
  if (!dia) return null;
  const diferencia = (dia.getTime() - hoyArgentina(ahora).getTime()) / MS_DIA;
  if (diferencia <= 0) return "hoy";
  if (diferencia === 1) return "mañana";
  return `el ${formatDiaLargo(dia)}`;
}

/** "10:32". Con zona horaria se convierte; sin zona ya viene en hora de Argentina. */
function horaArgentina(value: string): string | null {
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const ms = Date.parse(value);
    if (Number.isNaN(ms)) return null;
    const d = new Date(ms - AR_OFFSET_MS);
    return `${dosDigitos(d.getUTCHours())}:${dosDigitos(d.getUTCMinutes())}`;
  }
  const hora = value.match(/T(\d{2}):(\d{2})/);
  return hora ? `${hora[1]}:${hora[2]}` : null;
}

/* ── Pedidos en curso ────────────────────────────────────────────────────── */

const isExpedienteActivo = (e: PortalExpedienteItem) => {
  const estado = e.estado?.toUpperCase() ?? "";
  return estado.includes("ACT") || estado.includes("ABIER");
};

export const pedidosActivos = (expedientes: PortalExpedienteItem[]) =>
  expedientes.filter(isExpedienteActivo);

/** Primero los que tienen el contacto más cerca de hoy (antes o después); sin fecha, al final. */
export function porCercania(expedientes: PortalExpedienteItem[], ahora = Date.now()) {
  const hoy = hoyArgentina(ahora).getTime();
  const distancia = (e: PortalExpedienteItem) => {
    const dia = diaArgentina(e.nextActionAt);
    return dia ? Math.abs(dia.getTime() - hoy) : Number.MAX_SAFE_INTEGER;
  };
  return [...expedientes].sort((a, b) => distancia(a) - distancia(b));
}

/** Pausados y terminados (los cancelados no se muestran). */
export const otrosPedidos = (expedientes: PortalExpedienteItem[]) =>
  expedientes.filter((e) => !isExpedienteActivo(e) && e.estado?.toUpperCase() !== "CANCELADO");

const ESTADOS_PEDIDO: Record<string, string> = {
  ACTIVO: "Activo",
  PAUSADO: "Pausado",
  CERRADO: "Terminado",
};

export const estadoPedido = (estado: string | undefined) =>
  ESTADOS_PEDIDO[estado?.toUpperCase() ?? ""] ?? estado ?? "";

export const isRetiroEnSucursal = (medioEntrega: string | null | undefined) =>
  !medioEntrega || medioEntrega.toUpperCase().includes("SUCURSAL");

type EstadoLogistico =
  | "pendiente"
  | "en_preparacion"
  | "listo"
  | "en_camino"
  | "entregado"
  | "cancelado";

function estadoLogistico(parentOrder: ParentOrder | undefined): EstadoLogistico {
  switch (parentOrder?.status) {
    case "CANCELLED":
    case "REJECTED":
      return "cancelado";
    case "PENDING_PAYMENT":
      return "pendiente";
    case "ACCEPTED":
    case "CONFIRMED":
    case "IN_PREPARATION":
    case "PARTIALLY_PREPARED":
      return "en_preparacion";
    case "PREPARED":
      return "listo";
    case "IN_TRANSIT":
      return "en_camino";
    case "DELIVERED":
      return "entregado";
  }
  // Sin estado conocido: el movimiento más avanzado de los pedidos de Plex.
  const maximo = Math.max(
    0,
    ...(parentOrder?.orders ?? []).map((o) => o.movements?.[0]?.idEstado ?? 0),
  );
  if (maximo === 7) return "entregado";
  if (maximo === 6) return "en_camino";
  if (maximo === 4 || maximo === 5) return "listo";
  return "pendiente";
}

export type PasosPedido = {
  pasos: string[];
  /** Índice del paso en curso; igual a `pasos.length` si ya terminó. */
  actual: number;
  /** Etiqueta corta ("Coordinando", "En preparación"...). */
  estado: string;
  /** Frase para el titular de la tarjeta. */
  titular: string;
  cancelado: boolean;
};

const PASOS_RETIRO = ["Recibido", "Coordinamos", "En preparación", "Listo para retirar", "Entregado"];
const PASOS_ENVIO = [
  "Recibido", "Coordinamos", "En preparación", "Listo para enviar", "En camino", "Entregado",
];

/** El seguimiento trae los pedidos del ciclo, el más reciente primero. */
export function pasosDelPedido(
  parentOrders: ParentOrder[],
  medioEntrega: string | null | undefined,
): PasosPedido {
  const retiro = isRetiroEnSucursal(medioEntrega);
  const pasos = retiro ? PASOS_RETIRO : PASOS_ENVIO;
  const paso = (actual: number, titular: string, estado = pasos[actual]): PasosPedido => ({
    pasos,
    actual,
    estado,
    titular,
    cancelado: false,
  });

  switch (estadoLogistico(parentOrders[0])) {
    case "cancelado":
      return { ...paso(0, "Este pedido se canceló", "Cancelado"), cancelado: true };
    case "pendiente":
      return paso(1, "Recibí tu pedido", "Coordinando");
    case "en_preparacion":
      return paso(2, "Estoy preparando tu pedido");
    case "listo":
      return paso(3, retiro ? "Ya podés retirar tu pedido" : "Tu pedido está listo para enviar");
    case "en_camino":
      return retiro
        ? paso(3, "Ya podés retirar tu pedido")
        : paso(4, "Tu pedido está en camino");
    case "entregado":
      return paso(pasos.length, "Tu pedido fue entregado", "Entregado");
  }
}

/** Pasos del seguimiento, contados por CORA. */
export function pasosSeguimiento(pasos: PasosPedido, recibido?: string | null): TimelineStep[] {
  const textos =
    pasos.pasos === PASOS_RETIRO
      ? [
          "Recibí tu pedido", "Coordinamos el retiro", "Preparamos tu pedido",
          "Listo para retirar", "Entregado",
        ]
      : [
          "Recibí tu pedido", "Coordinamos el envío", "Preparamos tu pedido",
          "Listo para enviar", "En camino", "Entregado",
        ];
  return textos.map((label, i) => {
    if (pasos.cancelado) {
      return i === 0
        ? { key: i, label, state: "error", chip: "Cancelado" }
        : { key: i, label, state: "pending" };
    }
    return {
      key: i,
      label,
      state: i < pasos.actual ? "done" : i === pasos.actual ? "current" : "pending",
      detail: i === 0 ? (recibido ?? undefined) : undefined,
    };
  });
}

/** Qué está pasando ahora con el pedido; null si ya terminó. */
export function textoAhora(
  pasos: PasosPedido,
  medioEntrega: string | null | undefined,
  cuando: string | null,
): string | null {
  if (pasos.cancelado || pasos.actual >= pasos.pasos.length) return null;
  if (pasos.actual === 1) {
    return cuando ? `Te escribo ${cuando} para coordinar` : "Te escribo para coordinar";
  }
  if (pasos.actual === 2) return "Estamos preparando tu pedido";
  if (pasos.actual === 3) {
    return isRetiroEnSucursal(medioEntrega) ? "Ya podés pasar a retirarlo" : "Está listo para salir";
  }
  return "Tu pedido va en camino";
}

export function textoEntrega(
  medioEntrega: string | null | undefined,
  sucursal: PortalExpedienteActualSucursalEntrega | null | undefined,
  domicilio: PortalExpedienteActualDomicilioEntrega | null | undefined,
): { titulo: string; detalle: string | null } {
  if (isRetiroEnSucursal(medioEntrega)) {
    return {
      titulo: "Retiro en sucursal",
      detalle: [sucursal?.nombre, sucursal?.direccion].filter(Boolean).join(" · ") || null,
    };
  }
  const calle = [domicilio?.calle, domicilio?.numero].filter(Boolean).join(" ");
  const depto = [domicilio?.piso, domicilio?.departamento].filter(Boolean).join(" ");
  return {
    titulo: "Envío a domicilio",
    detalle:
      [calle, depto, domicilio?.localidad, domicilio?.provincia].filter(Boolean).join(", ") || null,
  };
}

/** Productos del mes; si todavía no hay, los que tiene cargados el pedido. */
export function productosDelPedido(detalle: PortalExpedienteActualDetalle) {
  const delMes = (detalle.cicloActual?.items ?? []).filter((i) => i.status !== "SKIPPED");
  return delMes.length
    ? delMes.map((i) => ({ nombre: i.productoNombre, cantidad: i.plannedUnits }))
    : detalle.expediente.items
        .filter((i) => i.activo)
        .map((i) => ({ nombre: i.productoNombre, cantidad: i.cantidadEnvasesPorCiclo ?? 1 }));
}

/** Contacto, cobertura y médico, solo lo que está cargado. */
export function datosDelPedido({ contacto, expediente, medico }: PortalExpedienteActualDetalle) {
  const nombreMedico = medico?.nombre ?? expediente.medicoNombre;
  return [
    contacto && { label: formatContactLabel(contacto.tipo), value: contacto.valor },
    contacto && {
      label: "Horario de contacto",
      value: getMappedLabel(TIME_CONTACT_LABELS, expediente.politicaContacto ?? ""),
    },
    expediente.medioPago && {
      label: "Cobertura",
      value: getMappedLabel(PAY_TYPE_LABELS, expediente.medioPago),
    },
    nombreMedico && { label: "Médico", value: nombreMedico },
  ].filter((dato): dato is { label: string; value: string } => Boolean(dato));
}

/** "REFENAX gts. nasales x 25 ml · x1" (hasta 2 productos y "y N más"). */
export function resumenProductos(productos: { nombre: string; cantidad: number }[]): string {
  const primeros = productos.slice(0, 2).map((p) => `${p.nombre} · x${p.cantidad}`);
  const resto = productos.length - primeros.length;
  return resto > 0 ? `${primeros.join(" · ")} y ${resto} más` : primeros.join(" · ");
}

/* ── Pedidos anteriores ──────────────────────────────────────────────────── */

/** Entregados o rechazados. */
export const isPedidoTerminado = (pedido: PedidoNormalizado) =>
  pedido.id_estado === 7 || pedido.id_estado === 2;

/** Agrupa por mes ("Diciembre 2026"), el más nuevo primero. */
export function agruparPorMes(pedidos: PedidoNormalizado[]) {
  const grupos: { mes: string; pedidos: PedidoNormalizado[] }[] = [];
  for (const pedido of [...pedidos].sort((a, b) => b.fecha.localeCompare(a.fecha))) {
    const match = pedido.fecha.match(/^(\d{4})-(\d{2})/);
    const mes = match ? `${MESES[Number(match[2]) - 1]} ${match[1]}` : "Sin fecha";
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.mes === mes) ultimo.pedidos.push(pedido);
    else grupos.push({ mes, pedidos: [pedido] });
  }
  return grupos;
}

export type ProductoRepetido = { id: string; nombre: string; cantidad: number };

/** Uno o varios pedidos iguales seguidos (mismos productos y mismo final). */
export type FilaAnterior = {
  key: string;
  productos: string;
  detalle: string;
  estado: string;
  completado: boolean;
  repetir: ProductoRepetido[];
  /** El más nuevo primero. */
  pedidos: { id: string; cuando: string }[];
};

const nombreProducto = (p: PedidoNormalizado["productos"][number]) =>
  [p.producto, p.presentacion].filter(Boolean).join(" ") || "Producto";

const estadoFinal = (pedido: PedidoNormalizado) =>
  pedido.id_estado === 2 ? "No se pudo completar" : "Entregado";

const productosDe = (pedido: PedidoNormalizado) =>
  resumenProductos(
    pedido.productos.map((p) => ({ nombre: nombreProducto(p), cantidad: p.qty })),
  ) || `Pedido ${pedido.id_pedido}`;

/** Compara todos los productos, no solo los que entran en el resumen. */
const claveIgual = (pedido: PedidoNormalizado) =>
  JSON.stringify([
    pedido.id_estado,
    isPedidoRetiro(pedido),
    pedido.productos.length ? pedido.productos.map((p) => [p.product_id, p.qty]) : pedido.id_pedido,
  ]);

/** "Pedido el 08/10/2026" o "7 pedidos entre el 23/09 y el 28/09/2026". */
function detalleFechas(pedidos: PedidoNormalizado[]): string {
  const fechas = pedidos
    .map((p) => formatFechaNumerica(p.fecha))
    .filter((f): f is string => Boolean(f));
  const hasta = fechas[0];
  const desde = fechas[fechas.length - 1];
  if (pedidos.length === 1) return hasta ? `Pedido el ${hasta}` : "";
  if (!desde || !hasta) return `${pedidos.length} pedidos`;
  if (desde === hasta) return `${pedidos.length} pedidos el ${hasta}`;
  const mismoAnio = desde.slice(-4) === hasta.slice(-4);
  return `${pedidos.length} pedidos entre el ${mismoAnio ? desde.slice(0, 5) : desde} y el ${hasta}`;
}

/** Junta los pedidos iguales seguidos de un mes (ya ordenados). */
export function filasAnteriores(pedidos: PedidoNormalizado[]): FilaAnterior[] {
  const tramos: PedidoNormalizado[][] = [];
  for (const pedido of pedidos) {
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && claveIgual(ultimo[0]) === claveIgual(pedido)) ultimo.push(pedido);
    else tramos.push([pedido]);
  }
  return tramos.map((tramo) => ({
    key: tramo[0].id_pedido,
    productos: productosDe(tramo[0]),
    detalle: detalleFechas(tramo),
    estado: estadoFinal(tramo[0]),
    completado: tramo[0].id_estado !== 2,
    repetir: tramo[0].productos.map((p) => ({
      id: String(p.product_id),
      nombre: nombreProducto(p),
      cantidad: Math.max(1, Number(p.qty) || 1),
    })),
    pedidos: tramo.map((p) => ({
      id: p.id_pedido,
      cuando: [formatFechaNumerica(p.fecha), horaArgentina(p.fecha)].filter(Boolean).join(" · "),
    })),
  }));
}

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Si algún producto coincide con lo buscado (sin mayúsculas ni tildes). */
export function pedidoIncluye(pedido: PedidoNormalizado, busqueda: string): boolean {
  const buscado = normalizar(busqueda.trim());
  return !buscado || pedido.productos.some((p) => normalizar(nombreProducto(p)).includes(buscado));
}

/** Productos que llegan de "Repetir" en el link de Nuevo pedido (en JSON). */
export function leerRepetir(valor: string | null): ProductoRepetido[] {
  if (!valor) return [];
  try {
    const lista: unknown = JSON.parse(valor);
    if (!Array.isArray(lista)) return [];
    return lista
      .filter(
        (p): p is ProductoRepetido => typeof p?.id === "string" && typeof p?.nombre === "string",
      )
      .map((p) => ({ id: p.id, nombre: p.nombre, cantidad: Math.max(1, Number(p.cantidad) || 1) }));
  } catch {
    return [];
  }
}
