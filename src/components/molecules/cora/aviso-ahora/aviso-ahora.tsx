import styles from "./aviso-ahora.module.scss";

type AvisoAhoraProps = {
  /** "AHORA". */
  etiqueta?: string;
  titulo: string;
  detalle?: string | null;
};

/** Recuadro con lo que está pasando ahora con el pedido. */
export default function AvisoAhora({ etiqueta, titulo, detalle }: AvisoAhoraProps) {
  return (
    <div className={styles.aviso}>
      {etiqueta ? <p className={styles.etiqueta}>{etiqueta}</p> : null}
      <p className={styles.titulo}>{titulo}</p>
      {detalle ? <p className={styles.detalle}>{detalle}</p> : null}
    </div>
  );
}
