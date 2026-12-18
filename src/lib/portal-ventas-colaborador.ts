import { formatPortalPoints } from "@/lib/portal-puntos";
import type {
  IndicadorContraQuien,
  IndicadorParteSucursal,
  IndicadorPrincipal,
  IndicadorTicketsPorDia,
  PortalMiRendimientoResponse,
  PortalResumenColaboradorResponse,
  RankingResumen,
} from "@/types/portal-colaborador";
import type { SociosView } from "@/types/socios";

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

const esFechaReal = (fecha: string) => {
  const date = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(fecha);
};

/** Período de `?periodo=&fecha=`; si falta, es inválido o queda fuera de los últimos 12 meses, el mes en curso. */
export const periodoDeParams = (
  params: { get: (name: string) => string | null },
  hoy: string,
): PeriodoVentas => {
  const modo = params.get("periodo");
  const fecha = params.get("fecha") ?? "";
  const mesMinimo = ultimosMeses(hoy)[MESES_ELEGIBLES - 1].value;
  if (modo === "mes" && /^\d{4}-\d{2}$/.test(fecha) && fecha >= mesMinimo && fecha <= hoy.slice(0, 7)) {
    return { modo, valor: fecha };
  }
  if (
    modo === "dia" &&
    /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
    esFechaReal(fecha) &&
    fecha >= `${mesMinimo}-01` &&
    fecha <= hoy
  ) {
    return { modo, valor: fecha };
  }
  return { modo: "mes", valor: hoy.slice(0, 7) };
};

/** Link a una sub-sección de Ventas con el período elegido. */
export const hrefVentas = (view: SociosView, periodo: PeriodoVentas) =>
  `/socios?${new URLSearchParams({ view, periodo: periodo.modo, fecha: periodo.valor })}`;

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
  /** Qué mide la dona; se ve al pasar el mouse. */
  ayuda?: string;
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

// Sin `valor`, el centro muestra el porcentaje.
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
const AYUDA_DONAS: Record<string, string> = {
  venta: "Tu venta neta del período y cómo quedás en comparación con la empresa y tu sucursal.",
  tickets: "Cantidad de tickets que hiciste en el período.",
  "ticket-promedio": "Tu venta dividida por tus tickets.",
  tareas: "Tareas del checklist que ya marcaste. Próximamente.",
  esperado: "Cuántas de las 6 referencias estás cumpliendo.",
  "parte-sucursal": "Qué porcentaje de la venta de tu sucursal es tuyo.",
  "tickets-por-dia": "Tus tickets diarios del período contra el promedio de la empresa.",
  "contra-quien": "Tu venta comparada con la del que más vendió.",
};

const conAyuda = (dona: DonaVentas): DonaVentas => ({ ...dona, ayuda: AYUDA_DONAS[dona.id] });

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
  ].map(conAyuda);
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
  ]
    .map(conAyuda)
    // Las de abajo que vienen apagadas todavía no existen: "Próximamente" en vez de "Sin datos".
    .map((dona) => (dona.deshabilitada ? { ...dona, secundario: "Próximamente" } : dona));
};

/** Color fijo de la dona de "Cómo te fue". */
export const COLOR_COMO_TE_FUE = "#E6007E";

export type TarjetaComoTeFue = {
  id: string;
  titulo: string;
  /** Mismo número que el centro de la dona de Resumen. */
  valor: string;
  /** Color del tramo, para la calificación. */
  color: string;
  detalle?: DonaVentas["detalle"];
  /** Sin datos del indicador. */
  sinDatos?: boolean;
  /** Dona fucsia: tu % contra el primero de la empresa. */
  dona: { porcentaje: number; principal: string; secundario: string };
  /** Barras de comparación: vos, lo esperado, tu local, la empresa y el mejor. */
  barras: BarraComparacion[];
  /** Tu diferencia contra el local, la empresa y el top. */
  comparaciones: FilaVariacion[];
  /** "Para mejorar": contra tu esperado y contra el top. */
  paraMejorar: string[];
  /** "Tu plan": una frase; los trozos con `negrita` son la acción. */
  plan: TrozoTexto[] | null;
  /** Venta por día (Tu venta) o por hora (tickets y ticket promedio). */
  enElTiempo: { titulo: string; barras: BarraTiempo[] } | null;
};

