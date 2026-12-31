import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  CreditCard,
  Star,
  Heart,
  History,
  MapPin,
  Receipt,
  Ticket,
  ShoppingBag,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Alert from "@/components/atoms/alert/alert";
import Badge from "@/components/atoms/badge/badge";
import Card from "@/components/atoms/card/card";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import InstallAppCard from "@/components/molecules/install-app-card/install-app-card";
import EventoStandsCard from "@/components/molecules/evento-stands/evento-stands-card/evento-stands-card";
import EventoStandsView from "@/components/organisms/evento-stands/evento-stands-view";
import PerfilCompletoCard from "@/components/molecules/perfil-completo-card/perfil-completo-card";
import { usePerfilCompleto } from "@/lib/use-perfil-completo";
import IdentityGate from "@/components/molecules/identity-gate/identity-gate";
import { useIdentidad } from "@/lib/portal-identidad-context";
import BeautyCatalogo from "@/components/organisms/beauty/beauty-catalogo/beauty-catalogo";
import FinDeAnioCalendario from "@/components/organisms/fin-de-anio/fin-de-anio-calendario/fin-de-anio-calendario";
import TextoLegal from "@/components/molecules/texto-legal/texto-legal";
import TourPapaNoel from "@/components/organisms/fin-de-anio/tour-papa-noel/tour-papa-noel";
import { MOTIVO_GENERAL, motivoSocios } from "@/lib/identidad-motivos";
import Pagination from "@/components/molecules/pagination/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { DetailButton } from "@/components/molecules/home/DetailButton";
import { OrderRow } from "@/components/molecules/home/OrderRow";
import {
  QuickAccessCard,
  type QuickAccessItem,
} from "@/components/molecules/home/QuickAccessCard";
import {
  FacturasViewSkeleton,
  SociosDashboardSkeleton,
} from "@/components/organisms/loading/ViewSkeletons";
import { ProfileView } from "@/components/organisms/profile/ProfileView";
import { SociosSorteosView } from "./SociosSorteosView";
import { SociosSucursalesView } from "./SociosSucursalesView";
import { SociosPedidosView } from "./SociosPedidosView";
import { NotificacionesView } from "@/components/organisms/notificaciones/NotificacionesView";
import { SociosColaboradorComoTeFueView } from "./SociosColaboradorComoTeFueView";
import { SociosColaboradorRankingEmpresaView } from "./SociosColaboradorRankingEmpresaView";
import { SociosColaboradorVentasView } from "./SociosColaboradorVentasView";
import { SociosColaboradorAplicacionesView } from "./SociosColaboradorAplicacionesView";
import { SociosColaboradorFiestaView } from "./SociosColaboradorFiestaView";
import { SociosDosisConexionView } from "./SociosDosisConexionView";
import { SociosSorteoColaboradoresView } from "./SociosSorteoColaboradoresView";
import { SociosColaboradorEntregasView } from "./SociosColaboradorEntregasView";
import SorteoBanner from "@/components/molecules/socios/sorteo-banner/sorteo-banner";
import { SORTEO_COLABORADORES, textoSeHabilita } from "@/lib/raspadita-colaboradores";
import type { MiRaspadita } from "@/types/portal-raspadita";
import { SociosColaboradorClavesView } from "./SociosColaboradorClavesView";
import { SociosColaboradorIdentidadView } from "./SociosColaboradorIdentidadView";
import CalendarioContenidoEditor from "@/components/organisms/fin-de-anio/calendario-contenido-editor/calendario-contenido-editor";
import FotosPapaNoelAdmin from "@/components/organisms/fin-de-anio/fotos-papa-noel-admin/fotos-papa-noel-admin";
import MarketingQr from "@/components/organisms/marketing/marketing-qr/marketing-qr";
import MisFotos from "@/components/organisms/fin-de-anio/mis-fotos/mis-fotos";
import FinDeAnioBanner from "@/components/molecules/fin-de-anio/fin-de-anio-banner/fin-de-anio-banner";
import PopupOsde from "@/components/organisms/popup-osde/popup-osde";
import { BASES_CALENDARIO, diaDeHoyCalendario } from "@/lib/fin-de-anio";
import { isTemaNavidad } from "@/lib/tema-navidad";
import { SorteoCard } from "@/components/molecules/socios/SorteoCard";
import { SucursalesPromoCard } from "@/components/molecules/socios/SucursalesPromoCard";
import { BannerCarousel } from "@/components/molecules/socios/BannerCarousel";
import { BannerSocioMobileCarousel } from "@/components/molecules/socios/BannerSocioMobileCarousel";
import { BeneficiosCarousel } from "@/components/molecules/socios/BeneficiosCarousel";
import cuotasBanner from "@/assets/sociosa-img/cuotas-banner.jpeg";
import { CuotasMobileCarousel } from "@/components/molecules/socios/CuotasMobileCarousel";
import {
  formatPortalCurrency,
  formatPortalDateTime,
} from "@/lib/portal-compras";
import { usePortalCompras } from "@/lib/use-portal-compras";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { formatPortalPoints, puntosToARS } from "@/lib/portal-puntos";
import { usePortalPuntos } from "@/lib/use-portal-puntos";
import { usePortalPuntosHistorial } from "@/lib/use-portal-puntos-historial";
import { useGlobalToast } from "../../ui/global-toast";
import type { PortalPerfilResponse } from "@/types/portal-profile";
import type { PortalComprasProducto } from "@/types/portal-compras";
import { isFinDeAnioView, type SociosView } from "@/types/socios";
import styles from "./SociosViews.module.scss";

