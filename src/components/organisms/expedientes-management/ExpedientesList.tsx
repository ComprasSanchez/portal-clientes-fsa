"use client";

import { CircleAlert, ClipboardList } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import Badge from "@/components/atoms/badge/badge";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import RecetaPedido from "@/components/molecules/cora/receta-pedido/receta-pedido";
import { RecetaUploader } from "@/components/molecules/receta-uploader/receta-uploader";
import { estadoRecetaPedido } from "@/lib/cora-recetas";
import type { PortalReceta } from "@/types/portal-recetas";
import { formatPortalProfileDate } from "@/lib/portal-profile";
import type { PortalExpedienteItem } from "@/types/portal-expedientes";
import { formatExpedienteLabel } from "../../../helpers/expedientes-management.helpers";
import { PedidosCoraSkeleton } from "@/components/organisms/loading/ViewSkeletons";

interface ExpedientesListProps {
  expedientes: PortalExpedienteItem[];
  activeExpedienteId: string | null;
  selectedForEditId: string | null;
  onSelect: (item: PortalExpedienteItem) => void;
  isLoading?: boolean;
  error?: string | null;
  /** Última receta de cada pedido; sin valor no se muestra nada de recetas. */
  recetasPorPedido?: Map<string, PortalReceta> | null;
  onUploadReceta?: (expedienteId: string, file: File) => Promise<void>;
}

export function ExpedientesList({
  expedientes,
  activeExpedienteId,
  selectedForEditId,
  onSelect,
  isLoading,
  error,
  recetasPorPedido,
  onUploadReceta,
}: ExpedientesListProps) {
  const visibleExpedientes = expedientes.filter(
    (item) => item.estado?.toUpperCase() !== "CANCELADO",
  );

  return (
    <article>
      {isLoading && visibleExpedientes.length === 0 ? (
        <PedidosCoraSkeleton />
      ) : error && visibleExpedientes.length === 0 ? (
        <Alert icon={<CircleAlert size={18} />}>
          No pudimos cargar tus pedidos. {error}
        </Alert>
      ) : visibleExpedientes.length === 0 ? (
        <EmptyState
          variant="plain"
          tone="cora"
          icon={ClipboardList}
          text="Todavía no hay pedidos para mostrar."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleExpedientes.map((expedienteItem) => {
            const isActive = expedienteItem.expedienteId === activeExpedienteId;
            const isSelectedForEdit = expedienteItem.expedienteId === selectedForEditId;
            const receta = recetasPorPedido?.get(expedienteItem.expedienteId) ?? null;
            const recetaEstado = receta
              ? estadoRecetaPedido(receta, expedienteItem.cicloActual?.estado)
              : null;
            const puedeSubirReceta =
              Boolean(recetasPorPedido && onUploadReceta) &&
              expedienteItem.estado?.toUpperCase() !== "CERRADO" &&
              (!receta || recetaEstado === "rechazada");
            const subirReceta = (file: File) =>
              onUploadReceta
                ? onUploadReceta(expedienteItem.expedienteId, file)
                : Promise.resolve();

            return (
              <article
                key={expedienteItem.expedienteId}
                className={`flex flex-col rounded-2xl border shadow-sm transition ${
                  isSelectedForEdit
                    ? "border-(--tone-primary) bg-white ring-1 ring-(--tone-primary)"
                    : isActive
                      ? "border-(--tone-primary) bg-(--tone-soft) hover:border-(--tone-primary-hover)"
                      : "border-(--tone-border) bg-white hover:border-(--tone-border-hover)"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(expedienteItem)}
                  className="w-full rounded-2xl px-4 py-4 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="cora-card-subtitle text-(--tone-text)">
                        {expedienteItem.titulo ?? formatExpedienteLabel(expedienteItem.expedienteId)}
                      </p>
                      {/* <p className="mt-1 text-xs uppercase tracking-[0.18em] text-(--tone-primary)">
                        {expedienteItem.estado}
                      </p> */}
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      {isActive ? (
                        <Badge color="solid" tone="cora">
                          Activo
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  <dl className="mt-4 space-y-2 text-sm text-(--tone-muted)">
                    <div className="flex items-center justify-between gap-3">
                      <dt>Inicio</dt>
                      <dd className="text-right text-(--tone-text)">
                        {formatPortalProfileDate(expedienteItem.openedAt ?? null)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt>Próximo contacto</dt>
                      <dd className="text-right text-(--tone-text)">
                        {formatPortalProfileDate(expedienteItem.nextActionAt ?? null)}
                      </dd>
                    </div>
                  </dl>
                </button>

                {receta && recetaEstado ? (
                  <div className="mx-4 mb-4 border-t border-(--tone-border) pt-3">
                    <RecetaPedido receta={receta} estado={recetaEstado}>
                      {puedeSubirReceta ? (
                        <RecetaUploader
                          variant="link"
                          triggerLabel="Subir otra receta"
                          onUpload={subirReceta}
                        />
                      ) : null}
                    </RecetaPedido>
                  </div>
                ) : puedeSubirReceta ? (
                  <div className="mx-4 mb-3 border-t border-(--tone-border) pt-2">
                    <RecetaUploader variant="link" onUpload={subirReceta} />
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </article>
  );
}
