"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import ListaRegalos from "@/components/molecules/fin-de-anio/lista-regalos/lista-regalos";
import type { CalendarioRegalo } from "@/types/portal-calendario";
import styles from "./retiro-comprobante.module.scss";

type RetiroComprobanteProps = {
  regalos: CalendarioRegalo[];
  sucursal: string;
  nombre: string | null;
  dni: string | null;
};

const formato = (fecha: Date, conSegundos: boolean) =>
  new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Cordoba",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    ...(conSegundos ? { second: "2-digit" } : {}),
  }).format(fecha);

/** Lo que el socio le muestra al personal: qué entregar, a quién y un reloj en vivo (no sirve una captura). */
export default function RetiroComprobante({ regalos, sucursal, nombre, dni }: RetiroComprobanteProps) {
  const [ahora, setAhora] = useState(() => new Date());
  const retiradoAt = regalos[0]?.retiradoAt ? new Date(regalos[0].retiradoAt) : null;

  useEffect(() => {
    const id = window.setInterval(() => setAhora(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={styles.comprobante}>
      <div className={styles.encabezado}>
        <CheckCircle2 size={28} aria-hidden className={styles.ok} />
        <div>
          <p className={styles.titulo}>Retiro registrado</p>
          <p className={styles.sub}>
            Sucursal N° {sucursal}
            {retiradoAt ? ` · a las ${formato(retiradoAt, false)}` : ""}
          </p>
        </div>
      </div>

      {(nombre || dni) && (
        <dl className={styles.socio}>
          {nombre && (
            <div>
              <dt>Socio</dt>
              <dd>{nombre}</dd>
            </div>
          )}
          {dni && (
            <div>
              <dt>DNI</dt>
              <dd>{dni}</dd>
            </div>
          )}
        </dl>
      )}

      <p className={styles.entregar}>
        {regalos.length === 1 ? "Hay que entregarle:" : `Hay que entregarle ${regalos.length} regalos:`}
      </p>
      <ListaRegalos regalos={regalos} />

      <div className={styles.reloj} aria-live="off">
        <span className={styles.punto} aria-hidden />
        <span>En vivo · {formato(ahora, true)}</span>
      </div>
    </div>
  );
}
