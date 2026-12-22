"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Lock, ShieldCheck, Trash2 } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import CalendarioMesAdmin from "@/components/molecules/fin-de-anio/calendario-mes-admin/calendario-mes-admin";
import DescuentoGeneralForm from "@/components/molecules/fin-de-anio/descuento-general-form/descuento-general-form";
import DescuentoMarcaForm from "@/components/molecules/fin-de-anio/descuento-marca-form/descuento-marca-form";
import RaspaditaForm from "@/components/molecules/fin-de-anio/raspadita-form/raspadita-form";
import SorteoForm from "@/components/molecules/fin-de-anio/sorteo-form/sorteo-form";
import SorteoImagen from "@/components/molecules/fin-de-anio/sorteo-imagen/sorteo-imagen";
import TriviaForm from "@/components/molecules/fin-de-anio/trivia-form/trivia-form";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import SorteoGanadores from "@/components/organisms/fin-de-anio/sorteo-ganadores/sorteo-ganadores";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fechaLarga,
  guardarDiaAdmin,
  listarDiasAdmin,
  nombrePremio,
  quitarImagenSorteo,
  resumenContenido,
  subirImagenSorteo,
  TIPO_DIA_NOMBRE,
  TIPOS_DIA,
  vaciarDiaAdmin,
  type ContenidoAdmin,
  type ContenidoDe,
  type DiaAdmin,
} from "@/lib/calendario-admin";
import { achicarImagen } from "@/lib/achicar-imagen";
import { mensajeErrorCalendario } from "@/lib/fin-de-anio";
import type { CalendarioTipoDia } from "@/types/portal-calendario";
import styles from "./calendario-contenido-editor.module.scss";

const mensaje = (e: unknown) => (e instanceof Error ? e.message : mensajeErrorCalendario(null));
const OPCIONES_TIPO = TIPOS_DIA.map((t) => ({ value: t, label: TIPO_DIA_NOMBRE[t] }));
const TIPOS_CON_FOTO = new Set<CalendarioTipoDia>(["SORTEO", "DESCUENTO_MARCA", "DESCUENTO_GENERAL"]);

const MOTIVO_BLOQUEO = {
  PASADO: "Este día ya pasó y su contenido no se puede cambiar.",
  CON_PARTICIPANTES: "Este día ya lo abrieron socios: queda como estaba.",
  SORTEO_HECHO: "El sorteo de este día ya se hizo.",
} as const;

/** Lo cargado del tipo pedido (si el día tenía otro tipo, el formulario arranca vacío). */
const delTipo = <T extends CalendarioTipoDia>(c: ContenidoAdmin | null, tipo: T) =>
  (c?.tipo === tipo ? c : null) as ContenidoDe<T> | null;

