import { NextRequest, NextResponse } from "next/server";
import {
  buildForwardHeaders,
  fetchUpstream,
  getRequiredBaseUrl,
  jsonError,
  readJsonBody,
  withQueryParams,
} from "@/app/api/_lib/proxy";

/** Proxy del pedido del mes de CORA hacia bff-cliente-web. */
export async function forwardCiclo(
  req: NextRequest,
  method: "GET" | "POST" | "PATCH",
  cicloId: string,
  sufijo: string,
) {
  try {
    const base = getRequiredBaseUrl("NEXT_PUBLIC_FSA_SOCIOSA");
    if (!base) return jsonError("missing_upstream_base", 500);

    const { authorization, cookie, requestId } = buildForwardHeaders(req);
    const headers: HeadersInit = {
      "x-request-id": requestId,
      ...(authorization ? { Authorization: authorization } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    };

    const result = await fetchUpstream<unknown>({
      url: withQueryParams(req, `${base}/portal/me/ciclos/${encodeURIComponent(cicloId)}/${sufijo}`),
      method,
      headers,
      body: method === "GET" ? undefined : ((await readJsonBody<unknown>(req)) ?? {}),
    });
    if (!result.ok) return result.response;
    if (result.status === 204) return new NextResponse(null, { status: 204 });
    return NextResponse.json(result.data, { status: result.status });
  } catch (error) {
    return jsonError("proxy_failure", 500, String(error));
  }
}
