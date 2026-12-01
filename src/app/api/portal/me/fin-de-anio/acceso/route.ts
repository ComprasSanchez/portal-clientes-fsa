import { NextRequest, NextResponse } from "next/server";
import { buildForwardHeaders, fetchUpstream, getRequiredBaseUrl } from "@/app/api/_lib/proxy";
import { isFinDeAnioVisible } from "@/lib/fin-de-anio";

/**
 * Si la persona ve "Fin de año". Lo decide el BFF: los clientes siempre (desde el 1/12) y los
 * colaboradores solo si están en FIN_DE_ANIO_DNIS (esos, aunque no sea 1/12).
 * Si el BFF no responde, se trata como cliente.
 */
export async function GET(req: NextRequest) {
  const porFecha = isFinDeAnioVisible();
  try {
    const base = getRequiredBaseUrl("NEXT_PUBLIC_FSA_SOCIOSA");
    if (!base) return NextResponse.json({ visible: porFecha });
    const { authorization, cookie, requestId } = buildForwardHeaders(req);
    const result = await fetchUpstream<{ visible?: boolean; enLista?: boolean }>({
      url: `${base}/portal/me/fin-de-anio/acceso`,
      headers: {
        "x-request-id": requestId,
        ...(authorization ? { Authorization: authorization } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
      },
    });
    if (!result.ok) return NextResponse.json({ visible: porFecha });
    const { visible, enLista } = result.data ?? {};
    return NextResponse.json({ visible: visible === true && (enLista === true || porFecha) });
  } catch {
    return NextResponse.json({ visible: porFecha });
  }
}
