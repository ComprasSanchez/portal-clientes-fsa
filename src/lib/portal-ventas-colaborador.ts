import { formatPortalPoints } from "@/lib/portal-puntos";
import type {
  IndicadorContraQuien,
  IndicadorParteSucursal,
  IndicadorPrincipal,
  IndicadorRitmo,
  IndicadorTicketsPorDia,
  PortalResumenColaboradorResponse,
  RankingResumen,
} from "@/types/portal-colaborador";

export type ModoPeriodo = "dia" | "mes";

/** `valor`: YYYY-MM-DD si es un día, YYYY-MM si es un mes. */
export type PeriodoVentas = { modo: ModoPeriodo; valor: string };

export type OpcionMes = { value: string; label: string };

const MESES_ELEGIBLES = 12;

const pad = (n: number) => String(n).padStart(2, "0");

const formatMes = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Hoy en Córdoba, YYYY-MM-DD. */
export const hoyCordoba = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Cordoba",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

/** El mes en curso y los 11 anteriores, del más nuevo al más viejo. */
export const ultimosMeses = (hoy: string): OpcionMes[] => {
  const [year, month] = hoy.split("-").map(Number);
  return Array.from({ length: MESES_ELEGIBLES }, (_, i) => {
    const date = new Date(Date.UTC(year, month - 1 - i, 1));
    const label = formatMes.format(date).replace(" de ", " ");
    return {
      value: `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`,
      label: label.charAt(0).toUpperCase() + label.slice(1),
    };
  });
};

const formatUnDecimal = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

const formatEntero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** Abrevia desde 100.000: 3.868.995 → "3,9 M" (un decimal), 161.667 → "162 C", 99.999 → "99.999". Con moneda, "$ " adelante. */
export const formatNumeroAbreviado = (valor: number, { moneda = false } = {}) => {
  const abs = Math.abs(valor);
  // 999.500 redondea a "1.000 C": desde ahí ya va en millones.
  const numero =
    abs >= 999_500
      ? `${formatUnDecimal.format(valor / 1_000_000)} M`
      : abs >= 100_000
        ? `${formatEntero.format(valor / 1_000)} C`
        : formatEntero.format(valor);
  return moneda ? `$ ${numero}` : numero;
};

// Tramos de las donas, de mayor a menor: color y calificación van juntos.
const TRAMOS = [
  { desde: 75, color: "#00B33C", calificacion: "Excelente" },
  { desde: 50, color: "#005CE6", calificacion: "Muy bien" },
  { desde: 25, color: "#F55C00", calificacion: "Bueno" },
  { desde: -Infinity, color: "#E60026", calificacion: "Malo" },
] as const;

const tramoDePorcentaje = (porcentaje: number) =>
  TRAMOS.find((tramo) => porcentaje >= tramo.desde) ?? TRAMOS[TRAMOS.length - 1];

/** Color por tramo: verde ≥ 75%, azul ≥ 50%, naranja ≥ 25%, rojo debajo. */
export const colorDePorcentaje = (porcentaje: number) => tramoDePorcentaje(porcentaje).color;

/** Excelente, Muy bien, Bueno o Malo, con los mismos tramos que el color. */
export const calificacionDePorcentaje = (porcentaje: number) =>
  tramoDePorcentaje(porcentaje).calificacion;

const formatNombreMes = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" });

/** Nombre del mes en minúscula; `desfase` -1 da el mes anterior. */
const nombreMes = (valor: string, desfase = 0) => {
  const [year, month] = valor.split("-").map(Number);
  return formatNombreMes.format(new Date(Date.UTC(year, month - 1 + desfase, 1)));
};

/** "Ritmo de Diciembre", también en modo día (el mes de esa fecha). */
export const tituloRitmo = (periodo: PeriodoVentas) => {
  const mes = nombreMes(periodo.valor);
  return `Ritmo de ${mes.charAt(0).toUpperCase()}${mes.slice(1)}`;
};

/** Contra qué compara la variación: el mes del día, o el mes anterior. */
export const textoComparacion = (periodo: PeriodoVentas) =>
  `vs ${nombreMes(periodo.valor, periodo.modo === "dia" ? 0 : -1)}`;

/** Trozo de una línea de detalle: etiqueta, flecha (si hay variación) y texto. */
export type TramoDetalle = { etiqueta?: string; variacion?: number; texto: string };

