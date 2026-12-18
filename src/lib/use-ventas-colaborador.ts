"use client";

import { useCallback, useEffect, useState } from "react";
import type { PeriodoVentas } from "@/lib/portal-ventas-colaborador";

/** Endpoints de las secciones de Ventas: todos con el mismo período y sucursal. */
export type RutaVentas = "resumen" | "mi-rendimiento" | "ranking";

const RUTAS_VENTAS: RutaVentas[] = ["resumen", "mi-rendimiento", "ranking"];

type ParamsVentas = { modo?: string; fecha?: string; sucursal?: string };
type Resultado = { status: number; body: unknown };
type Pedido = { promesa: Promise<Resultado>; hecho?: Resultado; vence: number };

// Respuestas guardadas por endpoint y filtro, para que cambiar de sección no vuelva a esperar.
const VIGENCIA_MS = 5 * 60_000;
const pedidos = new Map<string, Pedido>();

const claveDe = (ruta: RutaVentas, { modo, fecha, sucursal }: ParamsVentas) => {
  const params = new URLSearchParams();
  if (modo && fecha) {
    params.set("periodo", modo);
    params.set("fecha", fecha);
  }
  if (sucursal) params.set("sucursal", sucursal);
  return `${ruta}?${params}`;
};

/** Pide (o reusa el pedido en curso o guardado de) un endpoint; los errores no se guardan. */
const pedirVentas = (ruta: RutaVentas, params: ParamsVentas, forzar = false): Promise<Resultado> => {
  const clave = claveDe(ruta, params);
  const previo = pedidos.get(clave);
  if (previo && !forzar && previo.vence > Date.now()) return previo.promesa;

  const pedido: Pedido = { vence: Date.now() + VIGENCIA_MS, promesa: Promise.resolve({ status: 0, body: null }) };
  pedido.promesa = fetch(`/api/portal/me/colaborador/${clave}`, { cache: "no-store" })
    .then(async (response) => {
      const resultado = { status: response.status, body: response.ok ? await response.json() : null };
      if (response.ok) pedido.hecho = resultado;
      else pedidos.delete(clave);
      return resultado;
    })
    .catch((error: unknown) => {
      pedidos.delete(clave);
      throw error;
    });
  pedidos.set(clave, pedido);
  return pedido.promesa;
};

const guardado = (ruta: RutaVentas, params: ParamsVentas) => {
  const pedido = pedidos.get(claveDe(ruta, params));
  return pedido && pedido.vence > Date.now() ? (pedido.hecho ?? null) : null;
};

/** Al cambiar el filtro se piden todas las secciones juntas: al cambiar de sección solo se dibuja. */
const precargarVentas = (params: ParamsVentas) => {
  for (const ruta of RUTAS_VENTAS) void pedirVentas(ruta, params).catch(() => undefined);
};

const FORBIDDEN_ERROR = "Esta sección está disponible solo para colaboradores.";
const OPERADOR_ERROR =
  "No encontramos ventas asociadas a tu legajo. Si creés que es un error, consultá con RRHH.";
const RANGE_ERROR = "Revisá la fecha elegida e intentá nuevamente.";

type UseVentasColaboradorOptions = {
  enabled?: boolean;
  /** Día (YYYY-MM-DD) o mes (YYYY-MM). Sin período, el servidor devuelve el mes en curso. */
  periodo?: PeriodoVentas;
  /** cod_sucursal de la sucursal favorita del perfil. */
  sucursal?: string;
};

/** Datos de una sección de Ventas; de paso deja pedidas las demás con el mismo filtro. */
export const useVentasColaborador = <T>(
  ruta: RutaVentas,
  errorGenerico: string,
  { enabled = true, periodo, sucursal }: UseVentasColaboradorOptions = {},
) => {
  // Primitivos para que un objeto nuevo con el mismo período no vuelva a pedir.
  const modo = periodo?.modo;
  const fecha = periodo?.valor;
  const inicial = enabled ? guardado(ruta, { modo, fecha, sucursal }) : null;
  const [data, setData] = useState<T | null>(() => (inicial?.body as T | undefined) ?? null);
  const [isLoading, setIsLoading] = useState(enabled && !inicial);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (forzar = false, cancelado?: () => boolean) => {
      if (!enabled) {
        setData(null);
        setError(null);
        setIsLoading(false);
        return;
      }
      const params = { modo, fecha, sucursal };
      precargarVentas(params);
      const listo = forzar ? null : guardado(ruta, params);
      if (listo) {
        setData(listo.body as T);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const { status, body } = await pedirVentas(ruta, params, forzar);
        if (cancelado?.()) return;
        if (status === 401) {
          setData(null);
          return;
        }
        // 404: sin legajo o sin operador · 409: el legajo tiene más de un operador.
        const mensaje =
          status === 403
            ? FORBIDDEN_ERROR
            : status === 404 || status === 409
              ? OPERADOR_ERROR
              : status === 400
                ? RANGE_ERROR
                : status >= 300
                  ? errorGenerico
                  : null;
        setData(mensaje ? null : (body as T));
        setError(mensaje);
      } catch {
        if (cancelado?.()) return;
        setError(errorGenerico);
      } finally {
        if (!cancelado?.()) setIsLoading(false);
      }
    },
    [enabled, ruta, errorGenerico, modo, fecha, sucursal],
  );

  useEffect(() => {
    let cancelado = false;
    void load(false, () => cancelado);
    return () => {
      cancelado = true;
    };
  }, [load]);

  return { data, isLoading, error, refresh: () => load(true) };
};
