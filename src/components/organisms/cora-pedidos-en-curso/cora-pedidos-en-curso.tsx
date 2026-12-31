"use client";

import { PackageCheck } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import CoraPedidoEnCurso from "@/components/organisms/cora-pedido-en-curso/cora-pedido-en-curso";
import { PedidosCoraSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import { pedidosActivos } from "@/lib/cora-pedidos";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { useCoraRecetas } from "@/lib/use-cora-recetas";
import { usePortalExpedienteActual } from "@/lib/use-portal-expediente-actual";
import type { NavigateHome } from "@/types/home";
import styles from "./cora-pedidos-en-curso.module.scss";

/** Los pedidos de CORA en curso, para el Inicio y para "Mis pedidos". */
export default function CoraPedidosEnCurso({ onNavigate }: { onNavigate: NavigateHome }) {
  const { items, isLoading, error } = usePortalExpedientesContext();
  const { expedienteData } = usePortalExpedienteActual({ enabled: true });
  const recetas = useCoraRecetas();
  const activos = pedidosActivos(items);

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
      {activos.map((expediente) => (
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
    </div>
  );
}
