"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./raspadita-sorteo.module.scss";

type RaspaditaSorteoProps = {
  /** Lo que queda debajo de la capa. */
  children: ReactNode;
  /** Ya raspó: se muestra destapada, sin capa. */
  destapada: boolean;
  /** Todavía no se puede raspar: la capa queda fija. */
  bloqueada: boolean;
  /** Cartel fijo sobre la capa (ej. "Próximamente"). */
  tapa?: ReactNode;
  /** Primer toque: se pide el premio. */
  onEmpezar: () => void;
  /** Terminó de raspar. */
  onTerminar: () => void;
};

type Punto = { x: number; y: number };

// Medidas internas del dibujo (se escala al tamaño de la tarjeta), como el diseño de Marketing.
const ANCHO = 860;
const ALTO = 400;
const RADIO = 48;
const CELDA = 20;
const COLUMNAS = ANCHO / CELDA;
const FILAS = ALTO / CELDA;
/** Con la mitad raspada se destapa sola. */
const UMBRAL = COLUMNAS * FILAS * 0.5;
const DIBUJO = "/sorteo-fin-de-anio/raspa.webp";

function pintarCapa(ctx: CanvasRenderingContext2D, dibujo: HTMLImageElement) {
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#d3673c";
  ctx.fillRect(0, 0, ANCHO, ALTO);
  if (dibujo.naturalWidth) {
    const w = 486;
    const h = (w * dibujo.naturalHeight) / dibujo.naturalWidth;
    ctx.drawImage(dibujo, (ANCHO - w) / 2, (ALTO - h) / 2, w, h);
  }
  // De acá en adelante, dibujar = borrar.
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "round";
  ctx.lineWidth = RADIO * 2;
}

/** Anota las celdas que toca el trazo, para saber cuánto se raspó. */
function anotar(raspadas: Set<number>, a: Punto, b: Punto) {
  const pasos = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / CELDA) || 1;
  for (let i = 0; i <= pasos; i++) {
    const x = a.x + ((b.x - a.x) * i) / pasos;
    const y = a.y + ((b.y - a.y) * i) / pasos;
    for (let c = Math.max(0, Math.floor((x - RADIO) / CELDA)); c < Math.min(COLUMNAS, (x + RADIO) / CELDA); c++) {
      for (let f = Math.max(0, Math.floor((y - RADIO) / CELDA)); f < Math.min(FILAS, (y + RADIO) / CELDA); f++) {
        if (Math.hypot((c + 0.5) * CELDA - x, (f + 0.5) * CELDA - y) < RADIO) raspadas.add(f * COLUMNAS + c);
      }
    }
  }
}

/** Tarjeta del "Sorteo fin de año": la capa naranja tapa el premio hasta rasparla con el dedo o el mouse. */
export default function RaspaditaSorteo({
  children,
  destapada,
  bloqueada,
  tapa,
  onEmpezar,
  onTerminar,
}: RaspaditaSorteoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const raspadas = useRef(new Set<number>());
  const ultimo = useRef<Punto | null>(null);
  const [empezada, setEmpezada] = useState(false);
  const [terminada, setTerminada] = useState(false);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const dibujo = new Image();
    let vigente = true;
    pintarCapa(ctx, dibujo);
    dibujo.onload = () => {
      if (vigente && raspadas.current.size === 0) pintarCapa(ctx, dibujo);
    };
    dibujo.src = DIBUJO;
    return () => {
      vigente = false;
    };
  }, []);

  const empezar = () => {
    if (empezada) return;
    setEmpezada(true);
    onEmpezar();
  };

  const terminar = () => {
    if (terminada) return;
    setTerminada(true);
    onTerminar();
  };

  const punto = (e: PointerEvent<HTMLCanvasElement>): Punto => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * ANCHO) / r.width, y: ((e.clientY - r.top) * ALTO) / r.height };
  };

  const trazar = (a: Punto, b: Punto) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
    anotar(raspadas.current, a, b);
    if (raspadas.current.size > UMBRAL) terminar();
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (bloqueada) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    empezar();
    const p = punto(e);
    ultimo.current = p;
    trazar(p, p);
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!ultimo.current) return;
    const p = punto(e);
    trazar(ultimo.current, p);
    ultimo.current = p;
  };

  const onUp = () => {
    ultimo.current = null;
  };

  const sinCapa = destapada || terminada;
  return (
    <div className={`${styles.tarjeta} ${sinCapa ? styles.destapada : ""}`}>
      <div className={styles.fondo} aria-hidden={!sinCapa} aria-live="polite">
        {children}
      </div>
      <canvas
        ref={canvasRef}
        width={ANCHO}
        height={ALTO}
        className={`${styles.capa} ${bloqueada ? styles.bloqueada : ""}`}
        role="button"
        tabIndex={sinCapa || bloqueada ? -1 : 0}
        aria-hidden={sinCapa || Boolean(tapa)}
        aria-disabled={bloqueada}
        aria-label="Tarjeta para raspar. Con teclado, apretá Enter para destaparla."
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (bloqueada || (e.key !== "Enter" && e.key !== " ")) return;
          e.preventDefault();
          empezar();
          terminar();
        }}
      />
      {tapa && <div className={styles.tapa}>{tapa}</div>}
    </div>
  );
}
