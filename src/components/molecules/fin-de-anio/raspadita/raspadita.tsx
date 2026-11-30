"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { instrumentSerif, jost } from "@/lib/fuentes-navidad";
import styles from "./raspadita.module.scss";

type RaspaditaProps = {
  /** La cara que queda debajo (el resultado). */
  children: ReactNode;
  /** Texto grande de la capa ("Raspá acá"). */
  capa: string;
  /** Texto chico debajo ("TU SORPRESA DE HOY"). */
  bajada: string;
  /** Ayuda debajo de la tarjeta. */
  pista: string;
  /** Se llama cuando terminó de destaparse. */
  onRevelada: () => void;
};

// Medidas internas del dibujo (se escala al tamaño de la tarjeta), como el diseño.
const ANCHO = 600;
const ALTO = 380;
const TRAZO = 70;
/** Con más del 72% raspado se destapa sola. */
const UMBRAL = 0.72;
/** Después de destapar, cuánto se ve la tarjeta antes de pasar al resultado. */
const ESPERA_RESULTADO_MS = 1600;
const DIBUJOS = { campana: "/fin-de-anio/campana.webp", baston: "/fin-de-anio/caramelo.webp" };
const ESTRELLAS: [number, number][] = [
  [150, 80],
  [460, 72],
  [300, 58],
  [478, 186],
  [124, 196],
];

type Punto = { x: number; y: number };
type Dibujos = Record<keyof typeof DIBUJOS, HTMLImageElement>;

/** Dibuja la imagen dentro de la caja sin deformarla, apoyada abajo. */
function dibujar(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  if (!img.complete || !img.naturalWidth) return;
  const escala = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * escala;
  const dh = img.naturalHeight * escala;
  ctx.drawImage(img, x + (w - dw) / 2, y + h - dh, dw, dh);
}

/** Capa teal con rombos, borde amarillo, campana, bastón y "Raspá acá". */
function pintarCapa(ctx: CanvasRenderingContext2D, dibujos: Dibujos, capa: string, bajada: string) {
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#007C98";
  ctx.fillRect(0, 0, ANCHO, ALTO);
  const w = 60;
  const h = 84;
  ctx.fillStyle = "#095B69";
  for (let r = -1; (r * h) / 2 < ALTO + h; r++) {
    for (let c = -1; c * w < ANCHO + w; c++) {
      const x = c * w + (r % 2 ? w / 2 : 0);
      const y = (r * h) / 2;
      ctx.beginPath();
      ctx.moveTo(x, y - h / 2);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x, y + h / 2);
      ctx.lineTo(x - w / 2, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,.06)";
  ctx.lineWidth = 2;
  for (let x = -ALTO; x < ANCHO; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + ALTO, ALTO);
    ctx.stroke();
  }
  ctx.strokeStyle = "#F1BA05";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, ANCHO - 28, ALTO - 28, 14);
  ctx.stroke();
  dibujar(ctx, dibujos.campana, ANCHO - 128, ALTO - 146, 98, 119);
  dibujar(ctx, dibujos.baston, 32, ALTO - 148, 64, 116);
  ctx.textAlign = "center";
  ctx.fillStyle = "#F2F2E6";
  ctx.font = `96px ${instrumentSerif.style.fontFamily}`;
  ctx.fillText(capa, ANCHO / 2, ALTO / 2 + 10);
  ctx.fillStyle = "#F1BA05";
  ctx.font = `500 18px ${jost.style.fontFamily}`;
  // Letras separadas como el diseño ("T U   S O R P R E S A").
  ctx.fillText(bajada.split("").join(" "), ANCHO / 2, ALTO / 2 + 48);
  ctx.font = "24px Arial, sans-serif";
  ESTRELLAS.forEach(([x, y]) => ctx.fillText("✦", x, y));
  ctx.restore();
  // De acá en adelante, dibujar = borrar.
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  ctx.strokeStyle = "#000";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = TRAZO;
}

/** Parte borrada (0 a 1), mirando 1 de cada 40 píxeles. */
function raspado(ctx: CanvasRenderingContext2D): number {
  const { data } = ctx.getImageData(0, 0, ANCHO, ALTO);
  let borrados = 0;
  let total = 0;
  for (let i = 3; i < data.length; i += 160) {
    total++;
    if (data[i] === 0) borrados++;
  }
  return total ? borrados / total : 0;
}

/** Tarjeta para raspar: la capa navideña tapa el resultado hasta rasparla con el dedo o el mouse. */
export default function Raspadita({ children, capa, bajada, pista, onRevelada }: RaspaditaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ultimo = useRef<Punto | null>(null);
  const apretado = useRef(false);
  const tocada = useRef(false);
  const movimientos = useRef(0);
  const [revelada, setRevelada] = useState(false);

  const contexto = () => canvasRef.current?.getContext("2d", { willReadFrequently: true }) ?? null;

  // Pinta ya y otra vez cuando cargan fuentes y dibujos (si todavía no empezó a raspar).
  useEffect(() => {
    const ctx = contexto();
    if (!ctx) return;
    const dibujos = Object.fromEntries(
      Object.entries(DIBUJOS).map(([k, src]) => {
        const img = new Image();
        img.src = src;
        return [k, img];
      }),
    ) as Dibujos;
    let vigente = true;
    pintarCapa(ctx, dibujos, capa, bajada);
    void Promise.all([
      document.fonts?.load(`96px ${instrumentSerif.style.fontFamily}`),
      document.fonts?.load(`500 18px ${jost.style.fontFamily}`),
      ...Object.values(dibujos).map((img) => img.decode().catch(() => undefined)),
    ])
      .catch(() => undefined)
      .then(() => {
        if (vigente && !tocada.current) pintarCapa(ctx, dibujos, capa, bajada);
      });
    return () => {
      vigente = false;
    };
  }, [capa, bajada]);

  useEffect(() => {
    if (!revelada) return;
    const id = window.setTimeout(onRevelada, ESPERA_RESULTADO_MS);
    return () => window.clearTimeout(id);
  }, [revelada, onRevelada]);

  // Del puntero a las medidas internas del dibujo.
  const punto = (e: PointerEvent<HTMLCanvasElement>): Punto => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * ANCHO) / r.width, y: ((e.clientY - r.top) * ALTO) / r.height };
  };

  const revisar = (ctx: CanvasRenderingContext2D) => {
    if (raspado(ctx) > UMBRAL) setRevelada(true);
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const ctx = contexto();
    if (!ctx || revelada) return;
    apretado.current = true;
    tocada.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = punto(e);
    ultimo.current = p;
    ctx.beginPath();
    ctx.arc(p.x, p.y, TRAZO / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const ctx = contexto();
    if (!ctx || !apretado.current || revelada) return;
    const p = punto(e);
    const desde = ultimo.current ?? p;
    ctx.beginPath();
    ctx.moveTo(desde.x, desde.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ultimo.current = p;
    if (++movimientos.current % 6 === 0) revisar(ctx);
  };

  const onUp = () => {
    apretado.current = false;
    ultimo.current = null;
    const ctx = contexto();
    if (ctx && !revelada) revisar(ctx);
  };

  return (
    <div className={styles.raspadita}>
      <div className={styles.tarjeta}>
        <div aria-hidden={!revelada}>{children}</div>
        <canvas
          ref={canvasRef}
          width={ANCHO}
          height={ALTO}
          className={`${styles.capa} ${revelada ? styles.fuera : ""}`}
          aria-label={revelada ? undefined : "Tarjeta para raspar"}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
      </div>
      <p className={styles.pista}>{pista}</p>
    </div>
  );
}
