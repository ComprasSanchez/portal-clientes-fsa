import type { NextRequest } from "next/server";
import { forwardCiclo } from "@/app/api/portal/me/ciclos/_lib/forward";

type Ctx = { params: Promise<{ cicloId: string }> };

/** Productos del pedido del mes: verlos y sumar uno. */
export async function GET(req: NextRequest, { params }: Ctx) {
  const { cicloId } = await params;
  return forwardCiclo(req, "GET", cicloId, "items");
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const { cicloId } = await params;
  return forwardCiclo(req, "POST", cicloId, "items");
}
