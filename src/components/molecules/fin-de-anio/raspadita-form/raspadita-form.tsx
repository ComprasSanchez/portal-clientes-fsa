"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import TextField from "@/components/atoms/text-field/text-field";
import DiaFormPie from "@/components/molecules/fin-de-anio/dia-form-pie/dia-form-pie";
import VistaPreviaSocio from "@/components/molecules/fin-de-anio/vista-previa-socio/vista-previa-socio";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import {
  chanceTotal,
  enteroEntre,
  formatoPorcentaje,
  nombrePremio,
  porcentajeEntre,
  type ContenidoAdmin,
  type ContenidoDe,
  type PremioAdmin,
} from "@/lib/calendario-admin";
import { useEnvioFormulario } from "@/lib/use-envio-formulario";
import styles from "./raspadita-form.module.scss";

type RaspaditaFormProps = {
  inicial: ContenidoDe<"RASPADITA"> | null;
  onGuardar: (contenido: ContenidoAdmin) => Promise<void>;
  /** Error del guardado (ya en lenguaje para el colaborador). */
  error?: string | null;
};

type PremioForm = {
  id: string;
  tipo: PremioAdmin["tipo"];
  puntos: string;
  queSeGana: string;
  stock: string;
  probabilidad: string;
};

const MAX_PREMIOS = 10;
const TIPOS = [
  { value: "PUNTOS" as const, label: "Puntos" },
  { value: "REGALO" as const, label: "Regalo" },
];

const desdeInicial = (p: PremioAdmin): PremioForm => ({
  id: p.id,
  tipo: p.tipo,
  puntos: p.puntos ? String(p.puntos) : "",
  queSeGana: p.queSeGana ?? "",
  stock: String(p.stock),
  probabilidad: String(p.probabilidad).replace(".", ","),
});

const nuevo = (premios: PremioForm[], tipo: PremioAdmin["tipo"]): PremioForm => {
  // Id corto que no se repita (lo usa el stock de cada premio).
  let n = premios.length + 1;
  while (premios.some((p) => p.id === `p${n}`)) n++;
  return { id: `p${n}`, tipo, puntos: "", queSeGana: "", stock: "", probabilidad: "" };
};

/** El premio ya validado, o el aviso de qué le falta. */
function validar(p: PremioForm, i: number): PremioAdmin | string {
  const n = `premio ${i + 1}`;
  const puntos = enteroEntre(p.puntos, 1, 1000000);
  if (p.tipo === "PUNTOS" && puntos === null) return `Poné cuántos puntos da el ${n}.`;
  if (p.tipo === "REGALO" && !p.queSeGana.trim()) return `Poné qué se gana en el ${n}.`;
  const stock = enteroEntre(p.stock, 1, 100000);
  if (stock === null) return `Poné cuántos hay del ${n} (un número mayor a 0).`;
  const probabilidad = porcentajeEntre(p.probabilidad);
  if (probabilidad === null) return `La chance del ${n} va de 0,01 a 100 (hasta 2 decimales).`;
  return {
    id: p.id,
    tipo: p.tipo,
    puntos: p.tipo === "PUNTOS" ? puntos : null,
    queSeGana: p.tipo === "REGALO" ? p.queSeGana.trim() : null,
    stock,
    probabilidad,
  };
}

