import { NextRequest } from "next/server";
import { forwardCalendario } from "@/app/api/portal/me/calendario/_lib/forward";

/** Mis fotos con Papá Noel. */
export async function GET(req: NextRequest) {
  return forwardCalendario(req, "", "GET", "/portal/me/fotos");
}
