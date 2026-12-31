# Calendario de regalos de fin de año: guía para replicarlo

Referencia de lo implementado en el portal (noviembre 2026) para hacer lo mismo en otro cliente, por ejemplo la app mobile. El back ya está hecho y es el mismo para todos: solo hay que construir la pantalla y llamar a los endpoints. **Lo que le falta a la app está resumido en la sección 16.**

## 1. Qué es

Sección "Fin de año" con **Calendario** y **Tour Papá Noel**. **Mis fotos** (fotos con Papá Noel, desde el 11/12/2026, ver sección 17) se prende y apaga con la constante `FOTOS_FIN_DE_ANIO_ACTIVO` de `src/lib/fin-de-anio.ts`. En Inicio, arriba del carrusel, hay una franja roja que invita a entrar ("CALENDARIO DE FIN DE AÑO" / "Hoy te espera la casilla N", o "Del 1 al 31 de diciembre" fuera de diciembre, con los botones "Abrir el calendario" y "Tour de Papá Noel"); solo la ve quien ve la sección. En el menú, el grupo "Fin de año" arranca desplegado. El calendario tiene 31 casillas, del 1 al 31 de diciembre, y cada día se abre una con una sorpresa.

Reglas de Marketing:

- La sección se ve desde el 1/12. Antes, solo en modo prueba.
- Para abrir casillas hace falta la cuenta validada (vinculada al cliente). Sin validar se puede ver la grilla, pero al tocar se pide validar.
- **No** hace falta elegir sucursal favorita para usar el calendario ni para retirar regalos (decidido el 25/11/2026). La sucursal favorita queda solo en Mi perfil.
- Solo se abre la casilla del día, una sola vez por socio. La que no se abrió en su fecha queda **vencida (tachada)**. Una casilla ya abierta se puede volver a ver, sin animación.
- Cada día trae el tipo que cargue el personal (desde el 26/11/2026 ya no depende del día de la semana; ver sección 9):

| Tipo | Qué ve el socio |
|---|---|
| `TRIVIA` | 1 o 2 preguntas; cada respuesta correcta suma su parte de los puntos (desde el 3/12/2026) |
| `DESCUENTO_MARCA` | "¡30% OFF en Dermaglós!" (o el `titulo` que escribió el colaborador, ej. "Hasta 50% de descuento en Isdin") para mostrar en caja |
| `SORTEO` | "¡Ya estás participando!" con la cantidad en juego; el resultado se ve al día siguiente |
| `RASPADITA` | Raspa y le sale puntos, un regalo o "¡Seguí participando!" (reemplaza al viejo `PREMIO` desde el 27/11/2026) |
| `DESCUENTO_GENERAL` | Título y detalle |

- El sorteo es sorpresa salvo que se cargue "qué se gana" (`queSeGana`). Cuando la raspadita no trae premio se muestra una frase motivacional (viene en `mensaje`); nunca se dice "sin stock".
- **Retiro de regalos:** el socio escanea el QR impreso en la sucursal (con la cámara del celular o desde el calendario) y le muestra al personal la pantalla de retiro. Vale cualquier sucursal. Ya no hay QR del personal (se sacó el 27/11/2026).
- Los descuentos se aplican en caja mostrando la pantalla.
- El link "Bases y condiciones" está siempre visible (texto en la sección 6).
- En los textos para el socio no va jerga técnica (sesión, token, backend, etc.).

## 2. Por dónde pasa

```
cliente (portal o app) → bff-gateway → bff-cliente-web → eventos-back   (calendario)
```

- **eventos-back** (`Documents/front-fsa/eventos-back`) es la fuente de verdad: aperturas, stock, trivia, sorteo y retiros. Hexagonal, NestJS + Postgres, schema `calendario`. Calcula "hoy" con la hora de Córdoba del servidor, nunca con la del celular.
- **bff-cliente-web** resuelve el `clienteId` de la cuenta vinculada (`ClienteOwnershipGuard`) y lo pasa. Si la cuenta no está vinculada, responde 403.
- La **sucursal favorita** (solo Mi perfil, no la usa el calendario) es un campo del perfil real en clientes-fsa (`sucursalFavorita`, gobernado: solo el socio la cambia).
- Todo el contrato está en **camelCase**.

Desde la app mobile se usa el proxy genérico del gateway con el header `X-Session-Token`, igual que el perfil:
`/api/v2/sociosa/api/v1/portal/me/...`

## 3. Endpoints

Base: `{gateway}/api/v2/sociosa/api/v1/portal/me`

| Método y ruta | Body | Respuesta |
|---|---|---|
| `GET /calendario` | — | `CalendarioDelSocio` |
| `POST /calendario/dias/{fecha}/apertura` | `{}` (el BFF suma la cuenta de puntos y los datos del perfil) | `{ casilla }` |
| `POST /calendario/dias/{fecha}/trivia` | `{ respuestas: { [preguntaId]: opcionId } }` | `{ casilla }` |
| `POST /calendario/retiros` | `{ codigoQr }` | `{ sucursal, retirados: CalendarioRegalo[] }` |
| `DELETE /calendario/aperturas` | — | `{ borradas }`. **Solo pruebas**: vuelve a cerrar todo |
| `PATCH /sucursal-favorita` | `{ sucursalFavorita: "14" }` | perfil actualizado |
| `GET /perfil` | — | el perfil trae `sucursalFavorita: string \| null` |
| `GET /sucursales/search?q=&limit=500` | — | listado de sucursales; `cod_sucursal` es el número que se guarda como favorita (endpoint viejo, snake_case) |

`fecha` siempre es `YYYY-MM-DD`.

### Tipos

```ts
type CalendarioTipoDia = "TRIVIA" | "DESCUENTO_MARCA" | "SORTEO" | "RASPADITA" | "DESCUENTO_GENERAL";
type CalendarioPremio = { id: string; tipo: "PUNTOS" | "REGALO"; puntos: number | null; queSeGana: string | null };
type CalendarioEstadoCasilla = "FUTURA" | "DISPONIBLE" | "ABIERTA" | "VENCIDA";

type CalendarioPregunta = { id: string; texto: string; opciones: { id: string; texto: string }[] };

type CalendarioContenido = // solo viene si la casilla está ABIERTA
  | { tipo: "TRIVIA"; puntos: number; preguntas: CalendarioPregunta[] } // sin la respuesta correcta
  | { tipo: "DESCUENTO_MARCA"; marca: string; porcentaje: number | null /* null solo si hay titulo */; titulo?: string | null /* título propio; null o vacío = "¡{porcentaje}% OFF en {marca}!" */; condiciones: string | null; imagenUrl: string | null }
  | { tipo: "SORTEO"; cantidadRegalos: number; queSeGana: string | null; imagenUrl?: string | null } // foto del premio (sección 15)
  | { tipo: "RASPADITA"; premios: { tipo: "PUNTOS" | "REGALO"; puntos: number | null; queSeGana: string | null }[] } // sin stock ni chance
  | { tipo: "DESCUENTO_GENERAL"; titulo: string; detalle: string | null; condiciones: string | null };

type CalendarioResultado = // lo que le tocó al abrir (queda guardado)
  | { tipo: "TRIVIA" } | { tipo: "DESCUENTO_MARCA" } | { tipo: "DESCUENTO_GENERAL" }
  | { tipo: "SORTEO"; cantidadRegalos: number }
  | { tipo: "RASPADITA"; premio: CalendarioPremio | null }; // null = seguí participando

type CalendarioCasilla = {
  fecha: string;
  tipo: CalendarioTipoDia | null; // null = día sin cargar
  estado: CalendarioEstadoCasilla;
  contenido: CalendarioContenido | null;
  resultado: CalendarioResultado | null;
  mensaje: string | null; // frase motivacional si la raspadita no trae premio
  raspadita: { premio: CalendarioPremio | null; sinCuentaPuntos: boolean } | null;
  trivia: { respondida: boolean; correcta: boolean | null /* todas bien */; aciertos: number | null; preguntas: number; puntos: number; sinCuentaPuntos: boolean } | null;
  sorteo: "PENDIENTE" | "GANASTE" | "NO_GANASTE" | null;
  // Solo si ganó el sorteo (ver sección 14).
  sorteoPremio: {
    retirarHasta: string | null; // último día para retirar
    condiciones: string | null;  // texto libre que pone el personal
    retiradoAt: string | null;
    sucursalRetiro: string | null;
    vencido: boolean;            // se pasó retirarHasta sin retirarlo
  } | null;
};

type CalendarioRegalo = {
  fecha: string; origen: "RASPADITA" | "SORTEO"; retiradoAt: string | null; sucursalRetiro: string | null;
  queSeGana: string | null;
  retirarHasta: string | null; // solo sorteo
};

type CalendarioDelSocio = {
  edicion: string; // "FIN_DE_ANIO_2026"
  hoy: string;     // "hoy" según el servidor: usar este, no el reloj del celular
  desde: string;
  hasta: string;
  casillas: CalendarioCasilla[]; // las 31
  regalosPendientes: CalendarioRegalo[];
};
```

### Errores

Llegan con `code` en el body (422/404). Mensajes para el socio:

| `code` | Texto |
|---|---|
| `CALENDARIO_DIA_YA_ABIERTO` | Ya abriste este día. (además, volver a pedir el calendario y mostrar la casilla) |
| `CALENDARIO_DIA_FUTURO` | Este día todavía no se puede abrir. |
| `CALENDARIO_DIA_VENCIDO` | Este día ya pasó. |
| `CALENDARIO_DIA_SIN_CONTENIDO` | La sorpresa de hoy todavía no está lista. Probá en un rato. |
| `CALENDARIO_FUERA_DE_PERIODO` | Esa fecha no es parte del calendario. |
| `CALENDARIO_DIA_NO_ABIERTO` | Primero abrí el día. |
| `CALENDARIO_TRIVIA_YA_RESPONDIDA` | Ya respondiste la trivia de hoy. |
| `CALENDARIO_TRIVIA_RESPUESTAS_INVALIDAS` | Respondé todas las preguntas. |
| `CALENDARIO_QR_INVALIDO` | Ese QR no es para retirar regalos. Escaneá el QR del calendario que está en la sucursal. |
| `CALENDARIO_SIN_REGALOS_PARA_RETIRAR` | No tenés regalos para retirar. |
| `CALENDARIO_REGALO_VENCIDO` | Ese regalo era para retirar el mismo día que lo ganaste y ya venció. |
| `CALENDARIO_SORTEO_VENCIDO` | Se pasó la fecha para retirar el regalo del sorteo. |
| `CALENDARIO_REINICIO_DESHABILITADO` | Reiniciar no está habilitado en este ambiente. |
| cualquier otro / sin red | No pudimos completar la acción. Probá de nuevo en un rato. |

