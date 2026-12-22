"use client";

import { useEffect, useState, type ReactNode } from "react";
import PortalButton from "@/components/atoms/button/button";
import FotoDescuento from "@/components/molecules/fin-de-anio/foto-descuento/foto-descuento";
import Nieve from "@/components/molecules/fin-de-anio/nieve/nieve";
import ReveladoFichas from "@/components/molecules/fin-de-anio/revelado-fichas/revelado-fichas";
import ReveladoPuertas from "@/components/molecules/fin-de-anio/revelado-puertas/revelado-puertas";
import { fechaLegible, type CalendarioDia as Dia, type CalendarioTextos } from "@/lib/fin-de-anio";
import styles from "./calendario-revelado.module.scss";

const DURACION_CIERRE_MS = 300;

type CalendarioReveladoProps = {
  dia: Dia;
  textos: CalendarioTextos;
  /** Primera vez: puertas, fichas que caen y textos escalonados. Si ya la abrió, va directo. */
  animado: boolean;
  esHoy: boolean;
  /** Algo más debajo del texto (ej. las preguntas de la trivia o la raspadita). */
  extra?: ReactNode;
  /** Lo de abajo va en un recuadro punteado (raspadita). */
  extraEnMarco?: boolean;
  /** Menos aire y fichas chicas, para que entre sin scroll (raspadita ganada). */
  compacto?: boolean;
  onCerrar: () => void;
  onVerBases: () => void;
};

/** La sorpresa del día a pantalla completa (en la compu, tarjeta centrada). */
export default function CalendarioRevelado({
  dia,
  textos,
  animado,
  esHoy,
  extra,
  extraEnMarco = false,
  compacto = false,
  onCerrar,
  onVerBases,
}: CalendarioReveladoProps) {
  const [cerrando, setCerrando] = useState(false);
  const sorpresa = textos.kicker ?? (esHoy ? "Tu sorpresa de hoy" : `Tu sorpresa del ${fechaLegible(dia.dia)}`);

  useEffect(() => {
    if (!cerrando) return;
    const id = window.setTimeout(onCerrar, DURACION_CIERRE_MS);
    return () => window.clearTimeout(id);
  }, [cerrando, onCerrar]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCerrando(true);
    };
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div
      className={`${styles.overlay} ${cerrando ? styles.cerrando : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Sorpresa del ${fechaLegible(dia.dia)}`}
    >
      <div className={`${styles.tarjeta} ${styles[dia.color]} ${animado ? styles.animado : ""} ${compacto ? styles.compacto : ""}`}>
        <Nieve />

        <div className={styles.contenido}>
          <ReveladoFichas dia={dia.dia} animado={animado} chicas={compacto} />
          <p className={styles.kicker}>{animado ? sorpresa : `Ya abriste esta casilla · ${sorpresa}`}</p>
          <h2 className={styles.titulo}>{textos.titulo}</h2>
          {textos.detalle && <p className={styles.detalle}>{textos.detalle}</p>}
          {textos.fotoUrl && (
            <div className={styles.foto}>
              <FotoDescuento key={textos.fotoUrl} url={textos.fotoUrl} alt={textos.titulo} />
            </div>
          )}
          {textos.recuadro && (
            <div className={styles.recuadro}>
              <span>{textos.recuadro.etiqueta}</span>
              {textos.recuadro.destacado && <strong className={styles.destacado}>{textos.recuadro.destacado}</strong>}
              <b>{textos.recuadro.valor}</b>
            </div>
          )}
          {extra && <div className={`${styles.extra} ${extraEnMarco ? styles.marco : ""}`}>{extra}</div>}

          <div className={styles.acciones}>
            <PortalButton variant="claro" onClick={() => setCerrando(true)}>
              ‹ Regresar al calendario
            </PortalButton>
            <button type="button" className={styles.bases} onClick={onVerBases}>
              Bases y condiciones
            </button>
          </div>
        </div>

        {animado && <ReveladoPuertas color={dia.color} />}
      </div>
    </div>
  );
}
