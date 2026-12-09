<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Portal SocioSA (portal-clientes-fsa)

Portal web de clientes de Farmacias Sanchez Antoniolli: **Socios** (perfil, puntos, compras, sucursales, Fin de año) y **CORA** (medicación crónica: expedientes y pedidos). La app mobile (`appSociosMobile`) replica este portal.

## Antes de empezar

- Responder y escribir en **español rioplatense** (también resúmenes y mensajes de commit).
- Si un pedido admite dos lecturas, **preguntar antes de implementar**. Si un cambio le saca acceso a alguien, decirlo explícito por grupo (clientes / colaboradores / sin validar).
- Leer la guía de la funcionalidad antes de tocarla (ver "Documentos" abajo).

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind v4 + SCSS Modules por componente, HeroUI + shadcn/ui, Formik + Yup, Axios, Leaflet.

## Cómo se conecta

```text
Navegador → rutas de Next.js en src/app/api (proxy) → bff-gateway (sesión con cookie `sid`, login, registro)
                                                         ├─ /api/v2/sociosa/* → bff-cliente-web (perfil, puntos, compras, Fin de año)
                                                         ├─ /api/v2/cronicos/* → cronicos-fsa (CORA)
                                                         └─ Keycloak / clientes-fsa
bff-cliente-web → eventos-back (calendario y tour de Fin de año)
```

El navegador **nunca** habla directo con Keycloak ni con los servicios: siempre a través de las rutas de `src/app/api`. Rutas públicas y protegidas: `src/middleware.ts` (al agregar una ruta, decidir si es pública).

Repos del ecosistema (carpeta `front-fsa/`): `BFF/bff-gateway`, `BFF/bff-cliente-web`, `clientes-fsa`, `Cronicos/cronicos-fsa`, `eventos-back`, `appSociosMobile`.

## Componentes: reutilizar y Atomic Design (obligatorio)

1. **Antes de crear un componente, buscar uno genérico** en `src/components/{atoms,molecules,ui}` y, si casi sirve, extenderlo con una prop. Ya existen, entre otros: `atoms/{badge,card,back-button,alert}`, `molecules/{pagination,empty-state,segmented-control,search-input,page-titlebar,timeline,stat-tile,sucursal-destacada,texto-legal}`, `ui/skeleton` para cargas.
2. Si hay que crear: átomos en `atoms/`, moléculas en `molecules/`, el organismo solo compone. Nada de subcomponentes ni helpers definidos dentro de un organismo.
3. **Una carpeta kebab-case por componente** con `<nombre>.tsx` + `<nombre>.module.scss`. **Sin `index.ts`**: import directo al archivo.
4. Si sirve para más de una sección, es genérico con prop `tone` (`"socios" | "cora"`) y colores con `var(--tone-*)` (definidos en `src/app/globals.css`), nunca hex repetidos. Si es propio de una sección: `molecules/<seccion>/<componente>/`.
5. Una molécula no contiene otra molécula: compone el organismo (o se pasa por prop/`children`).
6. Lógica pura (formateos, filtros, mapeos) en `src/lib/<dominio>.ts`. Hooks de datos `use-portal-*` devuelven `{ data, loading, error, refresh }`.
7. Ojo con Tailwind v4: sus utilidades viven en `@layer utilities` y los `.module.scss` no, así que **ante la misma propiedad siempre gana el SCSS**. Para cambiar algo que el componente ya define, agregar una prop, no un `className`.

## Contratos de API

- Todo endpoint o campo **nuevo** va en **camelCase** (request y response), en el back y en el front. El front no mapea.
- Los endpoints viejos en snake_case (y los estándar de OAuth2) **no se migran** sin acordarlo antes.

## Textos para clientes y colaboradores

- Lenguaje llano, **sin jerga técnica**: nada de token, sesión, backend, API, Keycloak, cookie.

## Código

- Comentarios pocos y de una línea.
- Correr `npx tsc --noEmit` y `npm run lint` antes de dar algo por terminado.

## Seguridad y datos

- **No leer ni imprimir `.env`** ni archivos con credenciales sin permiso de quien pidió la tarea. Tampoco revisar cómo están conectadas las bases (host, usuario).
- Antes de cualquier escritura en una base (migración, `UPDATE`, revert), confirmar si es **dev o producción**, identificando la base por `host:puerto` (los proxies de Railway se comparten entre bases). Preferir dejar la query lista para que la corra la persona.
- El **agente no hace `git commit` ni `git push`** (tampoco `git add`): deja los cambios en el working tree y propone el mensaje de commit.

## Cambios que también van en la app

Cada cambio de este portal que vea el socio se anota **en el mismo momento** en la checklist de la app: `docs/calendario-fin-de-anio.md` §16 ("Qué tiene que agregar la app"), con campos y textos exactos. Las herramientas del personal (editor, Excel, elegir ganadores) no van en la app.

## Datos que confunden

- **Sucursales:** desde la 26, el número del nombre ("SA30") **no** es el `cod_sucursal` (37). La favorita, los QR de retiro y el tour usan `cod_sucursal`. Para mostrar "Sucursal N° X", sacar el número del nombre.
- Los `searchParams` de las páginas son una `Promise` en esta versión de Next.js: hay que hacer `await`.

## Documentos

En `docs/` (la carpeta está ignorada salvo los documentos que se agregan a propósito en `.gitignore`):

- `docs/calendario-fin-de-anio.md`: calendario de regalos, raspadita, trivia, sorteos, tour de Papá Noel y bases. Leerlo antes de tocar Fin de año (acá o en la app).
- `docs/plan-app-mobile.md`: plan y decisiones de la app mobile.
- `docs/plan-eventos-fsa.md`: plan del back de eventos (`eventos-back`, hexagonal).
- `docs/AUTH-FLUJO-COMPLETO.md`: login, registro y vinculación de identidad.
