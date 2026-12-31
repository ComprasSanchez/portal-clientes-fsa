"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Star,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  ShoppingBag,
  Ticket,
  User,
  X,
  BoxIcon,
  PackageCheck,
  BadgeCheck,
  LayoutDashboard,
  Trophy,
  Building2,
  QrCode,
  PartyPopper,
  Wine,
  Gift,
  Sparkles,
} from "lucide-react";
import { type SociosView } from "@/types/socios";
import { isBeautyActivo } from "@/lib/beauty-catalogo";
import { isEventoStandsActivo } from "@/lib/evento-stands";
import { isFiestaActiva } from "@/lib/fiesta";
import { FOTOS_FIN_DE_ANIO_ACTIVO } from "@/lib/fin-de-anio";
import sociosaLogo from "@/assets/sociosa-color.png";
import sociosaIcon from "@/assets/icono-estrella.png";
import sociosaLogoNavidad from "@/assets/navidad/sociosa-color-navidad.png";
import sociosaIconNavidad from "@/assets/navidad/icono-estrella-navidad.png";
import Guirnalda from "@/components/molecules/navidad/guirnalda/guirnalda";
import { isTemaNavidad } from "@/lib/tema-navidad";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { useOcultarChat } from "@/lib/use-ocultar-chat";
import { NotificationBell } from "./NotificationBell";

interface SociosSidebarProps {
  currentView: SociosView;
  onNavigate: (view: SociosView) => void;
  userName: string;
  onLogout: () => void;
  esColaborador?: boolean;
  /** Puede darle una contraseña nueva a un cliente o colaborador. */
  puedeCambiarClaves?: boolean;
  /** Puede validar la identidad de un socio en la sucursal. */
  puedeValidarIdentidades?: boolean;
  /** Puede cargar el contenido del calendario de fin de año. */
  puedeCargarCalendario?: boolean;
  puedeVerMarketing?: boolean;
  /** Ve la sección "Fin de año" (puede estar limitada a algunos DNIs). */
  verFinDeAnio?: boolean;
  /** Invitado al Evento de Fin de Año sin ser colaborador (ej. PPP). */
  invitadoEvento?: boolean;
  /** Invitado/a a "Dosis de Conexión" (médicos, farmacéuticos y visitadores). */
  invitadoDosis?: boolean;
  /** Está en el listado del "Sorteo fin de año" de colaboradores. */
  participaSorteo?: boolean;
  /** Puede entregar los premios de ese sorteo. */
  puedeEntregarPremios?: boolean;
}

