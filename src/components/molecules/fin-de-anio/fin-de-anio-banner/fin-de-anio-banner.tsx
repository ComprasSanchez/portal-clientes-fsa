import { BANNER_INICIO } from "@/lib/fin-de-anio";
import { instrumentSerif, jost } from "@/lib/fuentes-navidad";
import styles from "./fin-de-anio-banner.module.scss";

type FinDeAnioBannerProps = {
  /** Casilla de hoy (1 a 31); null fuera de diciembre. */
  dia: number | null;
  onCalendario: () => void;
  onTour: () => void;
};

/** Franja en Inicio que invita al calendario de fin de año y al tour de Papá Noel. */
export default function FinDeAnioBanner({
  dia,
  onCalendario,
  onTour,
}: FinDeAnioBannerProps) {
  return (
    <div className={styles.contenedor}>
      <section
        className={`${styles.banner} ${jost.className}`}
        aria-label={BANNER_INICIO.kicker}
      >
        {dia && (
          <span
            className={`${styles.numero} ${instrumentSerif.className}`}
            aria-hidden
          >
            {dia}
          </span>
        )}
        <div className={styles.textos}>
          <small>{BANNER_INICIO.kicker}</small>
          <h2 className={instrumentSerif.className}>
            {dia ? BANNER_INICIO.tituloDia(dia) : BANNER_INICIO.tituloSinDia}
          </h2>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- dibujo chico y fijo, ya optimizado */}
        <img src="/fin-de-anio/regalo.webp" alt="" className={styles.regalo} />
        <div className={styles.acciones}>
          <button
            type="button"
            className={styles.principal}
            onClick={onCalendario}
          >
            {BANNER_INICIO.calendario}
          </button>
          <button type="button" className={styles.secundario} onClick={onTour}>
            {BANNER_INICIO.tour}
          </button>
        </div>
      </section>
    </div>
  );
}
