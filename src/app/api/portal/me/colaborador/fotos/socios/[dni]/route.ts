import { NextRequest } from "next/server";
import { jsonError } from "@/app/api/_lib/proxy";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

const RAIZ = "/portal/me/colaborador/fotos";
const DNI_RE = /^\d{6,9}$/;

type Ctx = { params: Promise<{ dni: string }> };

/** Socio por DNI y las fotos que ya tiene (solo personal habilitado). */
export async function GET(req: NextRequest, { params }: Ctx) {
  const { dni } = await params;
  if (!DNI_RE.test(dni)) return jsonError("invalid_dni", 400);
  return forwardCalendario(req, `/socios/${dni}`, "GET", RAIZ);
}

/** Sube una foto con Papá Noel a ese socio. */
export async function POST(req: NextRequest, { params }: Ctx) {
  const { dni } = await params;
  if (!DNI_RE.test(dni)) return jsonError("invalid_dni", 400);
  return forwardCalendario(req, `/socios/${dni}`, "POST", RAIZ);
}
