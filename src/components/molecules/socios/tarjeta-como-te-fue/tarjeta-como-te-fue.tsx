import type { ReactNode } from "react";
import Anillo from "@/components/atoms/anillo/anillo";
import Card from "@/components/atoms/card/card";
import LineasDetalle from "@/components/atoms/lineas-detalle/lineas-detalle";
import { COLOR_COMO_TE_FUE, type TarjetaComoTeFue } from "@/lib/portal-ventas-colaborador";
import styles from "./tarjeta-como-te-fue.module.scss";

type TarjetaComoTeFueProps = {
  tarjeta: TarjetaComoTeFue;
  /** Secciones debajo del valor y la dona; cada hijo es una fila (ver `filas` del slider). */
  children?: ReactNode;
};

/** Valor y variación del indicador; al costado, la dona fucsia. */
export function TarjetaComoTeFueCard({ tarjeta, children }: TarjetaComoTeFueProps) {
  const { titulo, valor, color, detalle, sinDatos, dona } = tarjeta;
  return (
    <Card title={titulo} className={`${styles.tarjeta} ${sinDatos ? styles.sinDatos : ""}`}>
      <div className={styles.cuerpo}>
        <div className={styles.datos}>
          <span className={styles.valor}>{valor}</span>
          {sinDatos ? (
            <span className={styles.nota}>Sin datos</span>
          ) : detalle ? (
            <LineasDetalle calificacion={detalle.calificacion} color={color} lineas={detalle.lineas} />
          ) : null}
        </div>
        <figure className={styles.dona} role="img" aria-label={`${titulo}: ${dona.principal} ${dona.secundario}`}>
          <Anillo porcentaje={dona.porcentaje} color={COLOR_COMO_TE_FUE}>
            <span className={styles.donaPrincipal}>{dona.principal}</span>
            <span className={styles.donaSecundario}>{dona.secundario}</span>
          </Anillo>
        </figure>
      </div>
      {children ? <div className={styles.pie}>{children}</div> : null}
    </Card>
  );
}