/** Una línea debajo de la dona; si tiene varios tramos, van separados. */
export type LineaDetalle = TramoDetalle[];

export type DonaVentas = {
  id: string;
  titulo: string;
  porcentaje: number;
  principal: string;
  secundario: string;
  /** Se muestra pero apagada: el indicador vino en `null`. */
  deshabilitada?: boolean;
  /** Líneas de abajo; la calificación solo en las principales. */
  detalle?: { calificacion?: string; lineas: LineaDetalle[] };
};

const formatVariacion = (variacion: number) => `${formatUnDecimal.format(Math.abs(variacion))}%`;

const lineaRanking = (nombre: string, ranking: RankingResumen | null): LineaDetalle | null =>
  ranking
    ? [
        {
          texto: `${nombre}: #${formatPortalPoints(ranking.posicion)} de ${formatPortalPoints(ranking.total)}`,
        },
      ]
    : null;

const sinVacias = (lineas: (LineaDetalle | null)[]) =>
  lineas.filter((linea): linea is LineaDetalle => linea !== null && linea.length > 0);

/** Venta, Tickets y Ticket promedio: rankings y variación contra el período de comparación. */
const lineasPrincipal = (indicador: IndicadorPrincipal, periodo: PeriodoVentas) =>
  sinVacias([
    lineaRanking("Empresa", indicador.rankingEmpresa ?? null),
    lineaRanking("Sucursal", indicador.rankingSucursal ?? null),
    indicador.variacion == null
      ? null
      : [
          {
            variacion: indicador.variacion,
            texto: `${formatVariacion(indicador.variacion)} ${textoComparacion(periodo)}`,
          },
        ],
  ]);

/** Ritmo: esperado, venta por día (promedio contra mediana) y variaciones de tickets. */
const lineasRitmo = (indicador: IndicadorRitmo) => {
  const { ventaPorDia, variacionTicketsPorDia, variacionTicket } = indicador;
  const tickets: LineaDetalle = [];
  if (variacionTicketsPorDia != null) {
    tickets.push({
      etiqueta: "Tk/día",
      variacion: variacionTicketsPorDia,
      texto: formatVariacion(variacionTicketsPorDia),
    });
  }
  if (variacionTicket != null) {
    tickets.push({ etiqueta: "Tk", variacion: variacionTicket, texto: formatVariacion(variacionTicket) });
  }
  return sinVacias([
    [{ texto: "Esperado: 100%" }],
    ventaPorDia
      ? [
          {
            // Venta por día: promedio vs mediana, corto para que entre en una línea.
            texto: `Día: ${formatNumeroAbreviado(ventaPorDia.promedio, { moneda: true })} vs ${formatNumeroAbreviado(ventaPorDia.mediana, { moneda: true })}`,
          },
        ]
      : null,
    tickets,
  ]);
};

// Sin `valor` (Ritmo), el centro muestra el porcentaje.
type IndicadorDona = { porcentaje: number; valor?: number };

const donaDeIndicador = (
  id: string,
  titulo: string,
  indicador: IndicadorDona | null | undefined,
  moneda = false,
): DonaVentas =>
  indicador
    ? {
        id,
        titulo,
        porcentaje: indicador.porcentaje,
        principal:
          indicador.valor === undefined
            ? `${formatUnDecimal.format(indicador.porcentaje)}%`
            : formatNumeroAbreviado(indicador.valor, { moneda }),
        secundario: `Superaste al ${formatUnDecimal.format(indicador.porcentaje)}%`,
      }
    : { id, titulo, porcentaje: 0, principal: "—", secundario: "Sin datos", deshabilitada: true };

/** Dona de arriba: suma la calificación y sus líneas; en `null` queda deshabilitada. */
const donaConDetalle = <T extends IndicadorDona>(
  id: string,
  titulo: string,
  indicador: T | null | undefined,
  lineas: (indicador: T) => LineaDetalle[],
  moneda = false,
): DonaVentas => {
  const dona = donaDeIndicador(id, titulo, indicador, moneda);
  if (!indicador) return dona;
  return {
    ...dona,
    detalle: { calificacion: calificacionDePorcentaje(indicador.porcentaje), lineas: lineas(indicador) },
  };
};

