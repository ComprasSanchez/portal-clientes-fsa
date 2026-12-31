"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  Package,
  Plus,
  User,
  Users,
  X,
} from "lucide-react";
import { isMisPedidosView, type HomeView } from "@/types/home";
import coraWordmark from "@/assets/cora-morado.svg";
import coraIcon from "@/assets/cora-icono.svg";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { useOcultarChat } from "@/lib/use-ocultar-chat";
import { NotificationBell } from "./NotificationBell";

interface SidebarProps {
  currentView: HomeView;
  onNavigate: (view: HomeView) => void;
  userName: string;
  onLogout: () => void;
  isMobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

const menuItems: Array<{
  id: HomeView | "socios";
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: "dashboard", label: "Inicio", icon: Home },
  { id: "mi-historial", label: "Mis pedidos", icon: Package },
  { id: "mi-cuenta", label: "Mi perfil", icon: User },
  { id: "preguntas-frecuentes", label: "Ayuda", icon: HelpCircle },
  { id: "socios", label: "SocioSA", icon: Users },
];

export function Sidebar({
  currentView,
  onNavigate,
  userName,
  onLogout,
  isMobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  useOcultarChat(isMobileOpen);

  const { perfil } = usePortalPerfilContext();
  // En "revision-pendiente" el contenido ya trae su propio header (con
  // carrito) — evitamos duplicar la barra superior móvil, pero el drawer
  // sigue abriéndose igual desde el botón de menú de ese header.
  const showMobileTopBar = currentView !== "revision-pendiente";

  const handleNavigate = (view: HomeView | "socios") => {
    if (view === "socios") {
      router.push("/socios");
      onMobileOpenChange(false);
      return;
    }

    onNavigate(view);
    onMobileOpenChange(false);
  };

  return (
    <>
      {showMobileTopBar && (
        <div className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:hidden">
          <button
            onClick={() => onMobileOpenChange(!isMobileOpen)}
            className="rounded-lg p-2 text-(--tone-muted) transition-colors hover:bg-(--tone-soft)"
            aria-label="Abrir menu lateral"
          >
            {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-3"
              onClick={() => router.push("/cora")}
            >
              <Image
                src={coraWordmark}
                alt="CORA"
                width={70}
                height={20}
                className="h-5 w-auto"
                priority
              />
              <Image
                src={coraIcon}
                alt="CORA icono"
                width={36}
                height={36}
                className="h-9 w-9 rounded-xl"
                priority
              />
            </div>
            <NotificationBell
              onOpenInbox={() => handleNavigate("notificaciones")}
            />
          </div>
        </div>
      )}

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-45 bg-black/50 lg:hidden"
          onClick={() => onMobileOpenChange(false)}
        />
      )}

      {/* z-45: por encima de BottomNavBar (z-40), que si no tapa "Cerrar sesión". */}
      <aside
        className={`fixed left-0 z-45 border-r border-(--tone-border) bg-(--cora-surface) transition-all duration-300
          ${isCollapsed ? "w-20" : "w-64"}
          lg:top-0 lg:h-screen
          ${showMobileTopBar ? "top-16 h-[calc(100dvh-4rem)]" : "top-0 h-dvh"}
          ${isMobileOpen ? "" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-full flex-col">
          <div className="hidden border-b border-(--tone-border) p-4 lg:block">
            <div
              className={` flex items-center ${isCollapsed ? "justify-center" : "justify-between"}`}
            >
              {isCollapsed ? (
                <button
                  type="button"
                  onClick={() => router.push("/cora")}
                  className="flex flex-1 items-center justify-center"
                >
                  <Image
                    src={coraIcon}
                    alt="CORA icono"
                    width={72}
                    height={72}
                    className="h-auto w-full"
                    priority
                  />
                </button>
              ) : (
                <div className="flex items-center gap-3 overflow-hidden">
                  <Image
                    src={coraWordmark}
                    alt="CORA"
                    width={84}
                    height={24}
                    className="h-6 w-auto shrink-0"
                    priority
                  />
                  <Image
                    src={coraIcon}
                    alt="CORA icono"
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0 rounded-xl"
                    priority
                  />
                </div>
              )}
              <button
                onClick={() => setIsCollapsed((prev) => !prev)}
                className="rounded-lg p-1 text-(--tone-muted) transition-colors hover:bg-(--tone-soft)"
                aria-label="Colapsar menu"
              >
                {isCollapsed ? (
                  <ChevronRight size={20} />
                ) : (
                  <ChevronLeft size={20} />
                )}
              </button>
            </div>
          </div>
          <nav className="flex flex-1 flex-col overflow-y-auto pt-4 pb-20 lg:pb-4">
            <div className="mb-4 px-3">
              <button
                type="button"
                onClick={() => handleNavigate("crear-pedido")}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-(--tone-primary) text-[15px] font-(--fw-sidebar,600) text-white transition-colors hover:bg-(--tone-primary-hover)"
                title={isCollapsed ? "Nuevo pedido" : undefined}
                aria-label="Nuevo pedido"
              >
                <Plus size={20} className="shrink-0" />
                <span className={isCollapsed ? "lg:hidden" : ""}>Nuevo pedido</span>
              </button>
            </div>
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.id === "mi-historial"
                    ? isMisPedidosView(currentView)
                    : currentView === item.id;
                const isSociosShortcut = item.id === "socios";

                return (
                  <li key={item.id}>
                    {isSociosShortcut && (
                      <div className="mx-1 mb-2 mt-1 border-t border-[#d3dee2]" />
                    )}
                    <button
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 rounded-full px-4 py-3 transition-all
                        ${
                          isActive
                            ? "bg-(--cora-active-bg) text-(--cora-active-text)"
                            : isSociosShortcut
                              ? "text-[#007c98] hover:bg-[#e6f3f6]"
                              : "text-(--tone-text) hover:bg-(--tone-soft)"
                        }`}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <Icon size={18} className="shrink-0" />
                      {!isCollapsed && (
                        <span className="text-[15px] font-(--fw-sidebar,600)">
                          {item.label}
                        </span>
                      )}
                      {isCollapsed && (
                        <span className="text-[15px] font-(--fw-sidebar,600) lg:hidden">
                          {item.label}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Fuera del área con scroll: en mobile siempre queda a la vista. */}
          <div className="shrink-0 border-t border-(--tone-border) px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[#dd3f62] transition-colors hover:bg-[#fdecef]"
            >
              <LogOut size={18} className="shrink-0" />
              <span className="text-[15px] font-(--fw-sidebar,600)">
                Cerrar sesión
              </span>
            </button>
          </div>

          <div className="hidden border-t border-(--tone-border) p-3 lg:block">
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[#dd3f62] transition-colors hover:bg-[#fdecef]"
              title={isCollapsed ? "Cerrar sesión" : undefined}
            >
              <LogOut size={20} className="shrink-0" />
              {!isCollapsed && (
                <span className="text-sm font-(--fw-sidebar,600)">Cerrar sesión</span>
              )}
              {isCollapsed && (
                <span className="text-sm font-(--fw-sidebar,600) lg:hidden">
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
