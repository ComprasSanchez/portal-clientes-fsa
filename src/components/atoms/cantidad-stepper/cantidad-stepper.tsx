import { Minus, Plus, Trash2 } from "lucide-react";
import styles from "./cantidad-stepper.module.scss";

type CantidadStepperProps = {
  /** Para lectores de pantalla. */
  producto: string;
  cantidad: number;
  onChange: (cantidad: number) => void;
  /** Con valor, en 1 el "menos" pasa a ser un tacho que lo quita. */
  onQuitar?: () => void;
};

/** Envases de un producto: menos, cantidad y más. */
export default function CantidadStepper({
  producto,
  cantidad,
  onChange,
  onQuitar,
}: CantidadStepperProps) {
  const quita = cantidad <= 1 && onQuitar;

  return (
    <div className={styles.cantidad} role="group" aria-label={`Envases de ${producto}`}>
      <button
        type="button"
        aria-label={quita ? `Quitar ${producto}` : `Un envase menos de ${producto}`}
        disabled={cantidad <= 1 && !onQuitar}
        onClick={() => (quita ? quita() : onChange(cantidad - 1))}
      >
        {quita ? <Trash2 size={16} aria-hidden="true" /> : <Minus size={16} aria-hidden="true" />}
      </button>
      <span aria-live="polite">{cantidad}</span>
      <button
        type="button"
        aria-label={`Un envase más de ${producto}`}
        onClick={() => onChange(cantidad + 1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
