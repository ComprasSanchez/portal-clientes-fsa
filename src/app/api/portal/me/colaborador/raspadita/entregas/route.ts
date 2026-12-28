import { NextRequest } from "next/server";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

/** Quién ganó qué y si ya se entregó (solo personal habilitado). */
export async function GET(req: NextRequest) {
  return forwardCalendario(req, "", "GET", "/portal/me/colaborador/raspadita/entregas");
}
