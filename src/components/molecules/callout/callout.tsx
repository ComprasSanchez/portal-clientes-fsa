import type { ReactNode } from "react";
import Alert, { type AlertColor } from "@/components/atoms/alert/alert";
import styles from "./callout.module.scss";

type CalloutProps = {
  /** Va arriba, chico y en mayúsculas (ej. "Para mejorar"). */
  titulo: string;
  icon?: ReactNode;
  color?: AlertColor;
  children: ReactNode;
};

/** Caja informativa con título: consejos, próximos pasos, aclaraciones. */
export default function Callout({ titulo, icon, color = "info", children }: CalloutProps) {
  return (
    <Alert color={color} icon={icon}>
      <p className={styles.titulo}>{titulo}</p>
      <div className={styles.cuerpo}>{children}</div>
    </Alert>
  );
}
