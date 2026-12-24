// Fotos con Papá Noel (Fin de año): las sube el personal por DNI y el socio las ve en "Mis fotos".
import { pedir } from "@/lib/use-portal-calendario";

/** Los links vencen a las 12 h: no guardarlos, pedir la lista de nuevo. */
export type FotoPapaNoel = {
  id: string;
  url: string;
  urlDescarga: string;
  tomadaAt: string;
};

export type SocioFotos = {
  socio: { nombre: string; dni: string };
  fotos: FotoPapaNoel[];
};

const BASE_ADMIN = "/api/portal/me/colaborador/fotos";

/** Álbum de Drive con todas las fotos del tour (banner del Inicio y de Mis fotos). */
export const ALBUM_FOTOS_PAPA_NOEL_URL = "https://drive.google.com/drive/folders/16bL_2zQweBfDgOY7B4LNDa3mbkTtx72U";

/** Alta calidad (alcanza para imprimir 10x15); si pasa el tope de 2 MB del servidor, baja la calidad. */
export const OPCIONES_FOTO_PAPA_NOEL = {
  ladoMaximo: 2400,
  calidades: [0.92, 0.85, 0.75],
  maxBytes: 1_900_000,
  transparente: false,
};

export const obtenerMisFotos = () => pedir<{ fotos: FotoPapaNoel[] }>("/api/portal/me/fotos");

export const buscarSocioFotos = (dni: string) => pedir<SocioFotos>(`${BASE_ADMIN}/socios/${dni}`);

export const subirFotoSocio = (dni: string, imagen: { imagenBase64: string; tipo: string }) =>
  pedir<FotoPapaNoel>(`${BASE_ADMIN}/socios/${dni}`, imagen);

export const borrarFoto = (id: string) => pedir<void>(`${BASE_ADMIN}/${id}`, undefined, "DELETE");

export const dniLimpio = (valor: string) => valor.replace(/\D/g, "");

export const dniValidoFotos = (dni: string) => /^\d{6,9}$/.test(dni);

/** "16 de diciembre, 19:42" en hora de Córdoba. */
export const fechaFoto = (iso: string) => {
  const d = new Date(iso);
  const dia = d.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    timeZone: "America/Argentina/Cordoba",
  });
  const hora = d.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Argentina/Cordoba",
  });
  return `${dia}, ${hora}`;
};
