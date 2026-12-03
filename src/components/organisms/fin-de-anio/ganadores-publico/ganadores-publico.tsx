"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import PortalButton from "@/components/atoms/button/button";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import PremioSorteo from "@/components/molecules/fin-de-anio/premio-sorteo/premio-sorteo";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeErrorCalendario } from "@/lib/fin-de-anio";
import { obtenerGanadoresSorteo } from "@/lib/use-portal-calendario";
import type { CalendarioGanadoresSorteo } from "@/types/portal-calendario";
import styles from "./ganadores-publico.module.scss";

type GanadoresPublicoProps = {
  fecha: string;
};

/** Quiénes ganaron un sorteo: lo ve cualquier socio (solo nombre + inicial y final del DNI). */
export default function GanadoresPublico({ fecha }: GanadoresPublicoProps) {
  const [datos, setDatos] = useState<CalendarioGanadoresSorteo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    obtenerGanadoresSorteo(fecha).then(
      (r) => vigente && setDatos(r),
      (e) => vigente && setError(e instanceof Error ? e.message : mensajeErrorCalendario(null)),
    );
    return () => {
      vigente = false;
    };
  }, [fecha, intento]);

  const reintentar = () => {
    setError(null);
    setIntento((n) => n + 1);
  };

  if (error) {
    return (
      <EmptyState
        icon={Trophy}
        title="No pudimos traer los ganadores"
        text={error}
        variant="plain"
        action={
          <PortalButton tone="socios" variant="secondary" size="sm" onClick={reintentar}>
            Probar de nuevo
          </PortalButton>
        }
      />
    );
  }
  if (!datos) return <Skeleton className={styles.skeleton} />;

  const { participantes, ganadores } = datos;
  return (
    <section className={styles.panel} aria-label="Ganadores del sorteo">
      <PremioSorteo cantidad={datos.cantidadRegalos} nombre={datos.queSeGana} imagenUrl={datos.imagenUrl} />
      <p className={styles.resumen}>
        Participaron {participantes} {participantes === 1 ? "socio" : "socios"} · {ganadores.length}{" "}
        {ganadores.length === 1 ? "ganador" : "ganadores"}
      </p>
      <ol className={styles.lista}>
        {ganadores.map((g, i) => (
          <li key={`${g.nombre}-${g.dniFinal ?? i}`} className={styles.fila}>
            <Trophy size={16} className={styles.icono} aria-hidden />
            <span className={styles.nombre}>{g.nombre}</span>
            {g.dniFinal && <span className={styles.dni}>DNI ***{g.dniFinal}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
