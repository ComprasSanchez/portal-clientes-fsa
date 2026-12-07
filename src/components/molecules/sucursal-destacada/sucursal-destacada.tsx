import { MapPin } from "lucide-react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./sucursal-destacada.module.scss";

type SucursalDestacadaProps = {
  /** Texto chico arriba del nombre ("Retiralo en"). */
  etiqueta: string;
  nombre: string;
  direccion?: string | null;
  tone?: UiTone;
};

/** Recuadro con una sucursal bien visible: dónde retirar o qué sucursal se está eligiendo. */
export default function SucursalDestacada({ etiqueta, nombre, direccion, tone = "socios" }: SucursalDestacadaProps) {
  return (
    <div className={`${styles.recuadro} ${toneClass(tone)}`}>
      <MapPin size={22} className={styles.icono} aria-hidden />
      <div className={styles.datos}>
        <span className={styles.etiqueta}>{etiqueta}</span>
        <strong className={styles.nombre}>{nombre}</strong>
        {direccion && <span className={styles.direccion}>{direccion}</span>}
      </div>
    </div>
  );
}
