import { NextRequest } from "next/server";
import { jsonError } from "@/app/api/_lib/proxy";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

const ID_RE = /^[0-9a-f-]{36}$/i;

/** Marca (o desmarca) un premio como entregado. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_RE.test(id)) return jsonError("invalid_id", 400);
  return forwardCalendario(req, `/${id}`, "PUT", "/portal/me/colaborador/raspadita/entregas");
}
