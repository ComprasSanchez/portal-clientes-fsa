import { normalizeText } from "@/lib/portal-profile";
import type { PortalPerfilDomicilio } from "@/types/portal-profile";

export const getDomicilioLabel = (domicilio: PortalPerfilDomicilio) => {
  const street = [normalizeText(domicilio.calle), normalizeText(domicilio.numero)]
    .filter(Boolean)
    .join(" ");
  const locality = [normalizeText(domicilio.ciudad), normalizeText(domicilio.provincia)]
    .filter(Boolean)
    .join(", ");
  const label =
    [street, locality].filter(Boolean).join(" - ") ||
    normalizeText(domicilio.etiqueta) ||
    "Domicilio";

  return domicilio.principal ? `${label} - Principal` : label;
};
