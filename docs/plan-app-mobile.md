# Plan de proyecto: App mobile FSA (Android + iOS)

> Estado: propuesta para revisar con el equipo · Fecha: 2026-10-16

## 1. Objetivo

Tener una app descargable desde **Google Play** y **App Store** que concentre la mayor parte de lo que hoy hace el portal de clientes (Socios + CORA). Tiene que verse lo más parecida posible al portal actual y el alta tiene que ser **más rápida** que en la web.

Fuera de alcance, al menos al principio:
- Los portales públicos por link (`/portal-cliente/[token]`, `/portal-pedidos/[token]`) siguen en la web.
- El backoffice de CORA (`cronicos-fsa-front`) y las apps de colaboradores no se pasan a mobile.

## 2. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Plataformas | Android + iOS, publicadas en las dos tiendas |
| Tecnología | React Native + **Expo** (TypeScript): una sola base de código |
| Arquitectura del front | **Atomic Design**, igual que el portal (atoms / molecules / organisms / templates) |
| Diseño | Replicar la **vista celular** del portal, con los mismos colores, fuentes y componentes |
| BFF | **El mismo `bff-gateway`** que usa el portal, con un módulo de auth mobile nuevo. No se crea un BFF aparte. |
| Sesión en la app | **Sesión opaca en un header** (opción 1 de la sección 5.5) |
| Contratos nuevos | Todos en **snake_case** (request y response) |
| Registro | Corto: email, contraseña, nombre, apellido y DNI. El resto de los datos se completa después. |

**Por qué Expo:**
- El equipo ya trabaja en React y TypeScript, así que se reutilizan tipos, validaciones (Yup), la lógica de los hooks y los colores del portal.
- EAS compila Android e iOS en la nube, así que **no hace falta una Mac** para compilar iOS.

**Por qué no un BFF nuevo:**
- El login, las sesiones (Redis), el MFA, el onboarding, la vinculación con `clientes-fsa` y los proxies a `bff-cliente-web`/`cronicos-fsa` ya viven en `bff-gateway`. Duplicarlos duplica también cada arreglo de seguridad.
- El proxy genérico ya acepta `Authorization: Bearer` además de la cookie `sid`. Ojo: ese Bearer tiene que ser un **token de Keycloak**, no la sesión del portal (ver sección 5.5).
- Lo único distinto en mobile es **cómo se entrega y se envía la sesión**: en el body de la respuesta y en un header, no en una cookie.

## 3. Arquitectura

```
App (Expo) ──HTTPS + sesión en header (ver 5.5)──▶ bff-gateway
                                               ├─ /api/v2/mobile/auth/*   (NUEVO: login/registro mobile)
                                               ├─ /api/v2/sociosa/*  ──▶ bff-cliente-web (perfil, puntos, compras, pedidos)
                                               ├─ /api/v2/cronicos/* ──▶ cronicos-fsa (CORA)
                                               └─ Keycloak / clientes-fsa / Redis
```

Diferencias con el portal:
- El portal pasa por las rutas `/api` de Next.js, que manejan la cookie. La app habla **directo** con `bff-gateway`.
- La sesión se guarda cifrada en el dispositivo (`expo-secure-store`) y viaja en un header en cada pedido.

### Estructura del repo (`appSociosMobile`)

```
src/
  app/              # pantallas (Expo Router, navegación por archivos)
    (auth)/         # login, registro, verificación, MFA
    (socios)/       # inicio, facturas, pedidos, puntos, sucursales, perfil, notificaciones
    (cora)/         # expedientes, crear pedido, recetas, pago
  components/
    atoms/          # badge, card, alert, back-button, button, text...
    molecules/      # empty-state, segmented-control, search-input, timeline, stat-tile...
    organisms/
    templates/
  lib/              # hooks de datos (TanStack Query), cliente HTTP, sesión
  theme/            # colores por tono (socios / cora / cora-portal), tipografías, espaciados
  types/            # tipos por dominio (copiados del portal al inicio)
assets/             # fuentes (Poppins, Baloo 2) e imágenes
```

Mismas convenciones que el portal: una carpeta kebab-case por componente, componentes genéricos con prop `tone`, y nada de colores fijos fuera de `theme/`.

## 4. Librerías