/** Barra por día u hora; la mejor va en verde y la peor en amarillo. */
export type BarraTiempo = {
  etiqueta: string;
  valor: number;
  texto: string;
  color: string;
  /** "el mejor" / "el peor", para lectores de pantalla. */
  nota?: string;
  /** Renglones del tooltip: todo lo que trae ese día u hora. */
  detalle: string[];
};

// Mejor: el verde oscuro de las pastillas que suben. Peor: amarillo.
const COLOR_BARRA_MEJOR = "#065f46";
const COLOR_BARRA_PEOR = "#EAB308";
const COLOR_BARRA_TIEMPO = "#9bc8d2";

export type TrozoTexto = { texto: string; negrita?: boolean };

/** Fila "etiqueta … valor"; con `variacion`, el valor lleva flecha y signo. */
export type FilaVariacion = { etiqueta: string; texto: string; variacion?: number };

const formatConSigno = (variacion: number) =>
  `${variacion > 0 ? "+" : variacion < 0 ? "−" : ""}${formatUnDecimal.format(Math.abs(variacion))}%`;

/** Fila "Contra …" con el % que manda el back; sin dato, no va. */
const filaContra = (etiqueta: string, variacion: number | null | undefined): FilaVariacion[] =>
  variacion == null ? [] : [{ etiqueta, texto: formatConSigno(variacion), variacion }];

export type BarraComparacion = { etiqueta: string; valor: number; texto: string; color: string };

// Colores fijos por referencia, iguales en las tres tarjetas.
const REFERENCIAS_COMO_TE_FUE = [
  { etiqueta: "Vos", color: "#2563EB" },
  { etiqueta: "Esperado", color: "#F59E0B" },
  { etiqueta: "Tu local", color: "#38BDF8" },
  { etiqueta: "Empresa", color: "#8B5CF6" },
  { etiqueta: "Top", color: COLOR_COMO_TE_FUE },
];

type MetricaComoTeFue = "venta" | "tickets" | "ticketPromedio";

const METRICAS_COMO_TE_FUE: { id: string; titulo: string; metrica: MetricaComoTeFue; moneda: boolean }[] = [
  { id: "venta", titulo: "Tu venta", metrica: "venta", moneda: true },
  { id: "tickets", titulo: "Tus tickets", metrica: "tickets", moneda: false },
  { id: "ticket-promedio", titulo: "Tu ticket promedio", metrica: "ticketPromedio", moneda: true },
];

/**
 * Lo esperado, en la misma escala que lo tuyo: tu mes anterior por día trabajado
 * (por los días que trabajaste, en modo mes). El ticket promedio va tal cual.
 */
const esperadoDe = (data: PortalMiRendimientoResponse, metrica: MetricaComoTeFue) => {
  const { esperado, vos } = data;
  if (!esperado) return null;
  if (metrica === "ticketPromedio") return esperado.ticketPromedio;
  const porDia = metrica === "venta" ? esperado.ventaPorDia : esperado.ticketsPorDia;
  return data.periodo === "dia" ? porDia : vos ? porDia * vos.diasTrabajados : null;
};

const formatMillonesUnDecimal = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

// Formatos de los consejos: venta en millones, tickets enteros y ticket en pesos.
const textoVenta = (valor: number) => `$ ${formatMillonesUnDecimal.format(valor / 1_000_000)} M`;
const textoTickets = (valor: number) => formatEntero.format(Math.round(valor));
const textoTicket = (valor: number) => `$ ${formatEntero.format(valor)}`;
const FORMATO_CONSEJO: Record<MetricaComoTeFue, (valor: number) => string> = {
  venta: textoVenta,
  tickets: textoTickets,
  ticketPromedio: textoTicket,
};

