import { NextRequest } from "next/server";
import { proxyColaboradorDwh } from "@/app/api/_lib/colaborador-dwh";

// Datos de "Cómo te fue", desde el Data Warehouse (GET /mi-rendimiento); mismos params que /resumen.
export async function GET(req: NextRequest) {
  return proxyColaboradorDwh(req, "mi-rendimiento");
}
