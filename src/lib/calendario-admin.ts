// Carga del calendario de fin de año desde Colaboradores (solo personal habilitado).
import { descargarExcel } from "@/lib/excel-simple";
import { pedir } from "@/lib/use-portal-calendario";
import type { CalendarioTipoDia } from "@/types/portal-calendario";

const BASE = "/api/portal/me/colaborador/calendario";

export type PreguntaAdmin = {
  id: string;
  texto: string;
  opciones: { id: string; texto: string }[];
  correctaId: string;
};

/** Contenido completo de un día (la trivia incluye la respuesta correcta). */
export type ContenidoAdmin =
  | { tipo: "TRIVIA"; puntos: number; preguntas: PreguntaAdmin[] }
  | { tipo: "DESCUENTO_MARCA"; marca: string; porcentaje: number | null; titulo?: string | null; condiciones: string | null }
  | { tipo: "DESCUENTO_GENERAL"; titulo: string; detalle: string | null; condiciones: string | null }
  | { tipo: "SORTEO"; cantidadRegalos: number; queSeGana: string | null }
  | { tipo: "RASPADITA"; premios: PremioAdmin[] };

/** Premio de la raspadita: puntos o un regalo, con su stock y su chance en %. */
export type PremioAdmin = {
  id: string;
  tipo: "PUNTOS" | "REGALO";
  puntos: number | null;
  queSeGana: string | null;
  stock: number;
  probabilidad: number;
};

export type ContenidoDe<T extends CalendarioTipoDia> = Extract<ContenidoAdmin, { tipo: T }>;

export type BloqueoDia = "PASADO" | "CON_PARTICIPANTES" | "SORTEO_HECHO";

export type DiaAdmin = {
  fecha: string;
  /** null = sin cargar. */
  contenido: ContenidoAdmin | null;
  /** Socios que ya lo abrieron. */
  aperturas: number;
  /** Raspadita: cuántos salieron de cada premio (premioId → cantidad). */
  salieron?: Record<string, number> | null;
  /** null = se puede editar. */
  bloqueo: BloqueoDia | null;
  /** Sorteo: ya se confirmaron los ganadores. */
  sorteoHecho?: boolean;
  /** Sorteo: link a la foto del premio. */
  imagenUrl?: string | null;
};

/** Datos del socio al abrir el día (null si abrió antes de que se guardaran). */
export type SocioParticipante = {
  nombre: string | null;
  dni: string | null;
  telefono: string | null;
  email: string | null;
};

export type ParticipanteSorteo = {
  clienteId: string;
  socio: SocioParticipante | null;
  abiertaAt: string;
  ganador: boolean;
  retiradaAt: string | null;
  sucursalRetiro: string | null;
};

export type SorteoAdmin = {
  fecha: string;
  cantidadRegalos: number;
  queSeGana: string | null;
  /** null = todavía no se eligieron ganadores. */
  ejecutadoAt: string | null;
  retirarHasta: string | null;
  condiciones: string | null;
  /** El día ya terminó y todavía no se confirmaron ganadores. */
  sePuedeSortear: boolean;
  imagenUrl: string | null;
  participantes: ParticipanteSorteo[];
};

export const consultarPermisoCalendario = () => pedir<{ habilitado: boolean }>(`${BASE}/permiso`);

export const listarDiasAdmin = () => pedir<{ dias: DiaAdmin[] }>(`${BASE}/dias`);

export const guardarDiaAdmin = (fecha: string, contenido: ContenidoAdmin) =>
  pedir<DiaAdmin>(`${BASE}/dias/${fecha}`, { contenido }, "PUT");

export const vaciarDiaAdmin = (fecha: string) => pedir<void>(`${BASE}/dias/${fecha}`, undefined, "DELETE");

export const obtenerSorteoAdmin = (fecha: string) => pedir<SorteoAdmin>(`${BASE}/dias/${fecha}/sorteo`);

/** Confirma ganadores (clienteId); `avisosFallidos` = a cuántos no se les pudo avisar. */
export const confirmarSorteoAdmin = (
  fecha: string,
  datos: { ganadores: string[]; retirarHasta: string; condiciones: string | null },
) => pedir<SorteoAdmin & { avisosFallidos: number }>(`${BASE}/dias/${fecha}/sorteo`, datos);

/** Sube la foto del premio (ya achicada) y devuelve el link para verla. */
export const subirImagenSorteo = (fecha: string, imagen: { imagenBase64: string; tipo: string }) =>
  pedir<{ imagenUrl: string | null }>(`${BASE}/dias/${fecha}/imagen`, imagen, "PUT");

export const quitarImagenSorteo = (fecha: string) => pedir<void>(`${BASE}/dias/${fecha}/imagen`, undefined, "DELETE");

/** Nombre del participante para la lista ("Sin datos" si abrió antes de guardarse). */
export const nombreParticipante = (p: ParticipanteSorteo) =>
  p.socio?.nombre || (p.socio?.dni ? `DNI ${p.socio.dni}` : "Sin datos del socio");

/** Para buscar por nombre o DNI sin importar tildes ni mayúsculas. */
export const textoBuscable = (p: ParticipanteSorteo) =>
  [p.socio?.nombre, p.socio?.dni]
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** "10/12" */
export const fechaNumerica = (fecha: string) => {
  const [, mes, dia] = fecha.split("-");
  return `${Number(dia)}/${Number(mes)}`;
};

