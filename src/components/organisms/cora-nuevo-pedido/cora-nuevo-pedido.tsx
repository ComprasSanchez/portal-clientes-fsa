"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import AvisoAhora from "@/components/molecules/cora/aviso-ahora/aviso-ahora";
import FrecuenciaSelect from "@/components/molecules/cora/frecuencia-select/frecuencia-select";
import PedidoPasos from "@/components/molecules/cora/pedido-pasos/pedido-pasos";
import PedidoResumen from "@/components/molecules/cora/pedido-resumen/pedido-resumen";
import PedidoRevision from "@/components/molecules/cora/pedido-revision/pedido-revision";
import { fetchAllSucursales } from "@/components/molecules/expedientes/SucursalPickerField";
import { RecetaDropzone } from "@/components/molecules/receta-dropzone/receta-dropzone";
import CoraPedidoContacto from "@/components/organisms/cora-pedido-contacto/cora-pedido-contacto";
import CoraPedidoEntrega from "@/components/organisms/cora-pedido-entrega/cora-pedido-entrega";
import CoraPedidoListo from "@/components/organisms/cora-pedido-listo/cora-pedido-listo";
import CoraPedidoProductos from "@/components/organisms/cora-pedido-productos/cora-pedido-productos";
import { getDomicilioLabel } from "@/helpers/expedientes-management.helpers";
import { trackEvent } from "@/lib/analytics";
import {
  armarPedido,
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

  const [paso, setPaso] = useState(0);
  const [productos, setProductos] = useState<ProductoElegido[]>(() => desdeRepetidos(repetir));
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
    ? [sucursal?.nombre, sucursal?.direccion].filter(Boolean).join(" · ")
    : domicilio
      ? getDomicilioLabel(domicilio)
      : "";
  const suma = totalConPrecio(productos);
  const phone = process.env.NEXT_PUBLIC_FSA_PHONE_PORTAL;

  const irA = (n: number) => {
    setError(null);
    setPaso(n);
    window.scrollTo(0, 0);
  };

  const cambiar = (id: string, cambio: Partial<ProductoElegido>) =>
    setProductos((lista) => lista.map((p) => (p.id === id ? { ...p, ...cambio } : p)));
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
                onQuitar={(id) => setProductos((lista) => lista.filter((p) => p.id !== id))}
                sugeridos={recurrentes.data.filter((r) => !productos.some((p) => p.id === r.id))}
                onSugerido={(id) => {
                  const recurrente = recurrentes.data.find((r) => r.id === id);
                  if (recurrente) sumar(desdeRecurrente(recurrente));
                }}
                onBuscado={(producto) => sumar(desdeBuscador(producto))}
                yaElegidos={productos.map((p) => p.id)}
                soloLectura={false}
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
                  filas={[
                    {
                      titulo: "Productos",
                      lineas: productos.length
                        ? productos.map(
                            (p) => `${p.nombre} · x${p.cantidad}, cada ${p.periodoDias} días`,
                          )
                        : ["Lo de tu receta"],
                      onEditar: () => irA(0),
                    },
                    ...(receta
                      ? [{ titulo: "Receta", lineas: [receta.name], onEditar: () => irA(0) }]
                      : []),
                    {
                      titulo: entrega.retiro ? "Retirás en" : "Te lo envío a",
                      lineas: [lugar],
                      onEditar: () => irA(1),
                    },
                    {
                      titulo: "Te escribo",
                      lineas: [`${cuando ?? ""} · ${contacto ? textoContacto(contacto) : ""}`],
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
            ...(suma
              ? [
                  {
                    titulo: suma.parcial ? "Total de los que tienen precio" : "Total",
                    valor: formatPortalCurrency(suma.total),
                  },
                ]
              : []),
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