/** Ritmo es un porcentaje: aunque el back mande `valor`, el centro muestra el % sin abreviar. */
const donaRitmo = (indicador: IndicadorRitmo | null | undefined, periodo: PeriodoVentas) => {
  const titulo = tituloRitmo(periodo);
  const dona = donaConDetalle(
    "ritmo",
    titulo,
    indicador ? { ...indicador, valor: undefined } : indicador,
    lineasRitmo,
  );
  // Debajo del porcentaje va "Ritmo de Diciembre" en lugar de "Superaste al".
  return indicador ? { ...dona, secundario: titulo } : dona;
};

/** Centro: tu parte (%) "de {sucursal}"; el llenado y el color salen de `porcentaje`. */
const donaParteSucursal = (indicador: IndicadorParteSucursal | null | undefined): DonaVentas => {
  const titulo = "Tu parte de la sucursal";
  if (!indicador) return donaDeIndicador("parte-sucursal", titulo, null);
  return {
    id: "parte-sucursal",
    titulo,
    porcentaje: indicador.porcentaje,
    principal: `${formatUnDecimal.format(indicador.valor)}%`,
    secundario: `de ${indicador.nombreSucursal}`,
    detalle: {
      lineas: [
        [{ texto: `Parte pareja: ${formatUnDecimal.format(indicador.partePareja)}%` }],
        [
          {
            texto: `${formatPortalPoints(indicador.operadores)} ${indicador.operadores === 1 ? "operador" : "operadores"}`,
          },
        ],
      ],
    },
  };
};

/** Tickets por día: el % va al centro; abajo, calificación y promedios (tuyo y de la empresa). */
const donaTicketsPorDia = (
  indicador: IndicadorTicketsPorDia | null | undefined,
  periodo: PeriodoVentas,
): DonaVentas =>
  donaConDetalle("tickets-por-dia", "Tickets por día", indicador, (datos) =>
    sinVacias([
      datos.ticketPromedioDia == null
        ? null
        : [
            {
              texto: `${formatUnDecimal.format(datos.ticketPromedioDia)} por día en ${nombreMes(periodo.valor)}`,
            },
          ],
      datos.ticketPromedioDiaEmpresa == null
        ? null
        : [{ texto: `Empresa: ${formatUnDecimal.format(datos.ticketPromedioDiaEmpresa)}` }],
    ]),
  );

/** Contra quién más facturo: % "de su venta" en el centro; abajo, la persona y el monto. */
const donaContraQuien = (indicador: IndicadorContraQuien | null | undefined): DonaVentas => {
  const titulo = "Contra quién más facturo";
  if (!indicador) return donaDeIndicador("contra-quien", titulo, null);
  return {
    id: "contra-quien",
    titulo,
    porcentaje: indicador.porcentaje,
    principal: `${formatUnDecimal.format(indicador.porcentaje)}%`,
    secundario: "de su venta",
    detalle: {
      lineas: [
        [{ texto: `${indicador.nombreOperador} - ${indicador.nombreSucursal}` }],
        [{ texto: formatNumeroAbreviado(indicador.venta, { moneda: true }) }],
      ],
    },
  };
};

// Si el back todavía no manda un bloque, sus donas salen deshabilitadas.
export const donasPrincipales = (
  ventas: PortalResumenColaboradorResponse,
  periodo: PeriodoVentas,
): DonaVentas[] => {
  const indicadores = ventas.indicadoresPrincipales;
  const principal = (indicador: IndicadorPrincipal) => lineasPrincipal(indicador, periodo);
  return [
    donaConDetalle("venta", "Venta", indicadores?.venta, principal, true),
    donaConDetalle("tickets", "Tickets", indicadores?.tickets, principal),
    donaConDetalle("ticket-promedio", "Ticket promedio", indicadores?.ticketPromedio, principal, true),
    donaRitmo(indicadores?.ritmo, periodo),
  ];
};

export const donasSecundarias = (
  ventas: PortalResumenColaboradorResponse,
  periodo: PeriodoVentas,
): DonaVentas[] => {
  const indicadores = ventas.indicadoresSecundarios;
  return [
    donaDeIndicador("tareas", "Tus tareas", indicadores?.tareas),
    donaDeIndicador("esperado", "Lo esperado de vos", indicadores?.esperado),
    donaParteSucursal(indicadores?.parteSucursal),
    donaTicketsPorDia(indicadores?.ticketsPorDia, periodo),
    donaContraQuien(indicadores?.contraQuien),
  ];
};
