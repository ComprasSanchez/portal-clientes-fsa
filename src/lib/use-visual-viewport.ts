"use client";

import { useEffect, useState, type CSSProperties } from "react";

export type VisualViewportBox = { top: number; height: number };

/** Parte de la pantalla que queda visible (sin el teclado del celular); null si no se usa o no hay soporte. */
export function useVisualViewport(activo: boolean): VisualViewportBox | null {
  const [box, setBox] = useState<VisualViewportBox | null>(null);

  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!activo || !vv) return;
    const actualizar = () => setBox({ top: vv.offsetTop, height: vv.height });
    actualizar();
    vv.addEventListener("resize", actualizar);
    vv.addEventListener("scroll", actualizar);
    return () => {
      vv.removeEventListener("resize", actualizar);
      vv.removeEventListener("scroll", actualizar);
      setBox(null);
    };
  }, [activo]);

  return box;
}

/** Estilo para que un overlay fijo ocupe solo el área visible (queda arriba del teclado). */
export function estiloAreaVisible(box: VisualViewportBox | null): CSSProperties | undefined {
  return box ? { top: box.top, bottom: "auto", height: box.height } : undefined;
}
