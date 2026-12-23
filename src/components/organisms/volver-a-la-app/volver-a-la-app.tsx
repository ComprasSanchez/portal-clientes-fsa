"use client";

import { useEffect } from "react";
import Card from "@/components/atoms/card/card";
import PortalButton from "@/components/atoms/button/button";
import { toneClass } from "@/types/ui-tone";
import styles from "./volver-a-la-app.module.scss";

type VolverALaAppProps = {
  /** Link `sociosa://` a la pantalla de la app. */
  link: string;
  titulo: string;
};

/** Vuelta a la app después de pagar: abre SocioSA sola y deja un botón por si no se abre. */
export default function VolverALaApp({ link, titulo }: VolverALaAppProps) {
  useEffect(() => {
    window.location.href = link;
  }, [link]);

  return (
    <main className={`${styles.page} ${toneClass("cora")}`}>
      <Card tone="cora" padding="lg">
        <div className={styles.contenido}>
          <h1 className={styles.titulo}>{titulo}</h1>
          <p className={styles.texto}>Te llevamos de vuelta a SocioSA para que veas tu pedido.</p>
          <PortalButton tone="cora" onClick={() => (window.location.href = link)}>
            Volver a SocioSA
          </PortalButton>
        </div>
      </Card>
    </main>
  );
}