## 4. Flujo de la pantalla

1. Mostrar un skeleton hasta tener las imágenes y, si la cuenta está vinculada, el `GET /calendario`.
2. Sin cuenta vinculada no se pide el calendario: se arma la grilla en el cliente con la fecha de Córdoba (anteriores = vencidas, hoy = disponible, resto = futuras).
3. Si `regalosPendientes.length > 0`: tarjeta "Tenés N regalos para retirar" con botón **Escanear QR**.
4. Al tocar una casilla:
   - `ABIERTA` → mostrar la tarjeta directo, sin animación.
   - `VENCIDA` → aviso "Este día ya pasó · ¡Volvé mañana por la próxima casilla!".
   - `FUTURA` → aviso "Todavía no · Esta casilla se abre el {d} de diciembre."
   - `DISPONIBLE`:
     - sin cuenta vinculada → pedir validar identidad ("Para abrir las casillas del calendario necesitamos confirmar que esta cuenta es tuya.");
     - si no → `POST apertura` y mostrar la tarjeta **con animación**.
5. **Raspadita** (diseño de Marketing "Raspadita · Día 4", 30/11/2026): el premio ya viene decidido al abrir (`casilla.raspadita`). Arriba "Raspadita del día", "Raspá y descubrí" y "Pasá el dedo sobre la tarjeta para ver si ganaste un producto sorpresa.", y debajo un recuadro punteado con la tarjeta (proporción 600×380) tapada: fondo teal con rombos, borde amarillo, bastón y campana, "Raspá acá" (Instrument Serif) y "TU SORPRESA DE HOY" (Jost). Abajo "Raspá la tarjeta para descubrir tu resultado". Con más del 72% raspado la capa se desvanece, se ve la tarjeta 1,6 s y pasa al resultado. La tarjeta destapada es crema con guarda en zigzag (roja si ganó, teal si no), dibujo a la izquierda (regalo, campana para puntos, reno si no ganó) y "RASPADITA SOCIOSA" + título + bajada. No hay forma de verla sin raspar. Si ganó un regalo, debajo van los 3 pasos ("Acercate hoy, antes de las 23:59 h, a la sucursal de FSA más cercana. Si no lo retirás hoy, el premio se pierde." / "Mostrale al colaborador tu raspadita ganada." / "Escaneá el QR de la sucursal desde el portal o la app SocioSA, y te entrega tu premio.") y el botón rojo "Escanear QR"; ya retirado (`raspadita.retiradoAt`): "✓ Premio entregado".
   **Vencimiento (30/11/2026):** el regalo de la raspadita se retira **solo el mismo día** que se gana (puede abrir la casilla las veces que quiera ese día, aunque la haya raspado en su casa). Pasado el día: no cuenta en `regalosPendientes`, la casilla trae `raspadita.vencido = true` (en vez de los pasos: "Premio vencido · Se podía retirar solo el día que lo ganaste.") y el QR responde `CALENDARIO_REGALO_VENCIDO`. En modo prueba no vence. Los regalos del sorteo no vencen por ahora (se define con la herramienta de sorteo). Al socio **nunca** se le dice qué regalo es (lo ve el personal al retirar). Qué raspó se recuerda en el celular (en el portal, `localStorage`): si cierra sin raspar, la casilla de la grilla dice "Raspadita · ¡raspá!" y al volver sigue tapada. Imágenes: `public/fin-de-anio/{regalo,campana,reno,caramelo}.webp`.
6. **Trivia:** si la casilla es `TRIVIA`, no fue respondida y es la de hoy, debajo de la tarjeta van las preguntas con opciones y el botón **Responder** → `POST trivia`, y se reemplaza la casilla por la que devuelve.
7. **Retiro:** el QR impreso es el link `https://portal.sanchezantoniolli.com.ar/retiro/<codigo>` (o el código solo, `[A-Za-z0-9-]{4,64}`). En el portal, abrirlo con la cámara lleva al calendario (con login si hace falta) y retira solo; desde el calendario también se puede escanear. Sacar el código y mandar `POST retiros`. OK → hoja "¡Listo! Mostrale esto al personal" con "Retiro registrado · Sucursal N° X · a las HH:MM", nombre y DNI del socio, qué entregarle ("Raspadita del viernes 4/12: un kit Dermaglós") y un **reloj en vivo** con segundos (para que no sirva una captura vieja). Después volver a pedir el calendario. Los códigos salen de `calendario.sucursales_qr` (uno por sucursal, al azar; para cambiar uno se pone `activo = false` y se crea otro).
8. Abajo de todo, siempre, el link **Bases y condiciones**.

### Textos de la tarjeta abierta

`{fecha}` = "Válido el 4 de diciembre". "En la grilla" es lo que se ve en la casilla chica.

| Caso | Título | Detalle / recuadro | En la grilla |
|---|---|---|---|
| `DESCUENTO_MARCA` | ¡{porcentaje}% OFF en {marca}! | condiciones o "Exclusivo para socios, solo en sucursal." · recuadro "Mostrá esta pantalla en caja" / {fecha} | "{porcentaje}% off en" + marca |
| `DESCUENTO_GENERAL` | {titulo} | detalle o condiciones · mismo recuadro | {titulo} |
| `RASPADITA` sin raspar | Raspá y descubrí | "Pasá el dedo sobre la tarjeta para ver si ganaste un producto sorpresa." | "Raspadita" + "¡raspá!" |
| `RASPADITA` regalo | ¡Ganaste un producto sorpresa! | "Retiralo hoy, antes de las 23:59 h, en la sucursal de FSA más cercana. Descubrís qué es cuando lo retirás." (ya retirado: "Ya retiraste tu premio. ¡Que lo disfrutes!"; vencido: "Se podía retirar solo el día que lo ganaste.") · tarjeta "¡Ganaste un producto sorpresa!" / "Acercate a tu sucursal para retirarlo" (ya retirado: "Ya lo retiraste en la sucursal"; vencido: "Venció sin retirar") | "¡Ganaste!" + "producto sorpresa" |
| `RASPADITA` puntos | ¡Ganaste {puntos} puntos! | "Ya los sumamos a tu cuenta de puntos." o, si `sinCuentaPuntos`, "Para sumar puntos, adherite al programa de puntos en tu sucursal." · tarjeta "¡Ganaste {puntos} puntos!" con la campana | "¡Ganaste!" + "{puntos} puntos" |
| `RASPADITA` nada | ¡La magia continúa! ✨ | "Esta vez no ganaste, pero todavía quedan muchas sorpresas por descubrir." · tarjeta "¡La magia continúa!" (sin ✨) con el reno | "La magia" + "continúa" |
| `SORTEO` pendiente | ¡Ya estás participando! | "El resultado sale mañana. Volvé a ver si ganaste." · recuadro "Regalos sorpresa en juego" / N | "Sorteo" + "N regalos" |
| `SORTEO` ganado | ¡Ganaste el sorteo! | "Te llevás {queSeGana o un regalo sorpresa}. Retiralo en cualquier sucursal escaneando el QR desde acá." + condiciones · recuadro "Retiralo hasta el" / "10 de diciembre". Retirado: "Ya retiraste …". Vencido: "Se pasó la fecha para retirar … (era hasta el …)" | "¡Ganaste!" + "el sorteo" |
| `SORTEO` no ganado | Esta vez no salió | frase motivacional | "Sorteo" + "mañana hay más" |
| `TRIVIA` sin responder | Trivia del día | 1 pregunta: "Respondé bien y sumá {puntos} puntos." · 2 preguntas: "Cada respuesta correcta suma {puntos/2} puntos. Si acertás todas, {puntos}." | "Trivia" |
| `TRIVIA` correcta | ¡Respuesta correcta! | "Sumaste {puntos} puntos." | "Trivia" + "¡correcta!" |
| `TRIVIA` algunas bien (`puntos > 0` y `correcta: false`) | Acertaste {aciertos} de {preguntas} | "Sumaste {puntos} puntos." (o el texto de adherirse si `sinCuentaPuntos`) | "Trivia" + "+{puntos} puntos" |
| `TRIVIA` incorrecta | Casi… | "Esta vez no fue, pero mañana hay otra sorpresa." | "Trivia" + "respondida" |

## 5. Diseño (portal, para tomar de referencia)

- Imágenes del diseñador: `Documents/front-fsa/PORTAL-FINDEAÑO-IMG` (incluye las referencias completas). Recortadas en `portal-clientes-fsa/public/fin-de-anio/` (`campana`, `reno`, `regalo`, `regalo-verde`, `adorno`, `galleta`, `caramelo` en webp; `candado-cerrado.png` y `candado-abierto.png`; fuente `futura-light.ttf`).
- Grilla de celular de 3 columnas: cada día con su color, dibujo y posición (fila, columna, alto, ancho) en `CALENDARIO_DIAS` de `src/lib/fin-de-anio.ts`, que se puede copiar tal cual. Arriba, el cartel "CALENDARIO de regalos" de 2 columnas; al final, el cartel "Feliz año nuevo" con logo y estrella. El día 25 es especial ("navidad").
- Colores: teal, rojo, amarillo, crema. Paleta en `src/components/molecules/fin-de-anio/_paleta.scss`.
- Estados de la casilla cerrada:
  - futura: candado;
  - hoy: borde amarillo que late y chip "¡Abrime!";
  - vencida: gris y el número tachado.
- Casilla abierta: más oscura, con las líneas de la tabla de arriba; el candado no pierde su color.
- **Animación de la primera apertura:**
  - dos puertas que se abren;
  - fichas que caen;
  - los textos aparecen escalonados;
  - cae nieve.

  Componentes: organism `calendario-revelado` y molecules `revelado-puertas`, `revelado-fichas` y `nieve`. Prototipo HTML original: lo pasó Marketing en el chat del portal.
