import styles from "./grupo-pago.module.scss";

type GrupoPagoProps = {
  /** "Podés pagarlos ahora" o "Los coordinamos con vos". */
  titulo: string;
  productos: string[];
  pie: string;
};

/** Productos del mes que se pagan online, o los que coordina el equipo. */
export default function GrupoPago({ titulo, productos, pie }: GrupoPagoProps) {
  return (
    <div className={styles.grupo}>
      <p className={styles.titulo}>{titulo}</p>
      <ul>
        {productos.map((nombre, i) => (
          <li key={`${i}:${nombre}`}>{nombre}</li>
        ))}
      </ul>
      <p className={styles.pie}>{pie}</p>
    </div>
  );
}
