import type { ReactNode } from "react";
import DecoracionNavidad from "@/components/organisms/navidad/decoracion-navidad/decoracion-navidad";

// Temporada navideña: nieve con su botón para apagarla y la estrella con gorro en la pestaña.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <DecoracionNavidad iconoPestana />
    </>
  );
}
