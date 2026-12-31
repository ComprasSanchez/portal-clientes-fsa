export const APP_STORE_URL = "https://apps.apple.com/ar/app/sociosa/id6841638100";
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=ar.com.sanchezantoniolli.sociosa";

// Código de proveedor de App Store Connect: sin él Apple ignora la campaña.
const APPLE_PROVIDER_TOKEN = "129871986";

export type SistemaCelular = "ios" | "android" | "otro";

export function sistemaDelCelular(userAgent: string | null): SistemaCelular {
  const ua = userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "otro";
}

// `?s=` del QR: cod_sucursal (solo dígitos); cualquier otra cosa se ignora.
export function sucursalDelQr(valor: string | null): string | null {
  const limpio = valor?.trim() ?? "";
  return /^\d{1,4}$/.test(limpio) ? limpio : null;
}

export function campaniaDeSucursal(sucursal: string): string {
  return `sucursal_${sucursal}`;
}

// null = no es un celular: se queda en el portal.
export function tiendaDelCelular(
  sistema: SistemaCelular,
  sucursal: string | null = null,
): string | null {
  if (sistema === "otro") return null;
  if (!sucursal) return sistema === "ios" ? APP_STORE_URL : PLAY_STORE_URL;

  const campania = campaniaDeSucursal(sucursal);
  if (sistema === "ios") {
    const url = new URL(APP_STORE_URL);
    url.searchParams.set("pt", APPLE_PROVIDER_TOKEN);
    url.searchParams.set("ct", campania);
    url.searchParams.set("mt", "8");
    return url.toString();
  }

  const url = new URL(PLAY_STORE_URL);
  const referrer = new URLSearchParams({
    utm_source: "qr_sucursal",
    utm_medium: "qr",
    utm_campaign: campania,
  });
  url.searchParams.set("referrer", referrer.toString());
  return url.toString();
}
