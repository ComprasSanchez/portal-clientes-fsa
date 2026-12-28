import { SORTEO_COLABORADORES } from "@/lib/raspadita-colaboradores";
import { figtree } from "@/lib/fuentes-sorteo";
import styles from "./sorteo-banner.module.scss";

type SorteoBannerProps = {
  /** Ej. "Ya podés raspar tu tarjeta". */
  texto: string;
  boton: string;
  onAbrir: () => void;
};

/** Franja en Inicio que invita al sorteo de fin de año de colaboradores. */
export default function SorteoBanner({ texto, boton, onAbrir }: SorteoBannerProps) {
  return (
    <section className={`${styles.banner} ${figtree.className}`} aria-label={SORTEO_COLABORADORES.titulo}>
      <div className={styles.textos}>
        <h2>{SORTEO_COLABORADORES.titulo}</h2>
        <p>{texto}</p>
      </div>
      <button type="button" onClick={onAbrir}>
        {boton}
      </button>
    </section>
  );
}
