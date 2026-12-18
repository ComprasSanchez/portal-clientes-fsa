import type { FilaRanking, FilaVosRanking } from "@/lib/portal-ranking-colaborador";
import styles from "./ranking-lista.module.scss";

type RankingListaProps = {
  filas: FilaRanking[];
  ariaLabel: string;
  /** Tu puesto cuando no estás entre las filas: va al final, separado. */
  vos?: FilaVosRanking | null;
  /** Color con el que se resalta tu fila (ej. el de tu dona); sin él, fucsia. */
  colorVos?: string;
};

/** Ranking: puesto, nombre, sucursal y ticket promedio a la izquierda; una barra con su valor por métrica a la derecha. */
export default function RankingLista({ filas, ariaLabel, vos, colorVos }: RankingListaProps) {
  return (
    <ol
      className={styles.lista}
      aria-label={ariaLabel}
      style={colorVos ? ({ "--color-vos": colorVos } as React.CSSProperties) : undefined}
    >
      {filas.map((fila) => (
        <li key={`${fila.posicion}-${fila.nombre}`} className={`${styles.fila} ${fila.esVos ? styles.vos : ""}`}>
          <span className={styles.posicion}>{fila.posicion}</span>
          <span className={styles.quien}>
            <span className={styles.nombre}>
              {fila.nombre}
              {fila.esVos ? <span className={styles.marcaVos}>Vos</span> : null}
            </span>
            <span className={styles.sucursal}>
              {fila.sucursal} - {fila.ticketPromedio}
            </span>
          </span>
          <span className={styles.barras}>
            {fila.barras.map((barra) => (
              <span
                key={barra.etiqueta}
                className={`${styles.barra} ${barra.destacada ? styles.destacada : styles.apagada}`}
                aria-label={`${barra.etiqueta}: ${barra.texto}`}
              >
                <span className={styles.pista} aria-hidden="true">
                  <span className={styles.relleno} style={{ width: `${barra.porcentaje}%`, background: barra.color }} />
                </span>
                <span className={styles.valor} aria-hidden="true">
                  {barra.texto}
                </span>
              </span>
            ))}
          </span>
        </li>
      ))}
      {vos ? (
        <li className={`${styles.fila} ${styles.vos} ${styles.vosAfuera}`} value={vos.posicion}>
          <span className={styles.posicion}>{vos.posicion}</span>
          <span className={styles.quien}>
            <span className={styles.nombre}>
              <span className={styles.marcaVos}>Vos</span>
            </span>
            {vos.detalle ? <span className={styles.sucursal}>{vos.detalle}</span> : null}
          </span>
        </li>
      ) : null}
    </ol>
  );
}
