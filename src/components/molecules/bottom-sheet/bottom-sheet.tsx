"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { estiloAreaVisible, useVisualViewport } from "@/lib/use-visual-viewport";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./bottom-sheet.module.scss";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Texto chico debajo del título. */
  subtitle?: ReactNode;
  children: ReactNode;
  /** Botones al pie (ej. "Entendido"). */
  footer?: ReactNode;
  tone?: UiTone;
  /** Ventana centrada también en celular, acomodada sobre el teclado (para formularios). */
  centrado?: boolean;
  /** No se puede cerrar (ej. mientras guarda). */
  bloqueado?: boolean;
  /** Sin título ni márgenes: el contenido (ej. una imagen) ocupa toda la ventana y la X flota arriba. */
  sinEncabezado?: boolean;
};

/**
 * Hoja que sube desde abajo en celular (en pantallas grandes, ventana centrada).
 * Se cierra con la X, tocando afuera o con Escape; bloquea el scroll de fondo.
 */
export default function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  tone = "socios",
  centrado = false,
  bloqueado = false,
  sinEncabezado = false,
}: BottomSheetProps) {
  const visible = useVisualViewport(open && centrado);
  const cerrar = () => {
    if (!bloqueado) onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !bloqueado) onClose();
    };
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, bloqueado]);

  if (!open) return null;

  return (
    <div
      className={`${styles.overlay} ${centrado ? styles.centrado : ""} ${sinEncabezado ? styles.sinEncabezado : ""} ${toneClass(tone)}`}
      style={estiloAreaVisible(visible)}
      onClick={cerrar}
    >
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <span className={styles.handle} aria-hidden />
        <div className={styles.header}>
          <div className={styles.headings}>
            <h2 className={sinEncabezado ? "sr-only" : styles.title}>{title}</h2>
            {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={cerrar}
            disabled={bloqueado}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );
}