| Necesidad | Librería |
|---|---|
| Navegación | `expo-router` |
| Estilos | `StyleSheet` de React Native + `theme/` (NativeWind se puede sumar más adelante; soporta el SDK 57 que usa el proyecto) |
| Datos y caché | `@tanstack/react-query` |
| HTTP | `axios` |
| Formularios | `formik` + `yup` |
| Animaciones | `react-native-reanimated` (+ `moti`) |
| Íconos | `lucide-react-native` |
| Mapa de sucursales | `react-native-maps` |
| Sesión segura | `expo-secure-store` |
| Fotos de recetas | `expo-image-picker` / `expo-camera` |
| Login con Google / Apple | `expo-auth-session` o `@react-native-google-signin/google-signin`; `expo-apple-authentication` |
| Pago (Mercado Pago) | `expo-web-browser` (Checkout Pro) |
| Notificaciones push | `expo-notifications` |
| Huella / Face ID | `expo-local-authentication` |
| Errores en producción | `@sentry/react-native` |
| Compilación y publicación | EAS Build / EAS Submit / EAS Update |

## 5. Login y registro

### 5.1 Registro corto

1. El usuario carga **email, contraseña, nombre, apellido y DNI**.
2. Le llega un **código de 6 dígitos por email** y lo escribe en la app. Reemplaza al link de verificación, que en el celular funciona mal.
3. Al validar el código queda **logueado directamente**, sin volver a la pantalla de login.
4. En el inicio ve una tarjeta **"Completá tus datos"** (teléfono, domicilio, sexo, fecha de nacimiento, obra social). No bloquea el uso de la app, salvo en las funciones que lo necesiten (por ejemplo, CORA pide un contacto verificado para crear un expediente).

`clientes-fsa` ya permite el alta con solo documento, nombre y apellido: sexo, fecha de nacimiento y teléfono son opcionales. **No necesita cambios para el registro corto.**

### 5.2 DNI que ya existe ✅

Resuelto (noviembre 2026) en `bff-gateway`, igual para la web y la app. Si el DNI ya está vinculado a otra cuenta, el alta se rechaza. Si el DNI existe (cliente cargado desde el CRM o Plex) pero nunca tuvo cuenta, la cuenta queda **pendiente de validar identidad** hasta que la persona pruebe que es el dueño:

- **La ficha tiene email o teléfono:** se manda un código a uno de esos contactos ("te enviamos un código a f\*\*\*@gmail.com"). Al confirmarlo se vincula.
- **La ficha no tiene ningún contacto** (común en clientes de sucursal): se vincula directo con el email de la cuenta, que ya está confirmado, y ese email se agrega a la ficha. Si el email todavía no está confirmado, se valida con un código al email o al celular que cargue la persona.
- **Ya no tiene esos contactos:** un colaborador valida su identidad en la sucursal (Colaboradores → Validar identidades; hecho en noviembre 2026, confirmar que esté subido).

### 5.3 Login

- Email y contraseña, con MFA por código como hoy.
- **Dispositivo de confianza:** en vez de la cookie de 7 días, un `device_id` guardado en el celular, opcionalmente con huella o Face ID para no pedir el código en cada ingreso.
- **Google (Gmail):** disponible en Android y en iOS. Hay que elegir entre dos opciones:
  - **A.** Abrir el login de Google de Keycloak en el navegador del sistema. Reutiliza la configuración actual; solo se agrega la dirección de vuelta a la app.
  - **B.** Usar el selector nativo de cuentas de Google: un toque y entra. Requiere que `bff-gateway` canjee el login de Google por uno de Keycloak.
- **Apple:** obligatorio en iOS si se ofrece Google.

### 5.4 Contrato propuesto (a definir por quien implementa el auth mobile)

```
POST /api/v2/mobile/auth/register          { email, password, nombre, apellido, nro_documento }
                                           → { flow_id, verification_required }
POST /api/v2/mobile/auth/register/verify   { flow_id, code, device_id }      → sesión
POST /api/v2/mobile/auth/login             { email, password, device_id }    → sesión | { mfa_required, challenge_id }
POST /api/v2/mobile/auth/mfa/verify        { challenge_id, code, device_id }  → sesión
POST /api/v2/mobile/auth/google            { ... según opción A o B }         → sesión
POST /api/v2/mobile/auth/apple             { identity_token, ... }           → sesión
POST /api/v2/mobile/auth/refresh           { refresh_token }                 → sesión
POST /api/v2/mobile/auth/logout
DELETE /api/v2/mobile/me                   (borrar cuenta, requisito de Apple)

sesión = { session_token, refresh_token, expires_at, identity_linked, perfil_completo }
```

