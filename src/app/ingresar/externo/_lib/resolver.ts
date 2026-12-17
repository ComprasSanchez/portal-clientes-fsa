import { cookies } from "next/headers";
import { getRequiredBaseUrl } from "@/app/api/_lib/proxy";
import type { IdentidadStatus } from "@/lib/auth-nuevo";
import type { ExternalHandoffSystem } from "@/lib/external-systems";

export type ResultadoIngresoExterno =
  | { tipo: "volver"; url: string }
  | { tipo: "sin-sesion" }
  | { tipo: "sin-validar" }
  | { tipo: "error" };

/** Con sesión e identidad validada, pide la dirección de vuelta al sitio externo (con code y state). */
export async function resolverIngresoExterno(
  externalSystem: ExternalHandoffSystem,
  state: string,
): Promise<ResultadoIngresoExterno> {
  const cookieStore = await cookies();
  if (!cookieStore.get("sid")?.value) return { tipo: "sin-sesion" };

  const authBase = getRequiredBaseUrl("NEXT_PUBLIC_FSA_AUTH");
  if (!authBase) return { tipo: "error" };
  const webBase = authBase.replace(/\/auth\/?$/, "/web");
  const headers = { Accept: "application/json", Cookie: cookieStore.toString() };

  try {
    const identidad = await fetch(`${webBase}/me/identidad`, {
      headers,
      cache: "no-store",
      redirect: "manual",
    });
    if (identidad.status === 401) return { tipo: "sin-sesion" };
    if (!identidad.ok) return { tipo: "error" };
    const { status } = (await identidad.json()) as { status?: IdentidadStatus };
    if (status !== "LINKED") return { tipo: "sin-validar" };

    const pase = await fetch(`${authBase}/external-handoff`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ external_system: externalSystem, state }),
      cache: "no-store",
      redirect: "manual",
    });
    if (pase.status === 401) return { tipo: "sin-sesion" };
    if (!pase.ok) {
      console.error("[ingreso-externo] no se pudo volver al sitio", {
        externalSystem,
        status: pase.status,
      });
      return { tipo: "error" };
    }
    const { redirect_to: url } = (await pase.json()) as { redirect_to?: string };
    return url ? { tipo: "volver", url } : { tipo: "error" };
  } catch {
    return { tipo: "error" };
  }
}
