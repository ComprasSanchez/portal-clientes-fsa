export const EXTERNAL_HANDOFF_SYSTEMS = ["BREVE", "FARMA"] as const;

export type ExternalHandoffSystem = (typeof EXTERNAL_HANDOFF_SYSTEMS)[number];

export const NOMBRE_SISTEMA_EXTERNO: Record<ExternalHandoffSystem, string> = {
  BREVE: "Breve",
  FARMA: "Farma",
};

export const isHandoffSystem = (value: unknown): value is ExternalHandoffSystem =>
  typeof value === "string" && EXTERNAL_HANDOFF_SYSTEMS.includes(value as ExternalHandoffSystem);

/** Mismo límite que el gateway. */
const STATE_MAX_LENGTH = 512;

export const isStateValido = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= STATE_MAX_LENGTH;

/** Página a la que Breve/Farma mandan al cliente para ingresar. */
export const INGRESO_EXTERNO_PATH = "/ingresar/externo";

export const ingresoExternoHref = (externalSystem: ExternalHandoffSystem, state: string) =>
  `${INGRESO_EXTERNO_PATH}?${new URLSearchParams({ externalSystem, state }).toString()}`;

export const esIngresoExterno = (href: string) => href.startsWith(`${INGRESO_EXTERNO_PATH}?`);
