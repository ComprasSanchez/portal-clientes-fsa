// Popup "¡Llegó OSDE!" para quien tiene de favorita la sucursal N° 32 (número del nombre, no cod_sucursal).
import type { Sucursal } from "@/types/sucursal";

export const NUMERO_SUCURSAL_POPUP_OSDE = "32";
const VISTO_KEY = "fsa_popup_osde_visto";

/** Número del local sacado del nombre ("Sanchez Antoniolli 32" → "32"). */
export function numeroDelLocal(nombre: string): string | null {
  return nombre.match(/\d+/)?.[0] ?? null;
}

export function esSucursalPopupOsde(sucursales: Sucursal[], codigoFavorita: string | null | undefined): boolean {
  if (!codigoFavorita) return false;
  const favorita = sucursales.find((s) => s.codigo === codigoFavorita);
  return !!favorita && numeroDelLocal(favorita.nombre) === NUMERO_SUCURSAL_POPUP_OSDE;
}

// Se muestra una sola vez por persona en cada navegador.
export function popupOsdeVisto(perfilId: string): boolean {
  try {
    return window.localStorage.getItem(`${VISTO_KEY}:${perfilId}`) === "1";
  } catch {
    return false;
  }
}

export function marcarPopupOsdeVisto(perfilId: string): void {
  try {
    window.localStorage.setItem(`${VISTO_KEY}:${perfilId}`, "1");
  } catch {
    // Sin almacenamiento: puede volver a salir al recargar.
  }
}
