"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import TextField from "@/components/atoms/text-field/text-field";
import PremioSorteo from "@/components/molecules/fin-de-anio/premio-sorteo/premio-sorteo";
import DiaFormPie from "@/components/molecules/fin-de-anio/dia-form-pie/dia-form-pie";
import VistaPreviaSocio from "@/components/molecules/fin-de-anio/vista-previa-socio/vista-previa-socio";
import { enteroEntre, type ContenidoAdmin, type ContenidoDe } from "@/lib/calendario-admin";
import { useEnvioFormulario } from "@/lib/use-envio-formulario";
import styles from "./sorteo-form.module.scss";

type SorteoFormProps = {
  inicial: ContenidoDe<"SORTEO"> | null;
  onGuardar: (contenido: ContenidoAdmin) => Promise<void>;
  /** Error del guardado (ya en lenguaje para el colaborador). */
  error?: string | null;
  /** Campo para subir la foto del premio. */
  foto?: ReactNode;
  /** Foto actual, para la vista previa. */
  fotoUrl?: string | null;
};

/** Sorteo del día: cuántos ganan y qué se sortea. */
export default function SorteoForm({ inicial, onGuardar, error, foto, fotoUrl }: SorteoFormProps) {
  const [cantidad, setCantidad] = useState(inicial ? String(inicial.cantidadRegalos) : "");
  const [queSeGana, setQueSeGana] = useState(inicial?.queSeGana ?? "");
  const [errorCantidad, setErrorCantidad] = useState<string | null>(null);
  const { guardando, enviar } = useEnvioFormulario(onGuardar);
  const numero = enteroEntre(cantidad, 1, 100000);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (numero === null) {
      setErrorCantidad("Un número mayor a 0.");
      return;
    }
    void enviar({ tipo: "SORTEO", cantidadRegalos: numero, queSeGana: queSeGana.trim() || null });
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <TextField
        id="sorteo-form-cantidad"
        label="Cantidad de ganadores"
        inputMode="numeric"
        maxLength={6}
        autoComplete="off"
        placeholder="Ej.: 20"
        hint="Se sortea al día siguiente entre quienes abrieron la casilla."
        value={cantidad}
        onChange={(e) => {
          setCantidad(e.target.value.replace(/\D/g, ""));
          setErrorCantidad(null);
        }}
        error={errorCantidad}
      />
      <TextField
        id="sorteo-form-que"
        label="Qué se gana (opcional)"
        maxLength={80}
        autoComplete="off"
        placeholder="Ej.: un kit Dermaglós"
        hint="Si lo dejás vacío es un regalo sorpresa."
        value={queSeGana}
        onChange={(e) => setQueSeGana(e.target.value)}
      />
      {foto}
      <VistaPreviaSocio titulo="¡Ya estás participando!" detalle="El resultado sale mañana. Volvé a ver si ganaste.">
        <PremioSorteo key={fotoUrl ?? ""} cantidad={numero ?? 0} nombre={queSeGana.trim() || null} imagenUrl={fotoUrl} />
      </VistaPreviaSocio>
      <DiaFormPie error={error} guardando={guardando} />
    </form>
  );
}
