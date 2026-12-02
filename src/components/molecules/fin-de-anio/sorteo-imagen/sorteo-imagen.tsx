"use client";

import { useRef } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import styles from "./sorteo-imagen.module.scss";

type SorteoImagenProps = {
  imagenUrl: string | null;
  subiendo: boolean;
  /** Error ya en lenguaje para el colaborador. */
  error?: string | null;
  onElegir: (archivo: File) => void;
  onQuitar: () => void;
};

/** Foto del premio del sorteo en el editor: vista previa, cambiar y quitar. */
export default function SorteoImagen({ imagenUrl, subiendo, error, onElegir, onQuitar }: SorteoImagenProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={styles.campo}>
      <span className={styles.etiqueta}>Foto del premio</span>
      {imagenUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- link firmado del bucket
        <img src={imagenUrl} alt="Foto del premio del sorteo" className={styles.vista} />
      ) : (
        <p className={styles.vacio}>Todavía no tiene foto. Queda mejor un PNG sin fondo.</p>
      )}
      {error && <Alert color="error">{error}</Alert>}
      <div className={styles.botones}>
        <PortalButton
          tone="socios"
          variant="secondary"
          size="sm"
          loading={subiendo}
          icon={<ImagePlus size={18} />}
          onClick={() => input.current?.click()}
        >
          {imagenUrl ? "Cambiar foto" : "Subir foto"}
        </PortalButton>
        {imagenUrl && (
          <button type="button" className={styles.quitar} onClick={onQuitar} disabled={subiendo}>
            <Trash2 size={16} /> Quitar
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          const archivo = e.target.files?.[0];
          if (archivo) onElegir(archivo);
          e.target.value = "";
        }}
      />
    </div>
  );
}
