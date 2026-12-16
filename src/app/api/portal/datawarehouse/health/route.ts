import { NextRequest, NextResponse } from "next/server";
import {
  fetchUpstream,
  getRequiredBaseUrl,
  jsonError,
} from "@/app/api/_lib/proxy";

export async function GET(req: NextRequest) {
  try {
    const sid = req.cookies.get("sid")?.value;
    const authHeader = req.headers.get("authorization");

    if (!sid && !authHeader) {
      return jsonError("missing_session_or_authorization", 401);
    }

    const base = getRequiredBaseUrl("NEXT_PUBLIC_FSA_DATAWAREHOUSE_URL");
    if (!base) {
      return jsonError("missing_upstream_base", 500);
    }

    const headers: HeadersInit = authHeader
      ? { Authorization: authHeader }
      : { Cookie: `sid=${sid}` };

    const result = await fetchUpstream({
      url: `${base}/health`,
      headers,
      redirect: "manual",
    });

    if (!result.ok) {
      return result.response;
    }

    return NextResponse.json(result.data ?? { ok: true }, { status: result.status });
  } catch (error) {
    return jsonError("proxy_failure", 500, String(error));
  }
}
