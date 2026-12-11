import { NextRequest } from "next/server";
import { jsonError } from "@/app/api/_lib/proxy";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Ctx = { params: Promise<{ id: string }> };

/** Borra una foto subida por error (solo personal habilitado). */
export async function DELETE(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  if (!UUID_RE.test(id)) return jsonError("invalid_id", 400);
  return forwardCalendario(req, `/${id}`, "DELETE", "/portal/me/colaborador/fotos");
}
