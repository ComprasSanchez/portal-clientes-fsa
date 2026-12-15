import { Pencil } from "lucide-react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./productos-resumen.module.scss";

type ProductosResumenProps = {
  items: Array<{
    id: string;
    nombre: string;
    cantidad: number;
    periodoDias: number;
  }>;
  onEdit: () => void;
  tone?: UiTone;
};

const unidadesLabel = (cantidad: number) =>
  cantidad === 1 ? "1 unidad" : `${cantidad} unidades`;

/** Resumen compacto de los productos elegidos con su frecuencia y un link para editarlos. */
export default function ProductosResumen({
  items,
  onEdit,
  tone = "cora",
}: ProductosResumenProps) {
  return (
    <div className={`${styles.resumen} ${toneClass(tone)}`}>
      <div className={styles.encabezado}>
        <p className={styles.titulo}>
          {items.length === 1 ? "1 producto" : `${items.length} productos`}
        </p>
        <button type="button" onClick={onEdit} className={styles.editar}>
          <Pencil size={14} aria-hidden />
          Editar
        </button>
      </div>
      <ul className={styles.lista}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <p className={styles.nombre}>{item.nombre}</p>
            <p className={styles.detalle}>
              {unidadesLabel(item.cantidad)} · cada {item.periodoDias} días
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