- Selector de sucursal: buscador fijo arriba, lista con nombre y dirección (sin número), botón "Guardar y seguir" siempre visible al pie. Un solo scroll.
- En "Mi perfil" hay una fila **Sucursal favorita** (con aviso amarillo si falta). "Completá tus datos" cuenta 5 datos: celular verificado, nacimiento, domicilio, obra social y **sucursal favorita**. En la app ya está hecho (pantalla `perfil/sucursal-favorita`).

## 6. Bases y condiciones

Texto oficial desde el 7/12/2026: documento "Bases y Condiciones Calendario SocioSA 2026" (Word que pasó Marketing). Se copia **tal cual**, sin resumirlo ni cambiarle palabras.

- Versión vigente: **"Bases y Condiciones SocioSA 2026 GENERALES V6"** (9/12/2026). Cubre dos acciones: el Calendario y el **Gran sorteo SocioSA de $10.000.000** (10 ganadores de $1.000.000, se participa hasta el 24/1/2027, sorteo el 25/1/2027 ante escribana). 12 secciones; la 10 es el Gran sorteo y la 12 las sucursales. Cambios de la V6 en el Calendario: provincia (no ciudad) de Córdoba, trivia 20.000 puntos por una bien y 40.000 por las dos, raspadita sin mínimo de puntos, aviso al ganador del sorteo por teléfono o WhatsApp dentro de las 24 h.
- Portal: los datos están en `BASES_CALENDARIO` (`lib/fin-de-anio.ts`), divididos en secciones con título; cada bloque es un párrafo, un subtítulo (zonas) o una lista, y puede llevar un comienzo en negrita (`destacado`, ej. "5.1 Trivia."). Se muestran con la molecule genérica `texto-legal` en el BottomSheet "Bases y condiciones" (link al pie del calendario y en la casilla abierta). La hoja hace scroll.
- Además de la hoja del calendario, hay un apartado propio en el menú **Fin de año → Bases y condiciones** (vista `fin-de-anio-bases`: tarjeta con título, bajada "Calendario de Fin de Año y Gran sorteo SocioSA de $10.000.000." y el mismo texto). Se ve aunque la cuenta no esté validada.
- Si cambia el Word, se vuelve a pasar completo en los dos lados (portal y app).

## 7. Variables y pruebas

| Variable | Dónde | Para qué |
|---|---|---|
| `NEXT_PUBLIC_FIN_DE_ANIO_ACTIVO` | portal | Muestra la sección "Fin de año" |
| `NEXT_PUBLIC_FIN_DE_ANIO_MODO_PRUEBA` | portal | La muestra antes del 1/12 y agrega el botón "Cerrar todas otra vez" |
| `EVENTOS_API_URL` | bff-cliente-web | URL de eventos-back (local: `http://localhost:3007`) |
| `CALENDARIO_EDICION`, `CALENDARIO_DESDE`, `CALENDARIO_HASTA` | eventos-back | Período (default diciembre 2026). Fechas como `2026-12-01`: con `1/12` el servicio no arranca |
| `CALENDARIO_HOY_FIJO` | eventos-back | Fija "hoy" para probar. **Nunca en prod** |
| `CALENDARIO_MODO_PRUEBA` | eventos-back | Se abre cualquier día y se puede reiniciar. **Nunca en prod** |
| `FIN_DE_ANIO_DNIS` | bff-cliente-web (**solo ahí**) | **Los clientes ven "Fin de año" siempre** (desde el 1/12). Los **colaboradores activos no**, salvo los DNIs de esta lista (con coma), que la ven aunque no sea 1/12 y cargan el contenido. El BFF rechaza (403 `CALENDARIO_SIN_ACCESO`) ver, abrir, responder, retirar y reiniciar a los colaboradores que no están. Vacía = ningún colaborador |

- En la app, `NEXT_PUBLIC_FIN_DE_ANIO_ACTIVO` y el modo prueba pueden ser un `EXPO_PUBLIC_…`. La lista de DNIs nunca va en la app.
- **Quién ve la sección:** `GET /v1/portal/me/fin-de-anio/acceso` del bff-cliente-web → `{ visible, enLista }`. No pide cuenta vinculada (sin vincular = cliente). Mostrar si `visible` y además (`enLista` o ya es 1/12 o modo prueba). Si falla, tratarlo como cliente (mostrar desde el 1/12). El portal lo consulta desde su ruta `api/portal/me/fin-de-anio/acceso`; la app lo llama directo por el gateway (`/api/v2/sociosa/api/v1/portal/me/fin-de-anio/acceso`).
- En la base de dev de eventos-back hay contenido de prueba cargado para los 31 días.
- Sin contenido para un día, abrir da `CALENDARIO_DIA_SIN_CONTENIDO`.

## 8. Tour Papá Noel

Pantalla "¿Por dónde anda Papá Noel?" (diseño en `PORTAL-FINDEAÑO-IMG/tour-papa-noel.png`; dibujo `public/fin-de-anio/papa-noel.webp`). No pide cuenta validada.

- Endpoint: `GET {gateway}/api/v2/sociosa/api/v1/portal/me/tour-papa-noel` → `{ ahora, estado, paradas: [{ orden, sucursal, inicio, fin, estado }], ubicacion: { desde, hasta, progreso } | null }`.
  - `estado`: `SIN_RECORRIDO | NO_ARRANCO | EN_PARADA | EN_CAMINO | TERMINO`.
  - estado de cada parada: `YA_PASO | AHORA | PROXIMA | SIGUE`.
  - `ubicacion`: Papá Noel está entre las paradas `desde` y `hasta` (por `orden`), avanzado `progreso` (0 a 1). Viaja solo durante la última hora antes de la próxima parada.
- La sucursal (`sucursal` = `cod_sucursal`) se completa con nombre, dirección y coordenadas del listado de sucursales.
- Pantalla, de arriba a abajo:
  1. portada teal con rombos;
  2. tarjeta de estado ("Todavía no arrancó · Primera parada: …", "En camino", "¡Está acá ahora!", "¡Gracias por venir!");
  3. mapa con solo las paradas numeradas, una línea punteada y el auto que anima hasta donde está;
  4. tarjeta "Próxima parada" (o "Está acá ahora");
  5. "Recorrido completo" con pastillas Próxima / Sigue / Ya pasó y el auto en la parada destacada.
- Horario con el formato "Miércoles 16/12 13:00 a 15:00 hs" (hora de Córdoba).
- Se vuelve a pedir cada minuto.
- Código del portal: organism `fin-de-anio/tour-papa-noel`, molecules `tour-pildora`, `tour-parada-card`, `tour-recorrido` y `tour-mapa`, más `lib/tour-papa-noel.ts`.
- Prueba: `TOUR_AHORA_FIJO=2026-12-16T14:00:00-03:00` en eventos-back.

## 9. Carga del contenido por el personal (solo web)

Herramienta del portal, no va en la app. Menú Colaboradores → "Calendario de regalos", visible solo para los DNIs de `FIN_DE_ANIO_DNIS` que además sean colaboradores activos (el BFF lo verifica en cada pedido; ya no existe `CALENDARIO_EDITORES`).

- **Cualquier día lleva cualquier tipo** (ya no hay regla por día de la semana). Un día sin cargar viene con `tipo: null` y no se puede abrir (`CALENDARIO_DIA_SIN_CONTENIDO`).
- Formularios por tipo, con vista previa de lo que ve el socio:
  - Descuento de marca: marca, porcentaje 1 a 100, condiciones opcionales.
  - Descuento general: título, detalle y condiciones opcionales.
  - Trivia: puntos y 1 o 2 preguntas de 2 a 4 opciones, con la correcta marcada.
  - Sorteo: cantidad de ganadores y "qué se gana" opcional.
  - Raspadita: de 1 a 10 premios; cada uno es **puntos** (cuántos) o **regalo** ("qué se gana", obligatorio), con su stock y su chance en % (0,01 a 100, hasta 2 decimales). Las chances suman como máximo 100%; lo que falta es "seguí participando". El formulario muestra la chance total.
  - Sorteo sin "qué se gana" sigue siendo sorpresa; con dato, el socio ve "Se sortea…".
- **Bloqueos:** días pasados (`CALENDARIO_DIA_PASADO`), días que ya abrió algún socio (`CALENDARIO_DIA_CON_PARTICIPANTES`: queda como estaba, lo que ganó no cambia) y sorteos hechos (`CALENDARIO_SORTEO_YA_EJECUTADO`). Lo demás se puede editar o dejar sin cargar.
- En un día de raspadita bloqueado se ve cuántos salieron de cada premio ("500 puntos: salieron 12 de 200").
- BFF: `GET /v1/portal/me/colaborador/calendario/permiso` → `{habilitado}`; `GET …/dias` → `{dias: [{fecha, contenido, aperturas, salieron, bloqueo}]}`; `PUT …/dias/:fecha` `{contenido}`; `DELETE …/dias/:fecha`.
- eventos-back: `GET/PUT/DELETE admin/calendario/dias[/:fecha]` (el BFF manda `editadoPor` = DNI por query; queda en los logs). `contenidoDesdeEntrada` se queda solo con los campos de cada tipo.
- Pantalla: diciembre como calendario de 7 columnas (lunes a domingo); cada día con color e ícono de su tipo, punteado amarillo si falta cargar y candado si está bloqueado (se puede ver, no editar). En celular solo número + ícono; desde 600px suma el tipo y desde 1024px el resumen.
- Portal: organism `fin-de-anio/calendario-contenido-editor`; molecules `fin-de-anio/{calendario-mes-admin, calendario-celda-admin, tipo-dia-icono, descuento-marca-form, descuento-general-form, trivia-form, sorteo-form, raspadita-form, vista-previa-socio, dia-form-pie}`; `lib/calendario-admin.ts`, `lib/use-envio-formulario.ts`, `usePermisoCalendario`.
- La app solo tiene que aceptar `tipo: null`, mostrar `queSeGana` en el sorteo y la raspadita (sección 4).

## 10. Raspadita (cómo se decide el premio)

