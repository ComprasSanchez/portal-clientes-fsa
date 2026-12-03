// Calendario de fin de año: contrato de /api/portal/me/calendario (eventos-back, camelCase).

export type CalendarioTipoDia =
  | "TRIVIA"
  | "DESCUENTO_MARCA"
  | "SORTEO"
  | "RASPADITA"
  | "DESCUENTO_GENERAL";

export type CalendarioEstadoCasilla = "FUTURA" | "DISPONIBLE" | "ABIERTA" | "VENCIDA";

export type CalendarioPregunta = {
  id: string;
  texto: string;
  opciones: { id: string; texto: string }[];
};

export type CalendarioContenido =
  | { tipo: "TRIVIA"; puntos: number; preguntas: CalendarioPregunta[] }
  | { tipo: "DESCUENTO_MARCA"; marca: string; porcentaje: number; condiciones: string | null; imagenUrl: string | null }
  | { tipo: "SORTEO"; cantidadRegalos: number; queSeGana?: string | null; imagenUrl?: string | null }
  | { tipo: "RASPADITA"; premios: Pick<CalendarioPremio, "tipo" | "puntos" | "queSeGana">[] }
  | { tipo: "DESCUENTO_GENERAL"; titulo: string; detalle: string | null; condiciones: string | null };

/** Premio de la raspadita: puntos o un regalo. */
export type CalendarioPremio = {
  id: string;
  tipo: "PUNTOS" | "REGALO";
  puntos: number | null;
  queSeGana: string | null;
};

export type CalendarioResultado =
  | { tipo: "TRIVIA" }
  | { tipo: "DESCUENTO_MARCA" }
  | { tipo: "DESCUENTO_GENERAL" }
  | { tipo: "SORTEO"; cantidadRegalos: number }
  | { tipo: "RASPADITA"; premio: CalendarioPremio | null };

export type CalendarioCasilla = {
  fecha: string;
  /** null = el día todavía no tiene contenido cargado. */
  tipo: CalendarioTipoDia | null;
  estado: CalendarioEstadoCasilla;
  /** Solo viene si la abrió. */
  contenido: CalendarioContenido | null;
  resultado: CalendarioResultado | null;
  /** Frase cuando la raspadita no trae premio. */
  mensaje: string | null;
  /** Solo raspadita: lo que ganó (null = seguí participando). */
  raspadita?: {
    premio: CalendarioPremio | null;
    /** Ganó puntos pero no tiene cuenta de puntos: no se le acreditan. */
    sinCuentaPuntos: boolean;
    /** Regalo ya retirado: cuándo y dónde (null = pendiente). */
    retiradoAt?: string | null;
    sucursalRetiro?: string | null;
    /** Regalo sin retirar de un día que ya pasó: se retiraba ese mismo día. */
    vencido?: boolean;
  } | null;
  trivia: {
    respondida: boolean;
    /** true = todas bien. */
    correcta: boolean | null;
    /** Preguntas que respondió bien (null = sin responder). */
    aciertos?: number | null;
    preguntas?: number;
    puntos: number;
    /** Sumó puntos pero no tiene cuenta de puntos: no se le acreditan. */
    sinCuentaPuntos?: boolean;
  } | null;
  sorteo: "PENDIENTE" | "GANASTE" | "NO_GANASTE" | null;
  /** Solo si ganó el sorteo: hasta cuándo retira, condiciones y si ya lo retiró. */
  sorteoPremio?: {
    retirarHasta: string | null;
    condiciones: string | null;
    retiradoAt: string | null;
    sucursalRetiro: string | null;
    vencido: boolean;
  } | null;
};

export type CalendarioRegalo = {
  fecha: string;
  origen: "RASPADITA" | "SORTEO";
  retiradoAt: string | null;
  sucursalRetiro: string | null;
  /** Qué se gana (si se cargó); null o ausente = sorpresa. */
  queSeGana?: string | null;
  /** Solo sorteo: último día para retirarlo. */
  retirarHasta?: string | null;
};

export type CalendarioDelSocio = {
  edicion: string;
  hoy: string;
  desde: string;
  hasta: string;
  casillas: CalendarioCasilla[];
  regalosPendientes: CalendarioRegalo[];
};

export type CalendarioRetiro = {
  sucursal: string;
  retirados: CalendarioRegalo[];
};
