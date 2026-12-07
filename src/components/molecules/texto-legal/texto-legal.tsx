import { toneClass, type UiTone } from "@/types/ui-tone";
import styles from "./texto-legal.module.scss";

/** Párrafo o ítem; `destacado` va en negrita al principio ("5.1 Trivia."). */
export type TextoLegalItem = { destacado?: string; texto: string };

export type TextoLegalBloque =
  | ({ tipo: "parrafo" } & TextoLegalItem)
  | { tipo: "subtitulo"; texto: string }
  | { tipo: "lista"; items: TextoLegalItem[] };

export type TextoLegalSeccion = { titulo: string; bloques: TextoLegalBloque[] };

type TextoLegalProps = {
  secciones: readonly TextoLegalSeccion[];
  tone?: UiTone;
};

function Contenido({ destacado, texto }: TextoLegalItem) {
  return (
    <>
      {destacado && <strong>{destacado} </strong>}
      {texto}
    </>
  );
}

/** Bases, condiciones y textos legales con secciones numeradas. */
export default function TextoLegal({ secciones, tone = "socios" }: TextoLegalProps) {
  return (
    <div className={`${styles.legal} ${toneClass(tone)}`}>
      {secciones.map((seccion) => (
        <section key={seccion.titulo} className={styles.seccion}>
          <h3 className={styles.titulo}>{seccion.titulo}</h3>
          {seccion.bloques.map((bloque, i) => {
            if (bloque.tipo === "subtitulo") {
              return (
                <h4 key={i} className={styles.subtitulo}>
                  {bloque.texto}
                </h4>
              );
            }
            if (bloque.tipo === "lista") {
              return (
                <ul key={i} className={styles.lista}>
                  {bloque.items.map((item) => (
                    <li key={item.texto}>
                      <Contenido {...item} />
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={i} className={styles.parrafo}>
                <Contenido {...bloque} />
              </p>
            );
          })}
        </section>
      ))}
    </div>
  );
}
