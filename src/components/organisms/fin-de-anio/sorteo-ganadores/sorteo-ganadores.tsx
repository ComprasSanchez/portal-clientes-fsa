"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, Trophy, Users } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import Badge from "@/components/atoms/badge/badge";
import PortalButton from "@/components/atoms/button/button";
import Checkbox from "@/components/atoms/checkbox/checkbox";
import TextField from "@/components/atoms/text-field/text-field";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import SearchInput from "@/components/molecules/search-input/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  confirmarSorteoAdmin,
  descargarParticipantesSorteo,
  fechaNumerica,
  nombreParticipante,
  obtenerSorteoAdmin,
  textoBuscable,
  type SorteoAdmin,
} from "@/lib/calendario-admin";
import { hoyArgentina, mensajeErrorCalendario } from "@/lib/fin-de-anio";
import styles from "./sorteo-ganadores.module.scss";

type SorteoGanadoresProps = {
  fecha: string;
  /** Después de confirmar (para refrescar la grilla). */
  onConfirmado?: () => void;
};

const mensaje = (e: unknown) => (e instanceof Error ? e.message : mensajeErrorCalendario(null));
const sinTildes = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const horaApertura = (iso: string) =>
  new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Cordoba",
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

/**
 * Sorteo de un día para el personal: lista de participantes, se tildan los
 * ganadores, se pone hasta cuándo retiran y las condiciones, y se confirma.
 */
