import { NextRequest } from "next/server";
import { jsonError } from "@/app/api/_lib/proxy";
import { fechaValida, forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

const RAIZ = "/portal/me/colaborador/calendario";

type Ctx = { params: Promise<{ fecha: string }> };

/** Sube o reemplaza la foto del premio del sorteo. */
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { fecha } = await params;
  if (!fechaValida(fecha)) return jsonError("invalid_fecha", 400);
  return forwardCalendario(req, `/dias/${fecha}/imagen`, "PUT", RAIZ);
}

/** Quita la foto del premio. */
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const { fecha } = await params;
  if (!fechaValida(fecha)) return jsonError("invalid_fecha", 400);
  return forwardCalendario(req, `/dias/${fecha}/imagen`, "DELETE", RAIZ);
}
