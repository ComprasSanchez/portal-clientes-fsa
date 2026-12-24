import type { Metadata } from "next";
import VolverALaApp from "@/components/organisms/volver-a-la-app/volver-a-la-app";
import { linkVueltaPago, textoVueltaPago } from "@/lib/volver-a-la-app";

export const metadata: Metadata = { title: "Volver a SocioSA" };

type PageProps = {
  searchParams: Promise<{ cicloId?: string; pagoStatus?: string }>;
};

/** Mercado Pago vuelve acá cuando el pago se hizo desde la app; la página devuelve a SocioSA. */
export default async function PagoAppPage({ searchParams }: PageProps) {
  const { cicloId, pagoStatus } = await searchParams;
  return <VolverALaApp link={linkVueltaPago(cicloId, pagoStatus)} titulo={textoVueltaPago(pagoStatus)} />;
}
