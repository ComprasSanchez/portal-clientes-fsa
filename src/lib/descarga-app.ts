export const APP_STORE_URL = "https://apps.apple.com/ar/app/sociosa/id6841638100";
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=ar.com.sanchezantoniolli.sociosa";

export type SistemaCelular = "ios" | "android" | "otro";

export function sistemaDelCelular(userAgent: string | null): SistemaCelular {
  const ua = userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "otro";
}

// null = no es un celular: se queda en el portal.
export function tiendaDelCelular(sistema: SistemaCelular): string | null {
  if (sistema === "ios") return APP_STORE_URL;
  if (sistema === "android") return PLAY_STORE_URL;
  return null;
}