- Al abrir el día, eventos-back tira un número al azar de 0 a 99,99 y recorre los premios en orden sumando sus chances: le toca el primero cuya suma supera el número. Si el número cae fuera de las chances, "seguí participando".
- Si al premio que salió ya no le queda stock, **no se vuelve a tirar**: "seguí participando". Así las chances cargadas son las reales.
- Todo pasa en la misma transacción que la apertura (`calendario.raspadita_stock`, una fila por premio con `stock_asignado`): dos socios a la vez nunca pasan el stock.
- Regalo → queda en `calendario.ganancias` con origen `RASPADITA` y `que_se_gana` guardado (lo ve el personal al retirar).
- Puntos → `calendario.raspadita_puntos` y se acreditan al instante igual que la trivia (sección 11). Motivo: "Raspadita calendario de fin de año (7/12)"; clave `calendario:<edición>:<fecha>:<cliente>:raspadita`. Si no tiene cuenta de puntos igual ve que ganó, con el aviso de adherirse (`raspadita.sinCuentaPuntos`).
- Migración `1795996800000-Raspaditas`: crea las tablas, pasa los días `PREMIO` a raspadita con un regalo al 100% (mismo resultado que antes) y los regalos a origen `RASPADITA`.

## 11. Puntos de trivia y raspadita (acreditación)

- Si acierta, eventos-back acredita **al instante** en clientes-puntos (`POST /ajuste/acreditar-externo`) sin hacer esperar al socio. Motivo en su historial: "Trivia calendario de fin de año (7/12)". Vencen con la regla normal de clientes-puntos.
- El BFF manda la cuenta de puntos (`puntosClienteId`, fuente `PUNTOS` de la ficha) y el DNI. Si falta la cuenta o no existe, clientes-puntos lo busca por DNI (mismos candidatos que "Mis puntos": sin ceros y con ceros a 10 dígitos). Si no tiene cuenta responde 404 `PUNTOS_SIN_CUENTA`: queda `NO_CORRESPONDE` (no se reintenta) y la casilla trae `trivia.sinCuentaPuntos = true`, así el socio ve "Para sumar puntos, adherite al programa de puntos en tu sucursal." en vez de "Sumaste X puntos". eventos-back espera hasta 4 s la acreditación antes de responder (migración `1795910400000-AddPuntosDniToTriviaRespuestas`).
- Clave única por socio y día (`calendario:<edición>:<fecha>:<cliente>`): clientes-puntos no acredita dos veces la misma clave (`ajustes_log."claveExterna"`, en camelCase como la entidad).
- Si falla queda `ERROR`; un proceso dentro de eventos-back reintenta cada 10 minutos las `PENDIENTE`/`ERROR`.
- eventos-back llama con **su** token de servicio (client credentials, audiencia `puntos-fsa`). En Keycloak el cliente `eventos-back` necesita el rol `ajuste:write` de clientes-puntos.
- Variables: `PUNTOS_API_URL` en eventos-back. Migraciones: clientes-puntos `1764000000000-add-clave-externa-to-ajustes-log`, eventos-back `1795824000000-AddPuntosToTriviaRespuestas`.

## 12. Decoración navideña (toques de temporada)

Aparte del calendario: toques chicos en toda la pantalla de socios para que se sienta Navidad. **Lo ven todos** (clientes y colaboradores, sin lista de DNI).

- **Fechas:** del 1/12 al 6/1 inclusive, hora de Córdoba. En el portal, `isTemaNavidad()` en `src/lib/tema-navidad.ts` (`NAVIDAD_DESDE` / `NAVIDAD_HASTA`). Fuera de ese rango todo vuelve a lo normal solo, sin cambiar nada.
- **Dónde:** en toda `/socios` y en las pantallas de ingreso y registro (`/ingresar`, `/registro`). En estas dos solo cae nieve.
- **Nieve:** 8 copos suaves que caen por toda la pantalla (color `#cfe3ea` con sombra). Abajo a la izquierda hay un botón con un copo para apagarla; si está apagada, el copo aparece tachado. La elección queda guardada en el dispositivo (clave `navidad:nieve-apagada`). Si el sistema pide movimiento reducido, no se anima. Componentes: organism `navidad/decoracion-navidad` y molecules `navidad/boton-nieve` y `fin-de-anio/nieve` (prop `pantalla`).
- **Logo:** la versión navideña es SocioSA con un gorro de Papá Noel en la primera "S", que la tapa por arriba (`src/assets/navidad/sociosa-color-navidad.png`). También el ícono (`icono-estrella-navidad.png`).
- **Ícono de la pestaña:** `public/navidad/icono-pestana.png`, en `/socios`, `/ingresar` y `/registro`. En la app no aplica; si se quiere algo parecido, sería el ícono de la app, que necesita publicar una versión nueva.
- **Guirnalda:** una tira de lucecitas que titilan (rojo, dorado y verde, una cada 36px, con el cable dibujado). Va debajo del encabezado del menú en compu y colgando de la barra de arriba en celular. Molecule `navidad/guirnalda`.
- **Menú:** el ítem activo lleva un borde dorado (`#f0b91c`) y una estrellita dorada. "Fin de año" tiene un puntito rojo de "Nuevo" y arranca desplegado.
- **Accesos rápidos de Inicio:** cada tarjeta lleva "nieve acumulada" arriba y su ícono se pinta con un color de la temporada, rotando: rojo (`#fbe6e4` / `#b3302a`), dorado (`#fbf0d2` / `#9a7400`) y verde (`#e2f3e7` / `#2b7a47`). Prop `navidad` de `QuickAccessCard`.
- **Campanita de avisos:** lleva un moñito rojo con dos hojas de acebo (atom `mono-navidad`) y se balancea dos veces al aparecer. Prop `navidad` de `NotificationBell`.
- **Franja de Inicio:** es del calendario, no de la decoración navideña (ver sección 1).

Para la app: alcanza con una función igual a `isTemaNavidad()` con las mismas fechas y los mismos recursos (logo con gorro, colores, moñito). La nieve conviene hacerla con pocas partículas y un botón para apagarla, igual que en la web.

## 13. Pendiente (afecta a todos los clientes)

- Aviso al ganador del sorteo por email (hoy solo campanita + push en la app).
- Resumen para el personal: aperturas, stock, ganadores y retiros.
- El QR impreso es fijo: alguien podría marcarlo desde su casa con una foto. Lo frena que el personal mire la hora de retiro y el reloj en vivo de la pantalla.
- Marco navideño de Mis fotos (lo manda Marketing).

## 14. Sorteo: ganadores elegidos por el personal (1/12/2026)

El sistema no sortea solo. El personal habilitado (los mismos que cargan el contenido, sección 9) elige a los ganadores desde el portal:

1. **Participan** los que abren la casilla del día de sorteo (una vez por persona). Al abrir, el BFF manda nombre, DNI, teléfono y email del perfil y eventos-back los guarda en `calendario.aperturas` (`socio_*`). Quien abrió antes de este cambio figura como "Sin datos del socio".
2. **Cuando termina el día** (desde el día siguiente; en modo prueba, cuando quieran), en Colaboradores → Calendario de regalos el día queda marcado "Falta sortear". Al tocarlo aparece la lista de participantes (buscador por nombre o DNI). Ahí se tildan los ganadores, como máximo la cantidad de regalos del día; se carga **"Retiran hasta el"** (fecha, obligatoria) y **condiciones para retirar** (texto libre, opcional). Después se confirma. Se hace **una sola vez** y no se puede deshacer.
3. Al confirmar, eventos-back marca el día (`dias.sorteo_ejecutado_at/por`, `sorteo_retirar_hasta`, `sorteo_condiciones`) y crea un regalo `SORTEO` por ganador en `calendario.ganancias`. El BFF le deja a cada ganador un **aviso en la campanita**: "¡Ganaste el sorteo del calendario!" / "Ganaste {qué} en el sorteo del {día}. Retiralo hasta el {fecha} escaneando el QR del calendario en cualquier sucursal." (`requestId` `calendario-sorteo:{fecha}:{clienteId}`, categoría `SOCIOSA`, `actionUrl` `/socios?view=fin-de-anio-calendario`). Si un aviso falla, el premio queda igual y el portal avisa a cuántos no se les pudo avisar.
4. **Socio:** su casilla pasa a `GANASTE` (con `sorteoPremio`) o a `NO_GANASTE` (frase motivacional, sin aviso). El regalo aparece en `regalosPendientes` y se retira con el mismo QR impreso de sucursal **hasta `retirarHasta` inclusive**. Después vence (`CALENDARIO_SORTEO_VENCIDO`). En modo prueba no vence.
5. Después de confirmar, el personal ve la lista de ganadores con DNI y contacto, y si cada uno ya retiró (y en qué sucursal), si sigue sin retirar o si se le venció el plazo.

**Endpoints del personal** (BFF `{gateway}/api/v2/sociosa/api/v1/portal/me/colaborador/calendario`, permiso = sección 9):

| Método y ruta | Body | Respuesta |
|---|---|---|
| `GET /dias/{fecha}/sorteo` | — | `SorteoAdmin` |
| `POST /dias/{fecha}/sorteo` | `{ ganadores: clienteId[], retirarHasta: "YYYY-MM-DD", condiciones?: string }` | `SorteoAdmin & { avisosFallidos: number }` |

```ts
type SorteoAdmin = {
  fecha: string; cantidadRegalos: number; queSeGana: string | null;
  ejecutadoAt: string | null; retirarHasta: string | null; condiciones: string | null;
  sePuedeSortear: boolean; // terminó el día y no se confirmó todavía
  participantes: {
    clienteId: string;
    socio: { nombre: string | null; dni: string | null; telefono: string | null; email: string | null } | null;
    abiertaAt: string; ganador: boolean; retiradaAt: string | null; sucursalRetiro: string | null;
  }[];
};
```

Errores: `CALENDARIO_SORTEO_TODAVIA_NO` (el día no terminó), `CALENDARIO_SORTEO_GANADORES_INVALIDOS` (ninguno, repetidos, no participó o más que los regalos), `CALENDARIO_SORTEO_PLAZO_INVALIDO` (fecha anterior a hoy), `CALENDARIO_SORTEO_YA_EJECUTADO`, `CALENDARIO_TIPO_INCORRECTO` (el día no es sorteo). El listado del editor (`GET /dias`) suma `sorteoHecho: boolean`.

