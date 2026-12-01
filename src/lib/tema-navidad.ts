import { hoyArgentina } from "@/lib/fin-de-anio";

// Decoración navideña del portal (logo con gorro, nieve, guirnalda): se prende sola por fecha.
export const NAVIDAD_DESDE = "2026-12-01";
export const NAVIDAD_HASTA = "2027-01-06";

export const isTemaNavidad = (hoy = hoyArgentina()) => hoy >= NAVIDAD_DESDE && hoy <= NAVIDAD_HASTA;
