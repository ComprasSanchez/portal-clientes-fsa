import { NextRequest, NextResponse } from "next/server";
import { limpiarCookiesDeSesion, pedirLogout } from "@/app/api/auth/_lib/logout";
import { isHandoffSystem } from "@/lib/external-systems";

/** Breve/Farma mandan acá al cliente para salir: cierra la sesión y lo devuelve a su sitio. */
export async function GET(req: NextRequest) {
  const externalSystem = req.nextUrl.searchParams.get("externalSystem");
  let upstream: Response | null = null;
  let destino: string | undefined;

  try {
    upstream = await pedirLogout(req, isHandoffSystem(externalSystem) ? { externalSystem } : undefined);
    if (upstream?.ok) {
      const data = (await upstream.json().catch(() => null)) as { redirectTo?: string } | null;
      destino = data?.redirectTo;
    }
  } catch {
    // Igual se borran las cookies del Portal.
  }

  if (!destino) {
    console.error("[salir-externo] sin dirección de vuelta", { externalSystem, status: upstream?.status });
  }

  const response = NextResponse.redirect(destino ?? new URL("/", req.url));
  limpiarCookiesDeSesion(response, req, upstream);
  return response;
}
