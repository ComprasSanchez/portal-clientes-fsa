"use client";

import { useState } from "react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import AvisoAhora from "@/components/molecules/cora/aviso-ahora/aviso-ahora";
import BarraCambios from "@/components/molecules/cora/barra-cambios/barra-cambios";
import PageTitlebar from "@/components/molecules/page-titlebar/page-titlebar";
import CoraCierreMes from "@/components/organisms/cora-cierre-mes/cora-cierre-mes";
import CoraPedidoEntrega from "@/components/organisms/cora-pedido-entrega/cora-pedido-entrega";
import CoraPedidoProductos, {
  type ProductoEnPantalla,
} from "@/components/organisms/cora-pedido-productos/cora-pedido-productos";
import CoraRecetaPedido from "@/components/organisms/cora-receta-pedido/cora-receta-pedido";
import { TrackingViewSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import { gruposDePago } from "@/lib/cora-pago";
import {
  BORRADOR_VACIO,
  cambiosAGuardar,
  entregaGuardada,
  esMesCerrado,
  faltaElegirEntrega,
  mensajeParaCliente,
  productosDelMes,
  resumenCambios,
  type BorradorMensual,
} from "@/lib/cora-pedido-mensual";
import { cuandoTeEscribo } from "@/lib/cora-pedidos";
import { MERCADOPAGO_PAGO_ENABLED } from "@/lib/feature-flags";
import { confirmarPedidoMensual, guardarCambio } from "@/lib/portal-ciclos";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { useAuthLogisticaTracking } from "@/lib/use-auth-logistica-tracking";
import { useCoraPago } from "@/lib/use-cora-pago";
import { useCoraPedidoMensual } from "@/lib/use-cora-pedido-mensual";
import { useCoraRecetas } from "@/lib/use-cora-recetas";
import { usePortalExpedienteActual } from "@/lib/use-portal-expediente-actual";
import type { NavigateHome } from "@/types/home";
import type { PortalProductoOption } from "@/types/portal-productos";
import styles from "./cora-pedido-mensual.module.scss";

type CoraPedidoMensualProps = {
  cicloId: string;
  /** Resultado que trae el link al volver de Mercado Pago. */
  pagoStatus: string | null;
  onNavigate: NavigateHome;
};

/** "Mi pedido mensual": revisar productos, entrega y receta, y confirmar o pagar el mes. */
export default function CoraPedidoMensual({
  cicloId,
  pagoStatus,
  onNavigate,
}: CoraPedidoMensualProps) {
  const expedientes = usePortalExpedientesContext();
  const { refresh: refreshActual } = usePortalExpedienteActual({ enabled: true });
  const { refreshSilently: refreshSeguimiento } = useAuthLogisticaTracking({ cicloId });
  const mensual = useCoraPedidoMensual(cicloId);
  const recetas = useCoraRecetas();

  const refrescar = () =>
    Promise.all([
      mensual.refresh(),
      expedientes.refresh(),
      refreshActual(),
      refreshSeguimiento(),
    ]);
  const pago = useCoraPago(cicloId, pagoStatus, () => void refrescar());

  const [borrador, setBorrador] = useState<BorradorMensual>(BORRADOR_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [resultado, setResultado] = useState<"ok" | "error" | "cerrado" | null>(null);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [confirmado, setConfirmado] = useState<string | null | undefined>(undefined);
  const [errorConfirmar, setErrorConfirmar] = useState(false);

  const expediente = expedientes.items.find((e) => e.cicloActual?.cicloId === cicloId);
  const cuando = cuandoTeEscribo(expediente?.nextActionAt);
  const pedido = mensual.data;
  const cerrado = resultado === "cerrado" || esMesCerrado(mensual.error);
  const enPago = pago.estado === "abriendo" || pago.estado === "verificando";
  const soloLectura =
    cerrado || guardando || confirmando || enPago || confirmado !== undefined;

  const delMes = pedido ? productosDelMes(pedido) : [];
  const cantidadDe = (id: string, original: number) => borrador.cantidades[id] ?? original;
  const llevados = delMes.filter((i) => cantidadDe(i.id, i.plannedUnits) > 0);
  const quitados = delMes.filter((i) => cantidadDe(i.id, i.plannedUnits) === 0);
  const productos: ProductoEnPantalla[] = [
    ...llevados.map((i) => ({
      id: i.id,
      nombre: i.productoNombre || "Producto",
      detalle: [i.marcaNombre, i.pagado ? "Ya pagado" : null].filter(Boolean).join(" · ") || null,
      cantidad: cantidadDe(i.id, i.plannedUnits),
      pagado: i.pagado,
      ...(MERCADOPAGO_PAGO_ENABLED
        ? { precio: i.precio, precioBase: i.precioBase, descuentoPct: i.descuentoPct }
        : {}),
    })),
    ...borrador.agregados.map((a) => ({
      id: a.key,
      nombre: a.productoNombre,
      detalle: a.marcaNombre ?? null,
      cantidad: a.cantidadEnvasesPorCiclo,
    })),
  ];
  const sugeridos = [
    ...quitados.map((i) => ({ id: `q:${i.id}`, nombre: i.productoNombre || "Producto" })),
    ...(pedido?.treatmentItemsNotInCycle ?? [])
      .filter((t) => !borrador.agregados.some((a) => a.treatmentItemId === t.id))
      .map((t) => ({ id: `t:${t.id}`, nombre: t.productoNombre || "Producto" })),
  ];

  const cambios = pedido ? cambiosAGuardar(pedido, borrador) : [];
  const faltaEntrega = faltaElegirEntrega(borrador.entrega);
  const hayCambios = cambios.length > 0 || faltaEntrega;

  const cambiar = (nuevo: BorradorMensual) => {
    setResultado(null);
    setBorrador(nuevo);
  };

  const cambiarCantidad = (id: string, cantidad: number) => {
    if (!borrador.agregados.some((a) => a.key === id)) {
      return cambiar({ ...borrador, cantidades: { ...borrador.cantidades, [id]: cantidad } });
    }
    cambiar({
      ...borrador,
      agregados: borrador.agregados
        .map((a) => (a.key === id ? { ...a, cantidadEnvasesPorCiclo: cantidad } : a))
        .filter((a) => a.cantidadEnvasesPorCiclo > 0),
    });
  };

  const devolver = (itemId: string) => {
    const cantidades = { ...borrador.cantidades };
    delete cantidades[itemId];
    cambiar({ ...borrador, cantidades });
  };

  const sumarSugerido = (id: string) => {
    if (id.startsWith("q:")) return devolver(id.slice(2));
    const t = pedido?.treatmentItemsNotInCycle.find((x) => x.id === id.slice(2));
    if (!t) return;
    cambiar({
      ...borrador,
      agregados: [
        ...borrador.agregados,
        {
          key: id,
          treatmentItemId: t.id,
          productoNombre: t.productoNombre || "Producto",
          marcaNombre: t.marcaNombre ?? undefined,
          cantidadEnvasesPorCiclo: 1,
        },
      ],
    });
  };

  const sumarBuscado = (opcion: PortalProductoOption) => {
    const quitado = quitados.find((i) => i.productId === opcion.id);
    if (quitado) return devolver(quitado.id);
    cambiar({
      ...borrador,
      agregados: [
        ...borrador.agregados,
        {
          key: `p:${opcion.id}`,
          productoIdOrSkuExt: opcion.id,
          productoNombre: opcion.nombre,
          marcaNombre: opcion.laboratorio || undefined,
          cantidadEnvasesPorCiclo: 1,
        },
      ],
    });
  };

  const guardar = async () => {
    setGuardando(true);
    setResultado(null);
    let final: "ok" | "error" | "cerrado" = "ok";
    try {
      // De a uno y en orden: si uno falla, lo ya guardado queda y se recarga el pedido.
      for (const cambio of cambios) await guardarCambio(cicloId, cambio);
    } catch (error) {
      final = esMesCerrado(error) ? "cerrado" : "error";
      setErrorGuardar(mensajeParaCliente(error));
    }
    pago.reiniciar();
    await refrescar();
    setBorrador(BORRADOR_VACIO);
    setResultado(final);
    setGuardando(false);
  };

  const confirmar = async () => {
    setConfirmando(true);
    setErrorConfirmar(false);
    setResultado(null);
    try {
      setConfirmado(await confirmarPedidoMensual(cicloId));
      await refrescar();
    } catch (error) {
      if (esMesCerrado(error)) setResultado("cerrado");
      else setErrorConfirmar(true);
    } finally {
      setConfirmando(false);
    }
  };

  const titlebar = (
    <PageTitlebar
      tone="cora"
      title="Mi pedido mensual"
      backLabel="Volver a mis pedidos"
      onBack={() => onNavigate("mi-historial")}
    />
  );
  const avisoCerrado = (
    <Alert color="warning">
      Este mes ya se cerró y no se puede cambiar. Si necesitás algo, escribinos por WhatsApp.
    </Alert>
  );

  if (!pedido) {
    return (
      <section className={styles.vista}>
        {titlebar}
        {mensual.loading ? (
          <TrackingViewSkeleton variant="cora" />
        ) : cerrado ? (
          avisoCerrado
        ) : (
          <Alert color="warning">
            No pudimos cargar tu pedido. Intentá nuevamente en unos minutos.
          </Alert>
        )}
      </section>
    );
  }

  const guardada = entregaGuardada(pedido);
  const receta = expediente ? recetas.recetaDe(expediente.expedienteId) : undefined;

  return (
    <section className={styles.vista}>
      {titlebar}
      {cerrado ? (
        avisoCerrado
      ) : (
        <AvisoAhora
          titulo={cuando ? `Te escribo ${cuando}` : "Revisá tu pedido"}
          detalle={
            cuando
              ? "Hasta entonces podés cambiar lo que quieras."
              : "Hasta que te escriba, podés cambiar lo que quieras."
          }
        />
      )}

      <div className={styles.columnas}>
        <CoraPedidoProductos
          productos={productos}
          onCantidad={cambiarCantidad}
          onQuitar={(id) => cambiarCantidad(id, 0)}
          sugeridos={sugeridos}
          onSugerido={sumarSugerido}
          onBuscado={sumarBuscado}
          yaElegidos={[
            ...llevados.map((i) => i.productId),
            ...borrador.agregados.map((a) => a.productoIdOrSkuExt ?? ""),
          ]}
          soloLectura={soloLectura}
        />

        <div className={styles.columna}>
          <CoraPedidoEntrega
            entrega={borrador.entrega ?? guardada}
            onChange={(entrega) => cambiar({ ...borrador, entrega })}
            sucursalGuardada={
              pedido.sucursalEntregaId ? String(pedido.sucursalEntregaId) : ""
            }
            domicilioGuardado={pedido.domicilioEntregaId ?? ""}
            soloLectura={soloLectura}
          />

          {expediente && (receta || (recetas.subir && !cerrado)) ? (
            <Card tone="cora">
              <CoraRecetaPedido
                expediente={expediente}
                receta={receta}
                onUpload={cerrado ? undefined : recetas.subir}
              />
            </Card>
          ) : null}

          {resultado === "ok" ? (
            <Alert color="success">Listo, guardamos tus cambios.</Alert>
          ) : null}
          {resultado === "error" ? (
            <Alert color="warning">
              {errorGuardar ??
                "No pudimos guardar todos tus cambios. Revisá tu pedido e intentá nuevamente."}
            </Alert>
          ) : null}

          {!cerrado ? (
            <CoraCierreMes
              pagoOnline={MERCADOPAGO_PAGO_ENABLED}
              pago={pago.estado}
              codigoPago={pago.codigo}
              sinStock={pago.sinStock}
              grupos={gruposDePago(delMes)}
              confirmado={confirmado}
              confirmando={confirmando}
              errorConfirmar={errorConfirmar}
              listo={!hayCambios && !guardando && productos.length > 0}
              onPagar={() => void pago.pagar()}
              onContactar={() => void confirmar()}
            />
          ) : null}
        </div>
      </div>

      {hayCambios && !cerrado ? (
        <BarraCambios
          titulo={
            cambios.length === 0
              ? "Falta un dato"
              : cambios.length === 1
                ? "1 cambio"
                : `${cambios.length} cambios`
          }
          resumen={
            faltaEntrega
              ? borrador.entrega?.retiro
                ? "elegí en qué sucursal retirás"
                : "elegí a qué domicilio lo enviamos"
              : resumenCambios(cambios)
          }
        >
          <PortalButton
            tone="cora"
            size="sm"
            variant="secondary"
            onClick={() => cambiar(BORRADOR_VACIO)}
            disabled={guardando}
          >
            Descartar
          </PortalButton>
          <PortalButton
            tone="cora"
            size="sm"
            onClick={() => void guardar()}
            loading={guardando}
            disabled={faltaEntrega}
          >
            Guardar cambios
          </PortalButton>
        </BarraCambios>
      ) : null}
    </section>
  );
}
