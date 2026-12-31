/** Receta subida a un pedido de CORA (`GET /portal/me/recetas`, camelCase). */
export type PortalReceta = {
  id: string;
  expedienteId: string;
  nombreArchivo: string;
  mimeType: string;
  /** PENDIENTE | APROBADA | RECHAZADA */
  estado: string;
  motivoRechazo: string | null;
  createdAt: string;
  /** Link temporal para ver el archivo. */
  url: string | null;
};

export type PortalRecetasResponse = {
  items: PortalReceta[];
};
