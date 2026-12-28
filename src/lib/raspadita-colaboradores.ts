// "Sorteo fin de año" de colaboradores (temporal). Lógica pura y pedidos, sin UI.
import type { MiRaspadita, PanelRaspadita, PersonaRaspadita } from "@/types/portal-raspadita";

const BASE = "/api/portal/me/colaborador/raspadita";

export const SORTEO_COLABORADORES = {
  titulo: "Sorteo fin de año",
  bajada: "Ahora raspá y fijate qué te mandó el universo",
  entrega: "Los premios se entregan en la primera semana de enero",
  entregado: "Ya retiraste tu premio. ¡Que lo disfrutes!",
  cerrado: "El sorteo ya terminó.",
} as const;

const MENSAJES_ERROR: Record<string, string> = {
  RASPADITA_NO_PARTICIPA: "No estás en el listado de este sorteo. Si creés que es un error, avisale a Recursos Humanos.",
  RASPADITA_TODAVIA_NO: "Todavía no se puede raspar.",
  RASPADITA_CERRADA: "El sorteo ya terminó.",
  RASPADITA_SIN_PREMIOS: "No pudimos asignar tu premio. Avisale a Recursos Humanos.",
  RASPADITA_SIN_PERMISO: "No tenés permiso para entregar los premios.",
  RASPADITA_RESULTADO_NO_ENCONTRADO: "No encontramos ese premio. Actualizá la lista.",
};

export const mensajeErrorRaspadita = (code: string | null) =>
  (code && MENSAJES_ERROR[code]) || "No pudimos completar la acción. Probá de nuevo en un rato.";

/** El mensaje ya está listo para mostrar. */
export class RaspaditaError extends Error {
  constructor(readonly code: string | null) {
    super(mensajeErrorRaspadita(code));
  }
}

async function pedir<T>(path: string, method: "GET" | "POST" | "PUT" = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    cache: "no-store",
    headers: method === "GET" ? undefined : { "Content-Type": "application/json" },
    body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as (T & { code?: unknown }) | null;
  if (!res?.ok || !data) throw new RaspaditaError(typeof data?.code === "string" ? data.code : null);
  return data;
}

export const obtenerRaspadita = () => pedir<MiRaspadita>("");
export const rasparTarjeta = () => pedir<MiRaspadita>("/raspada", "POST");
export const consultarPermisoEntregas = () => pedir<{ habilitado: boolean }>("/entregas/permiso");
export const obtenerPanelEntregas = () => pedir<PanelRaspadita>("/entregas");
export const marcarEntrega = (id: string, entregado: boolean) =>
  pedir<{ entregadoAt: string | null; entregadoPor: string | null }>(`/entregas/${id}`, "PUT", { entregado });

const ZONA = "America/Argentina/Cordoba";

/** "29/12 a las 17 h" (o "17:30 h"). */
export function cuandoSeHabilita(iso: string): string {
  const partes = new Intl.DateTimeFormat("es-AR", {
    timeZone: ZONA,
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const v = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "";
  const minutos = v("minute") === "00" ? "" : `:${v("minute")}`;
  return `${v("day")}/${v("month")} a las ${Number(v("hour"))}${minutos} h`;
}

export const fechaHoraCorta = (iso: string) =>
  new Intl.DateTimeFormat("es-AR", {
    timeZone: ZONA,
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));

/** "33" → "Sucursal 33"; las áreas van tal cual. */
export const lugarLegible = (lugar: string | null) =>
  lugar && /^\d+$/.test(lugar) ? `Sucursal ${lugar}` : (lugar ?? "");

/** "N° 258", o "RSM N° 3" (RSM numera sus premios aparte). */
export const numeroLegible = (r: { numero?: number | null; grupo?: string | null }) =>
  r.numero == null ? null : `${r.grupo === "RSM" ? "RSM " : ""}N° ${r.numero}`;

export type FiltroEntregas = "PENDIENTES" | "ENTREGADOS" | "SIN_RASPAR" | "TODOS";

const sinAcentos = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const pasaFiltro = ({ resultado }: PersonaRaspadita, filtro: FiltroEntregas) => {
  if (filtro === "PENDIENTES") return resultado !== null && !resultado.entregadoAt;
  if (filtro === "ENTREGADOS") return Boolean(resultado?.entregadoAt);
  if (filtro === "SIN_RASPAR") return resultado === null;
  return true;
};

/** Busca por nombre, DNI (con o sin puntos), lugar, premio o número de premio exacto. */
export function filtrarEntregas(
  personas: PersonaRaspadita[],
  filtro: FiltroEntregas,
  busqueda: string,
): PersonaRaspadita[] {
  const palabras = sinAcentos(busqueda.replace(/(\d)\.(?=\d)/g, "$1")).split(/\s+/).filter(Boolean);
  return personas.filter((p) => {
    if (!pasaFiltro(p, filtro)) return false;
    const texto = sinAcentos(`${p.nombre} ${p.lugar ?? ""} ${lugarLegible(p.lugar)} ${p.resultado?.premio ?? ""}`);
    const numero = p.resultado?.numero;
    return palabras.every((w) =>
      /^#?\d{1,3}$/.test(w)
        ? String(numero ?? "") === w.replace("#", "") || texto.split(/\s+/).includes(w)
        : /^\d+$/.test(w)
          ? p.dni.includes(w)
          : texto.includes(w),
    );
  });
}
