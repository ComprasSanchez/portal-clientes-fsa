"use client";

import { PackageCheck } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import CoraPedidoEnCurso from "@/components/organisms/cora-pedido-en-curso/cora-pedido-en-curso";
import { PedidosCoraSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import { pedidosActivos, porCercania } from "@/lib/cora-pedidos";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { useCoraRecetas } from "@/lib/use-cora-recetas";
import { usePortalExpedienteActual } from "@/lib/use-portal-expediente-actual";
import type { NavigateHome } from "@/types/home";
import styles from "./cora-pedidos-en-curso.module.scss";

type CoraPedidosEnCursoProps = {
  /** Muestra solo los más próximos, con "Ver todos" si hay más. */
  maximo?: number;
  onNavigate: NavigateHome;
};

/** Los pedidos de CORA en curso, para el Inicio y para "Mis pedidos". */
export default function CoraPedidosEnCurso({ maximo, onNavigate }: CoraPedidosEnCursoProps) {
  const { items, isLoading, error } = usePortalExpedientesContext();
  const { expedienteData } = usePortalExpedienteActual({ enabled: true });
  const recetas = useCoraRecetas();
  const activos = pedidosActivos(items);
  const visibles = maximo ? porCercania(activos).slice(0, maximo) : activos;

  if (isLoading) return <PedidosCoraSkeleton variant="cora" />;

  if (error) {
    return (
      <Alert color="warning">
        {error.includes("Valida tu cuenta")
          ? error
          : "No pudimos cargar tus pedidos. Probá de nuevo en unos minutos."}
      </Alert>
    );
  }

  if (activos.length === 0) {
    return (
      <EmptyState
        tone="cora"
        icon={PackageCheck}
        title="No tenés pedidos en curso"
        text="Cuando hagas un pedido, acá vas a poder seguirlo paso a paso."
        action={
          <PortalButton tone="cora" size="sm" onClick={() => onNavigate("crear-pedido")}>
            Hacer un pedido
          </PortalButton>
        }
      />
    );
  }

  return (
    <div className={`${styles.grilla} ${activos.length > 1 ? styles.varios : ""}`}>
      {visibles.map((expediente) => (
        <CoraPedidoEnCurso
          key={expediente.expedienteId}
          expediente={expediente}
          detalle={
            expedienteData?.expedienteId === expediente.expedienteId ? expedienteData.detalle : null
          }
          receta={recetas.recetaDe(expediente.expedienteId)}
          onUploadReceta={recetas.subir}
          onNavigate={onNavigate}
        />
      ))}
      {visibles.length < activos.length ? (
        <div className={styles.verTodos}>
          <PortalButton
            tone="cora"
            size="sm"
            variant="secondary"
            onClick={() => onNavigate("mi-historial")}
          >
            {`Ver todos (${activos.length})`}
          </PortalButton>
        </div>
      ) : null}
    </div>
  );
}
