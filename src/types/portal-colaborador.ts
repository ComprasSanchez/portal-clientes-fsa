export type PortalColaboradorResponse = {
  es_colaborador: boolean;
  /** Legajo del operador; lo usa el servidor para pedir las ventas al Data Warehouse. */
  legajo?: string | null;
};

export type RankingResumen = { posicion: number; total: number };

/** Dona de abajo: el número del centro y cuánto se llena. */
export type IndicadorSecundario = {
  /** Monto o cantidad, sin redondear. */
  valor: number;
  /** Cumplimiento; puede pasar de 100. */
  porcentaje: number;
};

/** Dona de arriba: lo mismo, más rankings y variación. */
export type IndicadorPrincipal = IndicadorSecundario & {
  rankingEmpresa: RankingResumen | null;
  rankingSucursal: RankingResumen | null;
  /** %, con signo, contra el mes del día (modo día) o el mes anterior (modo mes). */
  variacion: number | null;
};

/** Ritmo: solo porcentaje (sin valor), venta por día y variaciones de tickets. */
export type IndicadorRitmo = {
  /** Cumplimiento; puede pasar de 100. */
  porcentaje: number;
  ventaPorDia: { promedio: number; mediana: number } | null;
  /** %, con signo. */
  variacionTicketsPorDia: number | null;
  /** %, con signo. */
  variacionTicket: number | null;
};

/** Tu parte de la sucursal. */
export type IndicadorParteSucursal = {
  /** Tu participación en la venta de la sucursal, en %; va en el centro. */
  valor: number;
  /** Cuánto se llena la dona y su color (lo calcula el back). */
  porcentaje: number;
  /** Lo que le tocaría a cada operador si fuera parejo, en %. */
  partePareja: number;
  /** Cantidad de operadores de la sucursal. */
  operadores: number;
  nombreSucursal: string;
};

/** Tickets por día: solo porcentaje (centro, llenado y color) y promedios de tickets por día. */
export type IndicadorTicketsPorDia = {
  porcentaje: number;
  /** Tus tickets promedio por día en el mes de la fecha elegida (completo o en curso). */
  ticketPromedioDia: number | null;
  /** Lo mismo para toda la empresa, en el mismo mes; contra esto se compara. */
  ticketPromedioDiaEmpresa: number | null;
};

/** Contra quién más facturo: la persona (y su sucursal) con más peso en tu venta. */
export type IndicadorContraQuien = {
  /** En %, "de su venta"; va en el centro y pinta la dona. */
  porcentaje: number;
  nombreOperador: string;
  nombreSucursal: string;
  /** Monto facturado con esa persona. */
  venta: number;
};

/** Valores de referencia para "Lo esperado de vos" (cuentan a todos los operadores). */
export type MetasResumen = {
  /** Venta de la sucursal en el período / operadores que vendieron. */
  ventaPromedioSucursal: number | null;
  /** Tickets de las sucursales en el período / sus operadores. */
  cantidadTicketsPromedioEmpresa: number | null;
  /** Venta / tickets de las sucursales en el período. */
  ticketPromedioEmpresa: number | null;
  /** Tu venta por día con ventas, en todo el mes anterior. */
  diaPromedio: number | null;
};

/** Cada indicador en `null` se muestra deshabilitado. */
export type PortalResumenColaboradorResponse = {
  desde: string;
  hasta: string;
  indicadoresPrincipales: {
    venta: IndicadorPrincipal | null;
    tickets: IndicadorPrincipal | null;
    ticketPromedio: IndicadorPrincipal | null;
    ritmo: IndicadorRitmo | null;
  };
  indicadoresSecundarios: {
    tareas: IndicadorSecundario | null;
    esperado: IndicadorSecundario | null;
    parteSucursal: IndicadorParteSucursal | null;
    ticketsPorDia: IndicadorTicketsPorDia | null;
    contraQuien: IndicadorContraQuien | null;
  };
  metas: MetasResumen | null;
};
