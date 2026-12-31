import type { NextRequest } from "next/server";
import { forwardCiclo } from "@/app/api/portal/me/ciclos/_lib/forward";

type Ctx = { params: Promise<{ cicloId: string }> };

/** Arma el pago del mes con Mercado Pago. */
export async function POST(req: NextRequest, { params }: Ctx) {
  const { cicloId } = await params;
  return forwardCiclo(req, "POST", cicloId, "pago/preferencia");
}
