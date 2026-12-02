// Achica una foto en el navegador antes de subirla (WebP mantiene el fondo transparente).

const LADO_MAXIMO = 1000;
const CALIDAD = 0.85;

/** Devuelve la imagen en WebP (base64 sin el prefijo data:), con el lado mayor en LADO_MAXIMO px. */
export async function achicarImagen(archivo: File): Promise<{ imagenBase64: string; tipo: string }> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // Safari viejo no exporta WebP: en ese caso queda PNG.
  let dataUrl = canvas.toDataURL("image/webp", CALIDAD);
  let tipo = "image/webp";
  if (!dataUrl.startsWith("data:image/webp")) {
    dataUrl = canvas.toDataURL("image/png");
    tipo = "image/png";
  }
  return { imagenBase64: dataUrl.slice(dataUrl.indexOf(",") + 1), tipo };
}
