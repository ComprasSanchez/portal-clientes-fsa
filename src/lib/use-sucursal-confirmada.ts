"use client";

import { useCallback, useSyncExternalStore } from "react";

// Cuentas que ya confirmaron su sucursal de retiro para la raspadita (una sola vez, en este navegador).
const CLAVE = "fin-de-anio:sucursal-confirmada";
const oyentes = new Set<() => void>();
// Si el navegador no deja guardar, se recuerda mientras dure la página.
let memoria = "";

const leer = () => {
  try {
    return localStorage.getItem(CLAVE) ?? memoria;
  } catch {
    return memoria;
  }
};

const suscribir = (oyente: () => void) => {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
};

export function useSucursalConfirmada(cuenta: string | null | undefined) {
  const valor = useSyncExternalStore(suscribir, leer, () => "");
  const confirmada = !!cuenta && valor.split(",").includes(cuenta);

  const confirmar = useCallback(() => {
    if (!cuenta) return;
    const cuentas = new Set(leer().split(",").filter(Boolean)).add(cuenta);
    memoria = [...cuentas].join(",");
    try {
      localStorage.setItem(CLAVE, memoria);
    } catch {
      // Sin almacenamiento: queda en memoria.
    }
    oyentes.forEach((o) => o());
  }, [cuenta]);

  return { confirmada, confirmar };
}
