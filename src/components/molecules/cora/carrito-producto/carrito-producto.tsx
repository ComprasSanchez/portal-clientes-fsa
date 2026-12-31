import type { ReactNode } from "react";
import CantidadStepper from "@/components/atoms/cantidad-stepper/cantidad-stepper";
import PriceTag from "@/components/atoms/price-tag/price-tag";
import styles from "./carrito-producto.module.scss";

type CarritoProductoProps = {
  nombre: string;
  laboratorio: string;
  cantidad: number;
  precio?: number | null;
  precioBase?: number | null;
  descuentoPct?: number;
  onCantidad: (cantidad: number) => void;
  onQuitar: () => void;
  /** Cada cuánto lo necesita. */
  children: ReactNode;
};

/** Un producto dentro del carrito. */
export default function CarritoProducto({
  nombre,
  laboratorio,
  cantidad,
  precio,
  precioBase,
  descuentoPct,
  onCantidad,
  onQuitar,
  children,
}: CarritoProductoProps) {
  return (
    <li className={styles.producto}>
      <div className={styles.fila}>
        <div className={styles.textos}>
          <p className={styles.nombre}>{nombre}</p>
          {laboratorio ? <p className={styles.laboratorio}>{laboratorio}</p> : null}
        </div>
        <PriceTag
          precio={precio}
          precioBase={precioBase}
          descuentoPct={descuentoPct}
          cantidad={cantidad}
          align="end"
          showBadge={false}
          tone="cora"
        />
      </div>
      <div className={styles.fila}>
        {children}
        <CantidadStepper
          producto={nombre}
          cantidad={cantidad}
          onChange={onCantidad}
          onQuitar={onQuitar}
        />
      </div>
    </li>
  );
}
