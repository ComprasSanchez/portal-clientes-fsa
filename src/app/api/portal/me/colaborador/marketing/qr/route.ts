import { NextRequest } from "next/server";
import { fechaValida, forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";
import { jsonError } from "@/app/api/_lib/proxy";

/** Escaneos de QR y cuentas nuevas por día y sucursal (?desde=&hasta=). */
export async function GET(req: NextRequest) {
  const desde = req.nextUrl.searchParams.get("desde") ?? "";
  const hasta = req.nextUrl.searchParams.get("hasta") ?? "";
  if (!fechaValida(desde) || !fechaValida(hasta)) return jsonError("fecha_invalida", 400);
  const qs = new URLSearchParams({ desde, hasta });
  return forwardCalendario(req, `/qr?${qs.toString()}`, "GET", "/portal/me/colaborador/marketing");
}