**Código:** eventos-back `application/Calendario/use-cases/sorteo-admin.usecases.ts`, `validarGanadores` en `domain/Calendario/services/calendario-sorteo.ts`, `regaloVencido` con plazo del sorteo, migración `1796083200000-SorteoGanadores`. BFF `ObtenerCalendarioSorteoUseCase` / `ConfirmarCalendarioSorteoUseCase` (`portal-calendario-admin.usecases.ts`). La apertura suma los datos del perfil en `AbrirPortalCalendarioDiaUseCase`. Portal: organism `fin-de-anio/sorteo-ganadores` dentro del editor, cartel "Falta sortear" en `calendario-celda-admin`, textos en `textosDeCasilla` / `textoRegalo`.

### Para la app mobile

- **No hace falta hacer nada para avisar al ganador:** notificaciones-fsa manda como **push de Expo** todo aviso de la campanita a los celulares registrados de esa persona (`PUT /notifications/push-devices`, lo registra la app al iniciar sesión). Es el mismo aviso, con el mismo título y texto.
- **Al tocar el push**, la app tiene que abrir el calendario. El aviso trae `actionUrl: "/socios?view=fin-de-anio-calendario"` (ruta del portal). Hoy la app hace `openLink(item.actionUrl)` en la lista de avisos (`app/(app)/notificaciones/[categoria].tsx`), o sea que abriría la web. Hay que traducir esa ruta a la pantalla del calendario de la app, tanto en la lista de avisos como al tocar el push.
- **En la casilla del sorteo** mostrar lo que trae `sorteoPremio`: plazo ("Retiralo hasta el …"), condiciones, ya retirado o vencido (mismos textos de la tabla de la sección 4). En "Tenés regalos para retirar" se puede sumar el plazo con `regalosPendientes[].retirarHasta`.
- Sumar el error `CALENDARIO_SORTEO_VENCIDO` a los mensajes del retiro.
- Elegir ganadores es **solo web** (lo hace el personal desde el portal), igual que la carga del contenido.

## 15. Foto del premio del sorteo (2/12/2026)

Cada sorteo puede tener una foto del premio (ideal PNG sin fondo). Se muestra a **todos los que abren la casilla**, en los tres estados (participando, ganó, no ganó), dentro del recuadro punteado: "Premios en juego", la cantidad, la foto y `queSeGana` en letra serif (diseño de Marketing `sorteo-miercoles.html`).

- **Dónde se guarda:** bucket de Railway (S3 compatible, privado): `eventos-image-develop` en dev, `eventos-image-prod` en prod. eventos-back guarda la clave en `contenido.imagenClave` y devuelve `imagenUrl` como **link firmado que vence a las 12 h**. No guardar la URL: pedir el calendario de nuevo. Si el link falla, ocultar la foto y seguir mostrando el resto.
- **Variables de eventos-back:** `IMAGENES_BUCKET`, `IMAGENES_ENDPOINT`, `IMAGENES_REGION` (default `auto`), `IMAGENES_ACCESS_KEY_ID`, `IMAGENES_SECRET_ACCESS_KEY`, `IMAGENES_FORCE_PATH_STYLE` (opcional). Sin ellas el calendario funciona sin foto y subir devuelve `CALENDARIO_IMAGENES_SIN_CONFIGURAR`.
- **Carga (solo web):** se elige en el mismo formulario (en un sorteo nuevo queda en espera y se sube al tocar Guardar; en uno ya guardado se sube al momento) y se puede cambiar aunque el día ya esté bloqueado (solo cambia lo que se ve). El navegador la achica a 1000 px de lado en WebP (o PNG).

| Método y ruta (admin) | Body | Respuesta |
|---|---|---|
| `PUT /dias/{fecha}/imagen` | `{ imagenBase64: string, tipo: "image/webp" \| "image/png" \| "image/jpeg" }` (máx. 2 MB) | `{ imagenUrl: string }` |
| `DELETE /dias/{fecha}/imagen` | — | vacío (204) |

Errores: `CALENDARIO_IMAGEN_INVALIDA` (tipo o tamaño), `CALENDARIO_IMAGENES_SIN_CONFIGURAR`, `CALENDARIO_TIPO_INCORRECTO`. `GET /dias` y `GET /dias/{fecha}/sorteo` suman `imagenUrl`.

**Código:** eventos-back puerto `domain/Imagenes/ports/imagenes-storage.port.ts` + adapter `infrastructure/Imagenes/adapters/bucket-imagenes.adapter.ts` (pensado para reusar en "Mis fotos" con Papá Noel), `ImagenSorteoUseCase`, `casillaConImagen`. BFF `ImagenCalendarioSorteoUseCase`. Portal: molecules `fin-de-anio/premio-sorteo` (casilla) y `fin-de-anio/sorteo-imagen` (editor), `lib/achicar-imagen.ts`.

**App mobile:** mostrar la foto de `contenido.imagenUrl` en la casilla del sorteo en todos los estados; nada más.

**Descuentos con foto (22/12/2026):** los días `DESCUENTO_MARCA` y `DESCUENTO_GENERAL` también pueden llevar una foto, con los mismos endpoints (`PUT/DELETE /dias/{fecha}/imagen`), el mismo bucket (carpeta `calendario/{edicion}/descuentos/`) y el mismo link firmado de 12 h en `contenido.imagenUrl`. En el editor se carga igual que la del sorteo ("Foto del descuento (opcional)"). En la casilla va entre el texto y el recuadro punteado. Guardar el formulario la conserva; si se cambia el tipo del día, la foto se pierde.


## 16. Qué tiene que agregar la app (resumen al 2/12/2026)

Lista para el equipo de la app con todo lo que se sumó en el portal y todavía falta en la app. El back ya está subido: es solo pantalla.

**3/12/2026: todo lo de abajo quedó hecho en la app (`dev`, sin publicar), incluidos ganadores, aviso una sola vez, texto nuevo del ganador y obra social.** Sale por actualización automática (`eas update`) cuando 1.4.0 esté en las dos tiendas; no hace falta versión nueva. Antes, confirmar que eventos-back de prod ya tenga la trivia por pregunta.

**Sorteo fin de año de colaboradores (28/12/2026)**
- [ ] Sección nueva "Sorteo fin de año", aparte del calendario: raspadita con el diseño "Nos mueve encontrarnos" (piezas en `public/sorteo-fin-de-anio/`). La ve solo quien está en el listado de RRHH: `GET …/portal/me/colaborador/raspadita` → `{ estado, desde, hasta, premio: { nombre, numero, raspadaAt, entregado } | null }`. Con `NO_PARTICIPA` o error, no aparece. Puede venir alguien que no figure como colaborador: igual la ve.
- [ ] Estados: `PROXIMA` (tarjeta tapada con "Próximamente" y "Se habilita el {d/m}", sin horario porque la apertura es sorpresa; se vuelve a pedir cada 5 minutos), `HABILITADA`, `RASPADA` (tarjeta destapada, sin raspar otra vez), `CERRADA` ("El sorteo ya terminó.").
- [ ] Al primer toque, `POST …/raspadita/raspada` (sin cuerpo) trae el premio; repetirlo devuelve el mismo. Si falla, se tapa la tarjeta de nuevo y se avisa.
- [ ] Dentro de la tarjeta, debajo del nombre: "Premio N° {numero}" (si viene `numero`).
- [ ] Debajo del premio: "Los premios se entregan en la primera semana de enero"; con `entregado`, "Ya retiraste tu premio. ¡Que lo disfrutes!".
- [ ] Franja en Inicio hasta que raspa. La entrega de premios es herramienta del personal: no va en la app.

**Descuento de marca con título propio (3/12/2026)**
- [x] El descuento de marca puede traer `contenido.titulo` (texto libre del colaborador, máx. 80, ej. "Hasta 50% de descuento en Isdin"). Si viene, se muestra tal cual como título y como única línea de la casilla; si es null o no viene, queda como antes: "¡50% OFF en Isdin!" y "50% off en / Isdin". Con título, `porcentaje` puede venir null: no usarlo para nada si hay título. Portal: `tituloDescuentoMarca()` en `lib/fin-de-anio.ts`.

**Trivia por pregunta (3/12/2026)**
- [x] Cada pregunta bien suma su parte: con 500 y 2 preguntas, una bien = 250. La casilla trae `trivia.aciertos` y `trivia.preguntas`; si `puntos > 0` y `correcta` es false, mostrar "Acertaste {aciertos} de {preguntas}" + "Sumaste {puntos} puntos" (tabla de la sección 4). Cambiar también el texto de la trivia sin responder.

**Sorteo (secciones 4 y 14)**
- [x] Casilla de sorteo según `sorteo`: `PENDIENTE` → "¡Ya estás participando!" + "El resultado sale mañana. Volvé a ver si ganaste."; `GANASTE` → datos de `sorteoPremio` (qué se gana, "Retiralo hasta el …", condiciones, ya retirado o vencido); `NO_GANASTE` → frase motivacional. Textos exactos en la tabla de la sección 4.
- [x] Recuadro "Premios en juego" en los tres estados: cantidad, foto (`contenido.imagenUrl`) y `queSeGana` en letra serif (sección 15). Si no hay foto o el link falla, mostrar el recuadro sin foto. El link vence a las 12 h: no guardarlo, se pide de nuevo con el calendario.
- [x] "Tenés regalos para retirar": sumar el plazo con `regalosPendientes[].retirarHasta`.
- [x] Sumar el error `CALENDARIO_SORTEO_VENCIDO` a los mensajes del retiro.

**Aviso al ganador**
- [x] El push ya llega solo (notificaciones-fsa → Expo). Falta que al tocarlo, y al tocar el aviso en la lista, se abra la pantalla del calendario: hoy `actionUrl: "/socios?view=fin-de-anio-calendario"` se abre como link web (`app/(app)/notificaciones/[categoria].tsx`).

**Otros**
- [x] Aceptar días con `tipo: null` y mostrar `queSeGana` en sorteo y raspadita (sección 9).

