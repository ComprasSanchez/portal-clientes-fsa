import { NextRequest } from "next/server";
import { proxyColaboradorDwh } from "@/app/api/_lib/colaborador-dwh";

// Resumen del colaborador logueado, desde el Data Warehouse (GET /resumen).
export async function GET(req: NextRequest) {
  return proxyColaboradorDwh(req, "resumen");
}
