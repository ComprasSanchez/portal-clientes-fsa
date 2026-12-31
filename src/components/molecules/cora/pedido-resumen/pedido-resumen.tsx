import type { ReactNode } from "react";
import PriceTag from "@/components/atoms/price-tag/price-tag";
import styles from "./pedido-resumen.module.scss";

type PedidoResumenProps = {
  productos: {
    id: string;
    nombre: string;
    cantidad: number;
    precio?: number | null;
    precioBase?: number | null;
    descuentoPct?: number;
  }[];
  /** Vuelve a los productos; sin valor no se ofrece (ya está ahí). */
  onEditar?: () => void;
  /** "Recibís", "Te escribo"... */
  datos: { titulo: string; valor: string }[];
  /** Botones para seguir. */
  children: ReactNode;
};

/** "Tu pedido": lo que va eligiendo, al costado en escritorio y abajo en celular. */
export default function PedidoResumen({
  productos,
  onEditar,
  datos,
  children,
}: PedidoResumenProps) {
  return (
    <aside className={styles.resumen} aria-label="Resumen del pedido">
      <div className={styles.detalle}>
        <div className={styles.encabezado}>
          <h2 className={styles.titulo}>Tu pedido</h2>
          {onEditar ? (
            <button
              type="button"
              className={styles.editar}
              aria-label="Editar los productos"
              onClick={onEditar}
            >
              Editar
            </button>
          ) : null}
        </div>
        {productos.length > 0 ? (
          <ul className={styles.productos}>
            {productos.map((p) => (
              <li key={p.id} className={styles.producto}>
                <span className={styles.cantidad}>{p.cantidad}x</span>
                <span className={styles.nombre}>{p.nombre}</span>
                <PriceTag
                  precio={p.precio}
                  precioBase={p.precioBase}
                  descuentoPct={p.descuentoPct}
                  cantidad={p.cantidad}
                  align="end"
                  showBadge={false}
                  tone="cora"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.vacio}>Todavía no sumaste productos.</p>
        )}
        {datos.length > 0 ? (
          <dl className={styles.datos}>
            {datos.map((d) => (
              <div key={d.titulo} className={styles.dato}>
                <dt>{d.titulo}</dt>
                <dd>{d.valor}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {children}
    </aside>
  );
}
