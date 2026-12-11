import { Download } from "lucide-react";
import { fechaFoto, type FotoPapaNoel } from "@/lib/fotos-papa-noel";
import styles from "./foto-ampliada.module.scss";

type FotoAmpliadaProps = {
  foto: FotoPapaNoel;
};

/** Foto con Papá Noel en grande, con la fecha y el botón para descargarla. */
export default function FotoAmpliada({ foto }: FotoAmpliadaProps) {
  return (
    <figure className={styles.figura}>
      {/* eslint-disable-next-line @next/next/no-img-element -- link firmado del bucket */}
      <img src={foto.url} alt="Foto con Papá Noel" className={styles.foto} />
      <figcaption className={styles.pie}>
        <span className={styles.fecha}>{fechaFoto(foto.tomadaAt)}</span>
        <a href={foto.urlDescarga} className={styles.descargar} download>
          <Download size={18} />
          Descargar
        </a>
      </figcaption>
    </figure>
  );
}
