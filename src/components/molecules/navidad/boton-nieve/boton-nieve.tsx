import { Snowflake } from "lucide-react";
import styles from "./boton-nieve.module.scss";

type BotonNieveProps = {
  apagada: boolean;
  onAlternar: () => void;
  /** La página tiene el menú lateral: en escritorio se corre a su derecha. */
  conMenu?: boolean;
};

/** Botón flotante para apagar o prender la nieve. */
export default function BotonNieve({ apagada, onAlternar, conMenu = false }: BotonNieveProps) {
  const texto = apagada ? "Prender la nieve" : "Apagar la nieve";
  return (
    <button
      type="button"
      className={`${styles.boton} ${apagada ? styles.apagada : ""} ${conMenu ? styles.conMenu : ""}`}
      onClick={onAlternar}
      aria-pressed={!apagada}
      aria-label={texto}
      title={texto}
    >
      <Snowflake size={18} aria-hidden />
    </button>
  );
}