/** Colaboradores habilitados: cargan qué trae cada día del calendario de regalos. */
export default function CalendarioContenidoEditor() {
  const [dias, setDias] = useState<DiaAdmin[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editando, setEditando] = useState<DiaAdmin | null>(null);
  const [tipo, setTipo] = useState<CalendarioTipoDia | null>(null);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [vaciando, setVaciando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  // Foto elegida antes de guardar el día: se sube recién al guardar.
  const [fotoPendiente, setFotoPendiente] = useState<{ archivo: File; url: string } | null>(null);

  const cambiarPendiente = (archivo: File | null) =>
    setFotoPendiente((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return archivo ? { archivo, url: URL.createObjectURL(archivo) } : null;
    });

  const subirFoto = async (fecha: string, archivo: File) =>
    (await subirImagenSorteo(fecha, await achicarImagen(archivo))).imagenUrl;

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setDias((await listarDiasAdmin()).dias);
    } catch (e) {
      setError(mensaje(e));
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const abrir = (dia: DiaAdmin) => {
    setErrorGuardar(null);
    setErrorFoto(null);
    cambiarPendiente(null);
    setAviso(null);
    setTipo(dia.contenido?.tipo ?? null);
    setEditando(dia);
  };

  const reemplazar = (dia: DiaAdmin) => setDias((prev) => prev?.map((d) => (d.fecha === dia.fecha ? dia : d)) ?? prev);

  const guardar = async (contenido: ContenidoAdmin) => {
    if (!editando) return;
    let guardado: DiaAdmin;
    try {
      setErrorGuardar(null);
      guardado = await guardarDiaAdmin(editando.fecha, contenido);
    } catch (e) {
      setErrorGuardar(mensaje(e));
      // Puede que alguien lo haya abierto mientras tanto: se refresca la lista.
      void cargar();
      return;
    }
    if (TIPOS_CON_FOTO.has(contenido.tipo) && fotoPendiente) {
      setSubiendoFoto(true);
      try {
        guardado = { ...guardado, imagenUrl: await subirFoto(editando.fecha, fotoPendiente.archivo) };
        cambiarPendiente(null);
      } catch (e) {
        // El día ya quedó guardado: se deja la hoja abierta para reintentar la foto.
        reemplazar(guardado);
        setEditando(guardado);
        cambiarPendiente(null);
        setErrorFoto(`El día quedó guardado, pero la foto no se pudo subir. ${mensaje(e)}`);
        return;
      } finally {
        setSubiendoFoto(false);
      }
    }
    reemplazar(guardado);
    setAviso(`Listo, quedó cargado el ${fechaLarga(editando.fecha).toLowerCase()}.`);
    setEditando(null);
  };

  const vaciar = async () => {
    if (!editando) return;
    setVaciando(true);
    try {
      await vaciarDiaAdmin(editando.fecha);
      reemplazar({ ...editando, contenido: null });
      setAviso(`Listo, el ${fechaLarga(editando.fecha).toLowerCase()} quedó sin cargar.`);
      setEditando(null);
    } catch (e) {
      setErrorGuardar(mensaje(e));
    } finally {
      setVaciando(false);
    }
  };

  /** La foto se sube aparte del formulario, así se puede cambiar aunque el día ya tenga participantes. */
  const cambiarFoto = async (accion: () => Promise<string | null>) => {
    if (!editando) return;
    setSubiendoFoto(true);
    setErrorFoto(null);
    try {
      const actualizado = { ...editando, imagenUrl: await accion() };
      reemplazar(actualizado);
      setEditando(actualizado);
    } catch (e) {
      setErrorFoto(mensaje(e));
    } finally {
      setSubiendoFoto(false);
    }
  };

  // Día sin guardar con este tipo: la foto queda pendiente y se sube con el Guardar.
  const tipoGuardado = editando?.contenido?.tipo ?? null;
  const tipoFoto = editando?.bloqueo ? tipoGuardado : tipo;
  const yaGuardado = tipoFoto !== null && tipoGuardado === tipoFoto;
  // Si cambia el tipo del día, la foto anterior no vale para el nuevo.
  const fotoUrl = fotoPendiente?.url ?? (yaGuardado ? (editando?.imagenUrl ?? null) : null);
  const esSorteo = tipoFoto === "SORTEO";
  const campoFoto = editando && tipoFoto && TIPOS_CON_FOTO.has(tipoFoto) && (
    <SorteoImagen
      imagenUrl={fotoUrl}
      subiendo={subiendoFoto}
      error={errorFoto}
      etiqueta={esSorteo ? undefined : "Foto del descuento (opcional)"}
      vacio={esSorteo ? undefined : "Todavía no tiene foto. Se muestra arriba del recuadro de la fecha."}
      onElegir={(archivo) => {
        setErrorFoto(null);
        if (!yaGuardado) return cambiarPendiente(archivo);
        void cambiarFoto(() => subirFoto(editando.fecha, archivo));
      }}
      onQuitar={() => {
        if (fotoPendiente) return cambiarPendiente(null);
        void cambiarFoto(async () => {
          await quitarImagenSorteo(editando.fecha);
          return null;
        });
      }}
    />
  );

  const faltan = dias?.filter((d) => !d.bloqueo && !d.contenido).length ?? 0;
  const formulario = editando && tipo && (
    <>
      {tipo === "DESCUENTO_MARCA" && (
        <DescuentoMarcaForm
          inicial={delTipo(editando.contenido, tipo)}
          onGuardar={guardar}
          error={errorGuardar}
          foto={campoFoto}
          fotoUrl={fotoUrl}
        />
      )}
      {tipo === "DESCUENTO_GENERAL" && (
        <DescuentoGeneralForm
          inicial={delTipo(editando.contenido, tipo)}
          onGuardar={guardar}
          error={errorGuardar}
          foto={campoFoto}
          fotoUrl={fotoUrl}
        />
      )}
      {tipo === "TRIVIA" && (
        <TriviaForm inicial={delTipo(editando.contenido, tipo)} onGuardar={guardar} error={errorGuardar} />
      )}
      {tipo === "SORTEO" && (
        <SorteoForm
          inicial={delTipo(editando.contenido, tipo)}
          onGuardar={guardar}
          error={errorGuardar}
          foto={campoFoto}
          fotoUrl={fotoUrl}
        />
      )}
      {tipo === "RASPADITA" && (
        <RaspaditaForm inicial={delTipo(editando.contenido, tipo)} onGuardar={guardar} error={errorGuardar} />
      )}
    </>
  );

  return (
    <div className={styles.view}>
      <header className={styles.encabezado}>
        <h1 className={styles.titulo}>Calendario de regalos</h1>
        <p className={styles.bajada}>
          Tocá un día para elegir qué trae: un descuento, una trivia, un sorteo o una raspadita con puntos o regalos.
        </p>
      </header>

      <Alert color="info" icon={<ShieldCheck size={18} />}>
        Lo que guardes lo ven los socios al abrir ese día. Cuando algún socio ya abrió un día, ese día queda como estaba
        y no se puede cambiar. Los días que ya pasaron tampoco.
      </Alert>

      {aviso && <Alert color="success">{aviso}</Alert>}
      {dias && faltan > 0 && (
        <Alert color="warning">
          {faltan === 1 ? "Falta cargar 1 día." : `Faltan cargar ${faltan} días.`} Sin contenido, ese día el socio no
          puede abrir su casilla.
        </Alert>
      )}

      {error ? (
        <EmptyState
          icon={CalendarDays}
          title="No pudimos traer los días"
          text={error}
          action={
            <PortalButton tone="socios" variant="secondary" onClick={() => void cargar()}>
              Probar de nuevo
            </PortalButton>
          }
        />
      ) : !dias ? (
        <Skeleton className={styles.skeleton} />
      ) : (
        <CalendarioMesAdmin dias={dias} onAbrir={abrir} />
      )}

      <BottomSheet
        open={editando !== null}
        onClose={() => setEditando(null)}
        title={editando ? fechaLarga(editando.fecha) : ""}
      >
        {editando?.bloqueo ? (
          <div className={styles.hoja}>
            <Alert color="neutral" icon={<Lock size={18} />}>
              {MOTIVO_BLOQUEO[editando.bloqueo]}
            </Alert>
            <p className={styles.soloVer}>
              {editando.contenido
                ? `${TIPO_DIA_NOMBRE[editando.contenido.tipo]}: ${resumenContenido(editando.contenido)}`
                : "Este día no tuvo contenido."}
            </p>
            {editando.contenido?.tipo === "RASPADITA" && (
              <ul className={styles.salieron}>
                {editando.contenido.premios.map((p) => (
                  <li key={p.id}>
                    {nombrePremio(p)}: salieron {editando.salieron?.[p.id] ?? 0} de {p.stock}
                  </li>
                ))}
              </ul>
            )}
            {campoFoto}
            {editando.contenido?.tipo === "SORTEO" && (
              <>
                <SorteoGanadores key={editando.fecha} fecha={editando.fecha} onConfirmado={() => void cargar()} />
              </>
            )}
          </div>
        ) : (
          editando && (
            <div className={styles.hoja}>
              <div className={styles.tipos}>
                <span className={styles.tiposEtiqueta}>¿Qué trae este día?</span>
                <SegmentedControl
                  variant="pills"
                  className={styles.tiposOpciones}
                  ariaLabel="Tipo de día"
                  options={OPCIONES_TIPO}
                  value={(tipo ?? "") as CalendarioTipoDia}
                  onChange={(t) => {
                    setErrorGuardar(null);
                    setErrorFoto(null);
                    cambiarPendiente(null);
                    setTipo(t);
                  }}
                />
              </div>
              {tipo ? (
                <div key={`${editando.fecha}-${tipo}`}>{formulario}</div>
              ) : (
                <p className={styles.elegi}>Elegí una opción para cargar el día.</p>
              )}
              {editando.contenido && (
                <button type="button" className={styles.vaciar} onClick={() => void vaciar()} disabled={vaciando}>
                  <Trash2 size={16} /> {vaciando ? "Vaciando…" : "Dejar el día sin cargar"}
                </button>
              )}
            </div>
          )
        )}
      </BottomSheet>
    </div>
  );
}
