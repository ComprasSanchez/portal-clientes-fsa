"use client";

import { useEffect, useState } from "react";
import { FileText, MessageCircle, Pill, Store, Truck } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import PriceTag from "@/components/atoms/price-tag/price-tag";
import AvisoAhora from "@/components/molecules/cora/aviso-ahora/aviso-ahora";
import BarraCarrito from "@/components/molecules/cora/barra-carrito/barra-carrito";
import FrecuenciaSelect from "@/components/molecules/cora/frecuencia-select/frecuencia-select";
import PedidoPasos from "@/components/molecules/cora/pedido-pasos/pedido-pasos";
import PedidoResumen from "@/components/molecules/cora/pedido-resumen/pedido-resumen";
import PedidoRevision from "@/components/molecules/cora/pedido-revision/pedido-revision";
import { fetchAllSucursales } from "@/components/molecules/expedientes/SucursalPickerField";
import { RecetaDropzone } from "@/components/molecules/receta-dropzone/receta-dropzone";
import CoraCarrito from "@/components/organisms/cora-carrito/cora-carrito";
import CoraPedidoContacto from "@/components/organisms/cora-pedido-contacto/cora-pedido-contacto";
import CoraPedidoEntrega from "@/components/organisms/cora-pedido-entrega/cora-pedido-entrega";
import CoraPedidoListo from "@/components/organisms/cora-pedido-listo/cora-pedido-listo";
import CoraPedidoProductos from "@/components/organisms/cora-pedido-productos/cora-pedido-productos";
import { getDomicilioLabel } from "@/helpers/expedientes-management.helpers";
import { trackEvent } from "@/lib/analytics";
import {
  armarPedido,
  conPrecios,
  contactosParaEscribir,
  desdeBuscador,
  desdeRecurrente,
  desdeRepetidos,
  faltaParaSeguir,
  PASOS_NUEVO_PEDIDO,
  textoContacto,
  totalConPrecio,
  type ProductoElegido,
} from "@/lib/cora-nuevo-pedido";
import type { EntregaElegida } from "@/lib/cora-pedido-mensual";
import { cuandoTeEscribo, type ProductoRepetido } from "@/lib/cora-pedidos";
import { RECETA_UPLOAD_ENABLED } from "@/lib/feature-flags";
import { formatPortalCurrency } from "@/lib/portal-compras";
import { crearPedido, CrearPedidoError } from "@/lib/portal-crear-pedido";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { pickPreferredAfiliacion, pickPreferredDomicilio } from "@/lib/portal-profile";
import { usePortalExpedienteActual } from "@/lib/use-portal-expediente-actual";
import { subirRecetaPedido } from "@/lib/use-portal-recetas";
import { usePreciosProductos } from "@/lib/use-precios-productos";
import { useProductosRecurrentes } from "@/lib/use-productos-recurrentes";
import type { NavigateHome } from "@/types/home";
import type { PortalSucursalOption } from "@/types/portal-sucursales";
import styles from "./cora-nuevo-pedido.module.scss";

type CoraNuevoPedidoProps = {
  /** Productos de un pedido anterior, ya sumados ("Repetir"). */
  repetir: ProductoRepetido[];
  onNavigate: NavigateHome;
};

type Listo = { cicloId: string | null; texto: string; recetaFallo: boolean };

const SIGUIENTE = ["Continuar", "Revisar pedido", "Confirmar pedido"];

