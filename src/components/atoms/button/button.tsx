"use client";

import Image from "next/image";
import { Loader2, MessageCircle } from "lucide-react";
import googleLogo from "@/assets/google-logo.svg";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./button.module.scss";

type PortalButtonProps = {
  children: React.ReactNode;
  type?: "button" | "submit" | "reset";
  /** `google`: blanco con el logo de Google (botón "Continuar con Google"). `claro`: blanco, para fondos de color. `accent`: amarillo de CORA (ej. "Repetir"). */
  variant?: "primary" | "secondary" | "accent" | "mercadopago" | "google" | "claro";
  onClick?: () => void;
  disabled?: boolean;
  withChatIcon?: boolean;
  /** Ícono a la izquierda del texto. */
  icon?: React.ReactNode;
  /** Muestra un spinner en lugar del ícono y deshabilita el botón. */
  loading?: boolean;
  /** Sin tono = violeta del formulario de CORA (comportamiento original). */
  tone?: UiTone;
  /** `sm`: compacto y del ancho del texto, para acciones secundarias dentro de un panel. */
  size?: "md" | "sm";
};

const VARIANT_STYLES = {
  primary: styles.primary,
  secondary: styles.secondary,
  accent: styles.accent,
  mercadopago: styles.mercadopago,
  google: styles.google,
  claro: styles.claro,
};

export default function PortalButton({
  children,
  type = "button",
  variant = "primary",
  onClick,
  disabled = false,
  withChatIcon = false,
  icon,
  loading = false,
  tone,
  size = "md",
}: PortalButtonProps) {
  const toned = tone ? `${styles.toned} ${toneClass(tone)}` : "";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${styles.button} ${VARIANT_STYLES[variant]} ${toned} ${size === "sm" ? styles.sm : ""}`}
    >
      {loading ? (
        <Loader2 size={20} className={`${styles.icon} ${styles.spin}`} aria-hidden />
      ) : (
        <>
          {withChatIcon && <MessageCircle size={22} className={styles.icon} />}
          {icon && <span className={styles.icon}>{icon}</span>}
          {variant === "google" && (
            <Image src={googleLogo} alt="" width={20} height={20} className={styles.icon} />
          )}
        </>
      )}
      {variant === "mercadopago" && (
        <Image
          src="/mercadopago-icon.svg"
          alt=""
          width={22}
          height={22}
          className={styles.icon}
        />
      )}
      <span>{children}</span>
    </button>
  );
}
