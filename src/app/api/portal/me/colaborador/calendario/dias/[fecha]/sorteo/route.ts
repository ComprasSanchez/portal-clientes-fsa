import { NextRequest } from "next/server";
import { jsonError } from "@/app/api/_lib/proxy";
import { fechaValida, forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

const RAIZ = "/portal/me/colaborador/calendario";

type Ctx = { params: Promise<{ fecha: string }> };

/** Participantes, ganadores y plazo del sorteo de un día. */
export async function GET(req: NextRequest, { params }: Ctx) {
  const { fecha } = await params;
  if (!fechaValida(fecha)) return jsonError("invalid_fecha", 400);
  return forwardCalendario(req, `/dias/${fecha}/sorteo`, "GET", RAIZ);
}

/** Confirma los ganadores (una sola vez) y les avisa. */
export async function POST(req: NextRequest, { params }: Ctx) {
  const { fecha } = await params;
  if (!fechaValida(fecha)) return jsonError("invalid_fecha", 400);
  return forwardCalendario(req, `/dias/${fecha}/sorteo`, "POST", RAIZ);
}