type MenuLeaf = {
  id: SociosView | "cora";
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

/** Tercer nivel (ej. sub-secciones de Ventas). */
type MenuSubItem = {
  id: SociosView;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

type MenuChild = { id: SociosView; label: string; children?: MenuSubItem[] };

type MenuGroup = {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children: MenuChild[];
};

type MenuItem = MenuLeaf | MenuGroup;

const isMenuGroup = (item: MenuItem): item is MenuGroup => "children" in item;

const childIncluye = (child: MenuChild, view: SociosView) =>
  child.id === view || Boolean(child.children?.some((sub) => sub.id === view));

const ventasSubItems: MenuSubItem[] = [
  { id: "colaboradores-ventas", label: "Resumen", icon: LayoutDashboard },
  { id: "colaboradores-ventas-como-te-fue", label: "Cómo te fue", icon: Trophy },
  { id: "colaboradores-ventas-ranking-empresa", label: "Ranking de la empresa", icon: Building2 },
  // Próximas: Día a día, Ritmo de trabajo, Ranking de la sucursal y Mix de venta.
];

const marketingSubItems: MenuSubItem[] = [
  { id: "colaboradores-marketing-qr", label: "QR por sucursal", icon: QrCode },
];

const colaboradoresMenuItem = (
  puedeCambiarClaves: boolean,
  puedeValidarIdentidades: boolean,
  puedeCargarCalendario: boolean,
  participaSorteo: boolean,
  puedeEntregarPremios: boolean,
  puedeVerMarketing: boolean,
): MenuGroup => ({
  id: "colaboradores",
  label: "Colaboradores",
  icon: BadgeCheck,
  children: [
    ...(participaSorteo
      ? [{ id: "sorteo-colaboradores" as const, label: "Sorteo fin de año" }]
      : []),
    ...(puedeEntregarPremios
      ? [{ id: "colaboradores-entregas" as const, label: "Entrega de premios" }]
      : []),
    { id: "colaboradores-ventas", label: "Ventas", children: ventasSubItems },
    ...(puedeVerMarketing
      ? [{ id: "colaboradores-marketing-qr" as const, label: "Marketing", children: marketingSubItems }]
      : []),
    { id: "colaboradores-aplicaciones", label: "Aplicaciones FSA" },
    ...(puedeCambiarClaves
      ? [{ id: "colaboradores-claves" as const, label: "Cambiar contraseñas" }]
      : []),
    ...(puedeValidarIdentidades
      ? [{ id: "colaboradores-identidad" as const, label: "Validar identidades" }]
      : []),
    ...(puedeCargarCalendario
      ? [{ id: "colaboradores-calendario" as const, label: "Calendario de regalos" }]
      : []),
    ...(puedeCargarCalendario && FOTOS_FIN_DE_ANIO_ACTIVO
      ? [{ id: "colaboradores-fotos" as const, label: "Fotos con Papá Noel" }]
      : []),
    ...(isFiestaActiva()
      ? [{ id: "colaboradores-fiesta" as const, label: "Evento de Fin de Año" }]
      : []),
  ],
});

const finDeAnioMenuItem: MenuGroup = {
  id: "fin-de-anio",
  label: "Fin de año",
  icon: Gift,
  children: [
    { id: "fin-de-anio-calendario", label: "Calendario" },
    { id: "fin-de-anio-tour", label: "Tour Papá Noel" },
    { id: "fin-de-anio-bases", label: "Bases y condiciones" },
    ...(FOTOS_FIN_DE_ANIO_ACTIVO ? [{ id: "fin-de-anio-fotos" as const, label: "Mis fotos" }] : []),
  ],
};

const menuItems: MenuItem[] = [
  { id: "dashboard", label: "Inicio", icon: LayoutGrid },
  { id: "mi-cuenta", label: "Mi perfil", icon: User },
  { id: "pedidos", label: "Mis pedidos", icon: PackageCheck },
  { id: "facturas", label: "Mis compras", icon: ShoppingBag },
  { id: "puntos", label: "Puntos", icon: Star },
  { id: "sorteos", label: "Sorteos", icon: Ticket },
  ...(isBeautyActivo() ? [{ id: "beauty" as const, label: "AutoBeauty", icon: Sparkles }] : []),
  ...(isEventoStandsActivo()
    ? [{ id: "evento" as const, label: "Juego de stands", icon: QrCode }]
    : []),
  { id: "sucursales", label: "Sucursales", icon: MapPin },
  ...(process.env.NEXT_PUBLIC_CORA_ACTIVE === "true"
    ? [{ id: "cora" as const, label: "CORA", icon: Heart }]
    : []),
];

export function SociosSidebar({
  currentView,
  onNavigate,
  userName,
  onLogout,
  esColaborador = false,
  puedeCambiarClaves = false,
  puedeValidarIdentidades = false,
  puedeCargarCalendario = false,
  puedeVerMarketing = false,
  verFinDeAnio = false,
  invitadoEvento = false,
  invitadoDosis = false,
  participaSorteo = false,
  puedeEntregarPremios = false,
}: SociosSidebarProps) {
  const router = useRouter();
  // En temporada navideña: logo con gorro y guirnalda de luces.
  const navidad = isTemaNavidad();
  const logo = navidad ? sociosaLogoNavidad : sociosaLogo;
  const icono = navidad ? sociosaIconNavidad : sociosaIcon;
  // "Fin de año" va antes de Sucursales, solo para quien la puede ver.
  const items = verFinDeAnio
    ? menuItems.flatMap((item) => (item.id === "sucursales" ? [finDeAnioMenuItem, item] : [item]))
    : menuItems;
  const menuBase = esColaborador
    ? [
        ...items.filter((item) => item.id !== "cora"),
        colaboradoresMenuItem(
          puedeCambiarClaves,
          puedeValidarIdentidades,
          puedeCargarCalendario,
          participaSorteo,
          puedeEntregarPremios,
          puedeVerMarketing,
        ),
        ...items.filter((item) => item.id === "cora"),
      ]
    : invitadoEvento && isFiestaActiva()
      ? [
          ...items.filter((item) => item.id !== "cora"),
          { id: "colaboradores-fiesta" as const, label: "Evento de Fin de Año", icon: PartyPopper },
          ...items.filter((item) => item.id === "cora"),
        ]
      : items;
  // "Dosis de Conexión" va justo antes de CORA (o al final), solo para invitados.
  // El sorteo va suelto para quien está en el listado y no figura como colaborador.
  const extras: MenuItem[] = [
    ...(participaSorteo && !esColaborador
      ? [{ id: "sorteo-colaboradores" as const, label: "Sorteo fin de año", icon: PartyPopper }]
      : []),
    ...(invitadoDosis ? [{ id: "dosis" as const, label: "Dosis de Conexión", icon: Wine }] : []),
  ];
  const visibleMenuItems: MenuItem[] = extras.length
    ? [
        ...menuBase.filter((item) => item.id !== "cora"),
        ...extras,
        ...menuBase.filter((item) => item.id === "cora"),
      ]
    : menuBase;
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  useOcultarChat(isMobileOpen);
  // Grupos desplegados. El grupo de la vista actual se muestra abierto
  // aunque el usuario no lo haya abierto a mano.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  // "Fin de año" arranca desplegado para que se vean Calendario y Tour.
  const isGroupOpen = (group: MenuGroup) =>
    openGroups[group.id] ??
    (group.id === finDeAnioMenuItem.id ||
      group.children.some((child) => childIncluye(child, currentView)));
  const toggleGroup = (group: MenuGroup) =>
    setOpenGroups((prev) => ({ ...prev, [group.id]: !isGroupOpen(group) }));
  // Hijos con tercer nivel (ej. Ventas): abiertos mientras se esté en alguna de sus vistas.
  const [openChildren, setOpenChildren] = useState<Record<string, boolean>>({});
  const isChildOpen = (child: MenuChild) =>
    openChildren[child.id] ?? childIncluye(child, currentView);

  const { perfil } = usePortalPerfilContext();

  const handleNavigate = (view: SociosView | "cora") => {
    if (view === "cora") {
      router.push("/cora");
      return;
    }

    onNavigate(view);
    setIsMobileOpen(false);
  };

  const handleLogoutClick = () => {
    setIsMobileOpen(false);
    onLogout();
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-[#d3dee2] bg-[#f2f5f6] px-4 lg:hidden">
        <button
          onClick={() => setIsMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-[#32505a] transition-colors hover:bg-[#e0eaed]"
          aria-label="Abrir menu lateral"
          type="button"
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNavigate("dashboard")}
            className="shrink-0"
          >
            <Image
              src={logo}
              alt="SocioSA"
              width={140}
              height={40}
              className="h-9 w-auto"
              priority
            />
          </button>
          <NotificationBell
            tone="socios"
            navidad={navidad}
            onOpenInbox={() => handleNavigate("notificaciones")}
          />
        </div>
        {navidad && <Guirnalda colgada />}
      </div>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 z-40 h-[calc(100dvh-4rem)] border-r border-[#d3dee2] bg-[#f2f5f6] transition-all duration-300 ${isCollapsed ? "w-24" : "w-64"} lg:top-0 lg:h-screen ${isMobileOpen ? "top-16" : "top-16 -translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-full flex-col overflow-hidden">
          <div
            className={`hidden border-b border-[#d3dee2] ${isCollapsed ? "justify-center" : "justify-between p-4"}  lg:block`}
          >
            <div
              className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between mb-4"}`}
            >
              <button
                type="button"
                onClick={() => handleNavigate("dashboard")}
                className={
                  isCollapsed
                    ? "flex flex-1 items-center justify-center"
                    : "overflow-hidden"
                }
              >
                {isCollapsed ? (
                  <Image
                    src={icono}
                    alt="SocioSA"
                    width={72}
                    height={72}
                    className="h-auto w-full"
                    priority
                  />
                ) : (
                  <Image
                    src={logo}
                    alt="SocioSA"
                    width={140}
                    height={40}
                    className="h-10 w-auto shrink-0"
                    priority
                  />
                )}
              </button>
              <button
                onClick={() => setIsCollapsed((prev) => !prev)}
                className="rounded-lg p-1 text-[#48636b] transition-colors hover:bg-[#dde8eb]"
                aria-label="Colapsar menu"
                type="button"
              >
                {isCollapsed ? (
                  <ChevronRight size={20} />
                ) : (
                  <ChevronLeft size={20} />
                )}
              </button>
            </div>
          </div>

          {navidad && <Guirnalda className="hidden shrink-0 lg:block" />}
          <nav className="flex flex-1 flex-col overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {visibleMenuItems.map((item) => {
                const Icon = item.icon;

                if (isMenuGroup(item)) {
                  const isOpen = isGroupOpen(item);
                  const hasActiveChild = item.children.some((child) =>
                    childIncluye(child, currentView),
                  );
                  const submenuId = `socios-submenu-${item.id}`;

                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => {
                          // Con el menú colapsado en escritorio (solo íconos)
                          // no hay lugar para el submenú: va directo al
                          // primer ítem. En mobile el colapsado no aplica.
                          const isCollapsedDesktop =
                            isCollapsed &&
                            window.matchMedia("(min-width: 1024px)").matches;
                          if (isCollapsedDesktop) {
                            handleNavigate(item.children[0].id);
                          } else {
                            toggleGroup(item);
                          }
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-[#e2ecef] ${hasActiveChild ? "text-[#007c98]" : "text-[#17343d]"}`}
                        title={isCollapsed ? item.label : undefined}
                        aria-expanded={isCollapsed ? undefined : isOpen}
                        aria-controls={isCollapsed ? undefined : submenuId}
                        type="button"
                      >
                        <span className="relative shrink-0">
                          <Icon size={18} />
                          {navidad && item.id === finDeAnioMenuItem.id && (
                            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#f2f5f6] bg-[#e2342b]">
                              <span className="sr-only">Nuevo</span>
                            </span>
                          )}
                        </span>
                        <span
                          className={`flex-1 text-left text-[15px] font-semibold ${isCollapsed ? "lg:hidden" : ""}`}
                        >
                          {item.label}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-0" : "-rotate-90"} ${isCollapsed ? "lg:hidden" : ""}`}
                        />
                      </button>

                      {isOpen && (
                        <ul
                          id={submenuId}
                          className={`ml-[1.35rem] mt-1 space-y-1 border-l border-[#d3dee2] pl-3 ${isCollapsed ? "lg:hidden" : ""}`}
                        >
                          {item.children.map((child) => {
                            if (child.children) {
                              const isOpenChild = isChildOpen(child);
                              const isParentActive = childIncluye(child, currentView);
                              const subId = `socios-submenu-${child.id}`;
                              return (
                                <li key={child.id}>
                                  <button
                                    onClick={() => {
                                      // Fuera de la sección, entra a la primera y despliega; adentro, pliega o despliega.
                                      if (isParentActive) {
                                        setOpenChildren((prev) => ({ ...prev, [child.id]: !isOpenChild }));
                                      } else {
                                        setOpenChildren((prev) => ({ ...prev, [child.id]: true }));
                                        handleNavigate(child.id);
                                      }
                                    }}
                                    className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[14px] transition-colors hover:bg-[#e2ecef] ${isParentActive ? "font-semibold text-[#007c98]" : "font-medium text-[#32505a]"}`}
                                    aria-expanded={isOpenChild}
                                    aria-controls={subId}
                                    type="button"
                                  >
                                    <span className="flex-1">{child.label}</span>
                                    <ChevronDown
                                      size={14}
                                      className={`shrink-0 transition-transform duration-200 ${isOpenChild ? "rotate-0" : "-rotate-90"}`}
                                    />
                                  </button>
                                  {isOpenChild && (
                                    <ul id={subId} className="ml-3 mt-1 space-y-0.5 border-l border-[#d3dee2] pl-2">
                                      {child.children.map((sub) => {
                                        const SubIcon = sub.icon;
                                        const isSubActive = sub.id === currentView;
                                        return (
                                          <li key={sub.label}>
                                            <button
                                              onClick={() => handleNavigate(sub.id)}
                                              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${isSubActive ? "bg-[#dcebef] font-semibold text-[#007c98]" : "font-medium text-[#32505a] hover:bg-[#e2ecef]"}`}
                                              aria-current={isSubActive ? "page" : undefined}
                                              type="button"
                                            >
                                              <SubIcon size={15} className="shrink-0" />
                                              <span className="flex-1">{sub.label}</span>
                                            </button>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  )}
                                </li>
                              );
                            }
                            const isChildActive = currentView === child.id;
                            return (
                              <li key={child.id}>
                                <button
                                  onClick={() => handleNavigate(child.id)}
                                  className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[14px] transition-colors ${isChildActive ? "bg-[#dcebef] font-semibold text-[#007c98]" : "font-medium text-[#32505a] hover:bg-[#e2ecef]"}`}
                                  aria-current={isChildActive ? "page" : undefined}
                                  type="button"
                                >
                                  {child.label}
                                  {navidad && isChildActive && (
                                    <Star size={12} className="ml-auto fill-[#f0b91c] text-[#f0b91c]" aria-hidden />
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                }

                const isActive = item.id !== "cora" && currentView === item.id;
                const isCoraShortcut = item.id === "cora";

                return (
                  <li key={item.id}>
                    {isCoraShortcut && (
                      <div className="mx-1 mb-2 mt-1 border-t border-[#d3dee2]" />
                    )}
                    <button
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all ${isActive ? `bg-linear-to-r from-[#007c98] to-[#0a6c84] text-white shadow-[0_8px_18px_rgba(0,124,152,0.22)] ${navidad ? "ring-2 ring-[#f0b91c]" : ""}` : isCoraShortcut ? "text-[#8f63d9] hover:bg-[#ede8f8]" : "text-[#17343d] hover:bg-[#e2ecef]"}`}
                      title={isCollapsed ? item.label : undefined}
                      type="button"
                    >
                      <Icon size={18} className="shrink-0" />
                      {!isCollapsed && (
                        <span className="text-[15px] font-semibold">
                          {item.label}
                        </span>
                      )}
                      {isCollapsed && (
                        <span className="text-[15px] font-semibold lg:hidden">
                          {item.label}
                        </span>
                      )}
                      {navidad && isActive && (
                        <Star
                          size={14}
                          className={`ml-auto shrink-0 fill-[#f0b91c] text-[#f0b91c] ${isCollapsed ? "lg:hidden" : ""}`}
                          aria-hidden
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Fuera del área con scroll: en mobile siempre queda a la vista. */}
          <div className="shrink-0 border-t border-[#d3dee2] px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
            <button
              onClick={handleLogoutClick}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[#dd3f62] transition-colors hover:bg-[#fff0c2]"
              type="button"
            >
              <LogOut size={18} className="shrink-0" />
              <span className="text-[15px] font-semibold">
                Cerrar sesión
              </span>
            </button>
          </div>

          <div className="hidden shrink-0 border-t border-[#d3dee2] bg-[#f2f5f6] p-3 lg:block lg:bg-transparent">
            <button
              onClick={handleLogoutClick}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[#dd3f62] transition-colors hover:bg-[#fff0c2] lg:justify-start"
              title={isCollapsed ? "Cerrar sesión" : undefined}
              type="button"
            >
              <LogOut size={20} className="shrink-0" />
              {!isCollapsed && (
                <span className="text-sm font-semibold">Cerrar sesión</span>
              )}
              {isCollapsed && (
                <span className="text-sm font-semibold lg:hidden">
                  Cerrar sesión
                </span>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