/** "Para mejorar" y "Tu plan" de una tarjeta; sin los datos que pide cada texto, ese texto no va. */
const consejosComoTeFue = (
  data: PortalMiRendimientoResponse,
  metrica: MetricaComoTeFue,
): { paraMejorar: string[]; plan: TrozoTexto[] | null } => {
  const { vos, top } = data;
  const tuyo = vos?.[metrica];
  const esperado = esperadoDe(data, metrica);
  const delTop = top?.primero[metrica];
  if (!vos || tuyo == null) return { paraMejorar: [], plan: null };

  const formato = FORMATO_CONSEJO[metrica];
  const mesAnterior = data.esperado ? nombreMes(data.esperado.desde) : "";
  const ticketsEsperados = esperadoDe(data, "tickets");
  const ticketEsperado = esperadoDe(data, "ticketPromedio");
  const paraMejorar: string[] = [];

  // Párrafo 1: contra tu propio esperado.
  if (esperado != null) {
    const diferencia = Math.abs(esperado - tuyo);
    const abajo = tuyo < esperado;
    paraMejorar.push(
      {
        venta: abajo
          ? `Para llegar a tu día promedio de ${mesAnterior} (${formato(esperado)}) te faltaron ${formato(diferencia)}.`
          : `Superaste tu día promedio de ${mesAnterior} por ${formato(diferencia)}.`,
        tickets: abajo
          ? `Te faltaron ${formato(diferencia)} tickets para tu promedio (${formato(esperado)}). Equivale a unos ${textoVenta(diferencia * vos.ticketPromedio)} de venta.`
          : `Atendiste ${formato(diferencia)} clientes más que tu promedio.`,
        ticketPromedio: abajo
          ? `Tu ticket quedó ${formato(diferencia)} abajo de tu promedio (${formato(esperado)}). Con tu promedio, el día sumaba ${textoVenta(diferencia * vos.tickets)} más.`
          : `Tu ticket superó tu promedio por ${formato(diferencia)}. Seguí así.`,
      }[metrica],
    );
  }

  // Párrafo 2: contra el que más vendió.
  if (top && delTop != null) {
    const quien = `${top.primero.nombreOperador} (${top.primero.nombreSucursal})`;
    const diferencia = delTop - tuyo;
    const abajo = tuyo < delTop;
    paraMejorar.push(
      {
        venta: abajo
          ? `Quien más vendió fue ${quien} con ${formato(delTop)}: te separan ${formato(diferencia)}.`
          : "Fuiste quien más vendió de la empresa ese día.",
        tickets: abajo
          ? `${quien} hizo ${formato(delTop)} tickets: te faltan ${formato(diferencia)}, unos ${textoVenta(diferencia * vos.ticketPromedio)} de venta.`
          : "Fuiste quien más tickets hizo en la empresa.",
        ticketPromedio: abajo
          ? `${quien} tuvo ${formato(delTop)} de ticket: te faltan ${formato(diferencia)} por ticket.`
          : "Tuviste el ticket más alto de la empresa.",
      }[metrica],
    );
  }

  return {
    paraMejorar,
    plan: planComoTeFue(metrica, vos, horasDe(data), esperado, ticketsEsperados, ticketEsperado, mesAnterior),
  };
};

type Horas = { pico: number | null; peor: { hora: number; ticketPromedio: number } | null };

/** Hora pico (más tickets) y peor hora (ticket promedio más bajo, sin contar las de $ 0). */
const horasDe = (data: PortalMiRendimientoResponse): Horas => {
  const horas = (data.ticketHora ?? []).filter(
    (fila) => Number.isFinite(fila.tickets) && Number.isFinite(fila.ticketPromedio),
  );
  if (horas.length === 0) return { pico: null, peor: null };
  const pico = horas.reduce((mejor, fila) => (fila.tickets > mejor.tickets ? fila : mejor));
  const conTicket = horas.filter((fila) => fila.ticketPromedio > 0);
  const peor = conTicket.length
    ? conTicket.reduce((peor, fila) => (fila.ticketPromedio < peor.ticketPromedio ? fila : peor))
    : null;
  return { pico: pico.hora, peor };
};

