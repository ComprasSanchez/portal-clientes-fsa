"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import TextField from "@/components/atoms/text-field/text-field";
import FotoDescuento from "@/components/molecules/fin-de-anio/foto-descuento/foto-descuento";
import DiaFormPie from "@/components/molecules/fin-de-anio/dia-form-pie/dia-form-pie";
import VistaPreviaSocio from "@/components/molecules/fin-de-anio/vista-previa-socio/vista-previa-socio";
import { enteroEntre, type ContenidoAdmin, type ContenidoDe } from "@/lib/calendario-admin";
import { tituloDescuentoMarca } from "@/lib/fin-de-anio";
import { useEnvioFormulario } from "@/lib/use-envio-formulario";
import styles from "./descuento-marca-form.module.scss";

type DescuentoMarcaFormProps = {
  inicial: ContenidoDe<"DESCUENTO_MARCA"> | null;
  onGuardar: (contenido: ContenidoAdmin) => Promise<void>;
  /** Error del guardado (ya en lenguaje para el colaborador). */
  error?: string | null;
  /** Campo para subir la foto del descuento. */
  foto?: ReactNode;
  /** Foto actual, para la vista previa. */
  fotoUrl?: string | null;
};

/** Descuento de una marca: marca, porcentaje, título propio opcional y condiciones. */
export default function DescuentoMarcaForm({ inicial, onGuardar, error, foto, fotoUrl }: DescuentoMarcaFormProps) {
  const [marca, setMarca] = useState(inicial?.marca ?? "");
  const [porcentaje, setPorcentaje] = useState(inicial?.porcentaje != null ? String(inicial.porcentaje) : "");
  const [titulo, setTitulo] = useState(inicial?.titulo ?? "");
  const [condiciones, setCondiciones] = useState(inicial?.condiciones ?? "");
  const [errores, setErrores] = useState<{ marca?: string; porcentaje?: string }>({});
  const { guardando, enviar } = useEnvioFormulario(onGuardar);
  const numero = enteroEntre(porcentaje, 1, 100);
  const conTitulo = titulo.trim() !== "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const nuevos = {
      ...(marca.trim() ? {} : { marca: "Escribí la marca." }),
      // Con título propio el porcentaje es opcional (no se muestra).
      ...(numero !== null || (conTitulo && !porcentaje)
        ? {}
        : { porcentaje: conTitulo ? "Un número del 1 al 100, o dejalo vacío." : "Un número del 1 al 100." }),
    };
    setErrores(nuevos);
    if (Object.keys(nuevos).length) return;
    void enviar({
      tipo: "DESCUENTO_MARCA",
      marca: marca.trim(),
      porcentaje: numero,
      titulo: titulo.trim() || null,
      condiciones: condiciones.trim() || null,
    });
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <TextField
        id="descuento-marca"
        label="Marca"
        maxLength={60}
        autoComplete="off"
        placeholder="Ej.: Dermaglós"
        value={marca}
        onChange={(e) => {
          setMarca(e.target.value);
          setErrores((prev) => ({ ...prev, marca: undefined }));
        }}
        error={errores.marca}
      />
      <TextField
        id="descuento-porcentaje"
        label={conTitulo ? "Descuento (%) (opcional)" : "Descuento (%)"}
        inputMode="numeric"
        maxLength={3}
        autoComplete="off"
        placeholder="Ej.: 20"
        hint={conTitulo ? "Con título propio no se muestra: podés dejarlo vacío." : undefined}
        value={porcentaje}
        onChange={(e) => {
          setPorcentaje(e.target.value.replace(/\D/g, ""));
          setErrores((prev) => ({ ...prev, porcentaje: undefined }));
        }}
        error={errores.porcentaje}
      />
      <TextField
        id="descuento-titulo"
        label="Título (opcional)"
        maxLength={80}
        autoComplete="off"
        placeholder="Ej.: Hasta 50% de descuento en Isdin"
        hint={`Si lo dejás vacío dice: ${tituloDescuentoMarca({ porcentaje: numero, marca: marca.trim() })}`}
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />
      <TextField
        id="descuento-condiciones"
        label="Condiciones (opcional)"
        maxLength={200}
        autoComplete="off"
        placeholder="Ej.: En toda la línea facial"
        hint="Si lo dejás vacío dice: Exclusivo para socios, solo en sucursal."
        value={condiciones}
        onChange={(e) => setCondiciones(e.target.value)}
      />
      {foto}
      <VistaPreviaSocio
        titulo={tituloDescuentoMarca({ titulo, porcentaje: numero, marca: marca.trim() })}
        detalle={condiciones.trim() || "Exclusivo para socios, solo en sucursal."}
      >
        {fotoUrl && <FotoDescuento key={fotoUrl} url={fotoUrl} alt="Foto del descuento" />}
      </VistaPreviaSocio>
      <DiaFormPie error={error} guardando={guardando} />
    </form>
  );
}
