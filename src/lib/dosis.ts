// "Dosis de Conexión" (fiesta de médicos, farmacéuticos y visitadores). Datos fijos del evento.

export const DOSIS = {
  nombre: "Dosis de Conexión",
  bajada: "una noche para vos",
  fecha: "04 de diciembre",
  hora: "21 hs",
  lugar: "Driving de Villa Allende",
  /** Link que pasó la organización ("Cómo llegar"). */
  mapsUrl: "https://maps.app.goo.gl/gnphUUvcuTURoA1G9",
  /** El link corto no se puede embeber: el mapa busca el lugar por nombre. */
  mapsEmbed: "https://www.google.com/maps?q=Driving+de+Villa+Allende,+C%C3%B3rdoba&output=embed",
} as const;

/**
 * Banner de la colaboración (Dr. Call). Imagen 3:1, pensada para el celu; en la
 * compu se frena en 720 px de ancho. Al tocarlo abre la app según el equipo:
 * iPhone → App Store, Android → Google Play, compu → la web.
 * null = no se muestra el bloque.
 */
export type ColaboracionDosis = {
  nombre: string;
  imagen: string;
  url?: string;
  appStore?: string;
  googlePlay?: string;
};

export const DOSIS_COLABORACION: ColaboracionDosis | null = {
  nombre: "Dr. Call",
  imagen: "/dosis/colaboracion-drcall.jpg",
  url: "https://drcall.ar",
  appStore: "https://apps.apple.com/ar/app/dr-call/id6749834981",
  googlePlay: "https://play.google.com/store/apps/details?id=com.drcall.app",
};

/** El link del banner según el equipo: la tienda que corresponde o la web. */
export function linkColaboracion(c: ColaboracionDosis, userAgent: string): string | undefined {
  const ua = userAgent.toLowerCase();
  const esIos = /iphone|ipad|ipod/.test(ua) || (ua.includes("macintosh") && ua.includes("mobile"));
  if (esIos && c.appStore) return c.appStore;
  if (ua.includes("android") && c.googlePlay) return c.googlePlay;
  return c.url ?? c.googlePlay ?? c.appStore;
}

const PERFILES: Record<string, string> = {
  medico: "Médico/a",
  farmaceutico: "Farmacéutico/a",
  visitador: "Visitador/a médico/a",
};
export const perfilLegible = (perfil: string) => PERFILES[perfil] ?? perfil;

export const horaCorta = (iso: string) =>
  new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
