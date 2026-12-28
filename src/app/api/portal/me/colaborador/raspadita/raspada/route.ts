import { NextRequest } from "next/server";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

/** Raspar: repetirlo devuelve el mismo premio. */
export async function POST(req: NextRequest) {
  return forwardCalendario(req, "/raspada", "POST", "/portal/me/colaborador/raspadita");
}
