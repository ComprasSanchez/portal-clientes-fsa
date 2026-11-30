"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Raspaditas que el socio ya raspó en este navegador (solo para no volver a taparlas).
const CLAVE = "fin-de-anio:raspadas";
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

export function useRaspadas() {
  const valor = useSyncExternalStore(suscribir, leer, () => "");
  const raspadas = useMemo(() => new Set(valor.split(",").filter(Boolean)), [valor]);

  const marcar = useCallback((fecha: string) => {
    const nuevas = new Set(leer().split(",").filter(Boolean)).add(fecha);
    memoria = [...nuevas].join(",");
    try {
      localStorage.setItem(CLAVE, memoria);
    } catch {
      // Sin almacenamiento: queda en memoria.
    }
    oyentes.forEach((o) => o());
  }, []);

  // Solo pruebas: al reiniciar el calendario vuelven a quedar todas tapadas.
  const olvidar = useCallback(() => {
    memoria = "";
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      // Sin almacenamiento: alcanza con la memoria.
    }
    oyentes.forEach((o) => o());
  }, []);

  return { raspadas, marcar, olvidar };
}
