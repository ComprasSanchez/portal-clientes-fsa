"use client";

import { useEffect, useState } from "react";
import PortalButton from "@/components/atoms/button/button";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import { debeMostrarBienvenida, entrarAVentas } from "@/lib/visita-ventas";
import styles from "./SociosVentasBienvenida.module.scss";

/** Aviso de portal en prueba: cada vez que se entra a Ventas (no al cambiar de sección adentro). */
export function SociosVentasBienvenida() {
  const [open, setOpen] = useState(debeMostrarBienvenida);
  useEffect(() => entrarAVentas(), []);

  const cerrar = () => setOpen(false);

  return (
    <BottomSheet
      open={open}
      onClose={cerrar}
      title="👋 ¡Hola! Qué bueno tenerte por acá."
      footer={
        <PortalButton tone="socios" onClick={cerrar}>
          Entendido
        </PortalButton>
      }
    >
      <div className={styles.texto}>
        <p>
          El portal todavía está en modo prueba, así que puede que te cruces con algún error. Estamos
          trabajando en eso.
        </p>
        <p>Lo estamos construyendo pensando en vos. ¡Gracias por acompañarnos y tenernos paciencia! 💙</p>
      </div>
    </BottomSheet>
  );
}
