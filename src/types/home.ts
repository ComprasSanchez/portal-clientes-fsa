export type HomeView =
  | "dashboard"
  | "mi-cuenta"
  | "mi-historial"
  | "productos"
  | "pedidos"
  | "facturas"
  | "pedido-actual"
  | "pedido-mensual"
  | "pedido-completo"
  | "preguntas-frecuentes"
  | "crear-pedido"
  | "revision-pendiente"
  | "notificaciones";

/** Cambia de vista; los parámetros van al link (ej. `cicloId`, `repetir`). */
export type NavigateHome = (view: HomeView, params?: Record<string, string>) => void;

/** Vistas que se agrupan en "Mis pedidos". */
export const MIS_PEDIDOS_VIEWS = [
  "pedido-actual",
  "pedido-mensual",
  "pedidos",
  "mi-historial",
] as const satisfies readonly HomeView[];

export type MisPedidosView = (typeof MIS_PEDIDOS_VIEWS)[number];

export const isMisPedidosView = (view: HomeView): view is MisPedidosView =>
  (MIS_PEDIDOS_VIEWS as readonly HomeView[]).includes(view);
