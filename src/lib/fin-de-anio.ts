// Fin de año (temporal): calendario de regalos de diciembre. Lógica pura, sin UI.
// Los datos (qué abrió, stock, trivia, retiros) vienen de eventos-back vía /api/portal/me/calendario.

import type { CalendarioCasilla, CalendarioEstadoCasilla, CalendarioPremio } from "@/types/portal-calendario";

/** Se prende con NEXT_PUBLIC_FIN_DE_ANIO_ACTIVO=true; apagado, la sección no aparece. */
export const isFinDeAnioActivo = () => process.env.NEXT_PUBLIC_FIN_DE_ANIO_ACTIVO === "true";

/** "Mis fotos" oculto hasta definir qué va a tener. */
export const FOTOS_FIN_DE_ANIO_ACTIVO = false;

/** Solo para probar (nunca en prod): muestra la sección antes del 1/12. */
export const isModoPruebaCalendario = () => process.env.NEXT_PUBLIC_FIN_DE_ANIO_MODO_PRUEBA === "true";

export const CALENDARIO_ANIO = 2026;
export const CALENDARIO_DESDE = `${CALENDARIO_ANIO}-12-01`;
const ZONA_HORARIA = "America/Argentina/Cordoba";

/** Fecha de hoy en Córdoba como "YYYY-MM-DD". */
export const hoyArgentina = (ahora = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(ahora);

/** Regla de Marketing: la sección aparece desde el 1/12 (antes, solo en modo prueba). */
export const isFinDeAnioVisible = () =>
  isFinDeAnioActivo() && (isModoPruebaCalendario() || hoyArgentina() >= CALENDARIO_DESDE);

export type CalendarioColor = "teal" | "rojo" | "amarillo" | "crema" | "navidad";
export type CalendarioIlustracion =
  | "campana"
  | "reno"
  | "regalo"
  | "mono"
  | "galleta"
  | "baston"
  | "corona"
  | "acebo"
  | "navidad"
  | "ninguna";

/** Cómo se acomoda cada casilla cerrada según su dibujo (como el diseño). */
export const ILUSTRACIONES: Record<
  CalendarioIlustracion,
  { imagen: string | null; numero: "arriba" | "abajo" | "centro" | "abajo-centro"; candado: "arriba" | "abajo-der" | "abajo-izq" }
> = {
  campana: { imagen: "/fin-de-anio/campana.webp", numero: "abajo", candado: "abajo-der" },
  reno: { imagen: "/fin-de-anio/reno.webp", numero: "arriba", candado: "arriba" },
  regalo: { imagen: "/fin-de-anio/regalo-verde.webp", numero: "arriba", candado: "arriba" },
  mono: { imagen: "/fin-de-anio/adorno.webp", numero: "abajo-centro", candado: "abajo-der" },
  galleta: { imagen: "/fin-de-anio/galleta.webp", numero: "arriba", candado: "arriba" },
  baston: { imagen: "/fin-de-anio/caramelo.webp", numero: "arriba", candado: "abajo-izq" },
  corona: { imagen: "/fin-de-anio/adorno.webp", numero: "arriba", candado: "abajo-izq" },
  acebo: { imagen: "/fin-de-anio/regalo.webp", numero: "arriba", candado: "arriba" },
  navidad: { imagen: null, numero: "arriba", candado: "arriba" },
  ninguna: { imagen: null, numero: "centro", candado: "abajo-der" },
};

/** Todo lo que el calendario necesita descargado antes de mostrarse. */
export const CALENDARIO_IMAGENES: readonly string[] = [
  ...new Set(Object.values(ILUSTRACIONES).flatMap((i) => (i.imagen ? [i.imagen] : []))),
  "/fin-de-anio/candado-cerrado.png",
  "/fin-de-anio/candado-abierto.png",
];

export const BASES_CALENDARIO = [
  "Vigencia: del 1 al 31 de diciembre de 2026.",
  "Participan socios con su cuenta del portal validada.",
  "Se abre una casilla por día, solo en su fecha y una sola vez. Si no la abrís ese día, se pierde.",
  "Cada día puede traer una trivia (si respondés bien, sumás puntos), un descuento, un sorteo o una raspadita que puede darte puntos o un regalo, hasta agotar los premios del día.",
  "Los puntos se suman a tu cuenta del programa de puntos. Si no estás adherido, adherite en tu sucursal.",
  "En los sorteos, el resultado se ve al día siguiente.",
  "Los regalos se retiran en sucursal escaneando el QR de la sucursal desde el portal, el mismo día que los ganás. Pasado ese día, vencen.",
  "Descuentos válidos solo en sucursal, mostrando la pantalla en caja.",
];

/** Una línea del texto de la casilla abierta: `fuente` "marca" es para nombres de marca. */
export type CalendarioRegaloLinea = { texto: string; tamano: "s" | "m" | "l"; fuente?: "serif" | "marca" };

/** Lugar en la grilla (1-based). */
export type CalendarioPosicion = { fila: number; columna: number; alto: number; ancho: number };

export type CalendarioDia = {
  dia: number;
  color: CalendarioColor;
  ilustracion: CalendarioIlustracion;
  /** Celular: grilla de 3 columnas (el diseño original). */
  movil: CalendarioPosicion;
  /** Tablet y compu: grilla de 6 columnas. */
  escritorio: CalendarioPosicion;
};

const pos = (fila: number, columna: number, alto = 1, ancho = 1): CalendarioPosicion => ({ fila, columna, alto, ancho });

// Bloque de 9 días que se repite (02-10, 11-19, 20-28). En celular ocupa 4 filas de 3
// columnas; en la compu, 2 filas de 6 (los dos altos se alternan para no repetir color).
const BLOQUE: Array<{
  color: CalendarioColor;
  ilustracion: CalendarioIlustracion;
  movil: (f: number) => CalendarioPosicion;
  escritorio: (f: number, impar: boolean) => CalendarioPosicion;
}> = [
  { color: "amarillo", ilustracion: "campana", movil: (f) => pos(f, 1), escritorio: (f) => pos(f, 1) },
  { color: "teal", ilustracion: "ninguna", movil: (f) => pos(f, 2), escritorio: (f) => pos(f, 2) },
  { color: "crema", ilustracion: "reno", movil: (f) => pos(f, 3, 2), escritorio: (f, i) => pos(f, i ? 4 : 3, 2) },
  { color: "teal", ilustracion: "regalo", movil: (f) => pos(f + 1, 1, 2), escritorio: (f, i) => pos(f, i ? 3 : 4, 2) },
  { color: "rojo", ilustracion: "mono", movil: (f) => pos(f + 1, 2), escritorio: (f) => pos(f, 5) },
  { color: "crema", ilustracion: "galleta", movil: (f) => pos(f + 2, 2), escritorio: (f) => pos(f, 6) },
  { color: "teal", ilustracion: "baston", movil: (f) => pos(f + 2, 3), escritorio: (f) => pos(f + 1, 1) },
  { color: "teal", ilustracion: "corona", movil: (f) => pos(f + 3, 1, 1, 2), escritorio: (f) => pos(f + 1, 5, 1, 2) },
  { color: "rojo", ilustracion: "acebo", movil: (f) => pos(f + 3, 3), escritorio: (f) => pos(f + 1, 2) },
];

const armarDias = (): CalendarioDia[] => {
  const dias: CalendarioDia[] = [
    { dia: 1, color: "rojo", ilustracion: "acebo", movil: pos(1, 3), escritorio: pos(1, 5, 1, 2) },
  ];
  for (let b = 0; b < 3; b++) {
    BLOQUE.forEach((item, i) => {
      dias.push({
        dia: 2 + b * 9 + i,
        color: item.color,
        ilustracion: item.ilustracion,
        movil: item.movil(2 + b * 4),
        escritorio: item.escritorio(2 + b * 2, b % 2 === 1),
      });
    });
  }
  const navidad = dias.find((d) => d.dia === 25);
  if (navidad) Object.assign(navidad, { color: "navidad", ilustracion: "navidad" });
  dias.push(
    { dia: 29, color: "amarillo", ilustracion: "campana", movil: pos(14, 1), escritorio: pos(8, 1) },
    { dia: 30, color: "teal", ilustracion: "ninguna", movil: pos(14, 2), escritorio: pos(8, 2) },
    { dia: 31, color: "crema", ilustracion: "reno", movil: pos(14, 3, 2), escritorio: pos(8, 3) },
  );
  return dias;
};

export const CALENDARIO_DIAS: CalendarioDia[] = armarDias();

/** Variables CSS con la ubicación de una casilla en las dos grillas. */
export const posicionComoVariables = ({ movil: m, escritorio: e }: Pick<CalendarioDia, "movil" | "escritorio">) => ({
  "--m-fila": m.fila,
  "--m-col": m.columna,
  "--m-alto": m.alto,
  "--m-ancho": m.ancho,
  "--e-fila": e.fila,
  "--e-col": e.columna,
  "--e-alto": e.alto,
  "--e-ancho": e.ancho,
});

export const fechaDelDia = (dia: number) => `${CALENDARIO_ANIO}-12-${String(dia).padStart(2, "0")}`;
export const diaConCero = (dia: number) => String(dia).padStart(2, "0");
export const fechaLegible = (dia: number) => `${dia} de diciembre`;

/** Grilla sin datos del socio: todo cerrado según la fecha de hoy. */
export function casillaSinDatos(dia: number, hoy: string): CalendarioCasilla {
  const fecha = fechaDelDia(dia);
  const estado: CalendarioEstadoCasilla = fecha > hoy ? "FUTURA" : fecha === hoy ? "DISPONIBLE" : "VENCIDA";
  return {
    fecha,
    tipo: null,
    estado,
    contenido: null,
    resultado: null,
    mensaje: null,
    raspadita: null,
    trivia: null,
    sorteo: null,
  };
}

/** Estado de la casilla cerrada (la abierta se muestra con otro componente). */
export const estadoCerrado = (estado: CalendarioEstadoCasilla): "futuro" | "hoy" | "vencido" =>
  estado === "DISPONIBLE" ? "hoy" : estado === "VENCIDA" ? "vencido" : "futuro";

const FRASE_POR_DEFECTO = "Cada día trae su magia. Y mañana puede ser tu día…";

export type CalendarioTextos = {
  /** Línea chica de arriba; si falta, "Tu sorpresa de hoy". */
  kicker?: string;
  titulo: string;
  detalle: string | null;
  recuadro: { etiqueta: string; valor: string } | null;
  /** Lo que se ve en la casilla abierta de la grilla. */
  lineas: CalendarioRegaloLinea[];
};

/** Textos de un día ya abierto, según su tipo y lo que le tocó al socio. */
/** Para el texto del ganador: si se lo puede contactar y qué día es hoy. */
export type DatosGanador = { celularVerificado: boolean; hoy: string };

const diaAnterior = (fecha: string) =>
  new Date(Date.parse(`${fecha}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

export function textosDeCasilla(
  casilla: CalendarioCasilla,
  dia: number,
  raspada = true,
  ganador?: DatosGanador,
): CalendarioTextos {
  const c = casilla.contenido;
  const r = casilla.resultado;
  const enCaja = { etiqueta: "Mostrá esta pantalla en caja", valor: `Válido el ${fechaLegible(dia)}` };

  if (c?.tipo === "DESCUENTO_MARCA") {
    return {
      titulo: tituloDescuentoMarca(c),
      detalle: c.condiciones ?? "Exclusivo para socios, solo en sucursal.",
      recuadro: enCaja,
      // Con título propio va ese texto; si no, "50% off en / Isdin".
      lineas: c.titulo?.trim()
        ? [{ texto: c.titulo.trim(), tamano: "m" }]
        : [
            { texto: `${c.porcentaje}% off en`, tamano: "l" },
            { texto: c.marca, tamano: "m" },
          ],
    };
  }
  if (c?.tipo === "DESCUENTO_GENERAL") {
    return {
      titulo: c.titulo,
      detalle: c.detalle ?? c.condiciones ?? "Exclusivo para socios, solo en sucursal.",
      recuadro: enCaja,
      lineas: [{ texto: c.titulo, tamano: "m" }],
    };
  }
  if (r?.tipo === "RASPADITA") {
    return textosDeRaspadita(
      r.premio,
      casilla.raspadita?.sinCuentaPuntos ?? false,
      raspada,
      casilla.raspadita?.vencido ?? false,
      Boolean(casilla.raspadita?.retiradoAt),
    );
  }
  // Qué se sortea; sin cargar es sorpresa.
  const premio = (c?.tipo === "SORTEO" ? c.queSeGana : null) || null;
  if (r?.tipo === "SORTEO") {
    if (casilla.sorteo === "GANASTE") {
      const sp = casilla.sorteoPremio;
      const lineas: CalendarioRegaloLinea[] = [
        { texto: "¡Ganaste!", tamano: "l" },
        { texto: "el sorteo", tamano: "s" },
      ];
      if (sp?.retiradoAt) {
        return { titulo: "¡Ganaste el sorteo!", detalle: `Ya retiraste ${premio ?? "tu regalo"}.`, recuadro: null, lineas };
      }
      if (sp?.vencido) {
        return {
          titulo: "¡Ganaste el sorteo!",
          detalle: `Se pasó la fecha para retirar ${premio ?? "el regalo"}${sp.retirarHasta ? ` (era hasta el ${fechaCortaCalendario(sp.retirarHasta)})` : ""}.`,
          recuadro: null,
          lineas,
        };
      }
      const cuando =
        ganador && diaAnterior(ganador.hoy) === casilla.fecha
          ? "de ayer"
          : `del ${fechaCortaCalendario(casilla.fecha)}`;
      return {
        titulo: "🎉 ¡Felicitaciones, ganaste!",
        detalle:
          `Ganaste el sorteo ${cuando} del Calendario SocioSA. ` +
          (ganador?.celularVerificado === false
            ? "Para coordinar la entrega, completá tus datos personales así podemos comunicarnos con vos."
            : "Nos vamos a contactar con vos para coordinar la entrega de tu premio.") +
          (sp?.condiciones ? ` ${sp.condiciones}` : ""),
        recuadro: sp?.retirarHasta
          ? { etiqueta: "Retiralo hasta el", valor: fechaCortaCalendario(sp.retirarHasta) }
          : null,
        lineas,
      };
    }
    if (casilla.sorteo === "NO_GANASTE") {
      return {
        titulo: "Esta vez no salió",
        detalle: FRASE_POR_DEFECTO,
        recuadro: null,
        lineas: [
          { texto: "Sorteo", tamano: "m" },
          { texto: "mañana hay más", tamano: "s" },
        ],
      };
    }
    // Lo que está en juego (cantidad, foto y premio) va en PremioSorteo.
    return {
      titulo: "¡Ya estás participando!",
      detalle: "El resultado sale mañana. Volvé a ver si ganaste.",
      recuadro: null,
      lineas: [
        { texto: "Sorteo", tamano: "l" },
        { texto: `${r.cantidadRegalos} regalos`, tamano: "s" },
      ],
    };
  }
  if (c?.tipo === "TRIVIA") {
    const t = casilla.trivia;
    // Acertó algunas: suma la parte de esas preguntas.
    if (t?.respondida && !t.correcta && t.puntos > 0) {
      return {
        titulo: `Acertaste ${t.aciertos ?? 1} de ${t.preguntas ?? c.preguntas.length}`,
        detalle: t.sinCuentaPuntos
          ? "Para sumar puntos, adherite al programa de puntos en tu sucursal."
          : `Sumaste ${t.puntos} puntos.`,
        recuadro: null,
        lineas: [
          { texto: "Trivia", tamano: "l" },
          { texto: `+${t.puntos} puntos`, tamano: "s" },
        ],
      };
    }
    if (t?.respondida) {
      return t.correcta
        ? {
            titulo: "¡Respuesta correcta!",
            detalle: t.sinCuentaPuntos
              ? "Para sumar puntos, adherite al programa de puntos en tu sucursal."
              : `Sumaste ${t.puntos} puntos.`,
            recuadro: null,
            lineas: [
              { texto: "Trivia", tamano: "l" },
              { texto: "¡correcta!", tamano: "s" },
            ],
          }
        : {
            titulo: "Casi…",
            detalle: "Esta vez no fue, pero mañana hay otra sorpresa.",
            recuadro: null,
            lineas: [
              { texto: "Trivia", tamano: "l" },
              { texto: "respondida", tamano: "s" },
            ],
          };
    }
    return {
      titulo: "Trivia del día",
      detalle: textoPuntosTrivia(c.puntos, c.preguntas.length),
      recuadro: null,
      lineas: [{ texto: "Trivia", tamano: "l" }],
    };
  }
  return { titulo: "¡Sorpresa!", detalle: null, recuadro: null, lineas: [{ texto: "¡Sorpresa!", tamano: "l" }] };
}

// Textos de la raspadita: tal cual el diseño de Marketing (los de puntos siguen su estilo).
/** Día del calendario que corresponde hoy (1 a 31), o null fuera de diciembre. */
export const diaDeHoyCalendario = (hoy = hoyArgentina()): number | null => {
  const [anio, mes, dia] = hoy.split("-").map(Number);
  return anio === CALENDARIO_ANIO && mes === 12 ? dia : null;
};

/** Banner de Inicio que invita al calendario y al tour. */
export const BANNER_INICIO = {
  kicker: "Calendario de fin de año",
  tituloDia: (dia: number) => `Hoy te espera la casilla ${dia}`,
  tituloSinDia: "Del 1 al 31 de diciembre",
  calendario: "Abrir el calendario",
  tour: "Tour de Papá Noel",
} as const;

export const RASPADITA = {
  kicker: "Raspadita del día",
  sinRaspar: {
    titulo: "Raspá y descubrí",
    detalle: "Pasá el dedo sobre la tarjeta para ver si ganaste un producto sorpresa.",
  },
  capa: "Raspá acá",
  capaBajada: "TU SORPRESA DE HOY",
  etiqueta: "Raspadita SocioSA",
  pista: "Raspá la tarjeta para descubrir tu resultado",
  regalo: {
    titulo: "¡Ganaste un producto sorpresa!",
    detalle: "Retiralo hoy, antes de las 23:59 h, en la sucursal de FSA más cercana. Descubrís qué es cuando lo retirás.",
    carta: "¡Ganaste un producto sorpresa!",
    cartaDetalle: "Acercate a tu sucursal para retirarlo",
    retirado: "Ya retiraste tu premio. ¡Que lo disfrutes!",
    cartaRetirado: "Ya lo retiraste en la sucursal",
    cartaVencido: "Venció sin retirar",
  },
  nada: {
    titulo: "¡La magia continúa! ✨",
    detalle: "Esta vez no ganaste, pero todavía quedan muchas sorpresas por descubrir.",
    carta: "¡La magia continúa!",
  },
  pasos: [
    "Acercate hoy, antes de las 23:59 h, a la sucursal de FSA más cercana. Si no lo retirás hoy, el premio se pierde.",
    "Mostrale al colaborador tu raspadita ganada.",
    "Escaneá el QR de la sucursal desde el portal o la app SocioSA, y te entrega tu premio.",
  ],
  escanear: "Escanear QR",
  entregado: "✓ Premio entregado",
  vencido: {
    titulo: "Premio vencido",
    detalle: "Se podía retirar solo el día que lo ganaste.",
  },
} as const;

/** Pasos para retirar el regalo; con sucursal asignada, solo ahí. */
export function pasosRetiroRaspadita(sucursal: string | null): readonly string[] {
  if (!sucursal) return RASPADITA.pasos;
  return [
    `Acercate hoy, antes de las 23:59 h, a tu sucursal ${sucursal}: solo ahí te lo pueden entregar. Si no lo retirás hoy, el premio se pierde.`,
    ...RASPADITA.pasos.slice(1),
  ];
}

const ADHERITE = "Para sumar puntos, adherite al programa de puntos en tu sucursal.";

export type CartaRaspadita = { gano: boolean; imagen: string; etiqueta: string; titulo: string; detalle: string };

/** Lo que dice la tarjeta raspada: si ganó (guarda roja) o no (guarda teal), dibujo y textos. */
export function cartaDeRaspadita(
  premio: CalendarioPremio | null,
  sinCuentaPuntos: boolean,
  retirado = false,
  vencido = false,
): CartaRaspadita {
  const etiqueta = RASPADITA.etiqueta;
  if (premio?.tipo === "REGALO") {
    return {
      gano: true,
      imagen: "/fin-de-anio/regalo.webp",
      etiqueta,
      titulo: RASPADITA.regalo.carta,
      detalle: retirado
        ? RASPADITA.regalo.cartaRetirado
        : vencido
          ? RASPADITA.regalo.cartaVencido
          : RASPADITA.regalo.cartaDetalle,
    };
  }
  if (premio?.tipo === "PUNTOS") {
    return {
      gano: true,
      imagen: "/fin-de-anio/campana.webp",
      etiqueta,
      titulo: `¡Ganaste ${premio.puntos} puntos!`,
      detalle: sinCuentaPuntos ? ADHERITE : "Ya están en tu cuenta de puntos",
    };
  }
  return {
    gano: false,
    imagen: "/fin-de-anio/reno.webp",
    etiqueta,
    titulo: RASPADITA.nada.carta,
    detalle: RASPADITA.nada.detalle,
  };
}

/** Textos de la raspadita: tapada, o lo que le salió (puntos, producto sorpresa o nada). */
export function textosDeRaspadita(
  premio: CalendarioPremio | null,
  sinCuentaPuntos: boolean,
  raspada: boolean,
  vencido = false,
  retirado = false,
): CalendarioTextos {
  const base = { kicker: RASPADITA.kicker, recuadro: null };
  if (!raspada) {
    return {
      ...base,
      ...RASPADITA.sinRaspar,
      lineas: [
        { texto: "Raspadita", tamano: "m" },
        { texto: "¡raspá!", tamano: "s" },
      ],
    };
  }
  if (premio?.tipo === "REGALO") {
    return {
      ...base,
      titulo: RASPADITA.regalo.titulo,
      detalle: retirado
        ? RASPADITA.regalo.retirado
        : vencido
          ? RASPADITA.vencido.detalle
          : RASPADITA.regalo.detalle,
      lineas: [
        { texto: "¡Ganaste!", tamano: "l" },
        { texto: "producto sorpresa", tamano: "s" },
      ],
    };
  }
  if (premio?.tipo === "PUNTOS") {
    return {
      ...base,
      titulo: `¡Ganaste ${premio.puntos} puntos!`,
      detalle: sinCuentaPuntos ? ADHERITE : "Ya los sumamos a tu cuenta de puntos.",
      lineas: [
        { texto: "¡Ganaste!", tamano: "l" },
        { texto: `${premio.puntos} puntos`, tamano: "s" },
      ],
    };
  }
  return {
    ...base,
    titulo: RASPADITA.nada.titulo,
    detalle: RASPADITA.nada.detalle,
    lineas: [
      { texto: "La magia", tamano: "m" },
      { texto: "continúa", tamano: "s" },
    ],
  };
}

// Mensajes de error para el socio (sin jerga técnica).
const MENSAJES_ERROR: Record<string, string> = {
  CALENDARIO_DIA_YA_ABIERTO: "Ya abriste este día.",
  CALENDARIO_DIA_FUTURO: "Este día todavía no se puede abrir.",
  CALENDARIO_DIA_VENCIDO: "Este día ya pasó.",
  CALENDARIO_DIA_SIN_CONTENIDO: "La sorpresa de hoy todavía no está lista. Probá en un rato.",
  CALENDARIO_FUERA_DE_PERIODO: "Esa fecha no es parte del calendario.",
  CALENDARIO_DIA_NO_ABIERTO: "Primero abrí el día.",
  CALENDARIO_TRIVIA_YA_RESPONDIDA: "Ya respondiste la trivia de hoy.",
  CALENDARIO_TRIVIA_RESPUESTAS_INVALIDAS: "Respondé todas las preguntas.",
  CALENDARIO_QR_INVALIDO: "Ese QR no es para retirar regalos. Escaneá el QR del calendario que está en la sucursal.",
  CALENDARIO_SIN_REGALOS_PARA_RETIRAR: "No tenés regalos para retirar.",
  CALENDARIO_REGALO_VENCIDO: "Ese regalo era para retirar el mismo día que lo ganaste y ya venció.",
  CALENDARIO_SIN_ACCESO: "El calendario no está disponible para vos.",
  CALENDARIO_REINICIO_DESHABILITADO: "Reiniciar no está habilitado en este ambiente.",
  CALENDARIO_DIA_PASADO: "Ese día ya pasó y no se puede cambiar.",
  CALENDARIO_CONTENIDO_INVALIDO: "Revisá los datos del día: hay algo incompleto o fuera de rango.",
  CALENDARIO_DIA_CON_PARTICIPANTES: "Ese día ya lo abrieron socios y no se puede cambiar.",
  CALENDARIO_SORTEO_YA_EJECUTADO: "El sorteo de ese día ya se hizo.",
  CALENDARIO_SORTEO_TODAVIA_NO: "Los ganadores se eligen cuando termina el día del sorteo.",
  CALENDARIO_SORTEO_GANADORES_INVALIDOS: "Revisá los ganadores: tienen que haber participado y no pueden ser más que los regalos.",
  CALENDARIO_SORTEO_PLAZO_INVALIDO: "La fecha para retirar no puede ser anterior a hoy.",
  CALENDARIO_SORTEO_VENCIDO: "Se pasó la fecha para retirar el regalo del sorteo.",
  CALENDARIO_FALTA_SUCURSAL: "Elegí tu sucursal favorita para participar.",
  CALENDARIO_OTRA_SUCURSAL: "Ese regalo se retira en tu sucursal favorita.",
  CALENDARIO_TIPO_INCORRECTO: "Ese día no es un sorteo.",
  CALENDARIO_IMAGEN_INVALIDA: "La foto tiene que ser PNG, JPG o WebP y no muy pesada.",
  CALENDARIO_IMAGENES_SIN_CONFIGURAR: "Todavía no se pueden subir fotos. Avisale al equipo de sistemas.",
  CALENDARIO_SIN_PERMISO: "No tenés permiso para cargar el calendario.",
};

export const mensajeErrorCalendario = (code: string | null) =>
  (code && MENSAJES_ERROR[code]) || "No pudimos completar la acción. Probá de nuevo en un rato.";

const CODIGO_QR_RE = /^[A-Za-z0-9-]{4,64}$/;

/** Del texto del QR de la sucursal saca el código (acepta el link `/…/retiro/<codigo>` o el código solo). */
export function extraerCodigoRetiro(texto: string): string | null {
  const limpio = texto.trim();
  try {
    const match = new URL(limpio).pathname.match(/\/retiro\/([A-Za-z0-9-]{4,64})\/?$/);
    return match ? match[1] : null;
  } catch {
    return CODIGO_QR_RE.test(limpio) ? limpio : null;
  }
}

/** "5 de diciembre" (fecha YYYY-MM-DD). */
export function fechaCortaCalendario(fecha: string): string {
  return new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", day: "numeric", month: "long" }).format(
    new Date(`${fecha}T12:00:00Z`),
  );
}

/** "Sorteo del jueves 2/12: un kit Dermaglós (retiralo hasta el 10/12)" (o "regalo sorpresa"). */
export function textoRegalo(r: {
  fecha: string;
  origen: "RASPADITA" | "SORTEO";
  queSeGana?: string | null;
  retirarHasta?: string | null;
}): string {
  const dia = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", weekday: "long" }).format(
    new Date(`${r.fecha}T12:00:00Z`),
  );
  const [, mes, d] = r.fecha.split("-");
  const que = r.queSeGana || "regalo sorpresa";
  const plazo = r.retirarHasta ? ` (retiralo hasta el ${fechaCortaCalendario(r.retirarHasta)})` : "";
  return `${r.origen === "SORTEO" ? "Sorteo" : "Raspadita"} del ${dia} ${Number(d)}/${Number(mes)}: ${que}${plazo}`;
}

/** Cuánto suma la trivia: con varias preguntas, cada una vale su parte (como en eventos-back). */
export function textoPuntosTrivia(puntos: number | null, preguntas: number): string {
  if (puntos === null || preguntas <= 1) return `Respondé bien y sumá ${puntos ?? "X"} puntos.`;
  return `Cada respuesta correcta suma ${Math.floor(puntos / preguntas)} puntos. Si acertás todas, ${puntos}.`;
}

/** Título del descuento de marca: el que escribió el colaborador o "¡50% OFF en Isdin!". */
export const tituloDescuentoMarca = (c: { titulo?: string | null; porcentaje: number | null; marca: string }) =>
  c.titulo?.trim() || `¡${c.porcentaje ?? "X"}% OFF en ${c.marca || "la marca"}!`;
