import { useEffect, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Card from "@/components/atoms/card/card";
import InstallAppCard from "@/components/molecules/install-app-card/install-app-card";
import PerfilCompletoCard from "@/components/molecules/perfil-completo-card/perfil-completo-card";
import { usePerfilCompleto } from "@/lib/use-perfil-completo";
import IdentityGate from "@/components/molecules/identity-gate/identity-gate";
import { useIdentidad } from "@/lib/portal-identidad-context";
import { motivoCora } from "@/lib/identidad-motivos";
import {
  QuickAccessCard,
  type QuickAccessItem,
} from "@/components/molecules/home/QuickAccessCard";
import { ProfileView } from "@/components/organisms/profile/ProfileView";
import {
  CoraDashboardSkeleton,
} from "@/components/organisms/loading/ViewSkeletons";
import { useGlobalToast } from "../../ui/global-toast";
import {
  formatDiaLargo,
  hoyArgentina,
  leerRepetir,
  pedidosActivos,
} from "@/lib/cora-pedidos";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import type { PortalPerfilResponse } from "@/types/portal-profile";
import type { HomeView, NavigateHome } from "@/types/home";
import styles from "./HomeViews.module.scss";
import CoraPedidoAnterior from "@/components/organisms/cora-pedido-anterior/cora-pedido-anterior";
import CoraPedidoMensual from "@/components/organisms/cora-pedido-mensual/cora-pedido-mensual";
import CoraSeguimiento from "@/components/organisms/cora-seguimiento/cora-seguimiento";
import CoraMisPedidos from "@/components/organisms/cora-mis-pedidos/cora-mis-pedidos";
import CoraPedidosEnCurso from "@/components/organisms/cora-pedidos-en-curso/cora-pedidos-en-curso";
import CoraNuevoPedido from "@/components/organisms/cora-nuevo-pedido/cora-nuevo-pedido";
import PortalCliente from "@/components/organisms/portal-cliente/portal-cliente";
import { FaqView } from "../faq-view/FaqView";
import { NotificacionesView } from "@/components/organisms/notificaciones/NotificacionesView";
import { BannerCoraCarousel } from "@/components/molecules/home/BannerCoraCarousel";
import { BannerCoraMobileCarousel } from "@/components/molecules/home/BannerCoraMobileCarousel";
import boxCoraIcon from "@/assets/cora/card/box-cora.svg";
import fileCoraIcon from "@/assets/cora/card/file-cora.svg";
import bellCoraIcon from "@/assets/cora/card/bell-cora.svg";
import userCoraIcon from "@/assets/cora/card/user-cora.svg";
import interrogationCoraIcon from "@/assets/cora/card/interrogation-cora.svg";

interface HomeViewsProps {
  currentView: HomeView;
  previousView?: HomeView;
  onNavigate: NavigateHome;
  perfil: PortalPerfilResponse | null;
  isProfileLoading?: boolean;
  portalToken?: string | null;
  onOpenSidebar?: () => void;
}

const viewContent: Record<
  HomeView,
  {
    title: string;
    description: string;
  }
> = {
  dashboard: {
    title: "Inicio",
    description: "Resumen general del portal con accesos rapidos.",
  },
  "mi-cuenta": {
    title: "Mi perfil",
    description: "Informacion personal y datos de tu cuenta.",
  },
  "mi-historial": {
    title: "Mi historial",
    description: "Creá pedidos nuevos y actualizá el pedido activo.",
  },
  productos: {
    title: "Productos",
    description: "Catalogo y detalle de productos disponibles.",
  },
  pedidos: {
    title: "Segui tu pedido",
    description: "Seguimiento del estado, preparacion y entrega de tu pedido.",
  },
  facturas: {
    title: "Facturas",
    description: "Consulta y descarga de comprobantes.",
  },
  "pedido-actual": {
    title: "Seguimiento de pedido actual",
    description:
      "Te contamos todo sobre tu pedido: estado, medicamentos y entrega.",
  },
  "pedido-mensual": {
    title: "Mi pedido mensual",
    description: "Revisá los productos y la entrega de este mes.",
  },
  "pedido-completo": {
    title: "Historial completo",
    description: "Registro historico de toda la documentacion.",
  },
  "preguntas-frecuentes": {
    title: "Preguntas frecuentes",
    description: "Respuestas rápidas sobre CORA y cómo funciona.",
  },
  "crear-pedido": {
    title: "Nuevo pedido",
    description: "Elegí los productos, la fecha y cómo querés recibirlo.",
  },
  "revision-pendiente": {
    title: "Revisá tu pedido",
    description: "Confirmá los productos y la entrega de tu próximo pedido.",
  },
  notificaciones: {
    title: "Notificaciones",
    description: "Todas tus novedades, organizadas por categoría.",
  },
};

export function HomeViews({
  currentView,
  previousView,
  onNavigate,
  perfil,
  isProfileLoading = false,
  portalToken,
  onOpenSidebar,
}: HomeViewsProps) {
  const searchParams = useSearchParams();
  const { pushToast } = useGlobalToast();
  const hasShownValidationToastRef = useRef(false);
  const perfilCompleto = usePerfilCompleto(perfil);
  const identidad = useIdentidad();
  const active = viewContent[currentView];
  const quickAccessItems: QuickAccessItem[] = [
    {
      label: "Mis pedidos",
      view: "mi-historial",
      icon: boxCoraIcon,
      tone: "plain",
    },
    {
      label: "Nuevo pedido",
      view: "crear-pedido",
      icon: fileCoraIcon,
      tone: "plain",
    },
    {
      label: "Mi perfil",
      view: "mi-cuenta",
      icon: userCoraIcon,
      tone: "plain",
    },
    {
      label: "Preguntas frecuentes",
      view: "preguntas-frecuentes",
      icon: interrogationCoraIcon,
      tone: "plain",
    },
  ];

  const queryCicloId = searchParams.get("cicloId");
  const {
    items: expedienteItems,
    currentCycleId,
    isLoading: isExpedientesLoading,
    error: expedientesError,
  } = usePortalExpedientesContext();
  const cicloId = queryCicloId || currentCycleId;
  const pedidoAnterior = searchParams.get("pedido");
  const requiresAccountValidation =
    expedientesError?.includes("Valida tu cuenta") ?? false;
  const cantidadActivos = pedidosActivos(expedienteItems).length;
  const resumenPedidos =
    isExpedientesLoading || expedientesError || cantidadActivos === 0
      ? null
      : `${cantidadActivos === 1 ? "Tenés 1 pedido en curso" : `Tenés ${cantidadActivos} pedidos en curso`} · Hoy es ${formatDiaLargo(hoyArgentina())}`;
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
      title: "Validá tu usuario",
      description: expedientesError,
      variant: "error",
      duration: 8000,
    });
    hasShownValidationToastRef.current = true;
  }, [expedientesError, pushToast, requiresAccountValidation]);

  // Modo limitado (login nuevo): sin cuenta vinculada a su DNI, CORA solo
  // muestra cómo validar la identidad.
  if (identidad.cargando) {
    return (
      <main className={styles.container}>
        <CoraDashboardSkeleton />
      </main>
    );
  }

  if (!identidad.vinculada) {
    return (
      <main className={styles.container}>
        <section className={styles.dashboardSection}>
          {currentView === "dashboard" && (
            <div>
              <h1 className={styles.welcomeTitle}>¡Hola! 👋</h1>
            </div>
          )}
          <IdentityGate tone="cora" status={identidad.status} motivo={motivoCora(currentView)} />
        </section>
      </main>
    );
  }

  if (currentView === "revision-pendiente") {
    if (!portalToken) {
      return (
        <main className={styles.container}>
          <Card tone="cora" padding="lg">
            <h1 className={styles.activeViewTitle}>{active.title}</h1>
            <p className={styles.activeViewDescription}>{active.description}</p>

            <button
              onClick={() => onNavigate("dashboard")}
              className={styles.primaryButton}
            >
              Volver a Inicio
            </button>
          </Card>
        </main>
      );
    }

    return (
      <main>
        <PortalCliente token={portalToken} onOpenSidebar={onOpenSidebar} />
      </main>
    );
  }

  if (currentView === "mi-cuenta") {
    return (
      <main className={styles.container}>
        <ProfileView
          perfil={perfil}
          variant="cora"
          isLoading={isProfileLoading}
        />
      </main>
    );
  }

  if (currentView === "mi-historial") {
    return (
      <main className={styles.container}>
        {pedidoAnterior ? (
          <CoraPedidoAnterior idPedido={pedidoAnterior} onNavigate={onNavigate} />
        ) : (
          <CoraMisPedidos onNavigate={onNavigate} />
        )}
      </main>
    );
  }

  if (currentView === "crear-pedido") {
    return (
      <main className={styles.container}>
        <CoraNuevoPedido
          key={searchParams.get("repetir") ?? "nuevo"}
          repetir={leerRepetir(searchParams.get("repetir"))}
          onNavigate={onNavigate}
        />
      </main>
    );
  }

  if (currentView === "preguntas-frecuentes") {
    return (
      <main className={styles.container}>
        <FaqView />
      </main>
    );
  }

  if (currentView === "notificaciones") {
    return (
      <main className={styles.container}>
        <NotificacionesView
          tone="cora"
          onBack={() => onNavigate(previousView ?? "dashboard")}
        />
      </main>
    );
  }

  if (currentView === "pedido-mensual" && cicloId) {
    return (
      <main className={styles.container}>
        <CoraPedidoMensual
          key={cicloId}
          cicloId={cicloId}
          pagoStatus={searchParams.get("pagoStatus")}
          onNavigate={onNavigate}
        />
      </main>
    );
  }

  if (
    currentView === "pedidos" ||
    currentView === "pedido-actual" ||
    currentView === "pedido-mensual"
  ) {
    return (
      <main className={styles.container}>
        <CoraSeguimiento key={cicloId} cicloId={cicloId} onNavigate={onNavigate} />
      </main>
    );
  }

  if (currentView !== "dashboard") {
    return (
      <main className={styles.container}>
        <Card tone="cora" padding="lg">
          <h1 className={styles.activeViewTitle}>{active.title}</h1>
          <p className={styles.activeViewDescription}>{active.description}</p>

          <button
            onClick={() => onNavigate("dashboard")}
            className={styles.primaryButton}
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
        <CoraDashboardSkeleton />
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <section className={styles.dashboardSection}>
        <InstallAppCard tone="cora" />

        {perfilCompleto.visible && (
          <PerfilCompletoCard
            tone="cora"
            pendientes={perfilCompleto.pendientes}
            onSelect={() => onNavigate("mi-cuenta")}
            onDismiss={perfilCompleto.ocultar}
          />
        )}

        <div>
          <h1 className={styles.welcomeTitle}>¡Hola, {perfil?.nombre}! 👋</h1>
          {resumenPedidos ? <p className={styles.welcomeSubtitle}>{resumenPedidos}</p> : null}
        </div>

        <CoraPedidosEnCurso maximo={4} onNavigate={onNavigate} />

        {/* Desktop */}
        <div className="hidden sm:block">
          <BannerCoraCarousel />
        </div>

        {/* Mobile: banner-socio1 y banner-socio2 */}
        <div className="sm:hidden">
          <BannerCoraMobileCarousel />
        </div>

        <div className={styles.quickAccessGrid}>
          {quickAccessItems.map((item) => (
            <QuickAccessCard
              key={item.view ?? item.label}
              item={item}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        {cantidadActivos > 0 && process.env.NEXT_PUBLIC_FSA_PHONE_PORTAL ? (
          <Card tone="cora">
            <div className={styles.panelBellLayout}>
              <Image
                src={bellCoraIcon}
                alt=""
                width={80}
                height={80}
                className={styles.panelBellIcon}
              />
              <div className={styles.panelBellContent}>
                <h2 className={`${styles.panelTitle} ${styles.panelTitleAccent}`}>
                  Voy a acompañarte
                </h2>
                <p className={styles.panelSubtitle}>Así seguimos tu tratamiento</p>
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_FSA_PHONE_PORTAL}?text=${encodeURIComponent(
                    "Hola, quiero avisarles que cambió mi tratamiento.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.panelWhatsappLink}
                >
                  💜 Contame si cambió tu tratamiento
                </a>
              </div>
            </div>
          </Card>
        ) : null}
      </section>
    </main>
  );
}
