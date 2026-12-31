import type { ReactNode } from "react";
import { Minus, Pill, Plus } from "lucide-react";
import styles from "./producto-mes.module.scss";

type ProductoMesProps = {
  nombre: string;
  /** Laboratorio o "Ya pagado". */
  detalle?: string | null;
  precio?: ReactNode;
  cantidad: number;
  /** Sin valor, solo se muestra la cantidad. */
  onCantidad?: (cantidad: number) => void;
  onQuitar?: () => void;
};

/** Un producto del pedido del mes, con su cantidad de envases. */
export default function ProductoMes({
  nombre,
  detalle,
  precio,
  cantidad,
  onCantidad,
  onQuitar,
}: ProductoMesProps) {
  return (
    <li className={styles.producto}>
      <span className={styles.icono}>
        <Pill size={20} aria-hidden="true" />
      </span>
      <div className={styles.textos}>
        <p className={styles.nombre}>{nombre}</p>
        {detalle ? <p className={styles.detalle}>{detalle}</p> : null}
        {precio}
      </div>
      <div className={styles.acciones}>
        {onCantidad ? (
          <div className={styles.cantidad} role="group" aria-label={`Envases de ${nombre}`}>
            <button
              type="button"
              aria-label={`Un envase menos de ${nombre}`}
              disabled={cantidad <= 1}
              onClick={() => onCantidad(cantidad - 1)}
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span aria-live="polite">{cantidad}</span>
            <button
              type="button"
              aria-label={`Un envase más de ${nombre}`}
              onClick={() => onCantidad(cantidad + 1)}
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <p className={styles.detalle}>{cantidad === 1 ? "1 envase" : `${cantidad} envases`}</p>
        )}
        {onQuitar ? (
          <button
            type="button"
            className={styles.quitar}
            aria-label={`Quitar ${nombre}`}
            onClick={onQuitar}
          >
            Quitar
          </button>
        ) : null}
      </div>
    </li>
  );
}
