"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./raspadita.module.scss";

type RaspaditaProps = {
  /** Lo que queda debajo (el premio). */
  children: ReactNode;
  /** Se llama cuando terminó de destaparse. */
  onRevelada: () => void;
};

const RADIO = 24;
/** Con más de la mitad raspada se destapa sola. */
const UMBRAL = 0.5;
const DURACION_FUNDIDO_MS = 600;

type Punto = { x: number; y: number };

/** Dibuja la capa plateada con la invitación a raspar. */
function pintarCapa(canvas: HTMLCanvasElement, ancho: number, alto: number) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(ancho * dpr);
  canvas.height = Math.round(alto * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const fondo = ctx.createLinearGradient(0, 0, ancho, alto);
  fondo.addColorStop(0, "#c9ced6");
  fondo.addColorStop(0.45, "#eef1f4");
  fondo.addColorStop(0.55, "#d6dbe1");
  fondo.addColorStop(1, "#aeb5bf");
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ancho, alto);
  // Rayitas diagonales para que parezca metalizado.
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  for (let x = -alto; x < ancho; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, alto);
    ctx.lineTo(x + alto, 0);
    ctx.stroke();
  }
  ctx.fillStyle = "#4b5563";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("✨ Raspá acá ✨", ancho / 2, alto / 2 - 10);
  ctx.font = "500 14px system-ui, sans-serif";
  ctx.fillText("con el dedo o el mouse", ancho / 2, alto / 2 + 16);
}

/** Parte destapada (0 a 1), mirando 1 de cada 16 píxeles. */
function destapado(canvas: HTMLCanvasElement): number {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.width || !canvas.height) return 0;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let transparentes = 0;
  let total = 0;
  for (let i = 3; i < data.length; i += 64) {
    total++;
    if (data[i] < 128) transparentes++;
  }
  return total ? transparentes / total : 0;
}

/** Tarjeta para raspar: tapa el premio con una capa plateada que se borra con el dedo. */
export default function Raspadita({ children, onRevelada }: RaspaditaProps) {
  const zonaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ultimo = useRef<Punto | null>(null);
  const raspando = useRef(false);
  const trazos = useRef(0);
  const [revelada, setRevelada] = useState(false);

  const revelar = useCallback(() => setRevelada(true), []);

  // Pinta la capa al montar y la repinta si cambia el tamaño antes de empezar a raspar.
  useEffect(() => {
    const zona = zonaRef.current;
    const canvas = canvasRef.current;
    if (!zona || !canvas) return;
    const pintar = () => {
      if (trazos.current > 0) return;
      const { width, height } = zona.getBoundingClientRect();
      pintarCapa(canvas, width, height);
    };
    pintar();
    const observador = new ResizeObserver(pintar);
    observador.observe(zona);
    return () => observador.disconnect();
  }, []);

  // Después del fundido avisa (así el premio queda a la vista sin saltos).
  useEffect(() => {
    if (!revelada) return;
    const id = window.setTimeout(onRevelada, DURACION_FUNDIDO_MS);
    return () => window.clearTimeout(id);
  }, [revelada, onRevelada]);

  const punto = (e: PointerEvent<HTMLCanvasElement>): Punto => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const raspar = (desde: Punto, hasta: Punto) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = RADIO * 2;
    ctx.beginPath();
    ctx.moveTo(desde.x, desde.y);
    ctx.lineTo(hasta.x + 0.01, hasta.y);
    ctx.stroke();
    trazos.current++;
  };

  const revisar = () => {
    if (canvasRef.current && destapado(canvasRef.current) >= UMBRAL) revelar();
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (revelada) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    raspando.current = true;
    const p = punto(e);
    raspar(p, p);
    ultimo.current = p;
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!raspando.current || revelada) return;
    const p = punto(e);
    raspar(ultimo.current ?? p, p);
    ultimo.current = p;
    if (trazos.current % 15 === 0) revisar();
  };

  const onUp = () => {
    raspando.current = false;
    ultimo.current = null;
    revisar();
  };

  return (
    <div className={styles.raspadita}>
      <div ref={zonaRef} className={styles.zona}>
        <div className={styles.premio} aria-hidden={!revelada}>
          {children}
        </div>
        <canvas
          ref={canvasRef}
          className={`${styles.capa} ${revelada ? styles.fuera : ""}`}
          aria-hidden
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
      </div>
      {!revelada && (
        <button type="button" className={styles.revelar} onClick={revelar}>
          Prefiero verlo sin raspar
        </button>
      )}
    </div>
  );
}