### 5.5 Qué manda la app en cada pedido — decidido: opción 1

Así funciona hoy `bff-gateway`:
- `SessionGuard` lee la sesión **solo desde la cookie `sid`**.
- Si llega un `Authorization: Bearer`, no busca sesión: toma ese valor como **token de Keycloak** y lo usa directo para el canje hacia `bff-cliente-web` / `cronicos-fsa`.
- El vencimiento de la sesión en Redis acompaña al del token de acceso de Keycloak: se renueva solo si llegan pedidos antes de que venza.

Hay dos caminos:

| | **Opción 1: sesión opaca en header** ✅ elegida | **Opción 2: tokens de Keycloak en la app** |
|---|---|---|
| Qué guarda la app | Un identificador de sesión, igual a la `sid` | El token de acceso y el de renovación de Keycloak |
| Qué manda | Header nuevo (ej. `X-Session-Token`) | `Authorization: Bearer <token de Keycloak>` |
| Cambios en el gateway | `SessionGuard` acepta la sesión desde ese header, además de la cookie | Ninguno en el proxy; el login mobile devuelve los tokens y `/refresh` los renueva |
| Cerrar sesión / bloquear | Se borra en Redis y deja de funcionar al instante | Hay que revocar el token en Keycloak; el de acceso sigue vivo hasta que vence |
| Tokens de Keycloak en el celular | No | Sí |

Con cualquiera de las dos, las sesiones mobile tienen que durar **semanas, no minutos**: el usuario no espera tener que loguearse seguido. Con la opción 1 eso implica que, para sesiones mobile, el vencimiento en Redis dependa del token de renovación y no del de acceso.

## 6. Diseño

- Pasar los colores de `.tone-socios`, `.tone-cora` y `.tone-cora-portal` (`globals.css` del portal) a `theme/`.
- Rehacer primero los componentes genéricos que ya existen en el portal, con las mismas props: `Badge`, `Card`, `Alert`, `BackButton`, `EmptyState`, `SegmentedControl`, `SearchInput`, `Timeline`, `StatTile`, `Skeleton`, `PageTitlebar`.
- La paginación numerada se reemplaza por scroll infinito y "deslizar para actualizar".
- Referencia visual: el portal abierto en el celular, no la versión de escritorio.

## 7. Alcance por fases

### Fase 0 — Base
- [x] Identificador `ar.com.sanchezantoniolli.sociosa` y esquema `sociosa://`. En Play no se puede cambiar después; hay que pasárselo a quien crea las fichas de las tiendas.
- [ ] Nombre visible de la app (provisorio: "SocioSA")
- [ ] Cuentas de Google Play Console y Apple Developer a nombre de la empresa (a cargo de otra persona; Apple es prioritaria para probar en iPhone)
- [x] Repo `appSociosMobile` con Expo SDK 57 + Expo Router (el 57 es el que soporta hoy Expo Go en las tiendas; se sube cuando llegue el 58)
- [ ] EAS y entornos dev / stage / prod (`eas.json` listo con perfiles development / preview / production; falta `eas init` con la cuenta de Expo de la empresa y cargar `EXPO_PUBLIC_API_URL` por entorno)
- [x] Tema (tonos, colores de estado, tipografía) y fuentes Poppins / Baloo 2
- [ ] Componentes genéricos: hechos `AppText`, `Badge`, `Card`, `Alert`, `Button`, `Input`, `Separator`, `FormField`, `BackButton`, `Checkbox`, `TextLink`, `OtpInput`; faltan `EmptyState`, `SegmentedControl`, `SearchInput`, `Timeline`, `StatTile`, `Skeleton`, `PageTitlebar`
- [ ] Auth mobile en `bff-gateway` (sección 5.4)
- [x] Verificación de DNI existente (sección 5.2)

