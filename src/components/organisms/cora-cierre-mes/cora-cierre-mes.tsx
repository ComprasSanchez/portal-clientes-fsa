"use client";

import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import GrupoPago from "@/components/molecules/cora/grupo-pago/grupo-pago";
import type { EstadoPago, GruposDePago } from "@/lib/cora-pago";
import { formatPortalCurrency } from "@/lib/portal-compras";
import styles from "./cora-cierre-mes.module.scss";

type CoraCierreMesProps = {
  /** Si se ofrece pagar con Mercado Pago además de "Que me contacten". */
  pagoOnline: boolean;
  pago: EstadoPago;
  codigoPago: string | null;
  grupos: GruposDePago;
  /** Pago armado sin los productos que no tienen stock: se avisa antes de abrirlo. */
  sinStock: { productos: string[]; total: number | null; seguir: () => void } | null;
  /** undefined = todavía no lo confirmó; null = confirmado sin número. */
  confirmado: string | null | undefined;
  confirmando: boolean;
  errorConfirmar: boolean;
  /** false: hay cambios sin guardar o no hay productos, y no se ofrecen los botones. */
  listo: boolean;
  onPagar: () => void;
  onContactar: () => void;
};

const conNumero = (codigo: string | null) => (codigo ? ` N° ${codigo}` : "");

/** Cierre del pedido del mes: pagar, pedir que lo contacten o confirmar, y el resultado. */
export default function CoraCierreMes({
  pagoOnline,
  pago,
  codigoPago,
  grupos,
  sinStock,
  confirmado,
  confirmando,
  errorConfirmar,
  listo,
  onPagar,
  onContactar,
}: CoraCierreMesProps) {
  const aCoordinar =
    grupos.aCoordinar.length > 0 ? (
      <GrupoPago
        titulo="Los coordinamos con vos"
        productos={grupos.aCoordinar}
        pie="Te escribimos por estos productos."
      />
    ) : null;

  if (pago === "aprobado" || grupos.pagados.length > 0) {
    return (
      <div className={styles.cierre}>
        <Alert color="success">
          ¡Listo! Recibimos tu pago y tu pedido{conNumero(codigoPago)} ya está confirmado. Lo
          empezamos a preparar.
        </Alert>
        {grupos.pagados.length > 0 ? aCoordinar : null}
      </div>
    );
  }
  if (pago === "verificando") return <Alert color="info">Estamos confirmando tu pago…</Alert>;
  if (pago === "pendiente") {
    return (
      <Alert color="info">
        Tu pago quedó pendiente. Cuando Mercado Pago lo acredite, confirmamos tu pedido y te
        avisamos.
      </Alert>
    );
  }
  if (confirmado !== undefined) {
    return (
      <Alert color="success">
        ¡Listo! Confirmaste tu pedido{conNumero(confirmado)}. Lo preparamos y te escribo para
        coordinar.
      </Alert>
    );
  }
  if (!listo) return null;

  const ocupado = confirmando || pago === "abriendo";
  const contactar = (variant: "primary" | "secondary") => (
    <PortalButton
      tone="cora"
      variant={variant}
      onClick={onContactar}
      loading={confirmando}
      disabled={ocupado}
    >
      Que me contacten
    </PortalButton>
  );
  const errorAlConfirmar = errorConfirmar ? (
    <Alert color="warning">
      No pudimos confirmar tu pedido. Intentá nuevamente en unos minutos.
    </Alert>
  ) : null;

  if (pago === "sinStock" && sinStock) {
    return (
      <div className={styles.cierre}>
        <Alert color="warning">
          Por ahora no hay stock de: {sinStock.productos.join(", ")}. Te escribimos para
          coordinarlo y el resto podés pagarlo ahora.
        </Alert>
        {errorAlConfirmar}
        <PortalButton tone="cora" onClick={sinStock.seguir} disabled={ocupado}>
          {sinStock.total === null
            ? "Pagar el resto"
            : `Pagar ${formatPortalCurrency(sinStock.total)}`}
        </PortalButton>
        {contactar("secondary")}
      </div>
    );
  }

  if (!pagoOnline) {
    return (
      <div className={styles.cierre}>
        {errorAlConfirmar}
        <PortalButton tone="cora" onClick={onContactar} loading={confirmando}>
          Confirmar pedido
        </PortalButton>
        <p className={styles.nota}>Si está todo bien, confirmalo y lo empezamos a preparar.</p>
      </div>
    );
  }

  const hayParaPagar = grupos.aPagar.length > 0 && pago !== "noPagable";

  return (
    <div className={styles.cierre}>
      {pago === "rechazado" ? (
        <Alert color="warning">
          El pago no se pudo hacer. Podés probar de nuevo o elegir que te contactemos.
        </Alert>
      ) : null}
      {pago === "error" ? (
        <Alert color="warning">
          No pudimos abrir el pago. Intentá nuevamente en unos minutos.
        </Alert>
      ) : null}
      {pago === "noPagable" ? (
        <Alert color="warning">
          Por ahora estos productos no se pueden pagar online. Elegí que te contactemos y los
          coordinamos.
        </Alert>
      ) : null}
      {errorAlConfirmar}

      {hayParaPagar ? (
        <>
          <GrupoPago
            titulo="Podés pagarlos ahora"
            productos={grupos.aPagar}
            pie={`Total: ${formatPortalCurrency(grupos.total)}`}
          />
          {aCoordinar}
          <PortalButton
            tone="cora"
            variant="mercadopago"
            onClick={onPagar}
            loading={pago === "abriendo"}
            disabled={ocupado}
          >
            Pagar con Mercado Pago
          </PortalButton>
          {contactar("secondary")}
          <p className={styles.nota}>
            Pagá ahora y lo empezamos a preparar, o te escribo para coordinar el pago.
          </p>
        </>
      ) : (
        <>
          {aCoordinar}
          {contactar("primary")}
        </>
      )}
    </div>
  );
}
