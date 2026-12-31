import PortalButton from "@/components/atoms/button/button";
import type { FilaAnterior } from "@/lib/cora-pedidos";
import { toneClass } from "@/types/ui-tone";
import styles from "./pedido-anterior.module.scss";

type PedidoAnteriorProps = {
  fila: FilaAnterior;
  onVerDetalle: () => void;
  onRepetir: () => void;
};

/** Un pedido de CORA que ya terminó (o varios iguales), con "Repetir" y "Ver detalle". */
export default function PedidoAnterior({ fila, onVerDetalle, onRepetir }: PedidoAnteriorProps) {
  return (
    <li className={`${styles.fila} ${toneClass("cora")}`}>
      <div className={styles.textos}>
        <p className={styles.productos}>{fila.productos}</p>
        <p className={styles.detalle}>
          {fila.detalle ? `${fila.detalle} · ` : ""}
          <span className={fila.completado ? styles.completado : ""}>{fila.estado}</span>
        </p>
      </div>
      <div className={styles.acciones}>
        {fila.repetir.length > 0 ? (
          <PortalButton tone="cora" variant="accent" size="sm" onClick={onRepetir}>
            Repetir
          </PortalButton>
        ) : null}
        <PortalButton tone="cora" variant="secondary" size="sm" onClick={onVerDetalle}>
          Ver detalle
        </PortalButton>
      </div>
    </li>
  );
}