### Fase 1 — MVP Socios
- [ ] Registro corto, login con MFA, Google y Apple (hechas con datos simulados: login, registro corto, verificación de email y código de ingreso; falta conectarlas al gateway, Google, Apple y recuperar contraseña)
- [x] Navegación con barra de pestañas abajo (Inicio, Pedidos, Puntos, Perfil, Más), decidida en vez del menú lateral del portal
- [ ] Inicio: puntos, banners, accesos rápidos, tarjeta "Completá tus datos" (hecho con datos simulados, igual que la vista celular del portal; falta "Completá tus datos" y conectar datos reales)
- [ ] Mi perfil: vista hecha con datos simulados; faltan las ediciones (datos personales, teléfono, email, domicilio) y la verificación de contactos
- [ ] Facturas / compras (hecho con datos simulados: compras agrupadas por comprobante, desplegables, "Ver más compras"; falta conectar `GET /portal/me/compras`)
- [ ] Mis pedidos (Farma / Breve / CORA) con detalle y seguimiento (hecho con datos simulados: pestañas por canal, buscador, filtro por estado y detalle; falta conectar `GET /portal/me/pedidos` y `/portal/me/pedidos/:id_pedido`)
- [ ] Perfil: datos personales, contactos, domicilios, obra social
- [ ] Sucursales con mapa
- [ ] Notificaciones in-app (campanita) (hecho con datos simulados: bandeja por categoría, marcar como leída al tocar, actualización cada 30 s; falta conectar `GET /portal/me/notificaciones` y `PATCH .../:id/leida`)
- [ ] Borrar cuenta
- [ ] Beta interna: prueba interna de Play + TestFlight

### Fase 2 — CORA

**Referencia de diseño:** artifact "CORA – Rediseño de Mis pedidos" (Claude Design; las pantallas de celular son los archivos `M*.dc.html`). En CORA la app sigue ese diseño **aunque el portal todavía no lo tenga**: es la excepción a "lo que hace el portal, la app lo replica".

**Decidido (21/12/2026):**
- CORA es una **sección aparte con su propia barra de abajo**: Inicio · Pedidos · Perfil · SocioSA (estrella, vuelve al Inicio de la app). "Mensual" y "Comprar" aparecen recién cuando sale su etapa; hasta entonces no se muestran, aunque se publique la app.
- Se entra desde la pestaña **CORA** de la barra principal (Inicio · Pedidos · Puntos · CORA · Más; "Mi perfil" pasó a Más) y desde la fila CORA de Más. Todo lo de CORA (pestaña, fila, avisos) va en morado.
- Barra de CORA: Inicio · Pedidos · Pedir (abre el pedido nuevo) · SocioSA (estrella, vuelve al Inicio) · Más. Más tiene Mi perfil, Notificaciones (categoría CORA), Chat de atención y Preguntas frecuentes (las del portal). Perfil de CORA: datos para los pedidos (celular confirmado, domicilio, sucursal), obra social y Mis recetas (`GET /portal/me/recetas`, nuevo en bff-cliente-web).
- Colores del diseño: violeta `#A06ED9`, crema `#F4EBE2`, texto violeta profundo `#3E2559`. Tipografía: se queda Poppins (Filson Pro y BD Supper no, hasta confirmar la licencia).
- La ven **todos los socios** con la cuenta validada.

**Qué hay del lado del servidor** (relevado el 21/12/2026 en `bff-cliente-web` y `cronicos-fsa`):

| Función del diseño | Estado |
|---|---|
| Pedido en curso, su paso y "te escribo el día X" | Ya existe: `GET /portal/me/expedientes` (`cicloActual`, `nextActionAt`) y `GET /portal/me/expediente-actual` |
| Seguimiento (línea de tiempo) | Nuevo: `GET /portal/me/ciclos/:cicloId/seguimiento`, que revisa que el pedido sea del cliente |
| Historial de pedidos | Ya existe: `ciclosPasados` de los expedientes y `GET /portal/me/pedidos?canal=CORA` |
| Nuevo pedido con receta y productos de siempre | Ya existe: `POST /portal/me/expedientes`, `POST .../expedientes/:id/recetas` (JPG, PNG o PDF hasta 10 MB; HEIC no, la app lo convierte a JPEG), `productos-recurrentes`, `productos` |
| Franja horaria de contacto | Falta en el BFF: cronicos ya la tiene (`politicaContacto`) |
| "Pedímela después" (receta pendiente) | No existe |
| Mi pedido mensual: confirmar, cantidades, quitar o sumar, "solo este mes" | Existe solo en el link público: hacen falta endpoints equivalentes en `/portal/me` |
| Cambiar día de contacto o sucursal del pedido en curso | Parcial: solo el próximo ciclo |
| Pagar el pedido mensual con Mercado Pago | Existe solo en el link público, y la vuelta va al portal web |
| Comprar ahora (compra puntual pagada al momento) | No existe |