**Ganadores a la vista y aviso "¡Ganaste!" una sola vez (3/12/2026, hecho en la app)**
- [x] Casilla de sorteo con `sorteoHecho: true` (el personal ya eligió ganadores; viene aunque el socio no haya abierto ese día): debajo de "Premios en juego" mostrar el link "Ver ganadores" (ícono de trofeo). Si el día está `VENCIDA` y `sorteoHecho`, al tocar la casilla se abren los ganadores en vez del aviso "Este día ya pasó".
- [x] Ganadores: `GET /portal/me/calendario/dias/{fecha}/ganadores` → `{ fecha, queSeGana, cantidadRegalos, participantes, imagenUrl, ganadores: [{ nombre, dniFinal }] }`. Hoja "Ganadores del sorteo": recuadro "Premios en juego" arriba, "Participaron {participantes} socios · {n} ganadores" (singular con 1) y la lista "{nombre}" + "DNI ***{dniFinal}" (si `dniFinal` es null, solo el nombre). El nombre ya viene armado ("Maria G."), no tocarlo. Si falla: "No pudimos traer los ganadores" + "Probar de nuevo". Error `CALENDARIO_SORTEO_TODAVIA_NO` = "Los ganadores se eligen cuando termina el día del sorteo."
- [x] Aviso al ganador: al cargar el calendario, si hay una casilla con `sorteo: "GANASTE"` y `sorteoPremio.avisoVisto === false`, abrirla sola con la animación de la tarjeta ("¡Ganaste el sorteo!") y llamar `POST /portal/me/calendario/dias/{fecha}/sorteo/aviso-visto` (204, sin body). Queda guardado del lado del servidor: se muestra **una sola vez en total**, entre portal, app y celulares. Si falla el POST, no avisar nada.

**Texto nuevo del ganador del sorteo (3/12/2026, hecho en la app)**
- [x] Casilla `sorteo: "GANASTE"` sin retirar ni vencida: título "🎉 ¡Felicitaciones, ganaste!"; detalle "Ganaste el sorteo {de ayer | del 2 de diciembre} del Calendario SocioSA. " + (celular verificado en el perfil ? "Nos vamos a contactar con vos para coordinar la entrega de tu premio." : "Para coordinar la entrega, completá tus datos personales así podemos comunicarnos con vos.") + condiciones si hay. "de ayer" si la fecha del sorteo es el día anterior a `hoy` del calendario; si no, la fecha. Se saca la parte del QR; sigue el recuadro "Retiralo hasta el {fecha}".
- [x] Sin celular verificado: debajo, link "👉 Completar mis datos" (sin subrayado) que lleva a Mi perfil, al lado de "Ver ganadores".
- [x] En la tarjeta del ganador ya no va "Premios en juego" (sí queda "Ver ganadores"); en los otros estados del sorteo sigue igual. Ya retirado / vencido quedan como antes.
- La campanita/push ya cambió sola (BFF): mismo título y texto; sin teléfono cargado lleva a `/socios?view=mi-cuenta` en vez del calendario. Ojo: la campanita mira si hay teléfono cargado (no si está verificado), porque se manda en el momento en que el personal confirma.

**Obra social fuera de "Completá tus datos" (3/12/2026, hecho en la app)**
- [x] Por ahora no se pide la obra social: sacarla de Mi perfil y de la regla de "Completá tus datos" (quedan 4 ítems: celular verificado, fecha de nacimiento, domicilio y sucursal favorita; la barra pasa a "x de 4"). El aviso semanal de la campanita ya no la menciona (lo arma el BFF). Portal: `lib/perfil-completo.ts`.

**Raspadita con cupo por sucursal (4/12/2026; hecho en la app el 7/12, en `dev`, sin publicar)**
- [x] Con `CALENDARIO_RASPADITA_POR_SUCURSAL` cargado en eventos-back (hoy 10), cada sucursal favorita tiene un tope de regalos de raspadita por día. Llena la sucursal → "seguí participando" (mismo texto que cuando no gana).
- [x] Abrir una raspadita sin sucursal favorita devuelve el error `CALENDARIO_FALTA_SUCURSAL`. La app tiene que mostrar el selector de sucursal favorita (hoja "Elegí tu sucursal favorita", bajada "Los regalos de la raspadita se retiran en tu sucursal favorita. Elegila para participar.", botón "Guardar y participar"), guardar con `PATCH /portal/me/sucursal-favorita` y volver a abrir el día solo. **Mientras la app no lo tenga, el socio sin favorita ve un error genérico y no puede raspar** (salvo que la elija en Mi perfil).
- [x] La casilla trae `raspadita.sucursalAsignada` y `regalosPendientes[].sucursalAsignada` (número de sucursal; null = se retira en cualquiera). Con sucursal, el paso 1 del retiro pasa a: "Acercate hoy, antes de las 23:59 h, a tu sucursal {nombre}: solo ahí te lo pueden entregar. Si no lo retirás hoy, el premio se pierde." (nombre desde el listado de sucursales por `cod_sucursal`). Portal: `pasosRetiroRaspadita()`.
- [x] Escanear el QR de otra sucursal devuelve `CALENDARIO_OTRA_SUCURSAL`: aviso "Esta no es tu sucursal" + "Ese regalo se retira en {nombre}." (si no se sabe el nombre: "Ese regalo se retira en tu sucursal favorita.").
- [x] Extra de la app: el comprobante de retiro muestra el nombre de la sucursal en vez de "Sucursal N° {código}" (el código no coincide con el número del local desde la 26).

**Bases y condiciones nuevas (7/12/2026)** (hecho en la app el 10/12, en `dev`, sin publicar, con todo lo de raspadita de abajo)
- [x] Reemplazar `BASES_CALENDARIO` de la app por el texto completo nuevo (sección 6): misma estructura que el portal (secciones con título, párrafos, listas, subtítulos de zona y comienzos en negrita). Se puede copiar el array del portal tal cual. Dejar al final la línea de Apple ("Apple no patrocina ni participa de esta promoción."), que pide la tienda.

**Raspadita: confirmar sucursal y sucursal destacada (7/12/2026, por bases 5.4)**
- [x] Antes de abrir la **primera** raspadita (aunque ya tenga favorita), hoja "Elegí tu sucursal favorita" (bajada "Elegí la sucursal donde vas a retirar los regalos de la raspadita.", botón "Continuar", con la favorita marcada) → hoja "Confirmá tu sucursal": recuadro "Vas a retirar tus premios en" + nombre + dirección, texto "¿Estás seguro? Si ganás un regalo en la raspadita, solo te lo pueden entregar en esta sucursal, el mismo día.", botones "Sí, retiro ahí" (guarda con `PATCH /portal/me/sucursal-favorita` si cambió y abre el día) y "Cambiar sucursal" (vuelve a la lista). Después abre directo. Portal: se recuerda en el navegador por cuenta (`use-sucursal-confirmada`); en la app, guardarlo en el almacenamiento del teléfono.
- [x] Raspadita ganada con regalo: arriba de los pasos, recuadro "Retiralo hoy en" + nombre + dirección de `raspadita.sucursalAsignada` (molecule `sucursal-destacada`).

**Raspadita ganada más compacta (7/12/2026)**
- [x] Que la pantalla de la raspadita ganada entre sin scroll: fichas del día más chicas (50×64), menos margen, título algo más chico.
- [x] Textos nuevos: detalle "Descubrís qué es cuando lo retirás." (ya no repite dónde retirar); pasos "Acercate hoy, antes de las 23:59 h, a una sucursal de FSA. Después se pierde." / "Mostrale tu raspadita al colaborador." / "Escaneá el QR de la sucursal y retirá tu premio."; con sucursal asignada el paso 1 es "Acercate hoy, antes de las 23:59 h, a tu sucursal {nombre} (solo ahí te lo entregan). Después se pierde."
- [x] Si abrir da `CALENDARIO_DIA_YA_ABIERTO`, recargar el calendario y mostrar la casilla abierta en vez del error.

**Bases V6 y apartado "Bases y condiciones" (9/12/2026)**
- [x] Reemplazar `BASES_CALENDARIO` por la V6 (copiar el array del portal; sigue al final la línea de Apple).
- [x] Sumar en Fin de año la pantalla "Bases y condiciones" con ese texto (título + "Calendario de Fin de Año y Gran sorteo SocioSA de $10.000.000.").

**Tour Papá Noel (9/12/2026)** (hecho en la app el 10/12, en `dev`, sin publicar; Jost 500/600 sumadas como archivos en `assets/fonts`)
- [x] Pines del mapa con el número de parada real (`orden`), no la posición en la lista: si falta una parada sin ubicación se nota el salto.
- [x] Nombre "Sucursal N° X" con el número del local sacado del nombre de la sucursal (`cod_sucursal` no coincide con el número del local desde la 26; si no se encuentra, queda el código).
- [x] Colores: portada y tarjetas rojo `#b13221` con rombos `#9e2a1c`; nombres de sucursal, puntos y línea del recorrido en `#0b7690`; horarios, direcciones y "SIGUE" en rojo. Textos con Jost 500 (datos) y 600 (etiquetas) en vez de Futura Light.

