import { after, NextRequest, NextResponse } from "next/server";
import { sistemaDelCelular, sucursalDelQr, tiendaDelCelular } from "@/lib/descarga-app";
import { registrarEscaneoQr } from "@/lib/qr-escaneos";

// Link del QR de descarga: manda a la tienda según el celular (`?s=` = sucursal del QR).
export function GET(request: NextRequest) {
  const sistema = sistemaDelCelular(request.headers.get("user-agent"));
  const sucursal = sucursalDelQr(request.nextUrl.searchParams.get("s"));
  const destino = tiendaDelCelular(sistema, sucursal) ?? new URL("/", request.url).toString();

  after(() => registrarEscaneoQr({ tipo: "DESCARGA_APP", sucursal, sistema }));

  const response = NextResponse.redirect(destino, 302);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Vary", "User-Agent");
  return response;
}
