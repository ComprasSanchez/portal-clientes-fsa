"use client";

import { useRef, useState, type FormEvent } from "react";
import { Camera, ImagePlus, Search, Trash2 } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import TextField from "@/components/atoms/text-field/text-field";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import DataList from "@/components/molecules/data-list/data-list";
import FotoAmpliada from "@/components/molecules/fin-de-anio/foto-ampliada/foto-ampliada";
import GaleriaFotos from "@/components/molecules/fin-de-anio/galeria-fotos/galeria-fotos";
import { achicarImagen } from "@/lib/achicar-imagen";
import {
  borrarFoto,
  buscarSocioFotos,
  dniLimpio,
  dniValidoFotos,
  OPCIONES_FOTO_PAPA_NOEL,
  subirFotoSocio,
  type FotoPapaNoel,
  type SocioFotos,
} from "@/lib/fotos-papa-noel";
import { mensajeErrorCalendario } from "@/lib/fin-de-anio";
import styles from "./fotos-papa-noel-admin.module.scss";

const mensaje = (e: unknown) => (e instanceof Error ? e.message : mensajeErrorCalendario(null));

/** Colaboradores → Fotos con Papá Noel: buscar al socio por DNI y subirle sus fotos. */
export default function FotosPapaNoelAdmin() {
  const [dni, setDni] = useState("");
  const [socio, setSocio] = useState<SocioFotos | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState<{ actual: number; total: number } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [abierta, setAbierta] = useState<FotoPapaNoel | null>(null);
  const [aBorrar, setABorrar] = useState<FotoPapaNoel | null>(null);
  const [borrando, setBorrando] = useState(false);
  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);

  const buscar = async (e: FormEvent) => {
    e.preventDefault();
    const limpio = dniLimpio(dni);
    if (!dniValidoFotos(limpio)) {
      setError("Ingresá el DNI del socio, sin puntos.");
      return;
    }
    setError(null);
    setAviso(null);
    setBuscando(true);
    try {
      setSocio(await buscarSocioFotos(limpio));
    } catch (err) {
      setError(mensaje(err));
    } finally {
      setBuscando(false);
    }
  };

  const otroDni = () => {
    setSocio(null);
    setDni("");
    setError(null);
    setAviso(null);
  };

  const subir = async (archivos: File[]) => {
    if (!socio || !archivos.length) return;
    setError(null);
    setAviso(null);
    let subidas = 0;
    try {
      for (const [i, archivo] of archivos.entries()) {
        setSubiendo({ actual: i + 1, total: archivos.length });
        const imagen = await achicarImagen(archivo, OPCIONES_FOTO_PAPA_NOEL);
        const foto = await subirFotoSocio(socio.socio.dni, imagen);
        subidas++;
        setSocio((s) => (s ? { ...s, fotos: [foto, ...s.fotos] } : s));
      }
      setAviso(subidas === 1 ? "Listo, la foto ya está en su cuenta." : `Listo, se subieron ${subidas} fotos.`);
    } catch (err) {
      setError(subidas ? `Se subieron ${subidas} de ${archivos.length}. ${mensaje(err)}` : mensaje(err));
    } finally {
      setSubiendo(null);
    }
  };

  const confirmarBorrado = async () => {
    if (!aBorrar) return;
    setBorrando(true);
    try {
      await borrarFoto(aBorrar.id);
      setSocio((s) => (s ? { ...s, fotos: s.fotos.filter((f) => f.id !== aBorrar.id) } : s));
      setABorrar(null);
    } catch (err) {
      setError(mensaje(err));
      setABorrar(null);
    } finally {
      setBorrando(false);
    }
  };

  const elegidos = (input: HTMLInputElement) => {
    const archivos = Array.from(input.files ?? []);
    input.value = "";
    void subir(archivos);
  };

  return (
    <div className={styles.vista}>
      <header className={styles.encabezado}>
        <h1 className={styles.titulo}>Fotos con Papá Noel</h1>
        <p className={styles.bajada}>
          Cargá el DNI del socio, confirmá su nombre y subí sus fotos. Le llega un aviso y las ve en &quot;Mis
          fotos&quot;.
        </p>
      </header>

      <Card tone="socios">
        {!socio ? (
          <form className={styles.form} onSubmit={buscar} noValidate>
            <TextField
              id="fotos-dni"
              label="DNI del socio"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              value={dni}
              onChange={(e) => {
                setDni(e.target.value);
                setError(null);
              }}
              error={error}
            />
            <PortalButton type="submit" tone="socios" loading={buscando} icon={<Search size={18} />}>
              Buscar socio
            </PortalButton>
          </form>
        ) : (
          <div className={styles.form}>
            <DataList
              items={[
                { label: "Nombre", value: socio.socio.nombre },
                { label: "DNI", value: socio.socio.dni },
              ]}
            />
            <p className={styles.texto}>Confirmá con la persona que es su nombre antes de subir las fotos.</p>
            {error && <Alert color="error">{error}</Alert>}
            {aviso && <Alert color="success">{aviso}</Alert>}
            {subiendo && (
              <Alert color="info">
                Subiendo {subiendo.total > 1 ? `${subiendo.actual} de ${subiendo.total}` : "la foto"}…
              </Alert>
            )}
            <div className={styles.acciones}>
              <PortalButton
                tone="socios"
                loading={Boolean(subiendo)}
                icon={<Camera size={18} />}
                onClick={() => camara.current?.click()}
              >
                Sacar foto
              </PortalButton>
              <PortalButton
                tone="socios"
                variant="secondary"
                disabled={Boolean(subiendo)}
                icon={<ImagePlus size={18} />}
                onClick={() => galeria.current?.click()}
              >
                Elegir de la galería
              </PortalButton>
              <PortalButton tone="socios" variant="secondary" disabled={Boolean(subiendo)} onClick={otroDni}>
                Buscar otro DNI
              </PortalButton>
            </div>
            <input
              ref={camara}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => elegidos(e.target)}
            />
            <input
              ref={galeria}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              onChange={(e) => elegidos(e.target)}
            />
          </div>
        )}
      </Card>

      {socio && (
        <Card tone="socios" title={`Sus fotos (${socio.fotos.length})`}>
          {socio.fotos.length ? (
            <GaleriaFotos fotos={socio.fotos} onAbrir={setAbierta} onBorrar={setABorrar} />
          ) : (
            <p className={styles.texto}>Todavía no tiene fotos.</p>
          )}
        </Card>
      )}

      <BottomSheet open={abierta !== null} onClose={() => setAbierta(null)} title="Foto con Papá Noel">
        {abierta && <FotoAmpliada foto={abierta} />}
      </BottomSheet>

      <BottomSheet
        open={aBorrar !== null}
        onClose={() => setABorrar(null)}
        title="¿Borrar esta foto?"
        footer={
          <div className={styles.acciones}>
            <PortalButton tone="socios" loading={borrando} icon={<Trash2 size={18} />} onClick={() => void confirmarBorrado()}>
              Sí, borrarla
            </PortalButton>
            <PortalButton tone="socios" variant="secondary" disabled={borrando} onClick={() => setABorrar(null)}>
              Cancelar
            </PortalButton>
          </div>
        }
      >
        <p className={styles.texto}>El socio deja de verla en &quot;Mis fotos&quot;. No se puede recuperar.</p>
      </BottomSheet>
    </div>
  );
}
