import { NextRequest, NextResponse } from "next/server";
import {
  buildForwardHeaders,
  fetchUpstream,
  getRequiredBaseUrl,
  jsonError,
} from "@/app/api/_lib/proxy";
import type {
  PortalColaboradorResponse,
  PortalVentasColaboradorResponse,
} from "@/types/portal-colaborador";

// Ventas del colaborador logueado, desde el Data Warehouse (GET /v1/ventas).
// El legajo se resuelve acá con la sesión: el navegador nunca lo elige, así
// nadie puede pedir las ventas de otro operador.

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_MESES = 3;

const hoyCordoba = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Cordoba",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const fechaValida = (fecha: string) => {
  if (!FECHA_REGEX.test(fecha)) return false;
  const date = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(fecha);
};

const superaMaximo = (desde: string, hasta: string) => {
  const limite = new Date(`${desde}T00:00:00Z`);
  limite.setUTCMonth(limite.getUTCMonth() + MAX_MESES);
  return new Date(`${hasta}T00:00:00Z`) > limite;
};

// Sin rango, el mes en curso hasta hoy (como hacía el backend anterior).
const resolverRango = (req: NextRequest) => {
  const params = req.nextUrl.searchParams;
  const desde = params.get("desde");
  const hasta = params.get("hasta");

  if (!desde && !hasta) {
    const hoy = hoyCordoba();
    return { desde: `${hoy.slice(0, 8)}01`, hasta: hoy };
  }

  if (!desde || !hasta || !fechaValida(desde) || !fechaValida(hasta)) return null;
  if (desde > hasta || superaMaximo(desde, hasta)) return null;
  return { desde, hasta };
};

type DataWarehouseVentas = Omit<PortalVentasColaboradorResponse, "resumen"> & {
  resumen: Omit<PortalVentasColaboradorResponse["resumen"], "ticket_promedio"> & {
    ticket_promedio: number;
  };
};

export async function GET(req: NextRequest) {
  try {
    const sociosBase = getRequiredBaseUrl("NEXT_PUBLIC_FSA_SOCIOSA");
    const dwhBase = getRequiredBaseUrl("NEXT_PUBLIC_FSA_DATAWAREHOUSE_URL");
    if (!sociosBase || !dwhBase) {
      return jsonError("missing_upstream_base", 500);
    }

    const rango = resolverRango(req);
    if (!rango) {
      return jsonError("invalid_range", 400);
    }

    const { authorization, cookie, requestId } = buildForwardHeaders(req);
    if (!authorization && !cookie) {
      return jsonError("missing_session_or_authorization", 401);
    }

    const headers: HeadersInit = {
      "x-request-id": requestId,
      ...(authorization ? { Authorization: authorization } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    };

    const colaborador = await fetchUpstream<PortalColaboradorResponse>({
      url: `${sociosBase}/portal/me/colaborador`,
      headers,
    });
    if (!colaborador.ok) {
      return colaborador.response;
    }
    if (!colaborador.data?.es_colaborador) {
      return jsonError("not_colaborador", 403);
    }
    const legajo = colaborador.data.legajo?.trim();
    if (!legajo) {
      return jsonError("legajo_not_found", 404);
    }

    const query = new URLSearchParams({ ...rango, legajo });
    const result = await fetchUpstream<DataWarehouseVentas>({
      url: `${dwhBase}/ventas?${query}`,
      headers,
      redirect: "manual",
    });

    if (!result.ok) {
      return result.response;
    }
    if (!result.data) {
      return jsonError("upstream_empty_response", 502);
    }

    const { resumen } = result.data;
    const body: PortalVentasColaboradorResponse = {
      ...result.data,
      resumen: {
        ...resumen,
        // Sin tickets el DWH devuelve 0; la vista muestra "—".
        ticket_promedio: resumen.tickets > 0 ? resumen.ticket_promedio : null,
      },
    };

    return NextResponse.json(body, { status: result.status });
  } catch (error) {
    return jsonError("proxy_failure", 500, String(error));
  }
}
