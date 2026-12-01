"use client";

import { useEffect } from "react";

/** Cambia el ícono de la pestaña mientras la página está abierta; al salir vuelve el de siempre. */
export function useIconoPestana(href: string | null) {
  useEffect(() => {
    if (!href) return;
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"]'));
    const anteriores = links.map((l) => l.href);
    links.forEach((l) => (l.href = href));
    return () => links.forEach((l, i) => (l.href = anteriores[i]));
  }, [href]);
}
