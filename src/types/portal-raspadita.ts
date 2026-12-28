export type EstadoRaspadita = "NO_PARTICIPA" | "PROXIMA" | "HABILITADA" | "RASPADA" | "CERRADA";

/** "Sorteo fin de año" del colaborador. */
export type MiRaspadita = {
  estado: EstadoRaspadita;
  /** Desde y hasta cuándo se puede raspar (ISO); hasta null = sin cierre. */
  desde: string;
  hasta: string | null;
  premio: { nombre: string; numero?: number | null; raspadaAt: string; entregado: boolean } | null;
};

export type ResultadoRaspadita = {
  id: string;
  premio: string;
  /** Número con el que RRHH identifica el premio. */
  numero?: number | null;
  /** Stock del premio: RSM numera los suyos aparte. */
  grupo?: string | null;
  raspadaAt: string;
  entregadoAt: string | null;
  /** DNI de quien marcó la entrega. */
  entregadoPor: string | null;
};

export type PersonaRaspadita = {
  dni: string;
  nombre: string;
  /** Sucursal o área, tal cual el listado. */
  lugar: string | null;
  resultado: ResultadoRaspadita | null;
};

export type PanelRaspadita = {
  resumen: { participantes: number; rasparon: number; entregados: number };
  personas: PersonaRaspadita[];
};
