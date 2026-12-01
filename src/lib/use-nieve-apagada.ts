"use client";

import { useCallback, useSyncExternalStore } from "react";

// Si esta persona apagó la nieve (se recuerda en este navegador).
const CLAVE = "navidad:nieve-apagada";
const oyentes = new Set<() => void>();
let memoria = false;

const leer = () => {
  try {
    const guardado = localStorage.getItem(CLAVE);
    return guardado === null ? memoria : guardado === "1";
  } catch {
    return memoria;
  }
};

const suscribir = (oyente: () => void) => {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
};

export function useNieveApagada() {
  const apagada = useSyncExternalStore(suscribir, leer, () => false);

  const alternar = useCallback(() => {
    memoria = !leer();
    try {
      localStorage.setItem(CLAVE, memoria ? "1" : "0");
    } catch {
      // Sin almacenamiento: queda en memoria.
    }
    oyentes.forEach((o) => o());
  }, []);

  return { apagada, alternar };
}
