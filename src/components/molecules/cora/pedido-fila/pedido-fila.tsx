import { ChevronRight } from "lucide-react";
import { toneClass } from "@/types/ui-tone";
import styles from "./pedido-fila.module.scss";

type PedidoFilaProps = {
  titulo: string;
  detalle?: string;
  /** Sin valor, la fila no se puede tocar. */
  onClick?: () => void;
};

/** Fila simple para elegir un pedido de una lista. */
export default function PedidoFila({ titulo, detalle, onClick }: PedidoFilaProps) {
  return (
    <li className={`${styles.item} ${toneClass("cora")}`}>
      <button type="button" className={styles.fila} onClick={onClick} disabled={!onClick}>
        <span className={styles.textos}>
          <span className={styles.titulo}>{titulo}</span>
          {detalle ? <span className={styles.detalle}>{detalle}</span> : null}
        </span>
        {onClick ? <ChevronRight size={18} aria-hidden="true" /> : null}
      </button>
    </li>
  );
}