/** "Armemos tu pedido": productos y receta, entrega y revisión. */
export default function CoraNuevoPedido({ repetir, onNavigate }: CoraNuevoPedidoProps) {
  const { perfil } = usePortalPerfilContext();
  const expedientes = usePortalExpedientesContext();
  const { refresh: refreshActual } = usePortalExpedienteActual({ enabled: true });
  const recurrentes = useProductosRecurrentes();
  const precios = usePreciosProductos([...repetir, ...recurrentes.data].map((p) => p.id));

  const [paso, setPaso] = useState(0);
  const [elegidos, setProductos] = useState<ProductoElegido[]>(() => desdeRepetidos(repetir));
  const [verCarrito, setVerCarrito] = useState(false);
  const [receta, setReceta] = useState<File | null>(null);
  // null = todavía no tocó nada: se ofrece retirar en su sucursal favorita.
  const [entregaElegida, setEntrega] = useState<EntregaElegida | null>(null);
  const [sucursales, setSucursales] = useState<PortalSucursalOption[]>([]);
  const [dia, setDia] = useState("");
  const [contactoId, setContactoId] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState<Listo | null>(null);

  useEffect(() => {
    let vigente = true;
    void fetchAllSucursales().then((lista) => {
      if (vigente) setSucursales(lista);
    });
    return () => {
      vigente = false;
    };
  }, []);

  const productos = conPrecios(elegidos, precios.data);
  const favorita = perfil?.sucursalFavorita
    ? sucursales.find((s) => String(s.cod_sucursal) === perfil.sucursalFavorita)
    : undefined;
  const sucursalFavorita = favorita ? String(favorita.id) : "";
  const entrega = entregaElegida ?? { retiro: true, sucursalId: sucursalFavorita };
  const contactos = contactosParaEscribir(perfil?.contactos);
  const contacto = contactos.find((c) => c.id === contactoId) ?? contactos[0];

  const falta = faltaParaSeguir(paso, {
    productos,
    conReceta: Boolean(receta),
    recetaHabilitada: RECETA_UPLOAD_ENABLED,
    entrega,
    dia,
    contacto,
  });

  const cuando = cuandoTeEscribo(dia);
  const sucursal = entrega.retiro
    ? sucursales.find((s) => String(s.id) === entrega.sucursalId)
    : undefined;
  const domicilio = entrega.retiro
    ? undefined
    : perfil?.domicilios?.find((d) => d.id === entrega.domicilioId);
  const lugar = entrega.retiro
    ? { texto: sucursal?.nombre ?? "", detalle: sucursal?.direccion }
    : { texto: domicilio ? getDomicilioLabel(domicilio) : "" };
  const suma = totalConPrecio(productos);
  const total = suma
    ? {
        titulo: suma.parcial ? "Total de los que tienen precio" : "Total",
        valor: formatPortalCurrency(suma.total),
      }
    : undefined;
  const phone = process.env.NEXT_PUBLIC_FSA_PHONE_PORTAL;

  const irA = (n: number) => {
    setError(null);
    setVerCarrito(false);
    setPaso(n);
    window.scrollTo(0, 0);
  };

  const cambiar = (id: string, cambio: Partial<ProductoElegido>) =>
    setProductos((lista) => lista.map((p) => (p.id === id ? { ...p, ...cambio } : p)));
  const quitar = (id: string) => setProductos((lista) => lista.filter((p) => p.id !== id));
  // Sin productos ni receta no queda nada para revisar: vuelve a elegir.
  const quitarEnRevision = (id: string) => {
    quitar(id);
    if (productos.length === 1 && !receta) irA(0);
  };
  const sumar = (producto: ProductoElegido) =>
    setProductos((lista) =>
      lista.some((p) => p.id === producto.id) ? lista : [...lista, producto],
    );

  const confirmar = async () => {
    if (falta || !contacto) return;
    setEnviando(true);
    setError(null);
    try {
      const creado = await crearPedido(
        armarPedido({
          productos,
          entrega,
          dia,
          contactoId: contacto.id,
          afiliacionId: pickPreferredAfiliacion(perfil?.afiliaciones)?.id ?? null,
        }),
      );
      trackEvent("pedido_confirmado", { canal: "portal" });

      let recetaFallo = false;
      if (receta) {
        recetaFallo = await subirRecetaPedido(creado.expedienteId, receta).then(
          () => false,
          () => true,
        );
        if (!recetaFallo) trackEvent("receta_subida", { canal: "portal" });
      }

      setListo({
        cicloId: creado.cicloId ?? null,
        recetaFallo,
        texto: `Te escribo ${cuando} por ${textoContacto(contacto)} para coordinar ${entrega.retiro ? "el retiro" : "el envío"}.`,
      });
      window.scrollTo(0, 0);
      void Promise.all([expedientes.refresh(), refreshActual()]);
    } catch (e) {
      setError(
        e instanceof CrearPedidoError
          ? e.message
          : "No pudimos hacer el pedido. Probá de nuevo en unos minutos.",
      );
    } finally {
      setEnviando(false);
    }
  };

  if (listo) {
    const { cicloId } = listo;
    return (
      <CoraPedidoListo
        texto={listo.texto}
        recetaFallo={listo.recetaFallo}
        onSeguir={cicloId ? () => onNavigate("pedidos", { cicloId }) : undefined}
        onInicio={() => onNavigate("dashboard")}
      />
    );
  }

  return (
    <section className={styles.vista}>
      <header>
        <h1 className={styles.titulo}>Armemos tu pedido</h1>
        <p className={styles.texto}>Contame qué necesitás y yo me ocupo del resto.</p>
      </header>
      <PedidoPasos pasos={PASOS_NUEVO_PEDIDO} actual={paso} />

      <div className={styles.columnas}>
        <div className={styles.columna}>
          {paso === 0 ? (
            <>
              <CoraPedidoProductos
                titulo="¿Qué necesitás pedir?"
                textoVacio="Sumá los productos que necesitás y cuántos envases querés de cada uno."
                productos={productos.map((p) => ({
                  ...p,
                  detalle: p.laboratorio || null,
                  extra: (
                    <FrecuenciaSelect
                      producto={p.nombre}
                      dias={p.periodoDias}
                      onChange={(periodoDias) => cambiar(p.id, { periodoDias })}
                    />
                  ),
                }))}
                onCantidad={(id, cantidad) => cambiar(id, { cantidad })}
                onQuitar={quitar}
                sugeridos={recurrentes.data.filter((r) => !productos.some((p) => p.id === r.id))}
                onSugerido={(id) => {
                  const recurrente = recurrentes.data.find((r) => r.id === id);
                  if (recurrente) sumar(desdeRecurrente(recurrente));
                }}
                onBuscado={(producto) => sumar(desdeBuscador(producto))}
                yaElegidos={productos.map((p) => p.id)}
                soloLectura={false}
                conCarrito
              />
              {RECETA_UPLOAD_ENABLED ? (
                <Card tone="cora">
                  <div className={styles.bloque}>
                    <h2 className={styles.subtitulo}>Subir receta (opcional)</h2>
                    <p className={styles.texto}>Si tu medicación lleva receta, podés subirla acá.</p>
                    <RecetaDropzone
                      file={receta}
                      onSelect={setReceta}
                      onRemove={() => setReceta(null)}
                    />
                  </div>
                </Card>
              ) : null}
              {productos.length > 0 ? (
                <BarraCarrito
                  productos={productos.length}
                  total={total && (suma?.parcial ? `Parcial: ${total.valor}` : total.valor)}
                  onVer={() => setVerCarrito(true)}
                />
              ) : null}
              <CoraCarrito
                open={verCarrito && productos.length > 0}
                onClose={() => setVerCarrito(false)}
                productos={productos}
                total={total}
                onCambiar={cambiar}
                onQuitar={(id) => {
                  if (productos.length === 1) setVerCarrito(false);
                  quitar(id);
                }}
                falta={falta}
                onContinuar={() => irA(1)}
              />
            </>
          ) : null}

          {paso === 1 ? (
            <>
              <CoraPedidoEntrega
                entrega={entrega}
                onChange={setEntrega}
                sucursalGuardada={sucursalFavorita}
                domicilioGuardado={pickPreferredDomicilio(perfil?.domicilios)?.id ?? ""}
                soloLectura={false}
              />
              <CoraPedidoContacto
                dia={dia}
                onDia={setDia}
                contactos={contactos}
                contactoId={contacto?.id ?? ""}
                onContacto={setContactoId}
                onIrAPerfil={() => onNavigate("mi-cuenta")}
              />
            </>
          ) : null}

          {paso === 2 ? (
            <>
              <Card tone="cora">
                <h2 className={styles.subtitulo}>Revisá que esté todo bien</h2>
                <PedidoRevision
                  partes={[
                    {
                      titulo: productos.length > 1 ? `Productos (${productos.length})` : "Productos",
                      icono: Pill,
                      lineas: productos.length
                        ? productos.map((p) => ({
                            texto: p.nombre,
                            detalle: `${p.cantidad === 1 ? "1 envase" : `${p.cantidad} envases`} · cada ${p.periodoDias} días`,
                            precio: (
                              <PriceTag
                                precio={p.precio}
                                precioBase={p.precioBase}
                                descuentoPct={p.descuentoPct}
                                cantidad={p.cantidad}
                                align="end"
                                showBadge={false}
                                tone="cora"
                              />
                            ),
                            onQuitar: enviando ? undefined : () => quitarEnRevision(p.id),
                          }))
                        : [{ texto: "Lo de tu receta" }],
                      total,
                      onEditar: () => irA(0),
                    },
                    ...(receta
                      ? [
                          {
                            titulo: "Receta",
                            icono: FileText,
                            lineas: [{ texto: receta.name }],
                            onEditar: () => irA(0),
                          },
                        ]
                      : []),
                    {
                      titulo: entrega.retiro ? "Dónde lo retirás" : "A dónde te lo envío",
                      icono: entrega.retiro ? Store : Truck,
                      lineas: [lugar],
                      onEditar: () => irA(1),
                    },
                    {
                      titulo: "Cuándo te escribo",
                      icono: MessageCircle,
                      lineas: [
                        {
                          texto: cuando ? cuando.charAt(0).toUpperCase() + cuando.slice(1) : "",
                          detalle: contacto ? textoContacto(contacto) : undefined,
                        },
                      ],
                      onEditar: () => irA(1),
                    },
                  ]}
                />
              </Card>
              <AvisoAhora
                titulo="¿Qué pasa después?"
                detalle="Cuando confirmes, reviso tu pedido y te escribo ese día para coordinar todo."
              />
            </>
          ) : null}
        </div>

        <PedidoResumen
          productos={productos}
          onEditar={paso > 0 && !enviando ? () => irA(0) : undefined}
          datos={[
            ...(total ? [total] : []),
            ...(receta ? [{ titulo: "Receta", valor: "lista para mandar" }] : []),
            ...(paso > 0
              ? [
                  {
                    titulo: "Recibís",
                    valor: entrega.retiro ? "retiro en sucursal" : "envío a domicilio",
                  },
                ]
              : []),
            ...(cuando ? [{ titulo: "Te escribo", valor: cuando }] : []),
          ]}
        >
          {error ? <Alert color="warning">{error}</Alert> : null}
          <PortalButton
            tone="cora"
            size="sm"
            disabled={Boolean(falta)}
            loading={enviando}
            onClick={() => (paso < 2 ? irA(paso + 1) : void confirmar())}
          >
            {SIGUIENTE[paso]}
          </PortalButton>
          {falta ? (
            <p className={styles.falta} aria-live="polite">
              {falta}
            </p>
          ) : null}
          {paso > 0 ? (
            <PortalButton
              tone="cora"
              size="sm"
              variant="secondary"
              disabled={enviando}
              onClick={() => irA(paso - 1)}
            >
              Volver al paso anterior
            </PortalButton>
          ) : null}
          {phone ? (
            <a
              className={styles.ayuda}
              href={`https://wa.me/${phone}?text=${encodeURIComponent(
                "Hola, estoy armando mi pedido y necesito ayuda.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              ¿Preferís que te ayude un asesor con este pedido?
            </a>
          ) : null}
        </PedidoResumen>
      </div>
    </section>
  );
}
