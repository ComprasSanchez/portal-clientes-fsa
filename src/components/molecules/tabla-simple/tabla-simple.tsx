import type { ReactNode } from "react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./tabla-simple.module.scss";

export type ColumnaTabla = {
  titulo: string;
  /** Números a la derecha. */
  alineacion?: "izquierda" | "derecha";
};

type TablaSimpleProps = {
  columnas: ColumnaTabla[];
  filas: { id: string; celdas: ReactNode[] }[];
  /** Fila de totales al pie (opcional). */
  pie?: ReactNode[];
  ariaLabel: string;
  tone?: UiTone;
};

/** Tabla de datos con scroll horizontal en celular. */
export default function TablaSimple({ columnas, filas, pie, ariaLabel, tone = "socios" }: TablaSimpleProps) {
  const clase = (i: number) => (columnas[i]?.alineacion === "derecha" ? styles.derecha : undefined);
  return (
    <div className={`${styles.contenedor} ${toneClass(tone)}`}>
      <table className={styles.tabla} aria-label={ariaLabel}>
        <thead>
          <tr>
            {columnas.map((c, i) => (
              <th key={c.titulo} scope="col" className={clase(i)}>
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.id}>
              {f.celdas.map((celda, i) => (
                <td key={i} className={clase(i)}>
                  {celda}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {pie && (
          <tfoot>
            <tr>
              {pie.map((celda, i) => (
                <td key={i} className={clase(i)}>
                  {celda}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
