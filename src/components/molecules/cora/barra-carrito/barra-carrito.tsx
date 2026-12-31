import { ChevronRight, ShoppingCart } from "lucide-react";
import styles from "./barra-carrito.module.scss";

type BarraCarritoProps = {
  productos: number;
  /** "$ 45.000" o "Parcial: $ 45.000"; sin valor no se muestra. */
  total?: string;
  onVer: () => void;
};

/** Carrito pegado abajo en celular; en escritorio está el resumen del costado. */
export default function BarraCarrito({ productos, total, onVer }: BarraCarritoProps) {
  return (
    <button type="button" className={styles.barra} onClick={onVer}>
      <ShoppingCart size={22} aria-hidden="true" />
      <span className={styles.textos} aria-live="polite">
        <span>{productos === 1 ? "1 producto" : `${productos} productos`}</span>
        {total ? <strong>{total}</strong> : null}
      </span>
      <span className={styles.ver}>
        Ver pedido
        <ChevronRight size={18} aria-hidden="true" />
      </span>
    </button>
  );
}
