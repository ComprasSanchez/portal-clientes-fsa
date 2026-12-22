// Fin de año (temporal): calendario de regalos de diciembre. Lógica pura, sin UI.
// Los datos (qué abrió, stock, trivia, retiros) vienen de eventos-back vía /api/portal/me/calendario.

import type { TextoLegalSeccion } from "@/components/molecules/texto-legal/texto-legal";
import type { CalendarioCasilla, CalendarioEstadoCasilla, CalendarioPremio } from "@/types/portal-calendario";

/** 40000 → "40.000", igual que el saldo de puntos. */
const miles = (n: number) => new Intl.NumberFormat("es-AR").format(n);

/** Se prende con NEXT_PUBLIC_FIN_DE_ANIO_ACTIVO=true; apagado, la sección no aparece. */
export const isFinDeAnioActivo = () => process.env.NEXT_PUBLIC_FIN_DE_ANIO_ACTIVO === "true";

/** "Mis fotos" con Papá Noel (para apagarlo, poner false). */
export const FOTOS_FIN_DE_ANIO_ACTIVO = true;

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

/** Bases y condiciones de fin de año: Calendario + Gran sorteo (Word "GENERALES V6", tal cual). */
export const BASES_CALENDARIO: readonly TextoLegalSeccion[] = [
  {
    titulo: "1. Organizador",
    bloques: [
      { tipo: "parrafo", texto: "Las acciones “Calendario de Fin de Año SocioSA” (en adelante, el “Calendario”) y “Gran sorteo SocioSA de $10.000.000” (en adelante, el “Gran sorteo”), en conjunto las “Acciones”, son organizadas por NUEVA VILLA S.R.L., CUIT 30-70882226-0, con domicilio en Congreso 5476, Córdoba (en adelante, el “Organizador”)." },
      { tipo: "parrafo", texto: "La participación en cualquiera de las Acciones implica la aceptación total de estas Bases y Condiciones (las “Bases”), que están disponibles en el portal y en la app SocioSA." },
    ],
  },
  {
    titulo: "2. Vigencia y ámbito",
    bloques: [
      { tipo: "parrafo", texto: "El Calendario rige desde las 00:00 h del 1 de diciembre de 2026 hasta las 23:59 h del 31 de diciembre de 2026. Se puede participar del Gran sorteo desde el 1 de diciembre de 2026 hasta el 24 de enero de 2027. El Gran sorteo se realiza el 25 de enero de 2027." },
      { tipo: "parrafo", texto: "Las Acciones son válidas únicamente en la provincia de Córdoba. Los premios y descuentos se retiran o usan exclusivamente en las sucursales físicas de NUEVA VILLA S.R.L., CUIT 30-70882226-0, detalladas en el punto 12. No aplica a compras en el e commerce ni por otros canales." },
    ],
  },
  {
    titulo: "3. Participantes",
    bloques: [
      { tipo: "parrafo", texto: "Pueden participar las personas humanas mayores de 18 años, residentes en la provincia de Córdoba, que sean socias del programa SocioSA y tengan el portal o la app SocioSA activos y con sus datos validados (en adelante, los “Socios”)." },
      { tipo: "parrafo", texto: "La participación es gratuita y no exige compra. Hacerse socio y activar el portal también es gratuito." },
      { tipo: "parrafo", texto: "No pueden participar de los sorteos ni de los premios los colaboradores de NUEVA VILLA S.R.L., CUIT 30-70882226-0, sus familiares directos ni el personal de las agencias vinculadas a las Acciones." },
    ],
  },
  {
    titulo: "4. Mecánica general",
    bloques: [
      { tipo: "parrafo", texto: "Cada día del 1 al 31 de diciembre se habilita un casillero en la sección “Fin de año” › “Calendario” del portal y la app SocioSA. El casillero revela la actividad o el beneficio de ese día." },
      {
        tipo: "lista",
        items: [
          { texto: "Cada casillero se puede abrir solo durante su día, de 00:00 a 23:59 h. Los casilleros de días pasados quedan cerrados y no se pueden recuperar." },
          { texto: "Cada Socio puede participar una sola vez por casillero." },
          { texto: "El Socio debe ingresar con su usuario. La participación es personal e intransferible." },
        ],
      },
    ],
  },
  {
    titulo: "5. Dinámica semanal",
    bloques: [
      { tipo: "parrafo", texto: "Cada día de la semana tiene una actividad fija." },
      { tipo: "parrafo", destacado: "5.1 Trivia.", texto: "El casillero presenta dos preguntas sobre la historia de NUEVA VILLA S.R.L., CUIT 30-70882226-0, con opciones de respuesta. El Socio tiene un solo intento por pregunta. Si responde bien una de las dos, gana 20.000 puntos SocioSA; si responde bien las dos, gana 40.000 puntos SocioSA, para canjear en sus compras. Los puntos se acreditan de inmediato, al finalizar la trivia." },
      { tipo: "parrafo", destacado: "5.2 Descuento por marca.", texto: "El casillero muestra un beneficio de una marca o laboratorio adherido. Cada casillero informa el producto o la línea, el porcentaje y la vigencia. Si no indica vigencia, vale solo ese día." },
      { tipo: "parrafo", destacado: "5.3 Sorteo.", texto: "Los miércoles, el Socio participa tocando “Participar” en el casillero del día. Entre los participantes de cada miércoles se sortean como mínimo 10 regalos sorpresa, de acuerdo al stock disponible este número puede variar. El sorteo se realiza el jueves siguiente, según el punto 9." },
      { tipo: "parrafo", destacado: "5.4 Raspadita.", texto: "Los socios que abran el casillero accederán a una raspadita virtual, mediante la cual podrán ganar productos sorpresa o puntos SocioSA. Los puntos obtenidos se acreditarán de manera inmediata en la cuenta SocioSA del ganador. Antes de abrir el casillero de la raspadita, el Socio debe seleccionar su sucursal favorita, que es la sucursal donde retirará el premio en caso de ganar. Luego de seleccionarla, el sistema le pide que confirme que está seguro de elegir esa sucursal para el retiro. Si gana, la raspadita indica en forma destacada la sucursal donde debe retirar el premio, que es la sucursal seleccionada previamente por el Socio." },
    ],
  },
  {
    titulo: "6. Premios y stock",
    bloques: [
      { tipo: "parrafo", texto: "Todos los premios son regalos sorpresa y se entregan hasta agotar stock." },
      {
        tipo: "lista",
        items: [
          { texto: "El contenido del regalo se conoce al retirarlo. Las imágenes de la comunicación son ilustrativas." },
          { texto: "Los premios son personales e intransferibles. No se pueden canjear por dinero ni por otros productos." },
        ],
      },
    ],
  },
  {
    titulo: "7. Retiro de premios",
    bloques: [
      { tipo: "parrafo", texto: "Los premios se retiran sí o sí en forma personal en una sucursal de NUEVA VILLA S.R.L., CUIT 30-70882226-0. No es válido el envío del premio a domicilio ni su entrega junto con una compra en el e- commerce, ni el retiro por otros canales." },
      { tipo: "parrafo", texto: "Para retirar, el Socio debe seguir estos pasos:" },
      {
        tipo: "lista",
        items: [
          { texto: "Presentarse personalmente en una sucursal de NUEVA VILLA S.R.L., CUIT 30-70882226-0, dentro del plazo de retiro." },
          { texto: "Pedir el premio al colaborador de la sucursal." },
          { texto: "El colaborador le muestra un código QR." },
          { texto: "El Socio escanea el QR desde el portal o la app SocioSA." },
          { texto: "El sistema valida el premio y lo marca como entregado. Con esa validación, el colaborador entrega el regalo." },
        ],
      },
      { tipo: "parrafo", texto: "El premio de la raspadita se retira el mismo día en que se obtiene, hasta las 23:59 h, en la sucursal seleccionada por el Socio según el punto 5.4. Cuando se cierra ese día del calendario, si el Socio no canjeó el premio, lo pierde sin derecho a reclamo. Los premios de los sorteos de los miércoles se retiran según lo indicado en el punto 9." },
      { tipo: "parrafo", texto: "Solo puede retirar el premio el Socio titular. Sin la validación del QR desde su cuenta no se entrega el premio." },
    ],
  },
  {
    titulo: "8. Condiciones de los descuentos y los puntos",
    bloques: [
      {
        tipo: "lista",
        items: [
          { texto: "Los descuentos son exclusivos para Socios con portal o app activos y se usan solo en sucursales de NUEVA VILLA S.R.L., CUIT 30-70882226-0. No aplican al e-commerce." },
          { texto: "Para usar un descuento, el Socio se identifica como SocioSA en la caja y muestra el beneficio en el portal o la app." },
          { texto: "Salvo que el casillero diga lo contrario, los descuentos no se acumulan con otras promociones y no aplican a medicamentos." },
          { texto: "Los descuentos por marca están sujetos al stock de cada sucursal." },
          { texto: "Los puntos SocioSA se rigen por el reglamento del programa. No se pueden canjear por dinero." },
        ],
      },
    ],
  },
  {
    titulo: "9. Sorteos de los miércoles",
    bloques: [
      { tipo: "parrafo", texto: "Participan todos los Socios que tocan “Participar” en el casillero del miércoles hasta las 23:59 h de ese día. Cada Socio tiene una sola chance por sorteo." },
      {
        tipo: "lista",
        items: [
          { destacado: "Fechas de los sorteos:", texto: "jueves 3, jueves 10, jueves 17, jueves 24 y jueves 31 de diciembre de 2026, mediante un sistema de selección aleatoria." },
          { destacado: "Instancia única y sin suplentes:", texto: "cada sorteo se realiza una sola vez y no se sortean suplentes. Si un ganador no cumple las condiciones o no retira el premio en el plazo, el premio queda vacante y no se reasigna." },
          { destacado: "Aviso a ganadores:", texto: "por teléfono o WhatsApp, dentro de las 24 h posteriores al sorteo. Los ganadores también figuran en el casillero del sorteo. La entrega se coordina con cada ganador, que elige en cuál de las sucursales adheridas detalladas en el punto 12 retira el premio." },
          { texto: "Un mismo Socio puede ganar en distintas fechas, pero un solo premio por sorteo." },
        ],
      },
    ],
  },
  {
    titulo: "10. Gran sorteo SocioSA de $10.000.000",
    bloques: [
      { tipo: "parrafo", texto: "Participan todos los socios que tengan el portal o la app SocioSA activos y con sus datos validados. Entre ellos se sortea un total de $10.000.000 (diez millones de pesos), distribuidos entre diez (10) ganadores." },
      { tipo: "parrafo", texto: "Cada ganador recibirá un premio de $1.000.000 (un millón de pesos argentinos), otorgado por transferencia y en una única entrega por NUEVA VILLA S.R.L., CUIT 30-70882226-0." },
      {
        tipo: "lista",
        items: [
          { destacado: "Fecha del sorteo:", texto: "lunes 25 de enero de 2027, a las 14 h, en las oficinas de NUEVA VILLA S.R.L., Edificio Miragolf Premium, oficinas 207 a 210, segundo piso, Av. La Voz del Interior 6988, Córdoba." },
          { destacado: "Escribana:", texto: "el sorteo se realiza en presencia de la Escribana Constanza Gontero, Registro Notarial N.° 294, quien certifica estas Bases, la base de participantes y el procedimiento del sorteo." },
          { destacado: "Ganadores y suplentes:", texto: "se sortean diez (10) ganadores titulares y diez (10) suplentes. Los suplentes accederán al premio según el orden en que hayan sido sorteados, en caso de que alguno de los ganadores titulares no cumpla las condiciones o no responda dentro del plazo establecido. Cada socio podrá resultar beneficiario de un único premio. Los ganadores se publicarán en la app SocioSA, en la página web y en las redes sociales. Además, el Organizador se comunicará con cada uno de ellos por teléfono o WhatsApp, dentro de las 24 h posteriores al sorteo." },
          { destacado: "Plazo para responder:", texto: "cada ganador tendrá cuatro (4) días hábiles desde la notificación para responder y aceptar el premio. Si no responde dentro de dicho plazo, perderá el premio sin derecho a reclamo y se contactará al suplente correspondiente." },
          { destacado: "Entrega del premio:", texto: "cada ganador recibirá la suma de $1.000.000 (un millón de pesos argentinos) en una única entrega, previa acreditación de su identidad mediante la presentación de su DNI físico y verificación del cumplimiento de las condiciones establecidas en las presentes Bases y Condiciones. La entrega del premio se realiza en las oficinas de NUEVA VILLA S.R.L., Edificio Miragolf Premium, oficinas 207 a 210, segundo piso, Av. La Voz del Interior 6988, Córdoba, en el día y horario que se coordinen con cada ganador según su disponibilidad y la de la escribana." },
          { destacado: "Condiciones del premio:", texto: "el premio es personal e intransferible y no está sujeto a restricciones respecto de su utilización." },
        ],
      },
    ],
  },
  {
    titulo: "11. Disposiciones generales",
    bloques: [
      { tipo: "parrafo", destacado: "Datos personales.", texto: "Los datos de los Socios se tratan según la Ley 25.326 de Protección de Datos Personales y la política de privacidad de SocioSA. El titular puede pedir el acceso, la rectificación o la supresión de sus datos llamando a 0800 888 4552." },
      { tipo: "parrafo", destacado: "Uso de nombre e imagen.", texto: "Los ganadores autorizan a NUEVA VILLA S.R.L., CUIT 30-70882226-0 a publicar su nombre y la inicial de su apellido como ganadores, sin derecho a compensación." },
      { tipo: "parrafo", destacado: "Responsabilidad.", texto: "NUEVA VILLA S.R.L., CUIT 30-70882226-0 no se responsabiliza por fallas de conexión, del dispositivo del Socio o de terceros que impidan participar. NUEVA VILLA S.R.L., CUIT 30-70882226-0 puede excluir a quien use mecanismos fraudulentos, cuentas duplicadas o datos falsos." },
      { tipo: "parrafo", destacado: "Modificaciones.", texto: "NUEVA VILLA S.R.L., CUIT 30-70882226-0 puede modificar estas Bases, o suspender o cancelar las Acciones por causas de fuerza mayor, informando los cambios por el portal y la app SocioSA. Los cambios no afectan los premios ya asignados." },
      { tipo: "parrafo", destacado: "Jurisdicción.", texto: "Ante cualquier controversia rige la ley argentina y son competentes los tribunales ordinarios de la ciudad de Córdoba, sin perjuicio de los derechos del consumidor." },
    ],
  },
  {
    titulo: "12. Sucursales adheridas",
    bloques: [
      { tipo: "parrafo", texto: "Las Acciones son válidas en las siguientes sucursales de NUEVA VILLA S.R.L., CUIT 30-70882226-0:" },
      { tipo: "subtitulo", texto: "Zona Norte" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA3:", texto: "Av. Pablo Cabrera 4660, B° Marqués de Sobremonte." },
          { destacado: "SA7:", texto: "Av. Donato Álvarez 7914, B° Argüello." },
          { destacado: "SA9:", texto: "Av. Leandro Alem 1570, B° Leandro Alem." },
          { destacado: "SA16:", texto: "Av. Carlos Gauss 5904, B° Villa Belgrano." },
          { destacado: "SA23:", texto: "Av. Emilio Caraffa 2392, B° Villa Cabrera." },
          { destacado: "SA24:", texto: "Av. Mahatma Gandhi 193, B° Parque Don Bosco." },
          { destacado: "SA26:", texto: "Alonso de Ercilla 5222, B° Procrear Liceo." },
          { destacado: "SA29:", texto: "Av. J. Ramón Cárcano 1291, Lote 13, Mza. 1, B° Chateau Carreras." },
          { destacado: "SA32:", texto: "Av. La Voz del Interior 6888, Ciudad Empresaria." },
          { destacado: "SA34:", texto: "Av. Virgen de la Merced 2780, B° Villa Cabrera." },
        ],
      },
      { tipo: "subtitulo", texto: "Zona Oeste" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA4:", texto: "Av. Fuerza Aérea 3735, B° Matienzo." },
          { destacado: "SA6:", texto: "Naciones Unidas 927, B° Parque Vélez Sarsfield." },
          { destacado: "SA15:", texto: "Av. Fuerza Aérea 4730, B° San Roque." },
          { destacado: "SA20:", texto: "Av. Fuerza Aérea 2828." },
        ],
      },
      { tipo: "subtitulo", texto: "Centro" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA14:", texto: "Bv. Pte. Arturo Illia 417, B° Centro." },
          { destacado: "SA21:", texto: "Bedoya 695, B° Cofico." },
          { destacado: "SA25:", texto: "Bv. San Juan 590, B° Centro." },
        ],
      },
      { tipo: "subtitulo", texto: "Zona Sur" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA1:", texto: "Congreso 5476, B° Villa El Libertador." },
          { destacado: "SA2:", texto: "Av. Renault 1916, B° Santa Isabel." },
          { destacado: "SA5:", texto: "Defensa 1760, B° Villa El Libertador." },
          { destacado: "SA8:", texto: "Av. Vélez Sarsfield 4101, B° Artigas." },
          { destacado: "SA11:", texto: "Av. Vélez Sarsfield 3426, B° Las Flores." },
          { destacado: "SA19:", texto: "Av. Valparaíso 4301, B° Jardín." },
          { destacado: "SA30:", texto: "Av. Rufino Varela Ortiz 5147, B° Manantiales." },
        ],
      },
      { tipo: "subtitulo", texto: "Zona Este" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA10:", texto: "Leartes 2484, B° Corral de Palos." },
          { destacado: "SA12:", texto: "Rosales 5395, B° 1° de Mayo." },
          { destacado: "SA27:", texto: "Av. Sabattini 2297, B° Sarmiento." },
          { destacado: "SA31:", texto: "Av. Patria 617, B° General Paz." },
          { destacado: "SA35:", texto: "San Jerónimo 3311, Local 3, B° San Vicente." },
        ],
      },
      { tipo: "subtitulo", texto: "Interior de la provincia" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA17:", texto: "Justo José Urquiza 381, Arroyito." },
          { destacado: "SA18:", texto: "Ruta C45 km 1, Malagueño." },
          { destacado: "SC:", texto: "Av. Cárcano 427, Villa Carlos Paz." },
          { destacado: "SA28 / Breve:", texto: "Av. Río de Janeiro 1621, Villa Allende." },
          { destacado: "SA33:", texto: "Mza. 25, Lote 14, Local 2, B° Docta Urbanización." },
        ],
      },
      { tipo: "subtitulo", texto: "Río Cuarto" },
      {
        tipo: "lista",
        items: [
          { destacado: "SA36:", texto: "Av. Italia 1198." },
          { destacado: "SA37:", texto: "Bv. General Roca 941." },
          { destacado: "SA38:", texto: "Rivadavia 297." },
          { destacado: "SA39:", texto: "Hipólito Yrigoyen 1001." },
        ],
      },
    ],
  },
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

