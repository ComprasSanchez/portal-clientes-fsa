# Plan: servicio aparte para eventos (`eventos-fsa`)

Estado: **plan guardado, sin empezar** (decidido 2026-11-16). Hacerlo antes del próximo evento, no durante.

## Por qué

Hoy los eventos viven dentro de `cronicos-fsa` (el back de CORA y pagos):

- `EventoStands`: juego de stands con QR del evento de Breve (30/10).
- `EventoFiesta`: Evento de Fin de Año de colaboradores (15/11).

Separarlos busca:

- que un deploy o un error del evento no afecte a CORA ni a pagos;
- que los picos de carga del evento no le quiten recursos a cronicos;
- que quien arma un evento trabaje en su propio repo y su propia base;
- poder apagar el servicio entero cuando no hay eventos.

## Alcance

- Solo eventos (stands y fiesta, y los que vengan).
- Los sorteos de `crm-webservice` quedan afuera por ahora.

## Arquitectura

- NestJS con arquitectura **hexagonal**, como los otros backs: domain / application / infrastructure, con ports y adapters.
- Base propia en Railway.
- Contratos HTTP en snake_case.
- **No** se conecta a Plex. Para saber si alguien es colaborador, le pregunta a cronicos por un endpoint interno, así la regla vive en un solo lugar (`ResolverEsColaboradorActivoUseCase`).
- Los datos del cliente se piden a `clientes-fsa`, como hoy.

## Etapas

1. **Repo nuevo** `eventos-fsa`: estructura base, base de datos y deploy en Railway.
2. **Mover los contextos** `EventoFiesta` y `EventoStands` con sus migraciones, scripts (`scripts/fiesta/`) y tests.
3. **Arreglar de paso lo que vimos en la revisión del código de la fiesta:**
   - doble acreditación de puntos cuando dos escaneos llegan juntos (actividades simples);
   - partidos sin tope de puntos;
   - las reglas del canje (tope, saldo y stock) salen del repositorio a la lógica del caso de uso, con tests;
   - qué puede hacer la posta 1 con credenciales de otras personas;
   - el script de reset tiene que verificar el ambiente antes de borrar;
   - el refresco del portal y la consulta "¿es colaborador?" en cada pedido.
4. **Datos:** copiar el schema `eventos` de cronicos solo si se quiere conservar el historial; si no, arrancar de cero.
5. **Redirigir:** `bff-cliente-web` apunta `portal/me/fiesta` y `portal/me/evento-stands` al servicio nuevo. El portal no cambia.
6. **Limpiar cronicos:** sacar los módulos de eventos y borrar el schema `eventos`, confirmando antes si es dev o prod.

## Pendiente de definir

- La ruta del gateway (`ROUTE_MAP`) para las pantallas del staff, si van directo y no a través de `bff-cliente-web`.
- Dónde vive el front de las pantallas del staff.