const formatDiaLargo = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const formatDiaCorto = new Intl.DateTimeFormat("es-AR", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
});

/** Marca la barra más alta (mejor) y la más baja (peor); la peor no se marca si vale 0. */
const marcarMejorYPeor = (barras: Omit<BarraTiempo, "color" | "nota">[]): BarraTiempo[] => {
  const valores = barras.map((barra) => barra.valor);
  const mejor = barras.length > 1 ? valores.indexOf(Math.max(...valores)) : -1;
  const minimo = Math.min(...valores);
  const peor = barras.length > 1 && minimo > 0 ? valores.indexOf(minimo) : -1;
  return barras.map((barra, index) =>
    index === mejor
      ? { ...barra, color: COLOR_BARRA_MEJOR, nota: "el mejor" }
      : index === peor
        ? { ...barra, color: COLOR_BARRA_PEOR, nota: "el peor" }
        : { ...barra, color: COLOR_BARRA_TIEMPO },
  );
};

/** Venta por día para Tu venta; tickets o ticket promedio por hora para las otras dos. */
const enElTiempoDe = (
  data: PortalMiRendimientoResponse,
  metrica: MetricaComoTeFue,
): TarjetaComoTeFue["enElTiempo"] => {
  if (metrica === "venta") {
    const dias = (data.dias ?? []).filter((dia) => Number.isFinite(dia.venta));
    if (dias.length === 0) return null;
    return {
      titulo: `Tu venta día por día en ${nombreMes(data.desde)}`,
      barras: marcarMejorYPeor(
        dias.map((dia) => {
          const fecha = new Date(`${dia.fecha}T00:00:00Z`);
          const texto = formatNumeroAbreviado(dia.venta, { moneda: true });
          const largo = formatDiaLargo.format(fecha).replace(",", "");
          return {
            etiqueta: formatDiaCorto.format(fecha).replace(".", ""),
            valor: dia.venta,
            texto,
            detalle: [
              largo.charAt(0).toUpperCase() + largo.slice(1),
              `Venta: ${texto}`,
              ...(Number.isFinite(dia.tickets) ? [`Tickets: ${formatEntero.format(dia.tickets)}`] : []),
            ],
          };
        }),
      ),
    };
  }
  const horas = (data.ticketHora ?? []).filter((fila) => Number.isFinite(fila[metrica]));
  if (horas.length === 0) return null;
  return {
    titulo: metrica === "tickets" ? "Tus tickets hora por hora" : "Tu ticket promedio hora por hora",
    barras: marcarMejorYPeor(
      horas.map((fila) => ({
        etiqueta: `${fila.hora} h`,
        valor: fila[metrica],
        texto: formatNumeroAbreviado(fila[metrica], { moneda: metrica === "ticketPromedio" }),
        detalle: [
          `De ${fila.hora} a ${fila.hora + 1} h`,
          ...(Number.isFinite(fila.tickets) ? [`Tickets: ${formatEntero.format(fila.tickets)}`] : []),
          ...(Number.isFinite(fila.ticketPromedio)
            ? [`Ticket promedio: ${formatNumeroAbreviado(fila.ticketPromedio, { moneda: true })}`]
            : []),
        ],
      })),
    ),
  };
};

