"use client";

import RecetaPedido from "@/components/molecules/cora/receta-pedido/receta-pedido";
import { RecetaUploader } from "@/components/molecules/receta-uploader/receta-uploader";
import { estadoRecetaPedido } from "@/lib/cora-recetas";
import type { PortalExpedienteItem } from "@/types/portal-expedientes";
import type { PortalReceta } from "@/types/portal-recetas";

type CoraRecetaPedidoProps = {
  expediente: PortalExpedienteItem;
  receta?: PortalReceta;
  /** Sin valor no se ofrece subir receta. */
  onUpload?: (expedienteId: string, file: File) => Promise<void>;
};

/** En qué quedó la receta de un pedido, o el link para subirla (es opcional). */
export default function CoraRecetaPedido({ expediente, receta, onUpload }: CoraRecetaPedidoProps) {
  const uploader = (triggerLabel: string) =>
    onUpload ? (
      <RecetaUploader
        variant="link"
        triggerLabel={triggerLabel}
        onUpload={(file) => onUpload(expediente.expedienteId, file)}
      />
    ) : null;

  if (!receta) return uploader("¿Tenés receta? Subila acá");

  const estado = estadoRecetaPedido(receta, expediente.cicloActual?.estado);
  return (
    <RecetaPedido receta={receta} estado={estado}>
      {estado === "rechazada" ? uploader("Subir otra receta") : null}
    </RecetaPedido>
  );
}
