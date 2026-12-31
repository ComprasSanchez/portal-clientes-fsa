import { CircleCheck } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import styles from "./cora-pedido-listo.module.scss";

type CoraPedidoListoProps = {
  texto: string;
  /** No se pudo subir la receta (el pedido sí se hizo). */
  recetaFallo: boolean;
  onSeguir?: () => void;
  onInicio: () => void;
};

/** Pedido hecho: cuándo le escriben y a dónde seguir. */
export default function CoraPedidoListo({
  texto,
  recetaFallo,
  onSeguir,
  onInicio,
}: CoraPedidoListoProps) {
  return (
    <Card tone="cora" padding="lg">
      <div className={styles.contenido} role="status">
        <CircleCheck size={48} className={styles.icono} aria-hidden="true" />
        <h1 className={styles.titulo}>¡Listo, recibí tu pedido!</h1>
        <p className={styles.texto}>{texto}</p>
        {recetaFallo ? (
          <Alert color="warning">
            No pudimos subir tu receta, pero tu pedido quedó hecho. Podés subirla desde Mis pedidos.
          </Alert>
        ) : null}
        <div className={styles.botones}>
          {onSeguir ? (
            <PortalButton tone="cora" onClick={onSeguir}>
              Seguir mi pedido
            </PortalButton>
          ) : null}
          <PortalButton tone="cora" variant="secondary" onClick={onInicio}>
            Volver al inicio
          </PortalButton>
        </div>
      </div>
    </Card>
  );
}
