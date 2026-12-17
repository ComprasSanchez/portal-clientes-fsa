"use client";

import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import AuthCard from "@/components/molecules/auth/auth-card/auth-card";

type IngresoExternoErrorProps = {
  /** Nombre del sitio al que iba el cliente (ej. "Breve"). */
  sitio?: string;
  /** Falla pasajera: ofrece probar de nuevo. */
  reintentable?: boolean;
};

/** No se pudo llevar al cliente de vuelta al sitio desde el que quiso ingresar. */
export default function IngresoExternoError({ sitio, reintentable = false }: IngresoExternoErrorProps) {
  return (
    <AuthCard title={sitio ? `No pudimos llevarte a ${sitio}` : "No pudimos continuar"}>
      <Alert color="warning">
        {reintentable
          ? "Tuvimos un problema para completar tu ingreso. Probá de nuevo en unos minutos."
          : "El enlace no es válido. Volvé al sitio desde el que venías y tocá Ingresar otra vez."}
      </Alert>
      {reintentable && (
        <PortalButton tone="socios" onClick={() => window.location.reload()}>
          Probar de nuevo
        </PortalButton>
      )}
      <PortalButton
        tone="socios"
        variant="secondary"
        onClick={() => window.location.assign("/socios")}
      >
        Ir al portal
      </PortalButton>
    </AuthCard>
  );
}
