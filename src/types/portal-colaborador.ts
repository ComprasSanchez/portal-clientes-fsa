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

/** Venta, tickets y ticket promedio de alguien (o un promedio) en el período. */
type TotalesRendimiento = {
  venta: number;
  tickets: number;
  ticketPromedio: number;
};

export type OperadorLocal = {
  nombreOperador: string;
  venta: number;
  tickets: number;
  /** % de la venta del local. */
  parte: number;
  vos: boolean;
};

/** GET /mi-rendimiento: "Cómo te fue". Cada bloque en `null` se muestra sin datos. */
export type PortalMiRendimientoResponse = {
  periodo: "dia" | "mes";
  desde: string;
  hasta: string;
  vos:
    | (TotalesRendimiento & {
        diasTrabajados: number;
        ventaPorDia: number;
        ticketsPorDia: number;
        /** %, con signo. */
        variacion: { venta: number | null; tickets: number | null; ticketPromedio: number | null } | null;
      })
    | null;
  /** Tu mes anterior completo: contra esto se mide lo esperado. */
  esperado:
    | (TotalesRendimiento & {
        desde: string;
        hasta: string;
        diasTrabajados: number;
        ventaPorDia: number;
        ticketsPorDia: number;
      })
    | null;
  local: {
    nombreSucursal: string;
    operadores: OperadorLocal[];
    venta: number;
    tickets: number;
    /** Por operador. */
    ventaPromedio: number;
    ventaPorDia: number;
    /** Por operador. */
    ticketsPromedio: number;
    ticketsPorDia: number;
    ticketPromedio: number;
    parte: number;
    partePareja: number;
  } | null;
  empresa: {
    sucursales: number;
    filas: number;
    operadores: number;
    diasOperador: number;
    venta: number;
    tickets: number;
    /** Por operador. */
    ventaPromedio: number;
    ventaPorDia: number;
    /** Por operador. */
    ticketsPromedio: number;
    ticketsPorDia: number;
    ticketPromedio: number;
  } | null;
  top: {
    primero: TotalesRendimiento & { nombreOperador: string; nombreSucursal: string };
    vos: RankingResumen | null;
  } | null;
  /** Cuánto más (o menos) que cada referencia, en % con signo. */
  contra: {
    local: TotalesRendimiento | null;
    empresa: TotalesRendimiento | null;
    top: TotalesRendimiento | null;
  } | null;
  /** Tu venta de cada día del período (o del mes del día elegido). */
  dias: { fecha: string; venta: number; tickets: number }[] | null;
  /** Tus tickets y tu ticket promedio por hora (0-23). */
  ticketHora: { hora: number; tickets: number; ticketPromedio: number }[] | null;
  objetivos: Record<string, { valor: number; referencia: number; cumplido: boolean }> | null;
};

export type OperadorRanking = TotalesRendimiento & {
  posicion: number;
  nombreOperador: string;
  nombreSucursal: string;
};

/** Un ranking (por venta o por tickets): los primeros y tu puesto. */
export type RankingBloque = {
  top: OperadorRanking[];
  /**
   * `posicion`: 0 si no vendiste en ese ranking. `porcentaje`: % de operadores que quedan detrás.
   * `faltaTop`: para empatar al último de los primeros (null si ya estás). `faltaSiguiente`: para empatar al de arriba.
   */
  vos: { posicion: number; porcentaje: number; faltaTop: number | null; faltaSiguiente: number | null } | null;
};

/** GET /ranking: rankings de la empresa y de tu sucursal. */
export type PortalRankingResponse = {
  periodo: "dia" | "mes";
  desde: string;
  hasta: string;
  empresa: { venta: RankingBloque; tickets: RankingBloque } | null;
  sucursal: { venta: RankingBloque; tickets: RankingBloque } | null;
};

