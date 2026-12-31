// Solo servidor: registra escaneos de QR en eventos-back (apartado Marketing).
import type { SistemaCelular } from "@/lib/descarga-app";

export type TipoQr = "DESCARGA_APP" | "ALTA_SUCURSAL";

const TIMEOUT_MS = 3000;

// Sin EVENTOS_API_URL o QR_ESCANEOS_CLAVE no registra nada; un error nunca frena al socio.
export async function registrarEscaneoQr(escaneo: {
  tipo: TipoQr;
  sucursal: string | null;
  sistema: SistemaCelular;
}): Promise<void> {
  const base = (process.env.EVENTOS_API_URL ?? "").trim().replace(/\/+$/, "");
  const clave = (process.env.QR_ESCANEOS_CLAVE ?? "").trim();
  if (!base || !clave) return;
  try {
    const res = await fetch(`${base}/qr/escaneos`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-qr-clave": clave },
      body: JSON.stringify({
        tipo: escaneo.tipo,
        sistema: escaneo.sistema,
        ...(escaneo.sucursal ? { sucursal: escaneo.sucursal } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) console.warn("[qr-escaneos] no se registró", { status: res.status, tipo: escaneo.tipo });
  } catch (error) {
    console.warn("[qr-escaneos] sin respuesta", { tipo: escaneo.tipo, error: String(error) });
  }
}
