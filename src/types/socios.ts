export type SociosView =
  | "dashboard"
  | "mi-cuenta"
  | "facturas"
  | "puntos"
  | "sorteos"
  | "sucursales"
  | "pedidos"
  | "notificaciones"
  /** Juego de stands con QR del evento de Breve (temporal). */
  | "evento"
  /** Catálogo AutoBeauty (Serendipity + Accurato). */
  | "beauty"
  | "colaboradores-ventas"
  /** Ventas → Cómo te fue. */
  | "colaboradores-ventas-como-te-fue"
  /** Ventas → Ranking de la empresa. */
  | "colaboradores-ventas-ranking-empresa"
  | "colaboradores-aplicaciones"
  /** Contraseña nueva para un socio (solo personal habilitado). */
  | "colaboradores-claves"
  /** Validar la identidad de un socio que ya no tiene los contactos de su ficha (solo personal habilitado). */
  | "colaboradores-identidad"
  /** Carga del calendario de fin de año (solo personal habilitado, temporal). */
  | "colaboradores-calendario"
  /** Subir fotos con Papá Noel a los socios (mismo permiso que el calendario, temporal). */
  | "colaboradores-fotos"
  /** Fiesta de fin de año de colaboradores (temporal). */
  | "colaboradores-fiesta"
  /** "Sorteo fin de año" (raspadita): solo quien está en el listado de RRHH (temporal). */
  | "sorteo-colaboradores"
  /** Entrega de premios de ese sorteo (solo personal habilitado, temporal). */
  | "colaboradores-entregas"
  /** Marketing → QR por sucursal: escaneos y cuentas nuevas (solo personal habilitado). */
  | "colaboradores-marketing-qr"
  /** "Dosis de Conexión": fiesta de médicos, farmacéuticos y visitadores (solo invitados, temporal). */
  | "dosis"
  /** Fin de año (temporal): calendario de regalos, tour, bases y fotos. */
  | "fin-de-anio-calendario"
  | "fin-de-anio-tour"
  | "fin-de-anio-bases"
  | "fin-de-anio-fotos";

export const FIN_DE_ANIO_VIEWS = [
  "fin-de-anio-calendario",
  "fin-de-anio-tour",
  "fin-de-anio-bases",
  "fin-de-anio-fotos",
] as const satisfies readonly SociosView[];

export const isFinDeAnioView = (view: SociosView): boolean =>
  (FIN_DE_ANIO_VIEWS as readonly SociosView[]).includes(view);

/** Vistas de la sección Colaboradores: solo para colaboradores activos. */
export const COLABORADORES_VIEWS = [
  "colaboradores-ventas",
  "colaboradores-ventas-como-te-fue",
  "colaboradores-ventas-ranking-empresa",
  "colaboradores-aplicaciones",
  "colaboradores-claves",
  "colaboradores-identidad",
  "colaboradores-calendario",
  "colaboradores-fotos",
  "colaboradores-fiesta",
  "colaboradores-entregas",
  "colaboradores-marketing-qr",
] as const satisfies readonly SociosView[];

export const isColaboradoresView = (view: SociosView): boolean =>
  (COLABORADORES_VIEWS as readonly SociosView[]).includes(view);

/** Sub-secciones de Ventas: comparten el filtro de período (viaja en la URL). */
export const VENTAS_VIEWS = [
  "colaboradores-ventas",
  "colaboradores-ventas-como-te-fue",
  "colaboradores-ventas-ranking-empresa",
] as const satisfies readonly SociosView[];

export const isVentasView = (view: SociosView): boolean =>
  (VENTAS_VIEWS as readonly SociosView[]).includes(view);
