/** Subida de receta por el cliente (CORA y magic-link) — no se borró nada, solo se oculta. */
export const RECETA_UPLOAD_ENABLED =
  process.env.NEXT_PUBLIC_CORA_RECETA_UPLOAD_ENABLED === "true";

/** Pago con Mercado Pago al confirmar el pedido mensual (magic-link) — no se
 * borró nada, solo se oculta. Con la variable sin setear o en false, el
 * pedido se confirma directo (choice "contactenme"), igual que antes de que
 * existiera el pago online. */
export const MERCADOPAGO_PAGO_ENABLED =
  process.env.NEXT_PUBLIC_CORA_MERCADOPAGO_PAGO_ENABLED === "true";

/** Campaña "Breve cumple 2 años" (sorteo por compra, octubre 2026). Además de
 * la variable, la campaña se apaga sola al pasar su fecha de fin (ver
 * `sorteo-campaign.ts`). Con la variable sin setear o en false, Sorteos y la
 * tarjeta de /socios funcionan como siempre (datos del CRM + botón). */
export const SORTEO_BREVE_ENABLED =
  process.env.NEXT_PUBLIC_SORTEO_BREVE_ACTIVO === "true";

/** Chat de Botmaker: le pasa al bot el DNI del cliente logueado para que lo salude por nombre. */
export const CHAT_DNI_ENABLED =
  process.env.NEXT_PUBLIC_CHAT_DNI_ACTIVO === "true";

/** Botón "Probar festejo" en Sorteos: confeti + aviso sin anotarse en el CRM. Nunca en prod. */
export const PROBAR_FESTEJO_SORTEO =
  process.env.NEXT_PUBLIC_PROBAR_FESTEJO === "true";

/** Muestra la imagen en "Sorteo actual" aunque no haya sorteo activo, para ver cómo queda. Temporal, nunca en prod. */
export const PROBAR_IMAGEN_SORTEO =
  process.env.NEXT_PUBLIC_PROBAR_IMAGEN_SORTEO === "true";
