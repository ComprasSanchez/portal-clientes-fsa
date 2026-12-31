"use client";

import { useEffect, useRef, useState } from "react";
import { estadoPorErrorDePago, pedidoPagado, type EstadoPago } from "@/lib/cora-pago";
import { fetchSeguimiento, iniciarPago } from "@/lib/portal-ciclos";
import type { PagoIniciado } from "@/types/portal-pedido-mensual";

const INTENTOS = 5;
const ESPERA_MS = 2500;

const DEL_LINK: Record<string, EstadoPago> = {
  approved: "verificando",
  rejected: "rechazado",
  pending: "pendiente",
};

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Pago del pedido del mes con Mercado Pago. Al volver (`pagoStatus` del link) revisa
 * si el pedido quedó confirmado; si tarda, confía en lo que dijo Mercado Pago.
 */
export function useCoraPago(
  cicloId: string,
  pagoStatus: string | null,
  onPagado: () => void,
) {
  const [estado, setEstado] = useState<EstadoPago>(DEL_LINK[pagoStatus ?? ""] ?? "inicial");
  const [codigo, setCodigo] = useState<string | null>(null);
  const [armado, setArmado] = useState<PagoIniciado | null>(null);
  const onPagadoRef = useRef(onPagado);
  useEffect(() => {
    onPagadoRef.current = onPagado;
  }, [onPagado]);

  useEffect(() => {
    if (pagoStatus !== "approved") return;
    let cancelado = false;
    void (async () => {
      let pagado: string | null | undefined;
      for (let i = 0; i < INTENTOS && pagado === undefined && !cancelado; i++) {
        if (i > 0) await esperar(ESPERA_MS);
        pagado = await fetchSeguimiento(cicloId).then(pedidoPagado, () => undefined);
      }
      if (cancelado) return;
      setCodigo(pagado ?? null);
      setEstado("aprobado");
      onPagadoRef.current();
    })();
    return () => {
      cancelado = true;
    };
  }, [cicloId, pagoStatus]);

  // Si vuelve con "atrás" desde Mercado Pago, el navegador puede mostrar la página como quedó.
  useEffect(() => {
    const alVolver = (event: PageTransitionEvent) => {
      if (event.persisted) setEstado((actual) => (actual === "abriendo" ? "inicial" : actual));
    };
    window.addEventListener("pageshow", alVolver);
    return () => window.removeEventListener("pageshow", alVolver);
  }, []);

  const abrir = (initPoint: string) => {
    setEstado("abriendo");
    window.location.assign(initPoint);
  };

  const pagar = async () => {
    setEstado("abriendo");
    try {
      const iniciado = await iniciarPago(cicloId);
      if (iniciado.productosACoordinar.some((p) => p.motivo === "SIN_STOCK")) {
        setArmado(iniciado);
        setEstado("sinStock");
        return;
      }
      abrir(iniciado.initPoint);
    } catch (error) {
      const siguiente = estadoPorErrorDePago(error);
      setEstado(siguiente);
      if (siguiente === "aprobado") onPagado();
    }
  };

  /** Cambió el pedido: el pago ya armado (o su error) no vale más. */
  const reiniciar = () => {
    setArmado(null);
    setEstado("inicial");
  };

  const sinStock = armado
    ? {
        productos: armado.productosACoordinar
          .filter((p) => p.motivo === "SIN_STOCK")
          .map((p) => p.producto),
        total: armado.total,
        seguir: () => abrir(armado.initPoint),
      }
    : null;

  return { estado, codigo, pagar, reiniciar, sinStock };
}