/** Raspadita: premios de puntos o regalos, cada uno con su stock y su chance de salir. */
export default function RaspaditaForm({ inicial, onGuardar, error }: RaspaditaFormProps) {
  const [premios, setPremios] = useState<PremioForm[]>(inicial?.premios.map(desdeInicial) ?? [nuevo([], "PUNTOS")]);
  const [aviso, setAviso] = useState<string | null>(null);
  const { guardando, enviar } = useEnvioFormulario(onGuardar);

  const chances = premios.map((p) => porcentajeEntre(p.probabilidad) ?? 0);
  const total = chanceTotal(chances.map((probabilidad) => ({ probabilidad })));
  const nada = Math.max(0, Math.round((100 - total) * 100) / 100);

  const cambiar = (i: number, cambio: Partial<PremioForm>) => {
    setAviso(null);
    setPremios((prev) => prev.map((p, j) => (j === i ? { ...p, ...cambio } : p)));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const validados = premios.map(validar);
    const falta = validados.find((v): v is string => typeof v === "string");
    if (falta) return setAviso(falta);
    if (total > 100) return setAviso("Las chances suman más de 100%. Bajá alguna.");
    void enviar({ tipo: "RASPADITA", premios: validados as PremioAdmin[] });
  };

  // Para la vista previa: el primer premio completo, o un ejemplo.
  const ejemplo = premios.map(validar).find((v): v is PremioAdmin => typeof v !== "string");

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <p className={styles.ayuda}>
        El socio raspa y le puede salir uno de estos premios según su chance. Cuando se acaban los de un premio, ese
        premio ya no sale.
      </p>

      {premios.map((p, i) => (
        <fieldset key={p.id} className={styles.premio}>
          <legend className={styles.leyenda}>Premio {i + 1}</legend>
          <SegmentedControl
            ariaLabel={`Tipo del premio ${i + 1}`}
            options={TIPOS}
            value={p.tipo}
            onChange={(tipo) => cambiar(i, { tipo })}
          />
          {p.tipo === "PUNTOS" ? (
            <TextField
              id={`raspadita-${p.id}-puntos`}
              label="Puntos que gana"
              inputMode="numeric"
              maxLength={7}
              autoComplete="off"
              placeholder="Ej.: 500"
              value={p.puntos}
              onChange={(e) => cambiar(i, { puntos: e.target.value.replace(/\D/g, "") })}
            />
          ) : (
            <TextField
              id={`raspadita-${p.id}-que`}
              label="Qué se gana"
              maxLength={80}
              autoComplete="off"
              placeholder="Ej.: un kit Dermaglós"
              hint="Es lo que le muestra al personal para retirarlo."
              value={p.queSeGana}
              onChange={(e) => cambiar(i, { queSeGana: e.target.value })}
            />
          )}
          <div className={styles.fila}>
            <TextField
              id={`raspadita-${p.id}-stock`}
              label="Cuántos hay"
              inputMode="numeric"
              maxLength={6}
              autoComplete="off"
              placeholder="Ej.: 50"
              value={p.stock}
              onChange={(e) => cambiar(i, { stock: e.target.value.replace(/\D/g, "") })}
            />
            <TextField
              id={`raspadita-${p.id}-chance`}
              label="Chance (%)"
              inputMode="decimal"
              maxLength={6}
              autoComplete="off"
              placeholder="Ej.: 20"
              value={p.probabilidad}
              onChange={(e) => cambiar(i, { probabilidad: e.target.value.replace(/[^\d.,]/g, "") })}
            />
          </div>
          {premios.length > 1 && (
            <button
              type="button"
              className={styles.link}
              onClick={() => setPremios((prev) => prev.filter((_, j) => j !== i))}
            >
              <Trash2 size={14} /> Quitar premio
            </button>
          )}
        </fieldset>
      ))}

      {premios.length < MAX_PREMIOS && (
        <div className={styles.acciones}>
          <button
            type="button"
            className={styles.link}
            onClick={() => setPremios((prev) => [...prev, nuevo(prev, "PUNTOS")])}
          >
            <Plus size={14} /> Agregar puntos
          </button>
          <button
            type="button"
            className={styles.link}
            onClick={() => setPremios((prev) => [...prev, nuevo(prev, "REGALO")])}
          >
            <Plus size={14} /> Agregar regalo
          </button>
        </div>
      )}

      <div className={`${styles.chances} ${total > 100 ? styles.pasado : ""}`} aria-live="polite">
        <span>
          Chance de ganar algo: <b>{formatoPorcentaje(total)}</b>
        </span>
        <span>
          Seguí participando: <b>{total > 100 ? "—" : formatoPorcentaje(nada)}</b>
        </span>
      </div>

      <VistaPreviaSocio
        titulo={ejemplo ? `¡Ganaste ${nombrePremio(ejemplo)}!` : "¡Ganaste 500 puntos!"}
        detalle={
          ejemplo?.tipo === "REGALO"
            ? "Retiralo en tu sucursal favorita escaneando el QR de la sucursal."
            : "Ya los sumamos a tu cuenta de puntos."
        }
        extra="Si no le toca nada: «¡Seguí participando!»"
      />
      <DiaFormPie error={aviso ?? error} guardando={guardando} />
    </form>
  );
}