**Sección Sorteos: Gran sorteo de $10.000.000 (9/12/2026)**
- [x] Se mantiene el botón "Participar del sorteo" (sorteo activo del CRM), aunque por bases participan todos los socios validados: da confianza y sirve para saber quién toca el botón.
- [x] (Hecho en la app el 10/12, en `dev`, sin publicar: confeti propio con `Animated`, sin librería nueva.) Al anotarse (respuesta OK y no "ya participaba"): confeti con colores SocioSA (#007c98, #0d6075, #f3c94d, #f4bc05, blanco; sin animación si el teléfono pide movimiento reducido) + hoja con título "¡Ya estás participando!", texto "Tu participación en **{nombre del sorteo}** quedó registrada. El sorteo cierra el {fecha larga}." y "¡Mucha suerte!", botón "Entendido". Si ya participaba o hay error: sin confeti ni hoja, queda el aviso de siempre.
- [ ] (En la app, 10/12: hecha en "Sorteo actual"; la app no tiene tarjeta de sorteo del CRM en Inicio, solo la de Breve en octubre.) Imagen "$10 millones" (`src/assets/sociosa-img/seccion-sorteo-banner.jpeg`, 16:10, alt "Sorteamos $10 millones: 10 ganadores, $1.000.000 para cada uno") del 1/12/2026 al 24/1/2027 inclusive, hora de Córdoba: en "Sorteo actual" de Sorteos (en lugar de nombre y fechas del sorteo) y en la tarjeta del sorteo del Inicio (en lugar de la imagen de la bici; el título y "Participar" siguen saliendo del CRM). Portal: campaña `GRAN_SORTEO_10M` en `src/lib/sorteo-campaign.ts`.
- La variable de prueba del portal (`NEXT_PUBLIC_PROBAR_FESTEJO`) no va en la app.

**Mis fotos con Papá Noel (11/12/2026, sección 17)** (hecho y publicado en la app el 17/12, en 1.4.1 y 1.4.0; "Descargar" abre `urlDescarga` en el navegador del teléfono: guardar directo en la galería necesita versión nueva en las tiendas)
- [x] Sumar en Fin de año la pantalla "Mis fotos": `GET /portal/me/fotos` → `{ fotos: [{ id, url, urlDescarga, tomadaAt }] }`, la más nueva primero. Título "Mis fotos", bajada "Tus fotos con Papá Noel, para ver y descargar cuando quieras."
- [x] Grilla de fotos (proporción 3:4, recortadas) con la fecha abajo ("16 de diciembre, 19:42", hora de Córdoba). Al tocar una: hoja "Tu foto con Papá Noel" con la foto entera, la fecha y el botón "Descargar" (guardar en la galería del teléfono desde `urlDescarga` o `url`).
- [x] Sin fotos: "Todavía no tenés fotos" + "Sacate una foto con Papá Noel en el tour por nuestras sucursales y aparece acá." + botón "Ver el tour de Papá Noel" (lleva al tour). Si falla: mensaje + "Probar de nuevo".
- [x] Los links vencen a las 12 h: no guardarlos; pedir la lista cada vez que se abre la pantalla.
- [x] El aviso "📸 ¡Ya está tu foto con Papá Noel!" (campanita y push, uno por día) trae `actionUrl: "/socios?view=fin-de-anio-fotos"`: al tocarlo, abrir "Mis fotos".
- Errores: `CALENDARIO_SIN_ACCESO` (igual que el calendario).

**Mi perfil: cambiar email (11/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 18/12, en `dev`, sin publicar: pantalla `/perfil/email` en vez de ventana)
- Un solo email para entrar y para los avisos: al cambiarlo se cambia el de la cuenta y queda principal y verificado en la ficha (el viejo queda como secundario y no se muestra).
- [x] En Mi perfil, "Correo electrónico" muestra `GET /api/v2/mobile/me/email` → `{ ok, email }` (con el que entra). Al tocarlo, ventana "Cambiar email": "Con este email entrás al portal y a la app, y es al que te escribimos. Hoy es **{email}**."; si el email principal de la ficha es otro, aviso "Los avisos te están llegando a **{email de la ficha}**. Si querés usar ese, escribilo abajo y te queda uno solo."; campo "Email nuevo" y botón "Enviarme un código".
- [x] `POST /api/v2/mobile/me/email` `{ email }` → `{ ok, destinationMasked, expiresAt }`. Paso 2: "Te mandamos un código de 6 números a **{destinationMasked}**. Escribilo para confirmar que el email es tuyo.", código de 6, "Confirmar", "Reenviar código" y "Usar otro email".
- [x] `POST /api/v2/mobile/me/email/codigo` `{ code }` → `{ ok, email }`. Cerrar la ventana, mensaje "Listo: desde ahora entrás con {email} y te escribimos ahí." y recargar el perfil. Desde ese momento la app tiene que ofrecer ese email para entrar.
- [x] (18/12/2026) Textos más simples (cambiaron en el portal; reemplazan los de arriba) (hecho en la app el 18/12, en `dev`):
  - Arriba del campo, solo: "Tu email actual es **{email}**." Sacar "Con este email entrás al portal y a la app, y es al que te escribimos." y el aviso "Los avisos te están llegando a…".
  - Al confirmar: "Listo, tu email ahora es {email}."
  - `AUTH_EMAIL_IN_USE`: "Ese email ya está en uso en otra cuenta. Si es tuyo, acercate a una sucursal con tu DNI para resolverlo."
- Errores (details en camelCase): `AUTH_EMAIL_INVALID` "Revisá el email: parece que no está bien escrito.", `AUTH_EMAIL_SAME` "Ya estás usando ese email.", `AUTH_EMAIL_IN_USE` "Ese email ya tiene otra cuenta en el portal. Si es tuyo, acercate a una sucursal con tu DNI para resolverlo.", `AUTH_EMAIL_NOT_LINKED` "Primero tenés que validar tu identidad.", `AUTH_EMAIL_CODE_INVALID` (con `remainingAttempts`), `AUTH_EMAIL_CODE_EXPIRED`, `AUTH_EMAIL_CODE_LOCKED`, `AUTH_EMAIL_RESEND_COOLDOWN` (`retryAfterSec`), `AUTH_EMAIL_RESEND_LIMIT`, `AUTH_EMAIL_SEND_FAILED`, `AUTH_EMAIL_CHANGE_NOT_STARTED`, `AUTH_EMAIL_CHANGE_FAILED` (mismos textos que el portal, `src/lib/auth-nuevo.ts`).

**Validar identidad con el email de la cuenta (14/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 24/12, en `dev`, sin publicar)

> **15/12/2026:** si el email de la cuenta ya está confirmado, `GET /mobile/me/identidad` vincula solo y responde `LINKED` (no muestra la pantalla de validar). La opción "Con el email de tu cuenta" queda para las cuentas con el email sin confirmar. La app no tiene que cambiar nada: ya trata `LINKED` como validado.
- Para quien no puede validar porque el celular o el email de su ficha están mal o ya no son suyos. Al validar por cualquier camino, el email de la cuenta queda como principal y verificado en la ficha (lo hace el gateway, la app no tiene que hacer nada).
- [x] `GET /api/v2/mobile/me/identidad` con `status: "PENDING"` ahora puede traer `accountEmail: { emailMasked }`. Si viene (y no es el mismo que el canal `email` de la lista), sumar debajo de los canales la opción "Con el email de tu cuenta", texto "A {emailMasked}. Queda como tu email para todo.", ícono de email.
- [x] Al tocarla: `POST /api/v2/mobile/me/identidad/contacto` `{ channel: "email" }` (ruta nueva en la app, igual que la web) → `{ validation: { destination_masked } }` y la misma pantalla de código de siempre (`POST /api/v2/mobile/me/identidad/validacion/codigo`).
- [x] Texto de ayuda con esa opción: "¿Ese teléfono o email ya no es tuyo? Usá el email de tu cuenta o acercate a una sucursal con tu DNI."

**Olvidé mi contraseña: límite de códigos (17/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 18/12, en `dev`, sin publicar)
- [x] `POST /api/v2/mobile/auth/password/forgot` ahora puede responder 429 `AUTH_PASSWORD_RECOVERY_LIMIT` (más de 5 códigos por hora para el mismo email). Texto: "Ya pediste varios códigos. Esperá una hora y probá de nuevo."

**Fotos con Papá Noel para el personal (17/12/2026)** (publicado en la app el 17/12, en 1.4.1 y 1.4.0)
- [x] Más → Colaboradores → "Fotos con Papá Noel", solo si `GET .../colaborador/calendario/permiso` da `habilitado`. DNI → nombre → sacar la foto o elegir varias de la galería → subir; ve las del socio y puede borrar.
- [x] Con la cámara sale en JPG: la app baja la calidad hasta que la foto en base64 entre en 1,9 millones de caracteres, porque bff-gateway acepta pedidos de hasta 2 MB.
- [x] Galería: el selector es una página web mínima dentro de la app (sin versión nueva en las tiendas). Achica como el portal (2400 px, WebP o JPG) y, si no entra en el tope, baja el tamaño y no la calidad. Probada en Android; falta probarla en iPhone.

**CORA: sin chat flotante (17/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 24/12, en `dev`, sin publicar)
- [x] En el portal, la burbuja del chat de atención ya no aparece en CORA (queda solo en el Inicio de Socios). En la app: no mostrar la burbuja (`ChatFab`, prop `showChat` de `AppScreen`) en las pantallas de CORA.

**Mi perfil: todas las ventanas iguales y arriba del teclado (18/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 24/12, probado por el usuario en el celular)
- Por qué: en algunos celulares la ventana "Cambiar email" subía desde abajo y el teclado la tapaba (no se veía el campo ni el botón).
- En el portal, todas las ventanas de Mi perfil se abren igual: popup centrado, con título, texto chico abajo (si tiene), X para cerrar y el mismo fundido al aparecer. Son: Cambiar email, Tu sucursal favorita, Editar datos personales, Editar teléfono / Editar correo electrónico, Elegir domicilio, Añadir nuevo domicilio, Verificar email / Verificar contacto (y Agregar afiliación, hoy oculta).
- Mientras guarda (o manda el código) no se puede cerrar: la X queda deshabilitada y tocar afuera no hace nada.
- Cuando se abre el teclado, la ventana se achica al espacio que queda libre y se puede desplazar adentro.
- [x] En la app: que ninguna pantalla u hoja de Mi perfil quede tapada por el teclado (campos y botón "Confirmar"/"Guardar" siempre visibles, ej. `KeyboardAvoidingView` + scroll). Si la app usa hojas que suben desde abajo, alcanza con que suban arriba del teclado; no hace falta que sean popups.
- [x] En la app: no dejar cerrar la hoja mientras guarda o manda un código.
- Textos de títulos y bajadas: los mismos de siempre (no cambiaron).

**Un solo email para todos los clientes (18/12/2026)** (no es de Fin de año; la app no tiene que hacer nada)
- Se corrió una vez en producción el 18/12/2026: en unas 6250 fichas que tenían otro email (o ninguno) quedó como principal y verificado el email con el que la persona entra. De ahí en más lo mantiene el gateway solo, cada vez que alguien entra.
- Efecto en la app: en Mi perfil, "Correo electrónico" va a mostrar el mismo email con el que se entra.
- Cuentas con el email sin confirmar no se tocaron.

**Popup "¡Llegó OSDE!" para la sucursal N° 32 (21/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 24/12, en `dev`, sin publicar)
- [x] Al entrar al Inicio, si la sucursal favorita del perfil (`perfil.sucursalFavorita`, que es el `cod_sucursal`) es la que se **llama** "32" (número sacado del nombre con `/\d+/`, igual que el tour; NO comparar `cod_sucursal === "32"`), mostrar un popup centrado con la imagen sola, a todo el ancho, y una X arriba a la derecha. Sin título visible ni botones; tocar afuera o la X lo cierra. La imagen no lleva a ningún lado.
- [x] Imagen: `portal-clientes-fsa/src/assets/sociosa-img/popup-osde.jpeg` (3000×1788; achicarla a ~1200 px para la app). Texto para lectores de pantalla: "¡Llegó OSDE a tu sucursal favorita!".
- [x] Una sola vez por persona en ese celular: guardar que ya lo vio (por `perfil.id`) apenas se muestra. Sin fecha de fin: queda hasta que se pida sacarlo.
- Portal: `lib/popup-osde.ts`, organism `popup-osde` (usa `BottomSheet` con props `centrado` + `sinEncabezado`), montado arriba de todo en el Inicio de Socios (`SociosViews.tsx`) solo si hay sucursal favorita.

**Descuentos: foto y "Descuento exclusivo" (22/12/2026)** (detalle en la sección 15) (hecho en la app el 24/12, en `dev`, sin publicar)
- [x] `DESCUENTO_MARCA` y `DESCUENTO_GENERAL` pueden traer `contenido.imagenUrl` (link firmado de 12 h; null = sin foto). Mostrarla en la casilla abierta **entre el texto (título + condiciones/detalle) y el recuadro punteado**, centrada, hasta ~300×220 px, sin recortar (`contain`), bordes redondeados. Si el link falla, ocultarla.
- [x] En el recuadro punteado de los dos descuentos, entre "Mostrá esta pantalla en caja" y "Válido el {día}", una pastilla **"DESCUENTO EXCLUSIVO"** (mayúsculas, negrita, letras separadas) con el color de acento de la casilla: fondo `--cal-pill` (dorado #f0b91c; en las casillas amarillas, rojo #b3302a) y texto #3d2f05 (en las amarillas, blanco). Portal: `recuadro.destacado` en `textosDeCasilla` (`DESCUENTO_EXCLUSIVO` en `lib/fin-de-anio.ts`).
- Portal: molecule `fin-de-anio/foto-descuento`, `textos.fotoUrl`, clase `.destacado` en `calendario-revelado`.

**Álbum con las fotos del tour de Papá Noel (24/12/2026)** (hecho en la app el 24/12, en `dev`, sin publicar)
- Link (el mismo en los dos lugares): `https://drive.google.com/drive/folders/16bL_2zQweBfDgOY7B4LNDa3mbkTtx72U`. Se abre afuera de la app (navegador o app de Drive).
- [x] Banner nuevo en el Inicio, **primero** del carrusel: imagen `portal-clientes-fsa/src/assets/sociosa-img/fotos-papa-noel-mobile.jpeg` (2208×2250; achicarla a ~1100 px). Texto para lectores de pantalla: "¡Ya están las fotos con Papá Noel! Ver las fotos". Al tocarlo, abre el álbum.
- [x] "Mis fotos" ya **no muestra las fotos propias del socio** (se sacaron la grilla, la foto ampliada, "Todavía no tenés fotos" y el botón al tour; ya no se llama a `GET /portal/me/fotos`). Queda solo: título "Mis fotos", bajada "Las fotos del tour de Papá Noel, para ver y descargar cuando quieras." y la imagen del álbum, en celular la vertical `fotos-papa-noel-album-mobile.jpeg` (2208×2250, igual al banner del Inicio pero con "Las fotos del tour de Papá Noel" y "VER EL ÁLBUM"; achicarla a ~1100 px, bordes redondeados). La horizontal `fotos-papa-noel-album.jpeg` (1600×800) es solo para pantallas anchas. Texto para lectores de pantalla: "Las fotos del tour de Papá Noel. Ver el álbum". Al tocarla, abre el álbum.
- Portal: `ALBUM_FOTOS_PAPA_NOEL_URL` en `lib/fotos-papa-noel.ts`, slides en `BannerCarousel` / `BannerSocioMobileCarousel` (`externo: true` abre en otra pestaña), molecule `fin-de-anio/album-fotos-banner`.

**CORA: receta opcional y estado de la receta en el historial (28/12/2026)** (no es de Fin de año, pero lo ve el socio) (hecho en la app el 30/12, en `dev`, sin publicar)
- La receta es opcional: nunca pedirla ni marcarla como "pendiente" si el socio no la subió. Solo se le pide hacer algo cuando el equipo la rechazó.
- [x] Estado de la última receta de cada pedido (`GET /portal/me/recetas`, `items[]` con `expedienteId`, `estado`, `motivoRechazo`, `createdAt`, `url`): "Receta del {fecha}" + etiqueta. `APROBADA` → "Aprobada"; `RECHAZADA` → "No la pude usar" con el `motivoRechazo` debajo y el link "Subir otra receta"; `PENDIENTE` → "La estoy revisando" si el `cicloActual.estado` del pedido es `EN_GESTION`, y si no, "Recibida". Link "Ver receta" si viene `url`. (Antes la app mostraba `PENDIENTE` como "En revisión" y `RECHAZADA` como "No la pudimos aceptar".)
- [x] Pedido sin receta (y que no esté `CERRADO`): solo un link discreto "¿Tenés receta? Subila acá" (`POST /portal/me/expedientes/{expedienteId}/recetas`, multipart `file`).
- [x] Armado del pedido: primero los productos; la receta es "Subir receta (opcional)". Sin "No la tengo a mano" ni avisos de "pendiente". Texto: "Elegí los productos que necesitás. Si tu medicación lleva receta, también podés subirla."
- [x] Si falla la subida al crear el pedido: "No pudimos subir tu receta, pero tu pedido quedó hecho. Podés subirla desde Mi historial." En la app, "desde Mis pedidos". (la app decía antes "Tenela a mano: te la pido cuando te escriba").

**No va en la app:** elegir ganadores ni subir la foto del premio (lo hace el personal desde el portal).

## 17. Mis fotos con Papá Noel (11/12/2026)

En el tour, alguien del personal le saca fotos al socio con Papá Noel y se las sube a su cuenta. El socio las ve en Fin de año → **Mis fotos**, las abre en grande y las descarga.

- **Quién sube:** el mismo personal que carga el calendario (`FIN_DE_ANIO_DNIS` de bff-cliente-web + colaborador activo), desde Colaboradores → **Fotos con Papá Noel**. Carga el DNI del socio, ve su nombre para confirmarlo con la persona y sube una o varias fotos (sacarla en el momento o elegirla de la galería). Ve las que ya tiene ese socio y puede borrar una subida por error.
- **Cómo se busca al socio:** por DNI en clientes-fsa (`GET /clientes/doc/DNI/{dni}`, con el token propio de bff-cliente-web: hace falta el rol `cliente:read` de clientes-fsa para `service-account-sociosa`). Si no está en clientes-fsa lo trae de Plex. La foto queda en su ficha de cliente: si todavía no tiene cuenta, la ve cuando se registra y valida su identidad. El navegador nunca manda el `clienteId`.
- **Reglas:** una o varias fotos por socio (tope 30 por edición); no se guarda la sucursal; **no se borran nunca** (por ahora). El portal achica cada foto a 2400 px en WebP al 92 % antes de subirla (si pasa los 2 MB, baja al 85 % y después al 75 %; sin WebP, JPG) (al pasar por el navegador se pierden los datos de ubicación de la foto).
- **Aviso:** campanita (y push en la app) "📸 ¡Ya está tu foto con Papá Noel!" / "Entrá a Mis fotos para verla y descargarla.", uno solo por socio y por día aunque le suban varias (`requestId fotos-papa-noel:{fecha}:{clienteId}`).
- **Dónde se guardan:** el mismo bucket que la foto del sorteo (sección 15), clave `fotos/{edicion}/{clienteId}/{id}.webp`. Tabla `fotos.fotos` de eventos-back (migración `1796256000000-CreateFotos`). Links firmados de 12 h: `url` para ver y `urlDescarga` para bajarla como `papa-noel-{fecha}-{n}.webp`.
- **Marco navideño:** lo manda Marketing más adelante. Por ahora se muestra la foto sola.

| Quién | Método y ruta (bff-cliente-web) | Body | Respuesta |
|---|---|---|---|
| Socio | `GET /v1/portal/me/fotos` | — | `{ fotos: FotoPapaNoel[] }` |
| Personal | `GET /v1/portal/me/colaborador/fotos/socios/{dni}` | — | `{ socio: { nombre, dni }, fotos }` |
| Personal | `POST /v1/portal/me/colaborador/fotos/socios/{dni}` | `{ imagenBase64, tipo }` (máx. 2 MB) | `FotoPapaNoel` |
| Personal | `DELETE /v1/portal/me/colaborador/fotos/{id}` | — | vacío (204) |

`FotoPapaNoel = { id, url, urlDescarga, tomadaAt }`. Errores: `FOTOS_SOCIO_NO_ENCONTRADO` (404), `FOTOS_IMAGEN_INVALIDA`, `FOTOS_SIN_CONFIGURAR`, `FOTOS_TOPE_POR_SOCIO`, `FOTOS_NO_ENCONTRADA`, `CALENDARIO_SIN_PERMISO` (personal) y `CALENDARIO_SIN_ACCESO` (socio).

**Código:** eventos-back contexto `Fotos` (`domain/Fotos`, `application/Fotos`, `infrastructure/Fotos`; rutas `portal/me/fotos` y `admin/fotos/*`; variable opcional `FOTOS_EDICION`). bff-cliente-web `portal-fotos-papa-noel.usecases.ts`, `ClientesSociosPorDniAdapter`, `EventosFotosPapaNoelAdapter`. Portal: organisms `fin-de-anio/mis-fotos` y `fin-de-anio/fotos-papa-noel-admin`, molecules `fin-de-anio/galeria-fotos` y `fin-de-anio/foto-ampliada`, `lib/fotos-papa-noel.ts`, `lib/use-portal-fotos-papa-noel.ts`; vistas `fin-de-anio-fotos` y `colaboradores-fotos`.
