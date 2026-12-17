import { redirect } from "next/navigation";
import IngresoExternoError from "@/components/organisms/auth-nuevo/ingreso-externo-error/ingreso-externo-error";
import {
  ingresoExternoHref,
  isHandoffSystem,
  isStateValido,
  NOMBRE_SISTEMA_EXTERNO,
} from "@/lib/external-systems";
import { resolverIngresoExterno } from "./_lib/resolver";

type IngresoExternoPageProps = {
  searchParams: Promise<{
    externalSystem?: string | string[];
    state?: string | string[];
  }>;
};

/** Breve/Farma mandan acá al cliente para ingresar; vuelve a su sitio con code y state. */
export default async function IngresoExternoPage({ searchParams }: IngresoExternoPageProps) {
  const { externalSystem, state } = await searchParams;
  if (!isHandoffSystem(externalSystem) || !isStateValido(state)) {
    return <IngresoExternoError />;
  }

  const resultado = await resolverIngresoExterno(externalSystem, state);
  const volverAca = encodeURIComponent(ingresoExternoHref(externalSystem, state));

  if (resultado.tipo === "volver") redirect(resultado.url);
  // sessionExpired=1: con una cookie vieja, el ingreso no rebota de nuevo para acá.
  if (resultado.tipo === "sin-sesion") redirect(`/?sessionExpired=1&redirectTo=${volverAca}`);
  if (resultado.tipo === "sin-validar") redirect(`/validar-identidad?redirectTo=${volverAca}`);

  return <IngresoExternoError sitio={NOMBRE_SISTEMA_EXTERNO[externalSystem]} reintentable />;
}
