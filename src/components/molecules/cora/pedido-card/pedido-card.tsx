import type { ReactNode } from "react";
import { Package } from "lucide-react";
import Badge from "@/components/atoms/badge/badge";
import Card from "@/components/atoms/card/card";
import styles from "./pedido-card.module.scss";

type PedidoCardProps = {
  /** "Pedido del 16/12/2026". */
  fecha: string;
  titular: string;
  /** Sin valor no se muestra la etiqueta. */
  estado?: string | null;
  cancelado?: boolean;
  productos?: string | null;
  /** Avance por pasos. */
  pasos?: ReactNode;
  /** En qué quedó la receta, o el link para subirla. */
  receta?: ReactNode;
  /** Botones al pie. */
  acciones?: ReactNode;
};

/** Pedido de CORA en curso: qué sigue, productos y avance. */
export default function PedidoCard({
  fecha,
  titular,
  estado,
  cancelado = false,
  productos,
  pasos,
  receta,
  acciones,
}: PedidoCardProps) {
  return (
    <Card tone="cora" padding="none" className={styles.card}>
      <div className={styles.encabezado}>
        <p className={styles.fecha}>{fecha}</p>
        {estado ? (
          <Badge color={cancelado ? "danger" : "warning"} size="md">
            {estado}
          </Badge>
        ) : null}
      </div>
      <h2 className={styles.titular}>{titular}</h2>
      {pasos}
      {productos ? (
        <p className={styles.productos}>
          <Package size={18} aria-hidden="true" />
          <span>{productos}</span>
        </p>
      ) : null}
      {receta}
      {acciones ? <div className={styles.acciones}>{acciones}</div> : null}
    </Card>
  );
}