export const TIPO_DIA_NOMBRE: Record<CalendarioTipoDia, string> = {
  DESCUENTO_MARCA: "Descuento de marca",
  DESCUENTO_GENERAL: "Descuento general",
  TRIVIA: "Trivia",
  SORTEO: "Sorteo",
  RASPADITA: "Raspadita",
};

export const TIPOS_DIA = Object.keys(TIPO_DIA_NOMBRE) as CalendarioTipoDia[];

export const BLOQUEO_TEXTO: Record<BloqueoDia, string> = {
  PASADO: "Ya pasó",
  CON_PARTICIPANTES: "Ya lo abrieron",
  SORTEO_HECHO: "Sorteo hecho",
};

/** Una línea que resume lo cargado ("20% OFF en Dermaglós"). */
export function resumenContenido(c: ContenidoAdmin): string {
  switch (c.tipo) {
    case "DESCUENTO_MARCA":
      return c.titulo?.trim() || `${c.porcentaje}% OFF en ${c.marca}`;
    case "DESCUENTO_GENERAL":
      return c.titulo;
    case "TRIVIA": {
      const n = c.preguntas.length;
      return `${n} ${n === 1 ? "pregunta" : "preguntas"} · ${c.puntos} puntos`;
    }
    case "SORTEO":
      return `${c.cantidadRegalos} ${c.cantidadRegalos === 1 ? "ganador" : "ganadores"} · ${c.queSeGana ?? "regalo sorpresa"}`;
    case "RASPADITA": {
      const n = c.premios.length;
      return `${n} ${n === 1 ? "premio" : "premios"} · ${formatoPorcentaje(chanceTotal(c.premios))} de ganar`;
    }
  }
}

/** Nombre corto de un premio: "500 puntos" o el regalo. */
export const nombrePremio = (p: Pick<PremioAdmin, "tipo" | "puntos" | "queSeGana">) =>
  p.tipo === "PUNTOS" ? `${p.puntos ?? "X"} puntos` : p.queSeGana || "Regalo";

/** Suma de las chances en % (lo que falta para 100 es "seguí participando"). */
export const chanceTotal = (premios: Pick<PremioAdmin, "probabilidad">[]) =>
  Math.round(premios.reduce((s, p) => s + (Number.isFinite(p.probabilidad) ? p.probabilidad : 0), 0) * 100) / 100;

/** "12,5%" */
export const formatoPorcentaje = (n: number) =>
  `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(n)}%`;

/** Chance en % desde el texto ("12,5" o "12.5"): de 0,01 a 100 con hasta 2 decimales, o null. */
export function porcentajeEntre(texto: string): number | null {
  const limpio = texto.trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(limpio)) return null;
  const n = Number(limpio);
  return n > 0 && n <= 100 ? n : null;
}

/** Número entero dentro del rango, o null. */
export function enteroEntre(texto: string, min: number, max: number): number | null {
  if (!/^\d{1,7}$/.test(texto)) return null;
  const n = Number(texto);
  return n >= min && n <= max ? n : null;
}

/** "Martes 1 de diciembre" */
export function fechaLarga(fecha: string): string {
  const texto = new Intl.DateTimeFormat("es-AR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${fecha}T12:00:00Z`));
  return texto.charAt(0).toUpperCase() + texto.slice(1).replace(",", "");
}

/** Casillas vacías antes del primer día para que la grilla arranque en lunes. */
export const huecosAntesDe = (fecha: string) => (new Date(`${fecha}T12:00:00Z`).getUTCDay() + 6) % 7;

export const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const fechaHoraCordoba = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("es-AR", {
        timeZone: "America/Argentina/Cordoba",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso))
    : "";

/** Descarga en Excel quiénes participaron del sorteo, con sus datos de contacto. */
export function descargarParticipantesSorteo(sorteo: SorteoAdmin) {
  const hecho = sorteo.ejecutadoAt !== null;
  descargarExcel(
    `sorteo-${sorteo.fecha}-participantes`,
    `Sorteo ${fechaNumerica(sorteo.fecha).replace("/", "-")}`,
    [
      { titulo: "Nombre", ancho: 30 },
      { titulo: "DNI", ancho: 12 },
      { titulo: "Teléfono", ancho: 16 },
      { titulo: "Email", ancho: 32 },
      { titulo: "Abrió la casilla", ancho: 18 },
      { titulo: "Ganador", ancho: 9 },
      { titulo: "Retiró", ancho: 18 },
      { titulo: "Sucursal de retiro", ancho: 16 },
      { titulo: "Código de cliente", ancho: 38 },
    ],
    sorteo.participantes.map((p) => [
      p.socio?.nombre ?? "Sin datos del socio",
      p.socio?.dni,
      p.socio?.telefono,
      p.socio?.email,
      fechaHoraCordoba(p.abiertaAt),
      hecho ? (p.ganador ? "Sí" : "No") : "",
      fechaHoraCordoba(p.retiradaAt),
      p.sucursalRetiro,
      p.clienteId,
    ]),
  );
}
