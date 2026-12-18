import { NextRequest, NextResponse } from "next/server";
import { sistemaDelCelular, tiendaDelCelular } from "@/lib/descarga-app";

// Link del QR de descarga: manda a la tienda según el celular.
export function GET(request: NextRequest) {
  const sistema = sistemaDelCelular(request.headers.get("user-agent"));
  const destino = tiendaDelCelular(sistema) ?? new URL("/", request.url).toString();

  const response = NextResponse.redirect(destino, 302);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Vary", "User-Agent");
  return response;
}
