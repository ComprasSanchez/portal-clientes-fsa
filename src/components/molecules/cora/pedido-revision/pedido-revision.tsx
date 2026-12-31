import type { ReactNode } from "react";
import { Trash2, type LucideIcon } from "lucide-react";
import styles from "./pedido-revision.module.scss";

type PedidoRevisionProps = {
  partes: {
    titulo: string;
    icono: LucideIcon;
    /** Con más de una, van separadas (ej. los productos). */
    lineas: {
      texto: string;
      detalle?: string;
      precio?: ReactNode;
      /** Con valor, muestra un tacho para sacarla. */
      onQuitar?: () => void;
    }[];
    /** Los precios se ven solo en celular: en escritorio están en el resumen del costado. */
    total?: { titulo: string; valor: string };
    onEditar: () => void;
  }[];
};

/** Lo que cargó en el pedido: un bloque por parte, con su título y "Editar". */
export default function PedidoRevision({ partes }: PedidoRevisionProps) {
  return (
    <div className={styles.partes}>
      {partes.map(({ titulo, icono: Icono, lineas, total, onEditar }) => (
        <section key={titulo} className={styles.parte} aria-label={titulo}>
          <header className={styles.encabezado}>
            <Icono size={20} className={styles.icono} aria-hidden="true" />
            <h3 className={styles.titulo}>{titulo}</h3>
            <button
              type="button"
              className={styles.editar}
              aria-label={`Editar: ${titulo}`}
              onClick={onEditar}
            >
              Editar
            </button>
          </header>
          <ul className={styles.lineas}>
            {lineas.map((linea) => (
              <li key={linea.texto} className={styles.linea}>
                <div className={styles.textos}>
                  <span>{linea.texto}</span>
                  {linea.detalle ? <span className={styles.detalle}>{linea.detalle}</span> : null}
                </div>
                {linea.precio ? <div className={styles.precio}>{linea.precio}</div> : null}
                {linea.onQuitar ? (
                  <button
                    type="button"
                    className={styles.quitar}
                    aria-label={`Quitar ${linea.texto}`}
                    onClick={linea.onQuitar}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
          {total ? (
            <p className={styles.total}>
              <span>{total.titulo}</span>
              <strong>{total.valor}</strong>
            </p>
          ) : null}
        </section>
      ))}
    </div>
  );
}
