import type { ReactNode } from "react";
import styles from "./raspadita-retiro.module.scss";

type RaspaditaRetiroProps = {
  /** Pasos para retirar el premio. */
  pasos: readonly string[];
  textoBoton: string;
  /** En lugar de los pasos (ya entregado o vencido); null = todavía se puede retirar. */
  aviso: { titulo: string; detalle?: string } | null;
  onEscanear: () => void;
  /** Arriba de los pasos: dónde se retira, bien visible. */
  sucursal?: ReactNode;
};

/** Debajo de la raspadita ganadora: cómo retirar el premio, o que ya se entregó o venció. */
export default function RaspaditaRetiro({ pasos, textoBoton, aviso, onEscanear, sucursal }: RaspaditaRetiroProps) {
  if (aviso) {
    return (
      <div className={styles.aviso}>
        <b>{aviso.titulo}</b>
        {aviso.detalle && <span>{aviso.detalle}</span>}
      </div>
    );
  }
  return (
    <div className={styles.retiro}>
      {sucursal && <div className={styles.sucursal}>{sucursal}</div>}
      <ol className={styles.pasos}>
        {pasos.map((paso) => (
          <li key={paso}>{paso}</li>
        ))}
      </ol>
      <button type="button" className={styles.boton} onClick={onEscanear}>
        {textoBoton}
      </button>
    </div>
  );
}
