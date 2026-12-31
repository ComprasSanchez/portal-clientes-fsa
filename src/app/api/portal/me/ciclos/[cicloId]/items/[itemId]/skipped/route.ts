import type { NextRequest } from "next/server";
import { forwardCiclo } from "@/app/api/portal/me/ciclos/_lib/forward";

type Ctx = { params: Promise<{ cicloId: string; itemId: string }> };

/** El producto no va este mes. */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { cicloId, itemId } = await params;
  return forwardCiclo(req, "PATCH", cicloId, `items/${encodeURIComponent(itemId)}/skipped`);
}