**Etapas:**
1. **Ver** (solo app + seguimiento en el BFF): sección CORA con Inicio, Pedidos y Seguimiento; avisos de CORA que abren la app.
2. **Pedir**: nuevo pedido en 3 pasos con receta (cámara, galería o PDF); franja horaria en el BFF. Probablemente necesita versión nueva en las tiendas (galería y PDF).
   - Primera entrega (21/12, en `dev`): **solo cámara** (sale por actualización automática). Mismo alta que el portal (`POST /portal/me/expedientes` + `/recetas`), día de contacto con calendario (como el portal) y solo celulares confirmados; sin horario (se los contacta en el transcurso del día). Fuera por ahora: PDF, galería, "pedímela después", "Otro día" y "Lo pediste el…" (no existen en el servidor).
3. **Mi pedido mensual**: endpoints nuevos en `cronicos-fsa` + BFF; pestaña "Mensual". Hecho en `dev` (22/12) salvo confirmar el pedido (3d): rutas `/portal/me/ciclos/:cicloId/...` en cronicos y BFF; en la app, lista de pedidos con mes abierto y pantalla para editar productos, receta y entrega.
4. **Pagar con Mercado Pago** el pedido mensual desde la app: endpoint en `/portal/me`, vuelta a la app (`sociosa://` o link universal) y consulta del estado del pago.
5. **Comprar ahora**: circuito nuevo (pedido puntual en Plex + Mercado Pago); pestaña "Comprar".

Los endpoints nuevos van en camelCase, pasan por el control de que el pedido sea del cliente y no llaman a rutas `/agenda/...` de cronicos.

### Fase 3 — Extras y publicación
- [ ] Huella / Face ID
- [ ] Links que abren la app (QR de convenio, links de notificaciones)
- [ ] Sorteos y sección colaborador
- [ ] Chequeo de versión mínima (forzar actualización)
- [ ] Publicación en las tiendas

## 8. Cambios en otros repos

| Repo | Cambio |
|---|---|
| `bff-gateway` | Módulo de auth mobile (sección 5.4), `device_id`, refresh, borrado de cuenta, Google/Apple |
| `clientes-fsa` | Verificación por código cuando el DNI ya existe; baja de cuenta |
| `notificaciones-fsa` | Canal push y endpoint para registrar el token del dispositivo |
| `bff-cliente-web` | Revisar que el perfil permita completar sexo y fecha de nacimiento; si no, agregarlo |
| `cronicos-fsa` | Sin cambios previstos para la fase 1. Fase 2 (CORA): endpoints del pedido mensual en `/portal/me` (ver Fase 2) |

## 9. Herramientas para el equipo

- Node LTS y VS Code
- **Android Studio**, solo para el SDK y el emulador
- Un celular Android y un iPhone para pruebas reales
- Cuenta de Expo (EAS) de la empresa
- Google Play Console (USD 25, pago único) y Apple Developer Program (USD 99 por año). La verificación de Apple para empresas puede tardar: conviene iniciarla ya.

## 10. Requisitos de las tiendas

- **Apple:** borrar la cuenta desde la app; "Iniciar sesión con Apple" si hay login con Google; política de privacidad publicada; textos claros de por qué se pide cámara, ubicación y notificaciones.
- **Google Play:** formulario de seguridad de datos; política de privacidad; nivel de API de Android vigente (Expo lo cubre al actualizar).
- **Ambas:** cuenta de prueba para los revisores, capturas de pantalla e ícono.

## 11. Responsables

| Área | Responsable |
|---|---|
| Auth mobile en `bff-gateway` | Farid |
| App (repo, tema, componentes, pantallas) | A definir |
| Cambios en `clientes-fsa` / `notificaciones-fsa` | A definir |
| Cuentas de tiendas y publicación | A definir |
| Diseño / revisión visual | A definir |

## 12. Decisiones pendientes

1. Google: ¿opción A (navegador) u opción B (selector nativo)?
2. ¿Login con Google y Apple desde el MVP, o solo email y contraseña al principio?
3. ¿Qué datos son obligatorios antes de usar CORA?
4. ~~¿La verificación de DNI existente se aplica también al registro web ahora?~~ Sí, ya aplica (sección 5.2).
5. Nombre visible de la app y cuenta de empresa para publicar.
6. ¿La licencia de BD Supper y Filson Pro cubre su uso en apps mobile? Hasta confirmarlo, la app usa solo Poppins y Baloo 2.