export const DESCUENTO_EXCLUSIVO = "Descuento exclusivo";

const FRASE_POR_DEFECTO = "Cada día trae su magia. Y mañana puede ser tu día…";

export type CalendarioTextos = {
  /** Línea chica de arriba; si falta, "Tu sorpresa de hoy". */
  kicker?: string;
  titulo: string;
  detalle: string | null;
  /** `destacado` va resaltado entre la etiqueta y el valor (ej. "Descuento exclusivo"). */
  recuadro: { etiqueta: string; destacado?: string; valor: string } | null;
  /** Foto que cargó el personal (descuentos); va entre el texto y el recuadro. */
  fotoUrl?: string | null;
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
      recuadro: { ...enCaja, destacado: DESCUENTO_EXCLUSIVO },
      fotoUrl: c.imagenUrl ?? null,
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
      recuadro: { ...enCaja, destacado: DESCUENTO_EXCLUSIVO },
      fotoUrl: c.imagenUrl ?? null,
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
          : `Sumaste ${miles(t.puntos)} puntos.`,
        recuadro: null,
        lineas: [
          { texto: "Trivia", tamano: "l" },
          { texto: `+${miles(t.puntos)} puntos`, tamano: "s" },
        ],
      };
    }
    if (t?.respondida) {
      return t.correcta
        ? {
            titulo: "¡Respuesta correcta!",
            detalle: t.sinCuentaPuntos
              ? "Para sumar puntos, adherite al programa de puntos en tu sucursal."
              : `Sumaste ${miles(t.puntos)} puntos.`,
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
    detalle: "Descubrís qué es cuando lo retirás.",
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
    "Acercate hoy, antes de las 23:59 h, a una sucursal de FSA. Después se pierde.",
    "Mostrale tu raspadita al colaborador.",
    "Escaneá el QR de la sucursal y retirá tu premio.",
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
    `Acercate hoy, antes de las 23:59 h, a tu sucursal ${sucursal} (solo ahí te lo entregan). Después se pierde.`,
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
      titulo: `¡Ganaste ${miles(premio.puntos ?? 0)} puntos!`,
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
      titulo: `¡Ganaste ${miles(premio.puntos ?? 0)} puntos!`,
      detalle: sinCuentaPuntos ? ADHERITE : "Ya los sumamos a tu cuenta de puntos.",
      lineas: [
        { texto: "¡Ganaste!", tamano: "l" },
        { texto: `${miles(premio.puntos ?? 0)} puntos`, tamano: "s" },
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
  FOTOS_IMAGEN_INVALIDA: "La foto tiene que ser PNG, JPG o WebP y no muy pesada.",
  FOTOS_SIN_CONFIGURAR: "Todavía no se pueden subir fotos. Avisale al equipo de sistemas.",
  FOTOS_TOPE_POR_SOCIO: "Esta persona ya tiene muchas fotos cargadas. Borrá alguna antes de subir otra.",
  FOTOS_NO_ENCONTRADA: "Esa foto ya no está.",
  FOTOS_SOCIO_NO_ENCONTRADO: "No encontramos un socio con ese DNI. Revisá el número.",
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
  if (puntos === null || preguntas <= 1) return `Respondé bien y sumá ${puntos === null ? "X" : miles(puntos)} puntos.`;
  return `Cada respuesta correcta suma ${miles(Math.floor(puntos / preguntas))} puntos. Si acertás todas, ${miles(puntos)}.`;
}

/** Título del descuento de marca: el que escribió el colaborador o "¡50% OFF en Isdin!". */
export const tituloDescuentoMarca = (c: { titulo?: string | null; porcentaje: number | null; marca: string }) =>
  c.titulo?.trim() || `¡${c.porcentaje ?? "X"}% OFF en ${c.marca || "la marca"}!`;
