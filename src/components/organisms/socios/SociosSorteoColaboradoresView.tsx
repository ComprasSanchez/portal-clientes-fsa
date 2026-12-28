"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import RaspaditaSorteo from "@/components/molecules/socios/raspadita-sorteo/raspadita-sorteo";
import { jost } from "@/lib/fuentes-navidad";
import { figtree } from "@/lib/fuentes-sorteo";
import { mensajeErrorRaspadita, SORTEO_COLABORADORES, textoSeHabilita } from "@/lib/raspadita-colaboradores";
import type { MiRaspadita } from "@/types/portal-raspadita";
import styles from "./SociosSorteoColaboradoresView.module.scss";

type SociosSorteoColaboradoresViewProps = {
  raspadita: MiRaspadita;
  onRaspar: () => Promise<MiRaspadita>;
};

// Nombres largos: letra más chica para que entren en la tarjeta.
const tamanoPremio = (nombre: string) =>
  nombre.length > 44 ? styles.chico : nombre.length > 18 ? styles.mediano : "";

/** "Sorteo fin de año": la raspadita de los colaboradores, con el diseño de Marketing. */
export function SociosSorteoColaboradoresView({ raspadita, onRaspar }: SociosSorteoColaboradoresViewProps) {
  // Ya había raspado cuando abrió la sección: se muestra destapada de entrada.
  const [yaRaspada] = useState(raspadita.estado === "RASPADA");
  const [terminada, setTerminada] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Si falla, se arma la tarjeta de nuevo.
  const [intento, setIntento] = useState(0);
  const { estado, premio } = raspadita;
  const destapada = yaRaspada || terminada;
  const cerrada = estado === "CERRADA";

  const empezar = async () => {
    setError(null);
    try {
      await onRaspar();
    } catch (e) {
      setError(e instanceof Error ? e.message : mensajeErrorRaspadita(null));
      setTerminada(false);
      setIntento((n) => n + 1);
    }
  };

  const aviso =
    cerrada
      ? SORTEO_COLABORADORES.cerrado
      : destapada && premio
        ? premio.entregado
          ? SORTEO_COLABORADORES.entregado
          : SORTEO_COLABORADORES.entrega
        : null;

  return (
    <div className={styles.marco}>
      <section className={`${styles.panel} ${jost.className}`}>
        {/* eslint-disable @next/next/no-img-element -- piezas del diseño, ya optimizadas */}
        <img
          className={styles.logo}
          src="/sorteo-fin-de-anio/logo.webp"
          width={1000}
          height={307}
          alt="Nos mueve encontrarnos. Jugá, ganá"
        />
        <h1 className={styles.titulo}>
          <img className={styles.sorteo} src="/sorteo-fin-de-anio/sorteo.webp" alt="Sorteo" />
          <img className={styles.finDeAnio} src="/sorteo-fin-de-anio/findeano.webp" alt="fin de año" />
        </h1>
        <img
          className={styles.manifestaste}
          src="/sorteo-fin-de-anio/manifestaste.webp"
          width={1000}
          height={91}
          alt="¿Ya lo manifestaste?"
        />
        <p className={styles.bajada}>{SORTEO_COLABORADORES.bajada}</p>

        <div className={styles.zona}>
          <RaspaditaSorteo
            key={intento}
            destapada={yaRaspada}
            bloqueada={estado === "PROXIMA" || cerrada}
            tapa={
              estado === "PROXIMA" && (
                <>
                  <p className={`${styles.proximamente} ${figtree.className}`}>{SORTEO_COLABORADORES.proximamente}</p>
                  <p className={`${styles.numero} ${figtree.className}`}>{textoSeHabilita(raspadita.desde)}</p>
                </>
              )
            }
            onEmpezar={() => void empezar()}
            onTerminar={() => setTerminada(true)}
          >
            {premio ? (
              <>
                <img className={styles.ganaste} src="/sorteo-fin-de-anio/ganaste.webp" width={900} height={141} alt="¡Ganaste!" />
                <p className={`${styles.premio} ${tamanoPremio(premio.nombre)} ${figtree.className}`}>{premio.nombre}</p>
                {premio.numero != null && (
                  <p className={`${styles.numero} ${figtree.className}`}>Premio N° {premio.numero}</p>
                )}
              </>
            ) : (
              <Loader2 className="animate-spin" size={36} aria-label="Buscando tu premio" />
            )}
          </RaspaditaSorteo>
          {/* Debajo de la tarjeta, para que no se mueva al volver a raspar. */}
          {error && (
            <div className={styles.error}>
              <Alert color="warning">{error}</Alert>
            </div>
          )}
          {aviso && <p className={`${styles.aviso} ${figtree.className}`}>{aviso}</p>}
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </section>
    </div>
  );
}
