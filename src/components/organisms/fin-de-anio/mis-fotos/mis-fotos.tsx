"use client";

import { useState } from "react";
import { Camera, MapPin } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import FotoAmpliada from "@/components/molecules/fin-de-anio/foto-ampliada/foto-ampliada";
import GaleriaFotos from "@/components/molecules/fin-de-anio/galeria-fotos/galeria-fotos";
import { Skeleton } from "@/components/ui/skeleton";
import type { FotoPapaNoel } from "@/lib/fotos-papa-noel";
import { usePortalFotosPapaNoel } from "@/lib/use-portal-fotos-papa-noel";
import styles from "./mis-fotos.module.scss";

type MisFotosProps = {
  onVerTour: () => void;
};

/** "Mis fotos": las fotos con Papá Noel que el personal le subió al socio. */
export default function MisFotos({ onVerTour }: MisFotosProps) {
  const { data: fotos, loading, error, refresh } = usePortalFotosPapaNoel();
  const [abierta, setAbierta] = useState<FotoPapaNoel | null>(null);

  return (
    <div className={styles.vista}>
      <header className={styles.encabezado}>
        <h1 className={styles.titulo}>Mis fotos</h1>
        <p className={styles.bajada}>Tus fotos con Papá Noel, para ver y descargar cuando quieras.</p>
      </header>

      {loading ? (
        <div className={styles.cargando}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : error ? (
        <Card>
          <Alert color="error">{error}</Alert>
          <div className={styles.reintentar}>
            <PortalButton tone="socios" variant="secondary" size="sm" onClick={() => void refresh()}>
              Probar de nuevo
            </PortalButton>
          </div>
        </Card>
      ) : !fotos?.length ? (
        <EmptyState
          icon={Camera}
          title="Todavía no tenés fotos"
          text="Sacate una foto con Papá Noel en el tour por nuestras sucursales y aparece acá."
          variant="dashed"
          action={
            <PortalButton tone="socios" size="sm" icon={<MapPin size={18} />} onClick={onVerTour}>
              Ver el tour de Papá Noel
            </PortalButton>
          }
        />
      ) : (
        <Card>
          <GaleriaFotos fotos={fotos} onAbrir={setAbierta} />
        </Card>
      )}

      <BottomSheet open={abierta !== null} onClose={() => setAbierta(null)} title="Tu foto con Papá Noel">
        {abierta && <FotoAmpliada foto={abierta} />}
      </BottomSheet>
    </div>
  );
}
