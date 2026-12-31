import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import Badge, { type BadgeColor } from "@/components/atoms/badge/badge";
import type { EstadoRecetaPedido } from "@/lib/cora-recetas";
import { formatPortalProfileDate } from "@/lib/portal-profile";
import { toneClass } from "@/types/ui-tone";
import type { PortalReceta } from "@/types/portal-recetas";
import styles from "./receta-pedido.module.scss";

const ESTADOS: Record<EstadoRecetaPedido, { badge: string; color: BadgeColor }> = {
  recibida: { badge: "Recibida", color: "primary" },
  revisando: { badge: "La estoy revisando", color: "neutral" },
  aprobada: { badge: "Aprobada", color: "success" },
  rechazada: { badge: "No la pude usar", color: "warning" },
};

type RecetaPedidoProps = {
  receta: PortalReceta;
  estado: EstadoRecetaPedido;
  /** Acción debajo, por ejemplo subir otra cuando se rechazó. */
  children?: ReactNode;
};

/** En qué quedó la última receta de un pedido de CORA. */
export default function RecetaPedido({ receta, estado, children }: RecetaPedidoProps) {
  const { badge, color } = ESTADOS[estado];

  return (
    <div className={`${styles.receta} ${toneClass("cora")}`}>
      <div className={styles.encabezado}>
        <span className={styles.titulo}>
          <FileText size={16} aria-hidden="true" />
          Receta del {formatPortalProfileDate(receta.createdAt)}
        </span>
        <Badge color={color} tone="cora">
          {badge}
        </Badge>
      </div>

      {estado === "rechazada" && receta.motivoRechazo ? (
        <p className={styles.motivo}>{receta.motivoRechazo}</p>
      ) : null}

      {receta.url ? (
        <a href={receta.url} target="_blank" rel="noopener noreferrer" className={styles.ver}>
          Ver receta
        </a>
      ) : null}

      {children}
    </div>
  );
}
