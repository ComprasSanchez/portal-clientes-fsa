"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import remeraPromo from "@/assets/sociosa-img/remera-promo.jpeg";
import sorteo10mill from "@/assets/sociosa-img/sorteo-10-web.jpeg";
import breveMarket from "@/assets/sociosa-img/banner-breve.jpeg";
import papaNoel from "@/assets/sociosa-img/papa-noel-web.jpeg";
import fotosPapaNoel from "@/assets/sociosa-img/fotos-papa-noel-web.jpeg";
import { useExternalHandoff } from "./ExternalSystemHandoffButton";
import type { ExternalHandoffSystem } from "@/lib/external-systems";
import { ALBUM_FOTOS_PAPA_NOEL_URL } from "@/lib/fotos-papa-noel";
import styles from "./BannerCarousel.module.scss";

const SLIDES = [
  {
    src: fotosPapaNoel,
    alt: "¡Ya están las fotos con Papá Noel! Ver las fotos",
    href: ALBUM_FOTOS_PAPA_NOEL_URL,
    externo: true,
    externalSystem: undefined,
  },
  {
    src: papaNoel,
    alt: "¿Por dónde anda papá Noel?",
    href: "/socios?view=fin-de-anio-tour",
    externalSystem: undefined,
  },
  {
    src: sorteo10mill,
    alt: "Sorteo 10 millones — Farmacias Sanchez Antoniolli",
    href: "/socios?view=sorteos",
    externalSystem: undefined,
  },
  {
    src: remeraPromo,
    alt: "Sucursales — Sucursales Farmacia Sanchez Antoniolli",
    href: "/socios?view=sucursales",
    externalSystem: undefined,
  },
  {
    src: breveMarket,
    alt: "Breve Market — Farmacias & Market",
    href: null,
    // externalSystem: "BREVE" as const,
    externalSystem: undefined,
  },
];

const AUTOPLAY_MS = 5000;

type HandoffSlideProps = {
  src: (typeof SLIDES)[number]["src"];
  alt: string;
  externalSystem: ExternalHandoffSystem;
  priority: boolean;
};

function HandoffSlide({
  src,
  alt,
  externalSystem,
  priority,
}: HandoffSlideProps) {
  const { loading, handleClick } = useExternalHandoff(externalSystem);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-busy={loading}
      aria-label={alt}
      className={styles.slideLink}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleClick();
        }
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        draggable={false}
        sizes="(max-width: 768px) 100vw, (max-width: 1280px) calc(100vw - 16rem), 80rem"
        className={styles.image}
        priority={priority}
      />
    </div>
  );
}

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
  center: { x: "0%", opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
};

export function BannerCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number, dir: number) => {
    setDirection(dir);
    setCurrent(index);
  }, []);

  const prev = useCallback(() => {
    goTo((current - 1 + SLIDES.length) % SLIDES.length, -1);
  }, [current, goTo]);

  const next = useCallback(() => {
    goTo((current + 1) % SLIDES.length, 1);
  }, [current, goTo]);

  useEffect(() => {
    if (isPaused || SLIDES.length <= 1) return;
    const id = setInterval(() => {
      setDirection(1);
      setCurrent((c) => (c + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [isPaused]);

  return (
    <div
      className={styles.carousel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.track}>
        {/* Invisible sizer: lets the track height follow the image's natural aspect ratio */}
        <div className={styles.sizer} aria-hidden="true">
          <Image
            src={SLIDES[0].src}
            alt=""
            width={SLIDES[0].src.width}
            height={SLIDES[0].src.height}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) calc(100vw - 16rem), 80rem"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: "easeInOut" }}
            className={styles.slide}
          >
            {SLIDES[current].href ? (
              <Link
                href={SLIDES[current].href}
                className={styles.slideLink}
                {...(SLIDES[current].externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <Image
                  src={SLIDES[current].src}
                  alt={SLIDES[current].alt}
                  fill
                  draggable={false}
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) calc(100vw - 16rem), 80rem"
                  className={styles.image}
                  priority={current === 0}
                />
              </Link>
            ) : SLIDES[current].externalSystem ? (
              <HandoffSlide
                src={SLIDES[current].src}
                alt={SLIDES[current].alt}
                externalSystem={SLIDES[current].externalSystem}
                priority={current === 0}
              />
            ) : (
              <Image
                src={SLIDES[current].src}
                alt={SLIDES[current].alt}
                fill
                draggable={false}
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) calc(100vw - 16rem), 80rem"
                className={styles.image}
                priority={current === 0}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {SLIDES.length > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowLeft}`}
            onClick={prev}
            aria-label="Slide anterior"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowRight}`}
            onClick={next}
            aria-label="Siguiente slide"
          >
            <ChevronRight size={20} />
          </button>

          <div className={styles.dots} role="tablist">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.alt}
                type="button"
                role="tab"
                aria-selected={i === current}
                aria-label={`Slide ${i + 1}`}
                className={`${styles.dot} ${i === current ? styles.dotActive : ""}`}
                onClick={() => goTo(i, i >= current ? 1 : -1)}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
