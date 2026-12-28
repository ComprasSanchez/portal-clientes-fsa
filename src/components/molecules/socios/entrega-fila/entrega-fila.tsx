import Badge from "@/components/atoms/badge/badge";
import PortalButton from "@/components/atoms/button/button";
import { fechaHoraCorta, lugarLegible, numeroLegible } from "@/lib/raspadita-colaboradores";
import type { PersonaRaspadita } from "@/types/portal-raspadita";
import styles from "./entrega-fila.module.scss";

type EntregaFilaProps = {
  persona: PersonaRaspadita;
  /** Quién marcó la entrega, en palabras. */
  entregadoPor: string | null;
  onMarcar: () => void;
};

/** Una persona del sorteo: qué ganó y si ya se lo dieron. */
export default function EntregaFila({ persona, entregadoPor, onMarcar }: EntregaFilaProps) {
  const { nombre, dni, lugar, resultado } = persona;
  const entregado = Boolean(resultado?.entregadoAt);
  return (
    <li className={styles.fila}>
      <div className={styles.persona}>
        <strong>{nombre}</strong>
        <span>{[lugarLegible(lugar), `DNI ${dni}`].filter(Boolean).join(" · ")}</span>
      </div>
      <div className={styles.premio}>
        {resultado ? (
          <>
            {resultado.numero != null && <span className={styles.numero}>{numeroLegible(resultado)}</span>}
            <span>{resultado.premio}</span>
          </>
        ) : (
          <Badge color="neutral">Todavía no raspó</Badge>
        )}
      </div>
      {resultado && (
        <div className={styles.accion}>
          {entregado && resultado.entregadoAt && (
            <div className={styles.entregado}>
              <Badge color="success">Entregado</Badge>
              <small>
                {fechaHoraCorta(resultado.entregadoAt)}
                {entregadoPor ? ` · ${entregadoPor}` : ""}
              </small>
            </div>
          )}
          <PortalButton tone="socios" size="sm" variant={entregado ? "secondary" : "primary"} onClick={onMarcar}>
            {entregado ? "Deshacer" : "Entregar"}
          </PortalButton>
        </div>
      )}
    </li>
  );
}