export default function SorteoGanadores({ fecha, onConfirmado }: SorteoGanadoresProps) {
  const [sorteo, setSorteo] = useState<SorteoAdmin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elegidos, setElegidos] = useState<Set<string>>(new Set());
  const [busqueda, setBusqueda] = useState("");
  const [retirarHasta, setRetirarHasta] = useState("");
  const [condiciones, setCondiciones] = useState("");
  const [errorForm, setErrorForm] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [avisosFallidos, setAvisosFallidos] = useState(0);
  const hoy = hoyArgentina();

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setSorteo(await obtenerSorteoAdmin(fecha));
    } catch (e) {
      setError(mensaje(e));
    }
  }, [fecha]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const visibles = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    const todos = sorteo?.participantes ?? [];
    return q ? todos.filter((p) => textoBuscable(p).includes(q)) : todos;
  }, [sorteo, busqueda]);

  if (error) {
    return (
      <EmptyState
        icon={Users}
        title="No pudimos traer el sorteo"
        text={error}
        action={
          <PortalButton tone="socios" variant="secondary" onClick={() => void cargar()}>
            Probar de nuevo
          </PortalButton>
        }
      />
    );
  }
  if (!sorteo) return <Skeleton className={styles.skeleton} />;

  const { participantes, cantidadRegalos } = sorteo;
  const resumen = (
    <div className={styles.encabezado}>
      <p className={styles.resumen}>
        {participantes.length} {participantes.length === 1 ? "participante" : "participantes"} · {cantidadRegalos}{" "}
        {cantidadRegalos === 1 ? "regalo" : "regalos"} · {sorteo.queSeGana ?? "regalo sorpresa"}
      </p>
      {participantes.length > 0 && (
        <button
          type="button"
          className={styles.descargar}
          onClick={() => descargarParticipantesSorteo(sorteo)}
          title="Descargar participantes en Excel"
        >
          <FileSpreadsheet size={16} aria-hidden /> Excel
        </button>
      )}
    </div>
  );
  const datosDe = (p: (typeof participantes)[number], conHora = false) =>
    [p.socio?.dni && `DNI ${p.socio.dni}`, p.socio?.telefono, p.socio?.email, conHora && `abrió el ${horaApertura(p.abiertaAt)}`]
      .filter(Boolean)
      .join(" · ");
  const buscador = (
    <SearchInput value={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre o DNI" ariaLabel="Buscar participante" />
  );

  // Ya hecho: quiénes ganaron y si retiraron.
  if (sorteo.ejecutadoAt) {
    const ganadores = participantes.filter((p) => p.ganador);
    const vencio = sorteo.retirarHasta !== null && sorteo.retirarHasta < hoy;
    return (
      <section className={styles.panel} aria-label="Ganadores del sorteo">
        {resumen}
        <Alert color="success" icon={<Trophy size={18} />}>
          Ganadores confirmados.{" "}
          {sorteo.retirarHasta ? `Retiran hasta el ${fechaNumerica(sorteo.retirarHasta)}.` : ""}
          {sorteo.condiciones ? ` ${sorteo.condiciones}` : ""}
        </Alert>
        {avisosFallidos > 0 && (
          <Alert color="warning">
            No pudimos avisarle a {avisosFallidos === 1 ? "1 ganador" : `${avisosFallidos} ganadores`} en la campanita.
            Igual ven el premio en su calendario.
          </Alert>
        )}
        <ul className={styles.lista}>
          {ganadores.map((p) => (
            <li key={p.clienteId} className={styles.fila}>
              <span className={styles.datos}>
                <strong>{nombreParticipante(p)}</strong>
                <span className={styles.detalle}>{datosDe(p)}</span>
              </span>
              {p.retiradaAt ? (
                <Badge color="success" size="sm">
                  Retirado{p.sucursalRetiro ? ` · suc. ${p.sucursalRetiro}` : ""}
                </Badge>
              ) : vencio ? (
                <Badge color="neutral" size="sm">
                  Venció
                </Badge>
              ) : (
                <Badge color="warning" size="sm">
                  Sin retirar
                </Badge>
              )}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (!sorteo.sePuedeSortear) {
    return (
      <section className={styles.panel} aria-label="Sorteo">
        {resumen}
        <Alert color="info" icon={<Users size={18} />}>
          Los ganadores se eligen cuando termina el día. Hasta ahora participan {participantes.length}.
        </Alert>
        {participantes.length > 0 && (
          <>
            {buscador}
            <ul className={styles.lista}>
              {visibles.map((p) => (
                <li key={p.clienteId} className={styles.fila}>
                  <span className={styles.datos}>
                    <strong>{nombreParticipante(p)}</strong>
                    <span className={styles.detalle}>{datosDe(p, true)}</span>
                  </span>
                </li>
              ))}
              {!visibles.length && <li className={styles.vacio}>Nadie coincide con la búsqueda.</li>}
            </ul>
          </>
        )}
      </section>
    );
  }

  if (!participantes.length) {
    return <EmptyState icon={Users} title="Nadie participó de este sorteo" text="No hay ganadores para elegir." />;
  }

  const lleno = elegidos.size >= cantidadRegalos;
  const tildar = (clienteId: string, si: boolean) =>
    setElegidos((prev) => {
      const nuevo = new Set(prev);
      if (si) nuevo.add(clienteId);
      else nuevo.delete(clienteId);
      return nuevo;
    });

  const revisar = () => {
    if (!elegidos.size) return setErrorForm("Tildá al menos un ganador.");
    if (!retirarHasta) return setErrorForm("Poné hasta qué día pueden retirar el regalo.");
    if (retirarHasta < hoy) return setErrorForm("La fecha para retirar no puede ser anterior a hoy.");
    setErrorForm(null);
    setConfirmando(true);
  };

  const confirmar = async () => {
    setEnviando(true);
    try {
      const r = await confirmarSorteoAdmin(fecha, {
        ganadores: [...elegidos],
        retirarHasta,
        condiciones: condiciones.trim() || null,
      });
      setAvisosFallidos(r.avisosFallidos);
      setSorteo(r);
      onConfirmado?.();
    } catch (e) {
      setErrorForm(mensaje(e));
      setConfirmando(false);
      void cargar();
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className={styles.panel} aria-label="Elegir ganadores">
      {resumen}
      <Alert color="info" icon={<Trophy size={18} />}>
        Tildá a los ganadores. Al confirmar, les llega un aviso y ven el premio en su calendario. No se puede deshacer.
      </Alert>

      {buscador}
      <p className={styles.contador} aria-live="polite">
        Elegidos: {elegidos.size} de {cantidadRegalos}
        {lleno && " · ya están todos los regalos"}
      </p>

      <ul className={styles.lista}>
        {visibles.map((p) => {
          const tildado = elegidos.has(p.clienteId);
          return (
            <li key={p.clienteId} className={`${styles.fila} ${!tildado && lleno ? styles.apagada : ""}`}>
              <Checkbox
                id={`ganador-${p.clienteId}`}
                checked={tildado}
                onChange={(si) => (!si || !lleno) && tildar(p.clienteId, si)}
                label={nombreParticipante(p)}
                hint={datosDe(p, true)}
              />
            </li>
          );
        })}
        {!visibles.length && <li className={styles.vacio}>Nadie coincide con la búsqueda.</li>}
      </ul>

      <TextField
        id={`sorteo-${fecha}-retirar`}
        label="Retiran hasta el"
        type="date"
        min={hoy}
        value={retirarHasta}
        onChange={(e) => {
          setRetirarHasta(e.target.value);
          setErrorForm(null);
        }}
        hint="Después de ese día ya no se entrega."
      />
      <TextField
        id={`sorteo-${fecha}-condiciones`}
        label="Condiciones para retirar (opcional)"
        maxLength={300}
        autoComplete="off"
        placeholder="Ej.: presentando el DNI, en horario de atención"
        value={condiciones}
        onChange={(e) => setCondiciones(e.target.value)}
      />

      {errorForm && <Alert color="error">{errorForm}</Alert>}
      {confirmando ? (
        <div className={styles.confirmar}>
          <Alert color="warning">
            Vas a confirmar {elegidos.size === 1 ? "1 ganador" : `${elegidos.size} ganadores`} con retiro hasta el{" "}
            {fechaNumerica(retirarHasta)}. Se les avisa y no se puede deshacer.
          </Alert>
          <div className={styles.botones}>
            <PortalButton tone="socios" variant="secondary" onClick={() => setConfirmando(false)} disabled={enviando}>
              Volver
            </PortalButton>
            <PortalButton tone="socios" loading={enviando} onClick={() => void confirmar()}>
              Sí, confirmar
            </PortalButton>
          </div>
        </div>
      ) : (
        <PortalButton tone="socios" icon={<Trophy size={18} />} onClick={revisar}>
          Confirmar ganadores
        </PortalButton>
      )}
    </section>
  );
}
