"use client";

import { Children, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./slider-horizontal.module.scss";

type SliderHorizontalProps = {
  /** Cada hijo es un slide. */
  children: ReactNode;
  ariaLabel: string;
  tone?: UiTone;
  /**
   * En pantallas grandes, cada slide reparte su contenido en estas filas y las alinea con las de los
   * otros (el hijo de cada slide tiene que tener exactamente esa cantidad de hijos).
   */
  filas?: number;
};

/**
 * En pantallas grandes, los slides uno al lado del otro.
 * En celular, calesita: un slide por pantalla; al deslizar después del último aparece el primero
 * (y al revés), también con las flechas y los puntitos.
 */
export default function SliderHorizontal({ children, ariaLabel, tone = "socios", filas }: SliderHorizontalProps) {
  const slides = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const finDeslizar = useRef<ReturnType<typeof setTimeout>>(undefined);
  const total = slides.length;
  // Copias del último (antes del primero) y del primero (después del último), solo en celular:
  // al llegar a una copia se salta sin animación al slide real y la vuelta no se nota.
  const conVuelta = total > 1;

  // Arranca en el primer slide real (posición 1, después de la copia del último).
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (track && conVuelta) track.scrollLeft = track.clientWidth;
  }, [conVuelta]);

  useEffect(() => () => clearTimeout(finDeslizar.current), []);

  const alDeslizar = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0 || !conVuelta) return;
    const ancho = track.clientWidth;
    const posicion = Math.round(track.scrollLeft / ancho);
    setActual((posicion - 1 + total) % total);
    // Cuando termina de moverse, si quedó en una copia, salta al real equivalente.
    clearTimeout(finDeslizar.current);
    finDeslizar.current = setTimeout(() => {
      if (posicion === 0) track.scrollLeft = total * ancho;
      else if (posicion === total + 1) track.scrollLeft = ancho;
    }, 120);
  };

  // Solo se mueve a lo ancho. Del último al primero pasa por la copia, así sigue de largo.
  const irA = (index: number) => {
    const track = trackRef.current;
    if (!track || !conVuelta) return;
    const posicion = Math.min(Math.max(index, -1), total) + 1;
    track.scrollTo({ left: posicion * track.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={`${styles.slider} ${toneClass(tone)}`}>
      <div className={styles.controles}>
        <button
          type="button"
          className={styles.flecha}
          onClick={() => irA(actual - 1)}
          aria-label="Anterior"
        >
          <ChevronLeft size={18} />
        </button>
        <div className={styles.puntos}>
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.punto} ${index === actual ? styles.puntoActual : ""}`}
              onClick={() => irA(index)}
              aria-label={`Ver ${index + 1} de ${slides.length}`}
              aria-current={index === actual ? "true" : undefined}
            />
          ))}
        </div>
        <button
          type="button"
          className={styles.flecha}
          onClick={() => irA(actual + 1)}
          aria-label="Siguiente"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div
        ref={trackRef}
        className={`${styles.track} ${filas ? styles.alineadas : ""}`}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        onScroll={alDeslizar}
        style={{ "--slides": slides.length, "--filas": filas } as React.CSSProperties}
      >
        {conVuelta ? (
          <div className={`${styles.slide} ${styles.copia}`} aria-hidden="true" inert>
            {slides[total - 1]}
          </div>
        ) : null}
        {slides.map((slide, index) => (
          <div key={index} className={styles.slide}>
            {slide}
          </div>
        ))}
        {conVuelta ? (
          <div className={`${styles.slide} ${styles.copia}`} aria-hidden="true" inert>
            {slides[0]}
          </div>
        ) : null}
      </div>
    </div>
  );
}
