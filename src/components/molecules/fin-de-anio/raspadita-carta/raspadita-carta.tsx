import type { CartaRaspadita } from "@/lib/fin-de-anio";
import { instrumentSerif, jost } from "@/lib/fuentes-navidad";
import styles from "./raspadita-carta.module.scss";

/** Cara de la raspadita: dibujo + textos, con guarda roja si ganó y teal si no. */
export default function RaspaditaCarta({ gano, imagen, etiqueta, titulo, detalle }: CartaRaspadita) {
  return (
    <div className={`${styles.carta} ${gano ? "" : styles.perdio}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- dibujo chico y fijo, ya optimizado */}
      <img src={imagen} alt="" className={styles.dibujo} />
      <div className={styles.textos}>
        <small className={jost.className}>{etiqueta}</small>
        <b className={instrumentSerif.className}>{titulo}</b>
        <span className={jost.className}>{detalle}</span>
      </div>
    </div>
  );
}
