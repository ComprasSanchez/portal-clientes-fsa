import styles from "./pedido-revision.module.scss";

type PedidoRevisionProps = {
  filas: { titulo: string; lineas: string[]; onEditar: () => void }[];
};

/** Lo que cargó en el pedido, con "Editar" en cada parte. */
export default function PedidoRevision({ filas }: PedidoRevisionProps) {
  return (
    <dl>
      {filas.map((fila) => (
        <div key={fila.titulo} className={styles.fila}>
          <div className={styles.textos}>
            <dt className={styles.titulo}>{fila.titulo}</dt>
            {fila.lineas.map((linea) => (
              <dd key={linea} className={styles.valor}>
                {linea}
              </dd>
            ))}
          </div>
          <button
            type="button"
            className={styles.editar}
            aria-label={`Editar: ${fila.titulo}`}
            onClick={fila.onEditar}
          >
            Editar
          </button>
        </div>
      ))}
    </dl>
  );
}
