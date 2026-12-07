"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { X } from "lucide-react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./qr-scanner.module.scss";

type QrScannerProps = {
  /** Texto leído del QR. Mientras `paused` sea true no se vuelve a llamar. */
  onDetect: (texto: string) => void;
  onClose: () => void;
  paused?: boolean;
  tone?: UiTone;
  /** Texto sobre la cámara; por defecto el del juego de stands. */
  hint?: string;
};

type Estado = "iniciando" | "escaneando" | "sin-permiso" | "sin-camara";

/** Lector nativo del navegador (Chrome en Android). No está en los tipos de TypeScript. */
type DetectorNativo = { detect: (fuente: CanvasImageSource) => Promise<Array<{ rawValue: string }>> };
type DetectorNativoClase = {
  new (opciones: { formats: string[] }): DetectorNativo;
  getSupportedFormats?: () => Promise<string[]>;
};

const MS_ENTRE_LECTURAS = 150;
/** Lado máximo de la imagen que se le pasa a jsQR: más grande es más lento y no lee mejor. */
const LADO_ANALISIS = 720;
/** Parte central del cuadro que se analiza (donde está el recuadro blanco, con margen). */
const PORCION_CENTRAL = 0.85;
/** Si en este tiempo no leyó nada, se sugiere usar la cámara del celular. */
const MS_AYUDA = 8000;
/** Tiempo en que el mismo QR no se vuelve a procesar. */
const MS_MISMO_QR = 3000;

async function crearDetectorNativo(): Promise<DetectorNativo | null> {
  const Clase = (globalThis as { BarcodeDetector?: DetectorNativoClase }).BarcodeDetector;
  if (!Clase) return null;
  try {
    const formatos = (await Clase.getSupportedFormats?.()) ?? ["qr_code"];
    return formatos.includes("qr_code") ? new Clase({ formats: ["qr_code"] }) : null;
  } catch {
    return null;
  }
}

/** Cámara trasera a pantalla completa que lee QR (funciona también en iPhone). */
export default function QrScanner({ onDetect, onClose, paused = false, tone = "socios", hint = "Apuntá al QR del stand" }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const onDetectRef = useRef(onDetect);
  const [estado, setEstado] = useState<Estado>("iniciando");
  const [verAyuda, setVerAyuda] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    onDetectRef.current = onDetect;
  }, [paused, onDetect]);

  useEffect(() => {
    if (estado !== "escaneando") return;
    const timer = window.setTimeout(() => setVerAyuda(true), MS_AYUDA);
    return () => window.clearTimeout(timer);
  }, [estado]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let frame = 0;
    let ultimaLectura = 0;
    let leyendo = false;
    let activo = true;
    let ultimoTexto = "";
    let ultimoAviso = 0;
    let detector: DetectorNativo | null = null;

    /** Recorta el centro del cuadro, lo achica y se lo pasa a jsQR (probando también invertido). */
    const leerConJsQr = (video: HTMLVideoElement): string | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const lado = Math.round(Math.min(video.videoWidth, video.videoHeight) * PORCION_CENTRAL);
      const x = Math.round((video.videoWidth - lado) / 2);
      const y = Math.round((video.videoHeight - lado) / 2);
      const destino = Math.min(lado, LADO_ANALISIS);
      canvas.width = destino;
      canvas.height = destino;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(video, x, y, lado, lado, 0, 0, destino, destino);
      const imagen = ctx.getImageData(0, 0, destino, destino);
      return jsQR(imagen.data, destino, destino, { inversionAttempts: "attemptBoth" })?.data || null;
    };

    const leerConDetector = async (video: HTMLVideoElement): Promise<string | null> => {
      if (!detector) return null;
      try {
        const codigos = await detector.detect(video);
        return codigos.find((c) => c.rawValue)?.rawValue ?? null;
      } catch {
        detector = null; // si falla una vez, se sigue con jsQR
        return null;
      }
    };

    const leer = async (ahora: number) => {
      if (!activo) return;
      frame = requestAnimationFrame(leer);
      const video = videoRef.current;
      if (
        leyendo ||
        pausedRef.current ||
        !video ||
        video.readyState < video.HAVE_ENOUGH_DATA ||
        !video.videoWidth ||
        ahora - ultimaLectura < MS_ENTRE_LECTURAS
      ) {
        return;
      }
      ultimaLectura = ahora;
      leyendo = true;
      try {
        const texto = (await leerConDetector(video)) ?? leerConJsQr(video);
        // El mismo QR no se repite enseguida: si dio error, el aviso no se dispara en cada cuadro.
        const repetido = texto === ultimoTexto && ahora - ultimoAviso < MS_MISMO_QR;
        if (texto && !repetido && activo && !pausedRef.current) {
          ultimoTexto = texto;
          ultimoAviso = ahora;
          onDetectRef.current(texto);
        }
      } finally {
        leyendo = false;
      }
    };

    const abrirCamara = async (): Promise<MediaStream> => {
      try {
        // Con más resolución el QR tiene más puntos: Safari, si no se pide, da 640×480.
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "NotAllowedError") throw error;
        return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      }
    };

    const iniciar = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setEstado("sin-camara");
        return;
      }
      try {
        [stream, detector] = await Promise.all([abrirCamara(), crearDetectorNativo()]);
        if (!activo || !videoRef.current) return;
        // Enfoque continuo donde el navegador lo permite (no está en todos: se ignora si falla).
        const pista = stream.getVideoTracks()[0];
        await pista
          ?.applyConstraints({ advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet] })
          .catch(() => undefined);
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setEstado("escaneando");
        frame = requestAnimationFrame(leer);
      } catch (error) {
        const nombre = error instanceof DOMException ? error.name : "";
        setEstado(nombre === "NotAllowedError" ? "sin-permiso" : "sin-camara");
      }
    };

    void iniciar();

    return () => {
      activo = false;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className={`${styles.overlay} ${toneClass(tone)}`} role="dialog" aria-modal aria-label="Escanear QR">
      <video ref={videoRef} className={styles.video} playsInline muted />
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden />

      <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar">
        <X size={26} />
      </button>

      {estado === "escaneando" && (
        <>
          <div className={styles.frame} aria-hidden />
          <div className={styles.hint}>
            <p>{hint}</p>
            {verAyuda && (
              <p className={styles.ayuda}>
                ¿No lo lee? Acercate o alejate un poco del cartel. Si sigue sin leerlo, abrí la cámara de tu celular y
                apuntá al QR.
              </p>
            )}
          </div>
        </>
      )}
      {estado === "iniciando" && <p className={styles.hint}>Abriendo la cámara…</p>}
      {(estado === "sin-permiso" || estado === "sin-camara") && (
        <div className={styles.message}>
          <p>
            {estado === "sin-permiso"
              ? "Necesitamos permiso para usar la cámara. Habilitalo en la configuración del navegador y volvé a intentar."
              : "No pudimos abrir la cámara."}
          </p>
          <p>También podés escanear el QR con la cámara de tu celular.</p>
        </div>
      )}
    </div>
  );
}
