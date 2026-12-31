import type { PortalReceta } from "@/types/portal-recetas";

export type EstadoRecetaPedido = "recibida" | "revisando" | "aprobada" | "rechazada";

/** La receta más nueva de cada pedido (la lista ya viene de la más nueva a la más vieja). */
export const ultimaRecetaPorPedido = (recetas: PortalReceta[]) => {
  const porPedido = new Map<string, PortalReceta>();
  for (const receta of recetas) {
    const actual = porPedido.get(receta.expedienteId);
    if (!actual || receta.createdAt > actual.createdAt) {
      porPedido.set(receta.expedienteId, receta);
    }
  }
  return porPedido;
};

/** Sin revisar: "La estoy revisando" si el pedido del mes ya está en gestión; si no, "Recibida". */
export const estadoRecetaPedido = (
  receta: PortalReceta,
  estadoCiclo?: string | null,
): EstadoRecetaPedido => {
  const estado = receta.estado.toUpperCase();
  if (estado === "APROBADA") return "aprobada";
  if (estado === "RECHAZADA") return "rechazada";
  return estadoCiclo?.toUpperCase() === "EN_GESTION" ? "revisando" : "recibida";
};