/** "Tu plan": apunta a la parte que quedó abajo. */
const planComoTeFue = (
  metrica: MetricaComoTeFue,
  vos: NonNullable<PortalMiRendimientoResponse["vos"]>,
  horas: Horas,
  esperado: number | null,
  ticketsEsperados: number | null,
  ticketEsperado: number | null,
  mesAnterior: string,
): TrozoTexto[] | null => {
  if (metrica === "venta") {
    if (ticketsEsperados == null || ticketEsperado == null) return null;
    const ticketsBien = vos.tickets >= ticketsEsperados;
    const ticketBien = vos.ticketPromedio >= ticketEsperado;
    if (ticketsBien && ticketBien) {
      return [{ texto: "Estuviste bien en clientes y en ticket: " }, { texto: "seguí así", negrita: true }, { texto: "." }];
    }
    if (!ticketsBien && ticketBien) {
      return [
        { texto: "Tu ticket está bien, el foco son los clientes: " },
        { texto: `sumá ${textoTickets(ticketsEsperados - vos.tickets)} tickets`, negrita: true },
        { texto: "." },
      ];
    }
    if (ticketsBien) {
      return [
        { texto: "Atendiste bien el volumen, el foco es el ticket: " },
        { texto: "ofrecé un producto más por venta", negrita: true },
        { texto: "." },
      ];
    }
    return [
      { texto: `Volvé a tu nivel de ${mesAnterior}`, negrita: true },
      { texto: `: ${textoTickets(ticketsEsperados)} tickets y ${textoTicket(ticketEsperado)} de ticket.` },
    ];
  }

  if (esperado == null) return null;
  const bien = vos[metrica] >= esperado;

  if (metrica === "tickets") {
    if (horas.pico == null) return null;
    return bien
      ? [
          { texto: "Mantené tu ritmo de clientes", negrita: true },
          { texto: `. Tu hora más movida es a las ${horas.pico} h.` },
        ]
      : [
          { texto: `Tu hora más movida es a las ${horas.pico} h: ` },
          { texto: "asegurate de estar en caja en ese horario", negrita: true },
          { texto: "." },
        ];
  }

  if (bien) {
    return [{ texto: "Ese día tu ticket fue muy bueno: " }, { texto: "repetí lo que ofreciste", negrita: true }, { texto: "." }];
  }
  if (!horas.peor) return null;
  return [
    { texto: `Tu ticket más bajo es a las ${horas.peor.hora} h (${textoTicket(horas.peor.ticketPromedio)}): ` },
    { texto: "ofrecé complementos en ese horario", negrita: true },
    { texto: "." },
  ];
};

/** Tarjetas de "Cómo te fue": tu valor, variación, tu % contra el primero y las barras de comparación. */
export const tarjetasComoTeFue = (
  data: PortalMiRendimientoResponse,
  periodo: PeriodoVentas,
): TarjetaComoTeFue[] =>
  METRICAS_COMO_TE_FUE.map(({ id, titulo, metrica, moneda }) => {
    const tuyo = data.vos?.[metrica];
    const variacion = data.vos?.variacion?.[metrica];
    const contraTop = data.contra?.top?.[metrica];
    // -46,5% contra el top = llegás al 53,5% del top.
    const delTop = contraTop == null ? null : Math.round((100 + contraTop) * 10) / 10;
    const ticketsOVenta = metrica === "tickets" ? "ticketsPromedio" : "ventaPromedio";
    // Tu local y la empresa: promedio por operador (el ticket promedio, el del conjunto).
    const comparacion = [
      tuyo,
      esperadoDe(data, metrica),
      metrica === "ticketPromedio" ? data.local?.ticketPromedio : data.local?.[ticketsOVenta],
      metrica === "ticketPromedio" ? data.empresa?.ticketPromedio : data.empresa?.[ticketsOVenta],
      data.top?.primero[metrica],
    ];
    return {
      id,
      titulo,
      valor: tuyo == null ? "—" : formatNumeroAbreviado(tuyo, { moneda }),
      color: COLOR_COMO_TE_FUE,
      sinDatos: tuyo == null,
      detalle:
        variacion == null
          ? undefined
          : {
              lineas: [[{ variacion, texto: `${formatVariacion(variacion)} ${textoComparacion(periodo)}` }]],
            },
      dona:
        delTop == null
          ? { porcentaje: 0, principal: "—", secundario: "Sin datos" }
          : {
              porcentaje: delTop,
              principal: `${formatUnDecimal.format(delTop)}%`,
              secundario: "del top",
            },
      // Sin dato, esa barra no se muestra.
      barras: REFERENCIAS_COMO_TE_FUE.flatMap((referencia, index) => {
        const valor = comparacion[index];
        return valor == null ? [] : [{ ...referencia, valor, texto: formatNumeroAbreviado(valor, { moneda }) }];
      }),
      comparaciones: [
        ...filaContra("Contra tu local", data.contra?.local?.[metrica]),
        ...filaContra("Contra la empresa", data.contra?.empresa?.[metrica]),
        ...filaContra("Contra el top", contraTop),
      ],
      ...consejosComoTeFue(data, metrica),
      enElTiempo: enElTiempoDe(data, metrica),
    };
  });

