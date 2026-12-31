"use client";

import { useMemo, useState } from "react";
import { ultimaRecetaPorPedido } from "@/lib/cora-recetas";
import { RECETA_UPLOAD_ENABLED } from "@/lib/feature-flags";
import { usePortalExpedienteActual } from "@/lib/use-portal-expediente-actual";
import { subirRecetaPedido, usePortalRecetas } from "@/lib/use-portal-recetas";
import { usePreferredPortalProfile } from "@/lib/use-preferred-portal-profile";
import type {
  PortalExpedienteItem,
  PortalExpedientesResponse,
} from "@/types/portal-expedientes";
import type { PortalPerfilResponse } from "@/types/portal-profile";
import type { HomeView } from "@/types/home";
import { EditExpedienteForm } from "./EditExpedienteForm";
import { ExpedientesList } from "./ExpedientesList";

type ExpedientesManagementViewProps = {
  perfil: PortalPerfilResponse | null;
  expedientes: PortalExpedienteItem[];
  activeExpedienteId: string | null;
  refreshExpedientes: () => Promise<PortalExpedientesResponse | null>;
  isExpedientesLoading?: boolean;
  expedientesError?: string | null;
  onNavigate: (view: HomeView) => void;
};

export function ExpedientesManagementView({
  perfil,
  expedientes,
  activeExpedienteId,
  refreshExpedientes,
  isExpedientesLoading,
  expedientesError,
  onNavigate,
}: ExpedientesManagementViewProps) {
  const {
    expediente,
    sucursalEntrega,
    isLoading: isLoadingExpedienteActual,
    error: expedienteActualError,
    isNotFound: expedienteActualNotFound,
    refresh: refreshExpedienteActual,
  } = usePortalExpedienteActual({ enabled: true });

  const {
    afiliaciones,
    domicilios,
    verifiedContacts,
    hasVerifiedContact,
    preferredVerifiedContact,
    preferredAfiliacionId,
    preferredDomicilioId,
  } = usePreferredPortalProfile(perfil);

  const recetas = usePortalRecetas({ enabled: RECETA_UPLOAD_ENABLED });
  const recetasPorPedido = useMemo(
    () => (recetas.data ? ultimaRecetaPorPedido(recetas.data) : null),
    [recetas.data],
  );

  const handleUploadReceta = async (expedienteId: string, file: File) => {
    await subirRecetaPedido(expedienteId, file);
    await recetas.refresh();
  };

  const [editExpedienteId, setEditExpedienteId] = useState<string | null>(
    activeExpedienteId,
  );
  const [hasManualSelection, setHasManualSelection] = useState(false);

  const handleSelectExpedienteForEdit = (item: PortalExpedienteItem) => {
    setHasManualSelection(true);
    setEditExpedienteId(item.expedienteId);
  };

  const editingItem =
    expedientes.find((item) => item.expedienteId === editExpedienteId) ?? null;

  return (
    <section className="space-y-6">
      {/* <EditExpedienteForm
        editingItem={editingItem}
        hasManualSelection={hasManualSelection}
        expedienteActual={{
          expediente,
          sucursalEntrega,
          isLoading: isLoadingExpedienteActual,
          error: expedienteActualError,
          isNotFound: expedienteActualNotFound,
        }}
        verifiedContacts={verifiedContacts}
        afiliaciones={afiliaciones}
        domicilios={domicilios}
        preferredVerifiedContact={preferredVerifiedContact}
        preferredAfiliacionId={preferredAfiliacionId}
        preferredDomicilioId={preferredDomicilioId}
        hasVerifiedContact={hasVerifiedContact}
        refreshExpedientes={refreshExpedientes}
        refreshExpedienteActual={refreshExpedienteActual}
      /> */}

      <ExpedientesList
        expedientes={expedientes}
        activeExpedienteId={activeExpedienteId}
        selectedForEditId={editExpedienteId}
        onSelect={handleSelectExpedienteForEdit}
        isLoading={isExpedientesLoading}
        error={expedientesError}
        recetasPorPedido={recetasPorPedido}
        onUploadReceta={handleUploadReceta}
      />
    </section>
  );
}