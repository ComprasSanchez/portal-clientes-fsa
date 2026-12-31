"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Menu, PackageCheck, Plus, Star } from "lucide-react";
import { isMisPedidosView, type HomeView } from "@/types/home";

// En iOS Safari los elementos `position: fixed` no se corren cuando aparece
// el teclado virtual (quedan anclados al layout viewport, no al visual
// viewport que se achica) — terminan flotando a mitad de pantalla, tapando
// el contenido. Se oculta el nav mientras el teclado esté abierto.
function useKeyboardOpen(): boolean {
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const handleResize = () => {
      const heightDiff = window.innerHeight - viewport.height;
      setKeyboardOpen(heightDiff > 150);
    };

    viewport.addEventListener("resize", handleResize);
    handleResize();

    return () => viewport.removeEventListener("resize", handleResize);
  }, []);

  return keyboardOpen;
}

interface BottomNavBarProps {
  currentView: HomeView;
  onNavigate: (view: HomeView) => void;
  onMoreClick: () => void;
}

const sideItems: Array<{
  id: HomeView;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: "dashboard", label: "Inicio", icon: Home },
  { id: "pedido-actual", label: "Pedidos", icon: PackageCheck },
];

export function BottomNavBar({
  currentView,
  onNavigate,
  onMoreClick,
}: BottomNavBarProps) {
  const isCreatingOrder = currentView === "crear-pedido";
  const keyboardOpen = useKeyboardOpen();
  const router = useRouter();

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-40 flex h-16 items-stretch border-t border-(--tone-border) bg-(--cora-surface) pb-[env(safe-area-inset-bottom)] lg:hidden ${
        keyboardOpen ? "hidden" : ""
      }`}
      aria-label="Navegacion principal"
    >
      {sideItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.id === "pedido-actual" ? isMisPedidosView(currentView) : currentView === item.id;

        return (
          <div
            key={item.id}
            className="flex min-w-0 flex-1 items-center justify-center"
          >
            <button
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex min-w-0 flex-col items-center gap-1 px-1 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive ? "text-(--tone-primary)" : "text-(--tone-muted)"
              }`}
            >
              <Icon size={20} />
              {item.label}
            </button>
          </div>
        );
      })}

      <div className="relative flex min-w-0 flex-1 items-end justify-center">
        <button
          type="button"
          onClick={() => onNavigate("crear-pedido")}
          aria-label="Crear nuevo pedido"
          className={`absolute -top-6 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full text-white shadow-[0_6px_16px_rgba(143,99,217,0.45)] ring-4 ring-white transition ${
            isCreatingOrder ? "bg-(--tone-primary-hover)" : "bg-(--tone-primary)"
          }`}
        >
          <Plus size={26} />
        </button>
        <span aria-hidden="true" className="pb-2 text-xs font-semibold text-(--tone-primary)">
          Pedir
        </span>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center">
        <button
          type="button"
          onClick={() => router.push("/socios")}
          className="flex min-w-0 flex-col items-center gap-1 px-1 py-1 text-xs font-semibold whitespace-nowrap text-(--tone-muted) transition-colors"
        >
          <Star size={20} />
          SocioSA
        </button>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center">
        <button
          type="button"
          onClick={onMoreClick}
          className="flex min-w-0 flex-col items-center gap-1 px-1 py-1 text-xs font-semibold whitespace-nowrap text-(--tone-muted) transition-colors"
        >
          <Menu size={20} />
          Más
        </button>
      </div>
    </nav>
  );
}