export type MetaColaborador = {
  id: string;
  texto: string;
  comparacion: string;
  cumplida: boolean;
  /** Se muestra pero apagada: todavía no hay datos. */
  deshabilitada?: boolean;
};

const formatDiaMetas = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const formatMesMetas = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "Lo esperado de vos · diciembre 2026" o, en modo día, "· lunes 7 de diciembre". */
export const tituloMetas = (periodo: PeriodoVentas) => {
  const [year, month, day = 1] = periodo.valor.split("-").map(Number);
  const fecha = new Date(Date.UTC(year, month - 1, day));
  const texto =
    periodo.modo === "dia"
      ? formatDiaMetas.format(fecha).replace(",", "")
      : formatMesMetas.format(fecha).replace(" de ", " ");
  return `Lo esperado de vos · ${texto}`;
};

/** Meta "lo tuyo ≥ la referencia"; sin alguno de los dos datos, no se muestra. */
const metaContra = (
  id: string,
  texto: string,
  tuyo: number | null | undefined,
  referencia: number | null | undefined,
  moneda = false,
): MetaColaborador | null =>
  tuyo == null || referencia == null
    ? null
    : {
        id,
        texto,
        comparacion: `${formatNumeroAbreviado(tuyo, { moneda })} contra ${formatNumeroAbreviado(referencia, { moneda })}`,
        cumplida: tuyo >= referencia,
      };

/** Metas del período; las que no tienen datos quedan afuera, salvo las que todavía no existen. */
export const metasDeResumen = (
  ventas: PortalResumenColaboradorResponse,
  periodo: PeriodoVentas,
): MetaColaborador[] => {
  const { metas, indicadoresPrincipales: indicadores } = ventas;
  if (!metas) return [];
  const mes = nombreMes(periodo.valor);
  // Solo en modo día: la venta de ese día contra tu día promedio.
  const ventaDelDia = periodo.modo === "dia" ? indicadores?.venta?.valor : null;

  return [
    metaContra(
      "venta-sucursal",
      "Venta igual o mayor al promedio de tu sucursal",
      indicadores?.venta?.valor,
      metas.ventaPromedioSucursal,
      true,
    ),
    metaContra(
      "tickets-empresa",
      "Tickets igual o más que el promedio de la empresa",
      indicadores?.tickets?.valor,
      metas.cantidadTicketsPromedioEmpresa,
    ),
    metaContra(
      "ticket-promedio-empresa",
      "Ticket promedio igual o mayor al de la empresa",
      indicadores?.ticketPromedio?.valor,
      metas.ticketPromedioEmpresa,
      true,
    ),
    metaContra("dia-promedio", "Venta igual o mayor a tu día promedio", ventaDelDia, metas.diaPromedio, true),
    // TODO: todavía no hay datos de llegadas tarde; se muestra apagada.
    {
      id: "llegadas-tarde",
      texto: `Sin llegadas tarde en ${mes}`,
      comparacion: "Próximamente",
      cumplida: false,
      deshabilitada: true,
    },
  ].filter((meta): meta is MetaColaborador => meta !== null);
};
