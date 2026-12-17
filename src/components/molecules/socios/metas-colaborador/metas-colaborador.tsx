import { CircleCheck, CircleX, Square } from "lucide-react";
import Card from "@/components/atoms/card/card";
import type { MetaColaborador } from "@/lib/portal-ventas-colaborador";
import styles from "./metas-colaborador.module.scss";

interface MetasColaboradorProps {
  /** Ej. "Lo esperado de vos · diciembre 2026". */
  titulo: string;
  metas: MetaColaborador[];
}

/** Lista de metas del período: cumplidas con tilde verde, pendientes con cruz roja. */
export function MetasColaborador({ titulo, metas }: MetasColaboradorProps) {
  return (
    <Card className={styles.metas}>
      <h2 className={styles.titulo}>
        <span aria-hidden="true">🎯</span> {titulo}
      </h2>
      <ul className={styles.lista}>
        {metas.map((meta) => {
          const estado = meta.deshabilitada ? null : meta.cumplida ? "Cumplido" : "Pendiente";
          const claseEstado = meta.deshabilitada ? styles.deshabilitada : meta.cumplida ? styles.cumplida : styles.pendiente;
          return (
            <li
              key={meta.id}
              className={`${styles.meta} ${claseEstado}`}
            >
              {meta.deshabilitada ? (
                <Square size={22} className={styles.icono} aria-hidden="true" />
              ) : meta.cumplida ? (
                <CircleCheck size={22} className={styles.icono} aria-hidden="true" />
              ) : (
                <CircleX size={22} className={styles.icono} aria-hidden="true" />
              )}
              <div className={styles.textos}>
                <span className={styles.texto}>{meta.texto}</span>
                <span className={styles.comparacion}>{meta.comparacion}</span>
              </div>
              {estado ? <span className={styles.estado}>{estado}</span> : null}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
