import { NextRequest } from "next/server";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

/** "Sorteo fin de año": si participa, si ya se puede raspar y qué ganó. */
export async function GET(req: NextRequest) {
  return forwardCalendario(req, "", "GET", "/portal/me/colaborador/raspadita");
}
