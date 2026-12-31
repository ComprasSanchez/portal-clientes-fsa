"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { SociosSidebar } from "@/components/molecules/side-bar/SociosSidebar";
import { NotificationBell } from "@/components/molecules/side-bar/NotificationBell";
import { SociosViews } from "@/components/organisms/socios/SociosViews";
import { ConvenioVerificacionModal } from "@/components/organisms/convenio/ConvenioVerificacionModal";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { usePortalColaborador } from "@/lib/use-portal-colaborador";
import { usePortalInvitadoEvento } from "@/lib/use-portal-invitado-evento";
import { usePortalInvitacion } from "@/lib/use-portal-invitacion";
import {
  usePermisoCalendario,
  usePermisoClaves,
  usePermisoEntregas,
  usePermisoIdentidad,
  usePermisoMarketing,
} from "@/lib/use-permiso-claves";
import { isFiestaActiva } from "@/lib/fiesta";
import { isBeautyActivo } from "@/lib/beauty-catalogo";
import { FOTOS_FIN_DE_ANIO_ACTIVO, isFinDeAnioActivo } from "@/lib/fin-de-anio";
import { useFinDeAnioAcceso } from "@/lib/use-fin-de-anio-acceso";
import { useRaspaditaColaboradores } from "@/lib/use-raspadita-colaboradores";
import { isTemaNavidad } from "@/lib/tema-navidad";
import DecoracionNavidad from "@/components/organisms/navidad/decoracion-navidad/decoracion-navidad";
import { useGlobalToast } from "@/components/ui/global-toast";
import {
  COLABORADORES_VIEWS,
  FIN_DE_ANIO_VIEWS,
  isColaboradoresView,
  isFinDeAnioView,
  isVentasView,
  type SociosView,
} from "@/types/socios";

const DEFAULT_VIEW: SociosView = "dashboard";
const VALID_VIEWS: SociosView[] = ["dashboard", "mi-cuenta", "facturas", "puntos", "sorteos", "sucursales", "pedidos", "notificaciones", "evento", "beauty", "dosis", "sorteo-colaboradores", ...COLABORADORES_VIEWS, ...FIN_DE_ANIO_VIEWS];
// Links viejos (?view=colaboradores) de antes de separar Ventas / Aplicaciones FSA.
const VIEW_ALIASES: Record<string, SociosView> = {
  colaboradores: "colaboradores-ventas",
};

const parseView = (value: string | null): SociosView | null => {
  if (!value) return null;
  const view = VIEW_ALIASES[value] ?? value;
  // Con la fiesta apagada, el link directo o el QR llevan a Inicio.
  if (view === "colaboradores-fiesta" && !isFiestaActiva()) return null;
  if (isFinDeAnioView(view as SociosView) && !isFinDeAnioActivo()) return null;
  if ((view === "fin-de-anio-fotos" || view === "colaboradores-fotos") && !FOTOS_FIN_DE_ANIO_ACTIVO) return null;
  // AutoBeauty apagado: el link directo lleva a Inicio.
  if (view === "beauty" && !isBeautyActivo()) return null;
  return VALID_VIEWS.includes(view as SociosView) ? (view as SociosView) : null;
};


