import { NextRequest } from "next/server";
import { proxyColaboradorDwh } from "@/app/api/_lib/colaborador-dwh";

// Datos de "Ranking de la empresa", desde el Data Warehouse (GET /ranking); mismos params que /resumen.
export async function GET(req: NextRequest) {
  return proxyColaboradorDwh(req, "ranking");
}