interface SociosViewsProps {
  currentView: SociosView;
  onNavigate: (view: SociosView) => void;
  userName: string;
  affiliateNumber: string | null;
  documentNumber: string | null;
  email: string | null;
  phone: string | null;
  perfil: PortalPerfilResponse | null;
  isProfileLoading?: boolean;
  convenio?: string | null;
  convenioLocked?: boolean;
  /** Ve "Fin de año": muestra la invitación en Inicio. */
  verFinDeAnio?: boolean;
  /** "Sorteo fin de año" de colaboradores; null = no participa. */
  raspadita?: MiRaspadita | null;
  onRaspar?: () => Promise<MiRaspadita>;
}

const viewContent: Record<
  Exclude<SociosView, "dashboard">,
  { title: string; description: string }
> = {
  "mi-cuenta": {
    title: "Mi perfil",
    description:
      "Informacion personal y datos de contacto en un solo lugar.",
  },
  pedidos: {
    title: "Mis pedidos",
    description: "Seguimiento del estado, preparacion y entrega de tu pedido.",
  },
  notificaciones: {
    title: "Notificaciones",
    description: "Todas tus novedades, organizadas por categoría.",
  },
  facturas: {
    title: "Historial de compra",
    description: "Tus compras en Farmacias Sánchez Antoniolli.",
  },
  puntos: {
    title: "Mis puntos",
    description:
      "Revisa tu saldo actual, beneficios vigentes y proximas recompensas disponibles.",
  },
  sorteos: {
    title: "Sorteos",
    description:
      "Consulta el sorteo activo y participa con tu cuenta de socio en pocos pasos.",
  },
  sucursales: {
    title: "Sucursales",
    description:
      "Encontrá la sucursal más cercana, consultá horarios y accedé a indicaciones.",
  },
  beauty: {
    title: "AutoBeauty",
    description: "Maquillaje Serendipity y dermo Accurato con descuento.",
  },
  evento: {
    title: "Juego de stands",
    description: "Escaneá los stands del evento y retirá tu premio.",
  },
  "colaboradores-ventas": {
    title: "Resumen",
    description: "Tus indicadores de venta del período elegido.",
  },
  "colaboradores-ventas-como-te-fue": {
    title: "Cómo te fue",
    description: "Cómo te fue en el período elegido.",
  },
  "colaboradores-ventas-ranking-empresa": {
    title: "Ranking de la empresa",
    description: "Tu puesto entre todos los colaboradores de la empresa.",
  },
  "colaboradores-aplicaciones": {
    title: "Aplicaciones FSA",
    description: "Accedé a las herramientas que usás en tu día a día.",
  },
  "colaboradores-claves": {
    title: "Cambiar contraseñas",
    description: "Generá una contraseña nueva para un cliente o un colaborador.",
  },
  "colaboradores-identidad": {
    title: "Validar identidades",
    description: "Validá en la sucursal a quien ya no tiene el celular o el email de su ficha.",
  },
  "colaboradores-calendario": {
    title: "Calendario de regalos",
    description: "Cargá qué trae cada día del calendario de fin de año.",
  },
  "colaboradores-fotos": {
    title: "Fotos con Papá Noel",
    description: "Subí las fotos con Papá Noel a la cuenta de cada socio.",
  },
  "colaboradores-marketing-qr": {
    title: "QR por sucursal",
    description: "Cuánta gente escanea los QR de cada sucursal y cuántas cuentas nuevas trae.",
  },
  "colaboradores-fiesta": {
    title: "Evento de Fin de Año",
    description: "Jugá, sumá puntos y canjealos por premios.",
  },
  "sorteo-colaboradores": {
    title: "Sorteo fin de año",
    description: "Raspá y descubrí tu premio.",
  },
  "colaboradores-entregas": {
    title: "Entrega de premios",
    description: "Qué ganó cada colaborador y si ya se le entregó.",
  },
  dosis: {
    title: "Dosis de Conexión",
    description: "Tu invitación a una noche para vos.",
  },
  "fin-de-anio-calendario": {
    title: "Calendario de regalos",
    description: "Un regalo nuevo cada día de diciembre.",
  },
  "fin-de-anio-tour": {
    title: "Tour Papá Noel",
    description: "Papá Noel recorre nuestras sucursales.",
  },
  "fin-de-anio-bases": {
    title: "Bases y condiciones",
    description: "Calendario de Fin de Año y Gran sorteo SocioSA de $10.000.000.",
  },
  "fin-de-anio-fotos": {
    title: "Mis fotos",
    description: "Tus fotos con Papá Noel.",
  },
};