export function SociosPageClient() {
  const [currentView, setCurrentView] = useState<SociosView>(() => {
    const params = new URLSearchParams(window.location.search);
    return parseView(params.get("view")) ?? DEFAULT_VIEW;
  });
  const [convenio, setConvenio] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("convenio")?.trim().toUpperCase() || null;
  });
  const [canal] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("canal")?.trim().toUpperCase() || null;
  });
  const [convenioUnlocked, setConvenioUnlocked] = useState<boolean>(!convenio);
  const [convenioChecking, setConvenioChecking] = useState<boolean>(Boolean(convenio));
  const convenioLocked = Boolean(convenio && !convenioUnlocked);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const raw = searchParams.get("view");
    const view = parseView(raw);
    if (view) {
      setCurrentView(view);
    } else if (!raw) {
      setCurrentView(DEFAULT_VIEW);
    }
  }, [searchParams]);

  const { perfil, summary, isLoading } = usePortalPerfilContext();
  const { esColaborador, isLoading: isColaboradorLoading } = usePortalColaborador();
  const { invitadoEvento, isLoading: isInvitadoLoading } = usePortalInvitadoEvento(
    esColaborador,
    isColaboradorLoading,
  );
  // "Dosis de Conexión": la ve solo quien está en la lista de invitados (por DNI).
  const { invitado: invitadoDosis, isLoading: isDosisLoading } = usePortalInvitacion();
  const { puedeCambiarClaves, isLoading: isPermisoClavesLoading } = usePermisoClaves(
    esColaborador,
    isColaboradorLoading,
  );
  const { puedeValidarIdentidades, isLoading: isPermisoIdentidadLoading } = usePermisoIdentidad(
    esColaborador,
    isColaboradorLoading,
  );
  const { puedeCargarCalendario, isLoading: isPermisoCalendarioLoading } = usePermisoCalendario(
    esColaborador,
    isColaboradorLoading,
  );
  const { puedeEntregarPremios, isLoading: isPermisoEntregasLoading } = usePermisoEntregas(
    esColaborador,
    isColaboradorLoading,
  );
  // "Sorteo fin de año": la ve quien está en el listado, aunque no figure como colaborador.
  const { raspadita, participa: participaSorteo, isLoading: isSorteoLoading, raspar } = useRaspaditaColaboradores();
  const { verFinDeAnio, isLoading: isFinDeAnioLoading } = useFinDeAnioAcceso();
  // El editor del calendario también exige estar en FIN_DE_ANIO_DNIS.
  const puedeEditarCalendario = puedeCargarCalendario && verFinDeAnio;
  const { puedeVerMarketing, isLoading: isPermisoMarketingLoading } = usePermisoMarketing(
    esColaborador,
    isColaboradorLoading,
  );
  // Los invitados al evento (ej. PPP) ven solo la vista del evento, no el resto de Colaboradores.
  const puedeVerVista = (view: SociosView) =>
    isFinDeAnioView(view)
      ? verFinDeAnio
      : view === "dosis"
      ? invitadoDosis
      : view === "sorteo-colaboradores"
      ? participaSorteo
      : view === "colaboradores-entregas"
      ? esColaborador && puedeEntregarPremios
      : view === "colaboradores-claves"
      ? esColaborador && puedeCambiarClaves
      : view === "colaboradores-identidad"
      ? esColaborador && puedeValidarIdentidades
      : view === "colaboradores-marketing-qr"
      ? esColaborador && puedeVerMarketing
      : view === "colaboradores-calendario" || view === "colaboradores-fotos"
      ? esColaborador && puedeEditarCalendario
      : !isColaboradoresView(view) || esColaborador || (view === "colaboradores-fiesta" && invitadoEvento);
  const { pushToast } = useGlobalToast();

  // Acceso directo por URL a una vista de colaboradores sin ser colaborador activo: volver a Inicio.
  useEffect(() => {
    if (
      isColaboradorLoading ||
      isInvitadoLoading ||
      isPermisoClavesLoading ||
      isPermisoIdentidadLoading ||
      isPermisoCalendarioLoading ||
      isPermisoMarketingLoading ||
      isFinDeAnioLoading ||
      isDosisLoading ||
      isPermisoEntregasLoading ||
      isSorteoLoading ||
      puedeVerVista(currentView)
    )
      return;
    setCurrentView(DEFAULT_VIEW);
    router.replace("/socios", { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- puedeVerVista depende de estos mismos valores
  }, [currentView, esColaborador, invitadoEvento, invitadoDosis, puedeCambiarClaves, puedeValidarIdentidades, puedeEditarCalendario, puedeEntregarPremios, participaSorteo, verFinDeAnio, isColaboradorLoading, isInvitadoLoading, isPermisoClavesLoading, isPermisoIdentidadLoading, isPermisoCalendarioLoading, isFinDeAnioLoading, isDosisLoading, isPermisoEntregasLoading, isSorteoLoading, puedeVerMarketing, isPermisoMarketingLoading, router]);

  const principalPhone =
    perfil?.contactos?.find((c) => c.tipo === "TELEFONO" && c.principal) ??
    perfil?.contactos?.find((c) => c.tipo === "TELEFONO") ??
    null;
  const phoneVerified = principalPhone?.verificado === true;

  // Sin convenio en la URL: recordar el convenio de alta guardado en cliente_identity_links.
  // Solo si el teléfono todavía NO está verificado — si ya lo está, la asociación al
  // convenio quedó resuelta hace tiempo y no hay que volver a bloquear ni reintentar
  // registrar contra el CRM en cada login futuro (era el bug: se repetía siempre).
  useEffect(() => {
    if (convenio || isLoading || phoneVerified) return;
    let cancelled = false;

    void fetch("/api/v2/auth/identity-link/status?accountKind=CLIENTE", {
      cache: "no-store",
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { link?: { convenio?: string | null } } | null) => {
        if (cancelled) return;
        const pending = data?.link?.convenio?.trim().toUpperCase();
        if (pending) {
          setConvenioChecking(true);
          setConvenioUnlocked(false);
          setConvenio(pending);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [convenio, isLoading, phoneVerified]);

  // Fuente de verdad: verificar contra el CRM en cualquier dispositivo
  useEffect(() => {
    if (!convenio || convenioUnlocked) {
      setConvenioChecking(false);
      return;
    }
    const dni = summary.documentNumber;
    if (!dni) return;

    void axios
      .get<{ found?: boolean; convenio?: string | null }>(
        `/api/legacy/cliente/${encodeURIComponent(dni)}`
      )
      .then(({ data }) => {
        if (data.found && data.convenio?.toUpperCase() === convenio) {
          setConvenioUnlocked(true);
          pushToast({
            variant: "info",
            title: "Ya estás asociado",
            description: `Tu cuenta ya está asociada al convenio ${convenio}.`,
          });
        }
      })
      .catch(() => undefined)
      .finally(() => setConvenioChecking(false));
  }, [convenio, convenioUnlocked, summary.documentNumber]);

  const handleNavigate = (view: SociosView) => {
    if (convenioLocked) return;
    setCurrentView(view);
    let url = view === DEFAULT_VIEW ? "/socios" : `/socios?view=${view}`;
    // Entre sub-secciones de Ventas se conserva el período elegido.
    const periodo = searchParams.get("periodo");
    const fecha = searchParams.get("fecha");
    if (isVentasView(currentView) && isVentasView(view) && periodo && fecha) {
      url += `&${new URLSearchParams({ periodo, fecha })}`;
    }
    router.push(url, { scroll: false });
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    void (async () => {
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } finally {
        setCurrentView(DEFAULT_VIEW);
        router.replace("/");
      }
    })();
  };

  const handleConvenioVerified = () => {
    setConvenioUnlocked(true);
    router.replace("/socios", { scroll: false });
    pushToast({
      variant: "success",
      title: "¡Verificación completada!",
      description: `Tu número fue verificado y quedaste asociado al convenio ${convenio ?? ""}.`,
    });
  };

  return (
    <div className="socios-app min-h-screen bg-linear-to-br from-[#edf1f2] via-[#f7f9fa] to-white">
      {convenioLocked && convenio && !convenioChecking && (
        <ConvenioVerificacionModal
          convenio={convenio}
          canal={canal ?? undefined}
          documentNumber={summary.documentNumber}
          userName={summary.displayName}
          principalPhone={principalPhone}
          phoneVerified={phoneVerified}
          onVerified={handleConvenioVerified}
          onLogout={handleLogout}
        />
      )}

      <div className="fixed right-6 top-6 z-40 hidden lg:flex">
        <NotificationBell tone="socios" navidad={isTemaNavidad()} />
      </div>

      <DecoracionNavidad conMenu iconoPestana />

      <SociosSidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        userName={summary.displayName}
        esColaborador={esColaborador}
        puedeCambiarClaves={puedeCambiarClaves}
        puedeValidarIdentidades={puedeValidarIdentidades}
        puedeCargarCalendario={puedeEditarCalendario}
        puedeVerMarketing={puedeVerMarketing}
        verFinDeAnio={verFinDeAnio}
        invitadoEvento={invitadoEvento}
        invitadoDosis={invitadoDosis}
        participaSorteo={participaSorteo}
        puedeEntregarPremios={puedeEntregarPremios}
      />

      <div className="flex min-h-dvh flex-col pt-16 transition-all duration-300 lg:ml-64 lg:pt-0">
        <SociosViews
          currentView={puedeVerVista(currentView) ? currentView : DEFAULT_VIEW}
          onNavigate={handleNavigate}
          userName={summary.displayName}
          affiliateNumber={summary.affiliateNumber}
          documentNumber={summary.documentNumber}
          email={summary.email}
          phone={summary.phone}
          perfil={perfil}
          isProfileLoading={isLoading || convenioChecking}
          convenio={convenio}
          convenioLocked={convenioLocked}
          verFinDeAnio={verFinDeAnio}
          raspadita={participaSorteo ? raspadita : null}
          onRaspar={raspar}
        />
      </div>
    </div>
  );
}
