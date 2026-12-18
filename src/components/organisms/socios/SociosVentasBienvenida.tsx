"use client";

import { useState } from "react";
import PortalButton from "@/components/atoms/button/button";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import styles from "./SociosVentasBienvenida.module.scss";

// Se muestra una vez por sesión del navegador, no en cada sub-sección.
const CLAVE_VISTO = "ventas-bienvenida-vista";

const yaLoVio = () => {
  try {
    return sessionStorage.getItem(CLAVE_VISTO) === "1";
  } catch {
    return false;
  }
};

/** Aviso de portal en prueba al entrar a Ventas. */
export function SociosVentasBienvenida() {
  const [open, setOpen] = useState(() => !yaLoVio());

  const cerrar = () => {
    try {
      sessionStorage.setItem(CLAVE_VISTO, "1");
    } catch {
      // Sin almacenamiento, vuelve a aparecer la próxima vez: no pasa nada.
    }
    setOpen(false);
  };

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
