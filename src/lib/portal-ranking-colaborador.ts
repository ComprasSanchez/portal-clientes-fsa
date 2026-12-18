import {
  calificacionDePorcentaje,
  colorDePorcentaje,
  formatNumeroAbreviado,
  type DonaVentas,
} from "@/lib/portal-ventas-colaborador";
import type { PortalRankingResponse, RankingBloque } from "@/types/portal-colaborador";

export type MetricaRanking = "tickets" | "venta";

export const METRICAS_RANKING: { value: MetricaRanking; label: string }[] = [
  { value: "tickets", label: "Tickets" },
  { value: "venta", label: "Venta" },
];

export type AlcanceRanking = "empresa" | "sucursal";

export const ALCANCES_RANKING: { value: AlcanceRanking; label: string }[] = [
  { value: "empresa", label: "Empresa" },
  { value: "sucursal", label: "Mi sucursal" },
];

export type BarraRanking = {
  etiqueta: string;
  /** 0-100, relativo al mayor de la lista. */
  porcentaje: number;
  texto: string;
  color: string;
  /** La de la métrica elegida en el filtro: se ve fuerte, la otra apagada. */
  destacada: boolean;
};

export type FilaRanking = {
  posicion: number;
  nombre: string;
  sucursal: string;
  /** Ya formateado: "$ 66.296". */
  ticketPromedio: string;
  esVos: boolean;
  barras: BarraRanking[];
};

const BARRAS_RANKING: { metrica: MetricaRanking; etiqueta: string; color: string; moneda: boolean }[] = [
  { metrica: "tickets", etiqueta: "Tickets", color: "#8B5CF6", moneda: false },
  { metrica: "venta", etiqueta: "Venta", color: "#2563EB", moneda: true },
];

const formatEntero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const formatUnDecimal = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

/** Filas del ranking: la barra de la métrica elegida va primero; cada una se mide contra el mayor de la lista. */
export const filasRanking = (bloque: RankingBloque, metrica: MetricaRanking): FilaRanking[] => {
  const maximoDe = (metrica: MetricaRanking) => Math.max(...bloque.top.map((fila) => fila[metrica]), 0);
  const maximos = { tickets: maximoDe("tickets"), venta: maximoDe("venta") };
  const orden = [...BARRAS_RANKING].sort((a, b) => Number(b.metrica === metrica) - Number(a.metrica === metrica));
  return bloque.top.map((fila) => ({
    posicion: fila.posicion,
    nombre: fila.nombreOperador,
    sucursal: fila.nombreSucursal,
    ticketPromedio: `$ ${formatEntero.format(fila.ticketPromedio)}`,
    esVos: bloque.vos?.posicion === fila.posicion,
    barras: orden.map(({ metrica: metricaBarra, etiqueta, color, moneda }) => ({
      etiqueta,
      color,
      destacada: metricaBarra === metrica,
      porcentaje: maximos[metricaBarra] > 0 ? (Math.max(fila[metricaBarra], 0) / maximos[metricaBarra]) * 100 : 0,
      texto: formatNumeroAbreviado(fila[metricaBarra], { moneda }),
    })),
  }));
};

/** "Te faltan $ 34.515 de venta" / "Te falta 1 ticket". */
const teFalta = (metrica: MetricaRanking, valor: number) => {
  if (metrica === "venta") return `Te faltan $ ${formatEntero.format(valor)} de venta`;
  const tickets = Math.ceil(valor);
  return tickets === 1 ? "Te falta 1 ticket" : `Te faltan ${formatEntero.format(tickets)} tickets`;
};

export type FilaVosRanking = { posicion: number; detalle: string | null };

/** Color de tu dona en ese ranking, para resaltar tu fila igual. */
export const colorVosRanking = (bloque: RankingBloque) =>
  bloque.vos && bloque.vos.posicion > 0 ? colorDePorcentaje(bloque.vos.porcentaje) : undefined;

/** Tu fila al final de la lista, solo si quedaste afuera de los que se muestran (y vendiste). */
export const filaVosRanking = (bloque: RankingBloque, metrica: MetricaRanking): FilaVosRanking | null => {
  const { vos, top } = bloque;
  if (!vos || vos.posicion === 0 || top.some((fila) => fila.posicion === vos.posicion)) return null;
  return {
    posicion: vos.posicion,
    detalle: vos.faltaTop != null ? `${teFalta(metrica, vos.faltaTop)} para entrar a los ${top.length} primeros` : null,
  };
};

const RANKINGS = ALCANCES_RANKING.flatMap((alcance) =>
  METRICAS_RANKING.map((metrica) => ({
    id: `${alcance.value}-${metrica.value}`,
    etiqueta: `${alcance.label} · ${metrica.label}`,
    alcance: alcance.value,
    metrica: metrica.value,
  })),
);

/** Tus 4 puestos como donas (mismos colores y calificación que Resumen): el puesto al centro y a cuántos superaste. */
export const donasRanking = (data: PortalRankingResponse): DonaVentas[] =>
  RANKINGS.map(({ id, etiqueta, alcance, metrica }) => {
    const vos = data[alcance]?.[metrica]?.vos ?? null;
    // Posición 0: no vendió en ese ranking.
    if (!vos || vos.posicion === 0) {
      return { id, titulo: etiqueta, porcentaje: 0, principal: "—", secundario: "Sin ventas", deshabilitada: true };
    }
    return {
      id,
      titulo: etiqueta,
      porcentaje: vos.porcentaje,
      principal: `#${vos.posicion}`,
      secundario: `Superaste al ${formatUnDecimal.format(vos.porcentaje)}%`,
      detalle: { calificacion: calificacionDePorcentaje(vos.porcentaje), lineas: [] },
    };
  });

/** `color`: el de su dona. */
export type ParaSubirRanking = { id: string; etiqueta: string; color: string; textos: string[] };

/** Lo que te falta en cada ranking, para el bloque de abajo de todo. */
export const paraSubirRanking = (data: PortalRankingResponse): ParaSubirRanking[] =>
  RANKINGS.flatMap(({ id, etiqueta, alcance, metrica }) => {
    const bloque = data[alcance]?.[metrica];
    const vos = bloque?.vos;
    if (!bloque || !vos || vos.posicion === 0) return [];
    const color = colorDePorcentaje(vos.porcentaje);
    if (vos.posicion === 1) return [{ id, etiqueta, color, textos: ["¡Sos el primero! Defendé el puesto."] }];
    const textos = [
      ...(vos.faltaSiguiente != null ? [`${teFalta(metrica, vos.faltaSiguiente)} para el puesto ${vos.posicion - 1}`] : []),
      ...(vos.faltaTop != null ? [`${teFalta(metrica, vos.faltaTop)} para entrar a los ${bloque.top.length} primeros`] : []),
    ];
    return textos.length > 0 ? [{ id, etiqueta, color, textos }] : [];
  });
