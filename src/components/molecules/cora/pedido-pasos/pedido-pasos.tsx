import { toneClass } from "@/types/ui-tone";
import styles from "./pedido-pasos.module.scss";

type PedidoPasosProps = {
  pasos: string[];
  /** Índice del paso en curso; igual a `pasos.length` si ya terminó. */
  actual: number;
};

/** Avance del pedido en barras; en celular solo se lee el paso actual. */
export default function PedidoPasos({ pasos, actual }: PedidoPasosProps) {
  const visible = Math.min(actual, pasos.length - 1);

  return (
    <ol className={`${styles.pasos} ${toneClass("cora")}`}>
      {pasos.map((paso, i) => {
        const estado = i < actual ? styles.hecho : i === actual ? styles.actual : "";
        return (
          <li
            key={paso}
            className={`${styles.paso} ${estado} ${i === visible ? styles.visible : ""}`}
            aria-current={i === actual ? "step" : undefined}
          >
            <span className={styles.barra} aria-hidden="true" />
            <span className={styles.texto}>{paso}</span>
          </li>
        );
      })}
    </ol>
  );
}