const hasProductDiscount = (producto: PortalComprasProducto) => {
  return typeof producto.descuento === "number" && producto.descuento !== 0;
};

export function SociosViews({
  currentView,
  onNavigate,
  userName,
  affiliateNumber,
  documentNumber,
  email,
  phone,
  perfil,
  isProfileLoading = false,
  convenio,
  convenioLocked,
  verFinDeAnio = false,
  raspadita = null,
  onRaspar,
}: SociosViewsProps) {
  const FACTURAS_PAGE_SIZE = 5;
  const router = useRouter();
  const { pushToast } = useGlobalToast();
  const hasShownValidationToastRef = useRef(false);
  const [facturasPage, setFacturasPage] = useState(0);
  const hasAffiliateNumber = Boolean(affiliateNumber?.trim());
  const { error: expedientesError } = usePortalExpedientesContext();
  const identidad = useIdentidad();
  const bannerFinDeAnio = verFinDeAnio ? (
    <FinDeAnioBanner
      dia={diaDeHoyCalendario()}
      onCalendario={() => onNavigate("fin-de-anio-calendario")}
      onTour={() => onNavigate("fin-de-anio-tour")}
    />
  ) : null;
  // Franja en Inicio: hasta que raspa. Después queda en el menú.
  const bannerSorteo =
    raspadita?.estado === "PROXIMA" || raspadita?.estado === "HABILITADA" ? (
      <SorteoBanner
        texto={
          raspadita.estado === "PROXIMA"
            ? `${SORTEO_COLABORADORES.proximamente}. ${textoSeHabilita(raspadita.desde)}`
            : "Ya podés raspar tu tarjeta. ¡Ganan todos!"
        }
        boton={raspadita.estado === "PROXIMA" ? "Ver el sorteo" : "Raspar"}
        onAbrir={() => onNavigate("sorteo-colaboradores")}
      />
    ) : null;
  const {
    summary: puntosSummary,
    isLoading: isPointsLoading,
    error: pointsError,
  } = usePortalPuntos({ enabled: identidad.vinculada });
  const {
    historial: puntosHistorial,
    isLoading: isHistorialLoading,
    error: historialError,
    page: historialPage,
    setPage: setHistorialPage,
  } = usePortalPuntosHistorial({ enabled: identidad.vinculada && currentView === "puntos" });
  const perfilCompleto = usePerfilCompleto(perfil);
  const {
    compras,
    summary: comprasSummary,
    isLoading: isComprasLoading,
    error: comprasError,
  } = usePortalCompras({
    enabled: identidad.vinculada && currentView === "facturas",
    limit: 100,
    offset: 0,
  });
  const requiresAccountValidation =
    expedientesError?.includes("Valida tu cuenta") ?? false;
  const allComprobantes = comprasSummary.comprobantes;
  const facturasStart = facturasPage * FACTURAS_PAGE_SIZE;
  const comprobantesPage = allComprobantes.slice(
    facturasStart,
    facturasStart + FACTURAS_PAGE_SIZE,
  );
  const facturasTotalPages = Math.ceil(allComprobantes.length / FACTURAS_PAGE_SIZE);

  const pointsCard = (
    <Card className={styles.pointsPanelCard}>
      <div className={styles.pointsHeader}>
        <div>
          <h2 className={styles.panelTitle}>Tu saldo y actividad reciente</h2>
          <p className={styles.panelSubtitle}>
            Saldo acumulado y movimientos pendientes
          </p>
        </div>
        {puntosSummary.partial ? <Badge color="warning">Parcial</Badge> : null}
      </div>

      {pointsError ? (
        <Alert className="mt-4">
          No pudimos cargar tus puntos ahora mismo. Intenta nuevamente en unos
          minutos.
        </Alert>
      ) : (
        <div className={styles.pointsContentRow}>
          <div className={styles.pointsHighlight}>
            <span className={styles.pointsLabel}>Disponibles</span>
            <strong className={styles.pointsValue}>
              {isPointsLoading
                ? "..."
                : formatPortalPoints(puntosSummary.disponibles)}
            </strong>
              {/* {!isPointsLoading && (
                <span className={styles.pointsARS}>
                  ≈ {formatPortalCurrency(puntosToARS(puntosSummary.disponibles))}{" "}
                  para gastar
                </span>
              )} */}
          </div>

          <div className={styles.pointsSideColumn}>
            <div className={styles.pointsGrid}>
              <div className={styles.pointsMetricCard}>
                <span className={styles.pointsMetricLabel}>
                  Vencen en 30 días
                </span>
                <strong className={styles.pointsMetricValue}>
                  {isPointsLoading
                    ? "..."
                    : formatPortalPoints(puntosSummary.porVencer30d)}
                </strong>
              </div>
            </div>

            {puntosSummary.warnings.length > 0 ? (
              <Alert color="warning" className="mt-4">
                Algunas fuentes de puntos no estuvieron disponibles, por eso los
                datos pueden ser parciales.
              </Alert>
            ) : null}
          </div>
        </div>
      )}
    </Card>
  );

  useEffect(() => {
    if (!requiresAccountValidation || !expedientesError) {
      hasShownValidationToastRef.current = false;
      return;
    }

    if (hasShownValidationToastRef.current) {
      return;
    }

    pushToast({
      id: "portal-expedientes-account-validation",
      title: "Valida tu usuario",
      description: expedientesError,
      variant: "error",
      duration: 8000,
    });
    hasShownValidationToastRef.current = true;
  }, [expedientesError, pushToast, requiresAccountValidation]);

  const quickAccessItems: QuickAccessItem<SociosView>[] = [
    { label: "Mi perfil", view: "mi-cuenta", icon: User, tone: "socios" },
    { label: "Facturas", view: "facturas", icon: CreditCard, tone: "socios" },
    { label: "Puntos", view: "puntos", icon: Star, tone: "socios" },
    { label: "Sorteos", view: "sorteos", icon: Ticket, tone: "socios" },
    { label: "Sucursales", view: "sucursales", icon: MapPin, tone: "socios" },
    {
      label: "Mis pedidos",
      view: "pedidos",
      icon: ShoppingBag,
      tone: "socios",
    },
    // {
    //   label: "CORA",
    //   icon: Heart,
    //   onClick: () => router.push("/cora"),
    //   tone: "socios",
    // },
  ];

  // Modo limitado (login nuevo): la cuenta todavía no está vinculada a su DNI.
  // Solo el Inicio reducido y el juego de stands; el resto pide validar.
  // Fin de año no depende de la identidad: muestra su propio skeleton.
  if (identidad.cargando && !isFinDeAnioView(currentView)) {
    return (
      <main className={styles.container}>
        <SociosDashboardSkeleton />
      </main>
    );
  }

  // Fin de año tampoco pide validar identidad: en los eventos anteriores fue la mayor traba.
  if (!identidad.vinculada && currentView !== "evento" && currentView !== "beauty" && !isFinDeAnioView(currentView)) {
    const gate = (
      <IdentityGate
        tone="socios"
        status={identidad.status}
        motivo={currentView === "dashboard" ? MOTIVO_GENERAL : motivoSocios(currentView)}
      />
    );
    if (currentView !== "dashboard") {
      return <main className={styles.container}>{gate}</main>;
    }
    return (
      <main className={styles.container}>
        <section className={styles.dashboardSection}>
          <InstallAppCard tone="socios" />
          <EventoStandsCard tone="breve" onOpen={() => onNavigate("evento")} />
          <div>
            <h1 className={styles.welcomeTitle}>¡Hola! 👋</h1>
            <p className={styles.welcomeSubtitle}>
              Tus beneficios, puntos y sorteos en un solo lugar
            </p>
          </div>
          {gate}
          {bannerSorteo}
          {bannerFinDeAnio}
          <div className="hidden sm:block">
            <BannerCarousel />
          </div>
          <div className="sm:hidden">
            <BannerSocioMobileCarousel />
          </div>
          <BeneficiosCarousel />
        </section>
      </main>
    );
  }

  if (currentView === "mi-cuenta") {
    return (
      <main className={styles.container}>
        <ProfileView
          perfil={perfil}
          variant="socios"
          isLoading={isProfileLoading}
        />
      </main>
    );
  }

  if (currentView === "sucursales") {
    return <SociosSucursalesView />;
  }

  if (currentView === "pedidos") {
    return (
      <main className={styles.container}>
        <SociosPedidosView />
      </main>
    );
  }

  if (currentView === "notificaciones") {
    return (
      <main className={styles.container}>
        <NotificacionesView tone="socios" onBack={() => onNavigate("dashboard")} />
      </main>
    );
  }

  if (currentView === "beauty") {
    return (
      <main className={styles.container}>
        <BeautyCatalogo />
      </main>
    );
  }

  if (currentView === "fin-de-anio-calendario") {
    return (
      <main className={styles.container}>
        <FinDeAnioCalendario />
      </main>
    );
  }

  if (currentView === "fin-de-anio-tour") {
    return (
      <main className={`${styles.container} ${styles.sinBordeMovil}`}>
        <TourPapaNoel />
      </main>
    );
  }

  if (currentView === "fin-de-anio-bases") {
    return (
      <main className={styles.container}>
        <Card padding="lg">
          <h1 className={styles.activeViewTitle}>{viewContent[currentView].title}</h1>
          <p className={styles.activeViewDescription}>{viewContent[currentView].description}</p>
          <TextoLegal secciones={BASES_CALENDARIO} />
        </Card>
      </main>
    );
  }

  if (currentView === "fin-de-anio-fotos") {
    return (
      <main className={styles.container}>
        <MisFotos />
      </main>
    );
  }

  if (currentView === "evento") {
    return (
      <main className={styles.container}>
        <EventoStandsView
          urlVista="/socios?view=evento"
          onBack={() => onNavigate("dashboard")}
        />
      </main>
    );
  }

  if (currentView === "colaboradores-ventas") {
    return (
      <main className={styles.container}>
        <SociosColaboradorVentasView />
      </main>
    );
  }

  if (currentView === "colaboradores-ventas-como-te-fue") {
    return (
      <main className={styles.container}>
        <SociosColaboradorComoTeFueView />
      </main>
    );
  }

  if (currentView === "colaboradores-ventas-ranking-empresa") {
    return (
      <main className={styles.container}>
        <SociosColaboradorRankingEmpresaView />
      </main>
    );
  }

  if (currentView === "colaboradores-aplicaciones") {
    return (
      <main className={styles.container}>
        <SociosColaboradorAplicacionesView />
      </main>
    );
  }

  if (currentView === "colaboradores-claves") {
    return (
      <main className={styles.container}>
        <SociosColaboradorClavesView />
      </main>
    );
  }

  if (currentView === "colaboradores-identidad") {
    return (
      <main className={styles.container}>
        <SociosColaboradorIdentidadView />
      </main>
    );
  }

  if (currentView === "colaboradores-calendario") {
    return (
      <main className={styles.container}>
        <CalendarioContenidoEditor />
      </main>
    );
  }

  if (currentView === "colaboradores-marketing-qr") {
    return (
      <main className={styles.container}>
        <MarketingQr />
      </main>
    );
  }

  if (currentView === "colaboradores-fotos") {
    return (
      <main className={styles.container}>
        <FotosPapaNoelAdmin />
      </main>
    );
  }

  if (currentView === "sorteo-colaboradores" && raspadita && onRaspar) {
    return (
      <main className={styles.container}>
        <SociosSorteoColaboradoresView raspadita={raspadita} onRaspar={onRaspar} />
      </main>
    );
  }

  if (currentView === "colaboradores-entregas") {
    return (
      <main className={styles.container}>
        <SociosColaboradorEntregasView />
      </main>
    );
  }

  if (currentView === "dosis") {
    return (
      <main className={styles.container}>
        <SociosDosisConexionView />
      </main>
    );
  }

  if (currentView === "colaboradores-fiesta") {
    return (
      <main className={styles.container}>
        <SociosColaboradorFiestaView />
      </main>
    );
  }

  if (currentView === "sorteos") {
    const principalPhone =
      perfil?.contactos?.find((c) => c.tipo === "TELEFONO" && c.principal) ??
      perfil?.contactos?.find((c) => c.tipo === "TELEFONO") ??
      null;
    const phoneVerified = principalPhone?.verificado === true;
    return (
      <SociosSorteosView
        documentNumber={documentNumber}
        userName={userName}
        phoneVerified={phoneVerified}
        principalPhone={principalPhone}
        convenio={convenio ?? null}
      />
    );
  }

  if (currentView !== "dashboard") {
    const active = viewContent[currentView];

    if (currentView === "puntos") {
      const historialItems = puntosHistorial?.data?.items ?? [];
      const historialPageInfo = puntosHistorial?.data?.page;
      // Si el total no viene confiable, al menos permitir avanzar mientras haya `hasNext`.
      const historialTotalPages = historialPageInfo
        ? Math.max(
            Math.ceil(historialPageInfo.total / Math.max(1, historialPageInfo.limit)),
            historialPage + (historialPageInfo.hasNext ? 1 : 0),
          )
        : 0;

      const tipoLabel: Record<string, string> = {
        compra: "Compra",
        canje: "Canje",
        devolucion: "Devolución",
        anulacion: "Anulación",
        ajuste: "Ajuste",
      };

      const historialCard = (
        <Card className={styles.historialCard}>
          <div className={styles.historialHeader}>
            <div>
              <h2 className={styles.panelTitle}>ACTIVIDAD</h2>
              <p className={styles.panelSubtitle}>
                Tus canjes y acumulaciones recientes
              </p>
            </div>
          </div>

          {historialError ? (
            <Alert className="mt-4">
              No pudimos cargar el historial ahora mismo. Intenta nuevamente en
              unos minutos.
            </Alert>
          ) : isHistorialLoading ? (
            <div className="mt-4 flex flex-col gap-2" aria-label="Cargando historial">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 rounded-lg bg-[#e6f7fb]/70" />
              ))}
            </div>
          ) : historialItems.length === 0 ? (
            <EmptyState
              variant="plain"
              icon={History}
              text="Todavía no tenés movimientos. Sumá puntos con tu próxima compra en cualquier sucursal o en nuestro ecommerce."
            />
          ) : (
            <>
              <div className={styles.historialTableWrap}>
                <table className={styles.historialTable}>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      {/* <th>Monto</th> */}
                      <th>Puntos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historialItems.map((item, idx) => {
                      const delta = item.puntosDelta ?? item.puntos ?? 0;
                      const deltaClass =
                        delta > 0
                          ? styles.historialDeltaPositive
                          : delta < 0
                            ? styles.historialDeltaNegative
                            : styles.historialDeltaNeutral;
                      const deltaLabel =
                        delta > 0
                          ? `+${formatPortalPoints(delta)}`
                          : delta < 0
                            ? formatPortalPoints(delta)
                            : "—";
                      const tipoNorm = item.tipo.toLowerCase();
                      const montoLabel =
                        (tipoNorm === "compra" ||
                          tipoNorm === "devolucion" ||
                          tipoNorm === "canje") &&
                        delta !== 0
                          ? formatPortalCurrency(Math.abs(delta) / 10)
                          : "—";

                      return (
                        <tr key={item.id ?? idx}>
                          <td>{formatPortalDateTime(item.fecha)}</td>
                          <td>
                            {tipoLabel[item.tipo.toLowerCase()] ?? item.tipo}
                          </td>
                          {/* <td>{montoLabel}</td> */}
                          <td className={deltaClass}>{deltaLabel}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* El hook pagina desde 1; Pagination desde 0. */}
              <Pagination
                className="mt-4"
                page={historialPage - 1}
                totalPages={historialTotalPages}
                onChange={(next) => setHistorialPage(next + 1)}
              />
            </>
          )}
        </Card>
      );

      return (
        <main className={styles.container}>
          <section className={styles.facturasViewSection}>
            <div>
              <h1 className={styles.activeViewTitle}>{active.title}</h1>
              <p className={styles.activeViewDescription}>
                {active.description}
              </p>
            </div>
            <div className={styles.activePointsWrapper}>{pointsCard}</div>
            {historialCard}
          </section>
        </main>
      );
    }

    if (currentView === "facturas") {
      if (isComprasLoading && !compras) {
        return (
          <main className={styles.container}>
            <FacturasViewSkeleton variant="socios" />
          </main>
        );
      }

      return (
        <main className={styles.container}>
          <section className={styles.facturasViewSection}>
            <div>
              <h1 className={styles.activeViewTitle}>{active.title}</h1>
              <p className={styles.activeViewDescription}>
                {active.description}
              </p>
            </div>

            <div className={styles.facturasLayout}>
              <div>
                {comprasError ? (
                  <Alert className="mt-4">
                    No pudimos cargar el listado de facturas para este cliente.
                  </Alert>
                ) : isComprasLoading ? (
                  <div className="mt-4 flex flex-col gap-2" aria-label="Cargando facturas">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 rounded-xl bg-[#e6f7fb]/70" />
                    ))}
                  </div>
                ) : allComprobantes.length === 0 ? (
                  <EmptyState
                    icon={Receipt}
                    text="No encontramos comprobantes para este cliente por el momento."
                  />
                ) : (
                  <div className={styles.facturasList}>
                    {comprobantesPage.map((comprobante) => (
                      <details
                        key={comprobante.compraId}
                        className={styles.facturaCard}
                      >
                        <summary className={styles.facturaSummary}>
                          <div className={styles.facturaCardHeader}>
                            <div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                <h3 className={styles.facturaRef}>
                                  {comprobante.nombreFantasia ?? ""}
                                </h3>
                                {comprobante.anulado && (
                                  <Badge color="danger">Anulada</Badge>
                                )}
                              </div>
                              <p className={styles.facturaMeta}>
                                {formatPortalDateTime(comprobante.fecha)}
                                {comprobante.hora
                                  ? ` - ${comprobante.hora} hs`
                                  : ""}{" "}
                                - {comprobante.comprobanteRef}
                              </p>
                            </div>
                            <div className={styles.facturaAmountBlock}>
                              <span className={styles.facturaAccordionHintWrap}>
                                <span className={styles.facturaAccordionHint}>
                                  Ver detalles
                                </span>
                                <ChevronDown
                                  className={styles.facturaAccordionIcon}
                                  size={18}
                                />
                              </span>
                              {/* {comprobante.puntosGanados != null &&
                                comprobante.puntosGanados > 0 && (
                                  <span className={styles.facturaPuntosGanados}>
                                    +{formatPortalPoints(comprobante.puntosGanados)} pts
                                  </span>
                                )} */}
                              <strong className={styles.facturaAmount}>
                                {formatPortalCurrency(
                                  comprobante.total,
                                  comprobante.moneda,
                                )}
                              </strong>
                            </div>
                          </div>
                        </summary>

                        <div className={styles.facturaAccordionContent}>
                          <div className={styles.facturaItemsList}>
                            {comprobante.productos.map((producto, index) => (
                              <div
                                key={`${comprobante.compraId}-producto-${index}`}
                                className={styles.facturaItemRow}
                              >
                                <div>
                                  <p className={styles.facturaItemName}>
                                    {producto.detalle ||
                                      "Producto sin descripcion"}
                                  </p>
                                  <div className={styles.facturaItemMetaList}>
                                    <p className={styles.facturaItemMeta}>
                                      Cantidad: {producto.cantidad ?? 0}
                                    </p>
                                    {hasProductDiscount(producto) ? (
                                      <p className={styles.facturaItemMeta}>
                                        Descuento:{" "}
                                        {formatPortalCurrency(
                                          producto.descuento ?? 0,
                                          comprobante.moneda,
                                        )}
                                      </p>
                                    ) : null}
                                  </div>
                                </div>
                                <strong className={styles.facturaItemTotal}>
                                  {formatPortalCurrency(
                                    producto.total ?? 0,
                                    comprobante.moneda,
                                  )}
                                </strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      </details>
                    ))}
                  </div>
                )}

                {comprasSummary.warnings.length > 0 ? (
                  <Alert color="warning" className="mt-4">
                    Algunas dependencias no respondieron correctamente, por eso
                    la facturación puede estar incompleta.
                  </Alert>
                ) : null}

                {!comprasError && !isComprasLoading ? (
                  <Pagination
                    className="mt-4"
                    page={facturasPage}
                    totalPages={facturasTotalPages}
                    onChange={setFacturasPage}
                  />
                ) : null}
              </div>
            </div>
          </section>
        </main>
      );
    }

    return (
      <main className={styles.container}>
        <Card padding="lg">
          <h1 className={styles.activeViewTitle}>{active.title}</h1>
          <p className={styles.activeViewDescription}>{active.description}</p>

          <button
            onClick={() => onNavigate("dashboard")}
            className={styles.primaryButton}
            type="button"
          >
            Volver a Inicio
          </button>
        </Card>
      </main>
    );
  }

  if (isProfileLoading) {
    return (
      <main className={styles.container}>
        <SociosDashboardSkeleton />
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <section className={styles.dashboardSection}>
        {perfil?.id && perfil.sucursalFavorita ? (
          <PopupOsde perfilId={perfil.id} sucursalFavorita={perfil.sucursalFavorita} />
        ) : null}

        <InstallAppCard tone="socios" />

        <EventoStandsCard tone="breve" onOpen={() => onNavigate("evento")} />

        {perfilCompleto.visible && (
          <PerfilCompletoCard
            tone="socios"
            pendientes={perfilCompleto.pendientes}
            onSelect={() => onNavigate("mi-cuenta")}
            onDismiss={perfilCompleto.ocultar}
          />
        )}

        <div>
          <h1 className={styles.welcomeTitle}>¡Hola, {perfil?.nombre}! 👋</h1>
          <p className={styles.welcomeSubtitle}>
            Tus beneficios, puntos y sorteos en un solo lugar
          </p>
        </div>

        {bannerSorteo}
        {bannerFinDeAnio}

        {/* Desktop */}
        <div className="hidden sm:block">
          <BannerCarousel />
        </div>

        {/* Mobile: banner-socio1 y banner-socio2 */}
        <div className="sm:hidden">
          <BannerSocioMobileCarousel />
        </div>

        <div className={styles.quickAccessGrid}>
          {quickAccessItems.map((item) => (
            <QuickAccessCard
              key={item.view ?? item.label}
              item={item}
              onNavigate={onNavigate}
              navidad={isTemaNavidad()}
            />
          ))}
        </div>

        {/* Desktop */}
        <div className={`${styles.cuotasBanner} hidden sm:block`}>
          <Image
            src={cuotasBanner}
            alt="NaranjaX y Cordobesa — 4 cuotas sin interés en todas tus compras"
            width={cuotasBanner.width}
            height={cuotasBanner.height}
            sizes="(max-width: 1280px) calc(100vw - 16rem), 80rem"
            className={styles.cuotasImg}
          />
        </div>

        {/* Mobile: carrusel de cards */}
        <div className="sm:hidden">
          <CuotasMobileCarousel />
        </div>

        <BeneficiosCarousel />

        <div className={styles.detailsGrid}>
          {/* <article className={styles.panelCard}>
            <h2 className={styles.panelTitle}>Mi credencial</h2>
            <p className={styles.panelSubtitle}>
              {hasAffiliateNumber
                ? "Numero de afiliacion"
                : "Todavia no tenes una obra social asociada"}
            </p>
            <div className={styles.credentialGradient}>
              <p className={styles.credentialLabel}>Titular</p>
              <p className={styles.credentialValue}>{userName}</p>
              <div className={styles.separator} />
              <p className={styles.credentialLabel}>
                {hasAffiliateNumber ? "N de afiliacion" : "Estado"}
              </p>
              <p className={styles.credentialNumber}>
                {hasAffiliateNumber
                  ? affiliateNumber
                  : "Sin numero de afiliado"}
              </p>
              {!hasAffiliateNumber ? (
                <p className={styles.credentialHint}>
                  Completa tu obra social desde Mi perfil para mostrar tu numero
                  de afiliacion.
                </p>
              ) : null}
            </div>
            <DetailButton
              tone="socios"
              label={hasAffiliateNumber ? "Ver detalle" : "Ir a Mi perfil"}
              onClick={() => onNavigate("mi-cuenta")}
            />
          </article> */}

          {pointsCard}

          <Card>
            <h2 className={styles.panelTitle}>Mi perfil</h2>
            <p className={styles.panelSubtitle}>
              Datos personales y de contacto
            </p>
            <dl className={styles.orderList}>
              <OrderRow label="Nombre completo" value={userName} />
              <OrderRow
                label="Documento"
                value={documentNumber ?? "Sin dato"}
              />
              <OrderRow label="Mail" value={email ?? "Sin dato"} />
              <OrderRow
                label="Telefono"
                value={
                  <span className={styles.totalAmount}>
                    {phone ?? "Sin dato"}
                  </span>
                }
                hasBorder={false}
              />
            </dl>
            <DetailButton
              tone="socios"
              onClick={() => onNavigate("mi-cuenta")}
            />
          </Card>
        </div>

        <SorteoCard onNavigate={onNavigate} />

        <SucursalesPromoCard onNavigate={onNavigate} />
      </section>
    </main>
  );
}
