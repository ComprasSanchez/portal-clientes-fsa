"use client";

import { Trash2 } from "lucide-react";
import { fechaFoto, type FotoPapaNoel } from "@/lib/fotos-papa-noel";
import styles from "./galeria-fotos.module.scss";

type GaleriaFotosProps = {
  fotos: FotoPapaNoel[];
  onAbrir: (foto: FotoPapaNoel) => void;
  /** Con esto aparece el botón de borrar en cada foto (herramienta del personal). */
  onBorrar?: (foto: FotoPapaNoel) => void;
};

/** Grilla de fotos con Papá Noel; tocar una la abre en grande. */
export default function GaleriaFotos({ fotos, onAbrir, onBorrar }: GaleriaFotosProps) {
  return (
    <ul className={styles.grilla}>
      {fotos.map((foto) => (
        <li key={foto.id} className={styles.item}>
          <button
            type="button"
            className={styles.foto}
            onClick={() => onAbrir(foto)}
            aria-label={`Ver foto del ${fechaFoto(foto.tomadaAt)}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- link firmado del bucket */}
            <img src={foto.url} alt="" loading="lazy" />
          </button>
          <span className={styles.fecha}>{fechaFoto(foto.tomadaAt)}</span>
          {onBorrar && (
            <button
              type="button"
              className={styles.borrar}
              onClick={() => onBorrar(foto)}
              aria-label="Borrar esta foto"
            >
              <Trash2 size={16} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
