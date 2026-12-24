import AlbumFotosBanner from "@/components/molecules/fin-de-anio/album-fotos-banner/album-fotos-banner";
import styles from "./mis-fotos.module.scss";

/** "Mis fotos": lleva al álbum con todas las fotos del tour de Papá Noel. */
export default function MisFotos() {
  return (
    <div className={styles.vista}>
      <header className={styles.encabezado}>
        <h1 className={styles.titulo}>Mis fotos</h1>
        <p className={styles.bajada}>Las fotos del tour de Papá Noel, para ver y descargar cuando quieras.</p>
      </header>

      <AlbumFotosBanner />
    </div>
  );
}
