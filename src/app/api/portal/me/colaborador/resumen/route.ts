import { NextRequest, NextResponse } from "next/server";
import {
  buildForwardHeaders,
  fetchUpstream,
  getRequiredBaseUrl,
  jsonError,
} from "@/app/api/_lib/proxy";
import type {
  PortalColaboradorResponse,
  PortalResumenColaboradorResponse,
} from "@/types/portal-colaborador";

// Resumen del colaborador logueado, desde el Data Warehouse (GET /v1/resumen).
// El legajo se resuelve acá con la sesión: el navegador nunca lo elige, así
// nadie puede pedir las ventas de otro operador.

// TODO: provisorio para trabajar la vista; sacar y usar el legajo de la sesión.
const LEGAJO_PRUEBA = "348";
// Sucursal favorita del perfil (cod_sucursal); si no viene, esta.
const SUCURSAL_POR_DEFECTO = "11";
const SUCURSAL_REGEX = /^\d+$/;

const hoyCordoba = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Cordoba",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// `dia` lleva YYYY-MM-DD y `mes` YYYY-MM; el Data Warehouse resuelve el rango y la comparación.
const FORMATO_FECHA = { dia: /^\d{4}-\d{2}-\d{2}$/, mes: /^\d{4}-\d{2}$/ } as const;

const fechaValida = (fecha: string) => {
  const completa = fecha.length === 7 ? `${fecha}-01` : fecha;
  const date = new Date(`${completa}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(completa);
};

// Sin período, el mes en curso.
const resolverPeriodo = (req: NextRequest) => {
  const params = req.nextUrl.searchParams;
  const periodo = params.get("periodo");
  const fecha = params.get("fecha");

  if (!periodo && !fecha) {
    return { periodo: "mes", fecha: hoyCordoba().slice(0, 7) };
  }
  if (periodo !== "dia" && periodo !== "mes") return null;
  if (!fecha || !FORMATO_FECHA[periodo].test(fecha) || !fechaValida(fecha)) return null;
  return { periodo, fecha };
};

export async function GET(req: NextRequest) {
  try {
    const sociosBase = getRequiredBaseUrl("NEXT_PUBLIC_FSA_SOCIOSA");
    const dwhBase = getRequiredBaseUrl("NEXT_PUBLIC_FSA_DATAWAREHOUSE_URL");
    if (!sociosBase || !dwhBase) {
      return jsonError("missing_upstream_base", 500);
    }

    const periodo = resolverPeriodo(req);
    if (!periodo) {
      return jsonError("invalid_period", 400);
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
    const legajo = LEGAJO_PRUEBA || colaborador.data.legajo?.trim();
    if (!legajo) {
      return jsonError("legajo_not_found", 404);
    }

    const sucursalParam = req.nextUrl.searchParams.get("sucursal")?.trim() ?? "";
    const sucursal = SUCURSAL_REGEX.test(sucursalParam) ? sucursalParam : SUCURSAL_POR_DEFECTO;
    const query = new URLSearchParams({ ...periodo, legajo, sucursal });
    const result = await fetchUpstream<PortalResumenColaboradorResponse>({
      url: `${dwhBase}/resumen?${query}`,
      headers,
      redirect: "manual",
    });

    if (!result.ok) {
      return result.response;
    }
    if (!result.data) {
      return jsonError("upstream_empty_response", 502);
    }

    return NextResponse.json(result.data, { status: result.status });
  } catch (error) {
    return jsonError("proxy_failure", 500, String(error));
  }
}
