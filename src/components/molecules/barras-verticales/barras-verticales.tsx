import styles from "./barras-verticales.module.scss";

export type BarraVertical = {
  etiqueta: string;
  /** Define el alto, relativo al mayor de la lista. */
  valor: number;
  /** Lo que se lee arriba de la barra (ya formateado). */
  texto: string;
  color: string;
  /** Barra destacada (ej. "el mejor"): con muchas barras, solo estas muestran su valor. */
  nota?: string;
  /** Renglones del globo que aparece al pasar el mouse (o al enfocar la barra). */
  detalle?: string[];
};

type BarrasVerticalesProps = {
  items: BarraVertical[];
  ariaLabel: string;
  titulo?: string;
};

// Con más barras que esto, no entran todos los textos: van solo los de las destacadas.
const MAX_VALORES = 7;
const MAX_ETIQUETAS = 12;

/** Barras verticales con el valor arriba y la etiqueta abajo; la mayor ocupa todo el alto. */
export default function BarrasVerticales({ items, ariaLabel, titulo }: BarrasVerticalesProps) {
  const maximo = Math.max(...items.map((item) => item.valor), 0);
  const conValores = items.length <= MAX_VALORES;
  const conEtiquetas = items.length <= MAX_ETIQUETAS;
  return (
    <div className={styles.grafico}>
      {titulo ? <p className={styles.titulo}>{titulo}</p> : null}
      <ul className={styles.barras} aria-label={titulo ?? ariaLabel}>
        {items.map((item, index) => (
          <li
            key={item.etiqueta}
            className={`${styles.columna} ${item.detalle ? styles.conDetalle : ""}`}
            tabIndex={item.detalle ? 0 : undefined}
            aria-label={[`${item.etiqueta}: ${item.texto}`, item.nota, ...(item.detalle ?? [])]
              .filter(Boolean)
              .join(". ")}
          >
            <span className={`${styles.valor} ${conValores || item.nota ? "" : styles.oculto}`}>
              {item.texto}
            </span>
            <span className={styles.pista} aria-hidden="true">
              <span
                className={styles.barra}
                style={{
                  height: `${maximo > 0 ? (Math.max(item.valor, 0) / maximo) * 100 : 0}%`,
                  background: item.color,
                }}
              />
            </span>
            <span className={`${styles.etiqueta} ${conEtiquetas || item.nota ? "" : styles.oculto}`}>
              {item.etiqueta}
            </span>
            {item.detalle ? (
              <span
                className={`${styles.globo} ${
                  // En los bordes se alinea hacia adentro para no salirse de la tarjeta.
                  index < items.length / 3 ? styles.globoIzquierda : index >= (items.length * 2) / 3 ? styles.globoDerecha : ""
                }`}
                aria-hidden="true"
              >
                {item.detalle.map((renglon, renglonIndex) => (
                  <span key={renglon} className={renglonIndex === 0 ? styles.globoTitulo : undefined}>
                    {renglon}
                  </span>
                ))}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
