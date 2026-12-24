import Image from "next/image";
import album from "@/assets/sociosa-img/fotos-papa-noel-album.jpeg";
import albumMovil from "@/assets/sociosa-img/fotos-papa-noel-album-mobile.jpeg";
import { ALBUM_FOTOS_PAPA_NOEL_URL } from "@/lib/fotos-papa-noel";
import styles from "./album-fotos-banner.module.scss";

const ALT = "Las fotos del tour de Papá Noel. Ver el álbum";

/** Imagen que abre el álbum con todas las fotos del tour de Papá Noel (vertical en celular). */
export default function AlbumFotosBanner() {
  return (
    <a href={ALBUM_FOTOS_PAPA_NOEL_URL} target="_blank" rel="noopener noreferrer" className={styles.enlace}>
      <Image src={album} alt={ALT} sizes="40rem" className={`${styles.imagen} ${styles.ancha}`} />
      <Image src={albumMovil} alt={ALT} sizes="100vw" className={`${styles.imagen} ${styles.vertical}`} />
    </a>
  );
}
