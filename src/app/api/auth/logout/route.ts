import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/app/api/_lib/proxy";
import { limpiarCookiesDeSesion, pedirLogout } from "@/app/api/auth/_lib/logout";

const buildUpstreamErrorResponse = async (upstream: Response) => {
  const contentType = upstream.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const data = await upstream.json().catch(() => null);
    return NextResponse.json(
      data ?? { ok: false, error: "upstream_error" },
      {
        status: upstream.status,
      },
    );
  }

  const text = await upstream.text().catch(() => "upstream_error");
  return jsonError(text || "upstream_error", upstream.status);
};

export async function POST(req: NextRequest) {
  try {
    const upstream = await pedirLogout(req);

    if (!upstream) {
      return jsonError("missing_upstream_base", 500);
    }

    // Si la sesión ya se había cerrado desde otra app (Cronicos/Compras), el
    // bff responde error; igual hay que borrar las cookies locales, si no el
    // usuario queda con una sid muerta y no puede salir.
    if (!upstream.ok) {
      const response = await buildUpstreamErrorResponse(upstream);
      limpiarCookiesDeSesion(response, req, upstream);
      return response;
    }

    const response =
      upstream.status === 204
        ? new NextResponse(null, { status: 204 })
        : NextResponse.json(await upstream.json().catch(() => ({ ok: true })), {
            status: upstream.status,
          });

    limpiarCookiesDeSesion(response, req, upstream);
    return response;
  } catch {
    return jsonError("proxy_failure", 503);
  }
}
