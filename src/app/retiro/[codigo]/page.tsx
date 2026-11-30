import { redirect } from "next/navigation";

type RetiroCodigoPageProps = {
  params: Promise<{ codigo: string }>;
};

/**
 * Destino del QR impreso de cada sucursal: `/retiro/<codigo>`. Lleva al calendario
 * dentro de /socios, que retira los regalos y limpia el código de la URL.
 * Sin sesión, el middleware manda antes al login y vuelve acá.
 */
export default async function RetiroCodigoPage({ params }: RetiroCodigoPageProps) {
  const { codigo } = await params;
  redirect(`/socios?view=fin-de-anio-calendario&retiro=${encodeURIComponent(codigo)}`);
}
