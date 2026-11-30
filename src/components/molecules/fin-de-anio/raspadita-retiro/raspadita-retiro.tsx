import styles from "./raspadita-retiro.module.scss";

type RaspaditaRetiroProps = {
  /** Pasos para retirar el premio. */
  pasos: readonly string[];
  textoBoton: string;
  /** Texto cuando ya lo retiró ("✓ Premio entregado"); null = todavía no. */
  entregado: string | null;
  onEscanear: () => void;
};

/** Debajo de la raspadita ganadora: cómo retirar el premio, o que ya se entregó. */
export default function RaspaditaRetiro({ pasos, textoBoton, entregado, onEscanear }: RaspaditaRetiroProps) {
  if (entregado) return <p className={styles.entregado}>{entregado}</p>;
  return (
    <div className={styles.retiro}>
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
