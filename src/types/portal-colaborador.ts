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
    ticketsPorDia: IndicadorSecundario | null;
    contraQuien: IndicadorSecundario | null;
  };
};
