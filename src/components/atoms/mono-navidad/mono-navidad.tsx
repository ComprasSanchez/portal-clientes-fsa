import styles from "./mono-navidad.module.scss";

type MonoNavidadProps = {
  className?: string;
};

/** Moñito rojo con dos hojas de acebo (adorno chico para íconos). */
export default function MonoNavidad({ className = "" }: MonoNavidadProps) {
  return (
    <svg viewBox="0 0 24 14" className={`${styles.mono} ${className}`} aria-hidden>
      <path d="M12 7 C 8 1, 2 2, 1 6 C 4 8, 8 9, 12 7 Z" fill="#2f9e57" />
      <path d="M12 7 C 16 1, 22 2, 23 6 C 20 8, 16 9, 12 7 Z" fill="#2f9e57" />
      <path d="M12 7 C 9 2, 5 3, 6 7 C 7 10, 10 9, 12 7 Z" fill="#e2342b" />
      <path d="M12 7 C 15 2, 19 3, 18 7 C 17 10, 14 9, 12 7 Z" fill="#e2342b" />
      <path d="M11 8 L 8.5 13 L 10.5 12.5 L 12 8 Z" fill="#c42a22" />
      <path d="M13 8 L 15.5 13 L 13.5 12.5 L 12 8 Z" fill="#c42a22" />
      <circle cx="12" cy="7.2" r="2.1" fill="#b3241d" />
    </svg>
  );
}
