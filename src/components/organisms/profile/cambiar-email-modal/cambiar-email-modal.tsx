"use client";

import { useState, type FormEvent } from "react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import TextField from "@/components/atoms/text-field/text-field";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import { OtpCodeInput } from "@/components/molecules/input-otp/input-otp";
import {
  confirmarCambioEmail,
  emailValido,
  mensajeDeError,
  pedirCodigoCambioEmail,
} from "@/lib/auth-nuevo";
import type { UiTone } from "@/types/ui-tone";
import styles from "./cambiar-email-modal.module.scss";

type CambiarEmailModalProps = {
  open: boolean;
  onClose: () => void;
  /** Email con el que entra hoy. */
  emailActual: string | null;
  onCambiado: (email: string) => void;
  tone?: UiTone;
};

/** Cambia el email de la cuenta: código al email nuevo; queda el mismo para entrar y para los avisos. */
export default function CambiarEmailModal({
  open,
  onClose,
  emailActual,
  onCambiado,
  tone = "socios",
}: CambiarEmailModalProps) {
  const [paso, setPaso] = useState<"email" | "codigo">("email");
  const [email, setEmail] = useState("");
  const [destino, setDestino] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cerrar = () => {
    if (enviando) return;
    setPaso("email");
    setEmail("");
    setCode("");
    setError(null);
    onClose();
  };

  const pedirCodigo = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!emailValido(email)) {
      setError("Revisá el email: parece que no está bien escrito.");
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const r = await pedirCodigoCambioEmail(email);
      setDestino(r.destinationMasked || email.trim());
      setCode("");
      setPaso("codigo");
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  const confirmar = async (event: FormEvent) => {
    event.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const r = await confirmarCambioEmail(code);
      setPaso("email");
      setEmail("");
      setCode("");
      onCambiado(r.email);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={cerrar} title="Cambiar email" tone={tone} centrado>
      {paso === "email" ? (
        <form className={styles.form} onSubmit={pedirCodigo} noValidate>
          {emailActual ? (
            <p className={styles.text}>
              Tu email actual es <strong>{emailActual}</strong>.
            </p>
          ) : null}
          <TextField
            id="cambiar-email-nuevo"
            label="Email nuevo"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="usuario@email.com"
            tone={tone}
            autoFocus
          />
          {error && <Alert>{error}</Alert>}
          <PortalButton type="submit" tone={tone} loading={enviando} disabled={!email.trim()}>
            Enviarme un código
          </PortalButton>
        </form>
      ) : (
        <form className={styles.form} onSubmit={confirmar} noValidate>
          <p className={styles.text}>
            Te mandamos un código de 6 números a <strong>{destino}</strong>. Escribilo para confirmar que el
            email es tuyo.
          </p>
          <OtpCodeInput value={code} onChange={setCode} isInvalid={!!error} autoFocus />
          {error && <Alert>{error}</Alert>}
          <PortalButton type="submit" tone={tone} loading={enviando} disabled={code.length !== 6}>
            Confirmar
          </PortalButton>
          <div className={styles.links}>
            <button type="button" className={styles.link} onClick={() => void pedirCodigo()} disabled={enviando}>
              Reenviar código
            </button>
            <button
              type="button"
              className={styles.link}
              onClick={() => {
                setPaso("email");
                setError(null);
              }}
              disabled={enviando}
            >
              Usar otro email
            </button>
          </div>
        </form>
      )}
    </BottomSheet>
  );
}
