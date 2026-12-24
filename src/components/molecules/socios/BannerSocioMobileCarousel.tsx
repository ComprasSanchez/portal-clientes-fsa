"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import bannerSocio1 from "@/assets/sociosa-img/banner-socio1.jpeg";
import sorteo10mill from "@/assets/sociosa-img/sorteo-10-mobile.jpeg";
import bannerMarket from "@/assets/sociosa-img/banner-market-mobile.jpeg";
import papaNoel from "@/assets/sociosa-img/papa-noel-mobile.jpeg";
import fotosPapaNoel from "@/assets/sociosa-img/fotos-papa-noel-mobile.jpeg";
import { ALBUM_FOTOS_PAPA_NOEL_URL } from "@/lib/fotos-papa-noel";
import styles from "./BannerCarousel.module.scss";

const SLIDES = [
  {
    src: fotosPapaNoel,
    alt: "¡Ya están las fotos con Papá Noel! Ver las fotos",
    href: ALBUM_FOTOS_PAPA_NOEL_URL,
    externo: true,
  },
  {
    src: papaNoel,
    alt: "¿Por dónde anda papá Noel?",
    href: "/socios?view=fin-de-anio-tour",
  },
   {
    src: sorteo10mill,
    alt: "Sorteo 10 millones — Farmacias Sanchez Antoniolli",
    href: "/socios?view=sorteos",
  },
  {
    src: bannerSocio1,
    alt: "Banner SocioSA — promo 1",
    href: "/socios?view=sucursales",
  },
  { src: bannerMarket, alt: "Breve & Market Mobile", href: null },
];

const AUTOPLAY_MS = 5000;
const SWIPE_OFFSET_THRESHOLD = 50;
const SWIPE_VELOCITY_THRESHOLD = 300;

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
  center: { x: "0%", opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
};

export function BannerSocioMobileCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number, dir: number) => {
    setDirection(dir);
    setCurrent(index);
  }, []);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      setIsPaused(false);
      if (SLIDES.length <= 1) return;

      if (
        info.offset.x < -SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x < -SWIPE_VELOCITY_THRESHOLD
      ) {
        setDirection(1);
        setCurrent((c) => (c + 1) % SLIDES.length);
      } else if (
        info.offset.x > SWIPE_OFFSET_THRESHOLD ||
        info.velocity.x > SWIPE_VELOCITY_THRESHOLD
      ) {
        setDirection(-1);
        setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length);
      }
    },
    [],
  );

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
        <div className={styles.sizer} aria-hidden="true">
          <Image
            src={SLIDES[0].src}
            alt=""
            width={SLIDES[0].src.width}
            height={SLIDES[0].src.height}
            sizes="100vw"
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
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className={styles.slide}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragStart={() => setIsPaused(true)}
            onDragEnd={handleDragEnd}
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
                  sizes="100vw"
                  className={styles.image}
                  priority={current === 0}
                />
              </Link>
            ) : (
              <Image
                src={SLIDES[current].src}
                alt={SLIDES[current].alt}
                fill
                draggable={false}
                sizes="100vw"
                className={styles.image}
                priority={current === 0}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {SLIDES.length > 1 ? (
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
      ) : null}
    </div>
  );
}
