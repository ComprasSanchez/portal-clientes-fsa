// Achica una foto en el navegador antes de subirla (WebP mantiene el fondo transparente).

const LADO_MAXIMO = 1000;
const CALIDAD = 0.85;

type OpcionesAchicar = {
  ladoMaximo?: number;
  /** Calidades a probar en orden: si una pasa `maxBytes`, se usa la siguiente. */
  calidades?: number[];
  maxBytes?: number;
  /** false = foto común: si el navegador no exporta WebP, queda JPG en vez de PNG (pesa mucho menos). */
  transparente?: boolean;
};

const bytesDeBase64 = (base64: string) => Math.floor((base64.length * 3) / 4);

/** Devuelve la imagen en WebP (base64 sin el prefijo data:), con el lado mayor en `ladoMaximo` px. */
export async function achicarImagen(
  archivo: File,
  { ladoMaximo = LADO_MAXIMO, calidades = [CALIDAD], maxBytes, transparente = true }: OpcionesAchicar = {},
): Promise<{ imagenBase64: string; tipo: string }> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let resultado = { imagenBase64: "", tipo: "image/webp" };
  for (const calidad of calidades) {
    let dataUrl = canvas.toDataURL("image/webp", calidad);
    let tipo = "image/webp";
    // Safari viejo no exporta WebP.
    if (!dataUrl.startsWith("data:image/webp")) {
      tipo = transparente ? "image/png" : "image/jpeg";
      dataUrl = canvas.toDataURL(tipo, calidad);
    }
    resultado = { imagenBase64: dataUrl.slice(dataUrl.indexOf(",") + 1), tipo };
    if (!maxBytes || bytesDeBase64(resultado.imagenBase64) <= maxBytes) break;
  }
  return resultado;
}
