"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import { usePortalSucursales } from "@/lib/use-portal-sucursales";
import { esSucursalPopupOsde, marcarPopupOsdeVisto, popupOsdeVisto } from "@/lib/popup-osde";
import popupOsde from "@/assets/sociosa-img/popup-osde.jpeg";
import styles from "./popup-osde.module.scss";

type PopupOsdeProps = {
  perfilId: string;
  sucursalFavorita: string;
};

/** Aviso de OSDE para la sucursal N° 32; se muestra una sola vez. */
export default function PopupOsde({ perfilId, sucursalFavorita }: PopupOsdeProps) {
  const { sucursales } = usePortalSucursales();
  const [cerrado, setCerrado] = useState(() => popupOsdeVisto(perfilId));
  const abierto = !cerrado && esSucursalPopupOsde(sucursales, sucursalFavorita);

  useEffect(() => {
    if (abierto) marcarPopupOsdeVisto(perfilId);
  }, [abierto, perfilId]);

  return (
    <BottomSheet
      open={abierto}
      onClose={() => setCerrado(true)}
      title="¡Llegó OSDE a tu sucursal favorita!"
      centrado
      sinEncabezado
    >
      <Image
        src={popupOsde}
        alt="¡Llegó OSDE a tu sucursal favorita!"
        className={styles.imagen}
        sizes="(max-width: 512px) 100vw, 480px"
        priority
      />
    </BottomSheet>
  );
}
