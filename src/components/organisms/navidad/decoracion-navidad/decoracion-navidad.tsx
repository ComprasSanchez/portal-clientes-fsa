"use client";

import { useSyncExternalStore } from "react";
import BotonNieve from "@/components/molecules/navidad/boton-nieve/boton-nieve";
import Nieve from "@/components/molecules/fin-de-anio/nieve/nieve";
import { isTemaNavidad } from "@/lib/tema-navidad";
import { useIconoPestana } from "@/lib/use-icono-pestana";
import { useNieveApagada } from "@/lib/use-nieve-apagada";

const sinSuscripcion = () => () => {};

type DecoracionNavidadProps = {
  /** La página tiene el menú lateral (corre el botón de la nieve). */
  conMenu?: boolean;
  /** Cambia el ícono de la pestaña por la estrella con gorro. */
  iconoPestana?: boolean;
};

/** Nieve en toda la pantalla con su botón para apagarla (y opcionalmente el ícono de la pestaña), solo en temporada navideña. */
export default function DecoracionNavidad({ conMenu = false, iconoPestana = false }: DecoracionNavidadProps) {
  // Los copos se sortean en el navegador: no se dibujan en el servidor.
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const { apagada, alternar } = useNieveApagada();
  const activa = montado && isTemaNavidad();
  useIconoPestana(activa && iconoPestana ? "/navidad/icono-pestana.png" : null);
  if (!activa) return null;
  return (
    <>
      {!apagada && <Nieve pantalla copos={8} />}
      <BotonNieve apagada={apagada} onAlternar={alternar} conMenu={conMenu} />
    </>
  );
}
