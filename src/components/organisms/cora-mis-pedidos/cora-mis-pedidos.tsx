"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { History, Plus } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import PedidoAnterior from "@/components/molecules/cora/pedido-anterior/pedido-anterior";
import PedidoFila from "@/components/molecules/cora/pedido-fila/pedido-fila";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import SearchInput from "@/components/molecules/search-input/search-input";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import CoraPedidosEnCurso from "@/components/organisms/cora-pedidos-en-curso/cora-pedidos-en-curso";
import { PedidosCoraSkeleton } from "@/components/organisms/loading/ViewSkeletons";
import {
  agruparPorMes,
  estadoPedido,
  filasAnteriores,
  isPedidoTerminado,
  otrosPedidos,
  pedidoIncluye,
  pedidosActivos,
  type FilaAnterior,
} from "@/lib/cora-pedidos";
import { usePortalExpedientesContext } from "@/lib/portal-expedientes-context";
import { usePortalPedidos } from "@/lib/use-portal-pedidos";
import type { NavigateHome } from "@/types/home";
import styles from "./cora-mis-pedidos.module.scss";

type Vista = "en-curso" | "anteriores";

/** Mis pedidos de CORA: los que están en curso y los anteriores. */
export default function CoraMisPedidos({ onNavigate }: { onNavigate: NavigateHome }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // En el link, para que "atrás" vuelva a la misma pestaña.
  const vista: Vista = searchParams.get("vista") === "anteriores" ? "anteriores" : "en-curso";
  const setVista = (nueva: Vista) =>
    router.replace(
      `/cora?view=mi-historial${nueva === "anteriores" ? "&vista=anteriores" : ""}`,
      { scroll: false },
    );
  const [busqueda, setBusqueda] = useState("");
  const [eligiendo, setEligiendo] = useState<FilaAnterior | null>(null);
  const expedientes = usePortalExpedientesContext();
  const pedidos = usePortalPedidos({ canal: "CORA", limit: 20 });

  const anteriores = useMemo(
    () => (pedidos.data?.pedidos ?? []).filter(isPedidoTerminado),
    [pedidos.data],
  );
  const grupos = agruparPorMes(anteriores.filter((p) => pedidoIncluye(p, busqueda)));
  const otros = otrosPedidos(expedientes.items);

  const conCantidad = (texto: string, listo: boolean, n: number) =>
    listo ? `${texto} (${n})` : texto;
  const abrir = (idPedido: string) => onNavigate("mi-historial", { pedido: idPedido });

  return (
    <section className={styles.vista}>
      <header className={styles.encabezado}>
        <div>
          <h1 className={styles.titulo}>Mis pedidos</h1>
          <p className={styles.bajada}>Encontrá acá tus pedidos y seguí cada uno de ellos</p>
        </div>
        <PortalButton
          tone="cora"
          size="sm"
          icon={<Plus size={18} />}
          onClick={() => onNavigate("crear-pedido")}
        >
          Nuevo pedido
        </PortalButton>
      </header>

      <SegmentedControl
        tone="cora"
        ariaLabel="Mis pedidos"
        value={vista}
        onChange={setVista}
        options={[
          {
            value: "en-curso",
            label: conCantidad(
              "En curso",
              !expedientes.isLoading && !expedientes.error,
              pedidosActivos(expedientes.items).length,
            ),
          },
          {
            value: "anteriores",
            label: conCantidad("Anteriores", Boolean(pedidos.data), anteriores.length),
          },
        ]}
      />

      {vista === "en-curso" ? (
        <>
          <CoraPedidosEnCurso onNavigate={onNavigate} />
          {otros.length > 0 ? (
            <div className={styles.grupo}>
              <h2 className={styles.mes}>Tus otros pedidos</h2>
              <Card tone="cora" padding="none">
                <ul>
                  {otros.map(({ expedienteId, titulo, estado, cicloActual }) => (
                    <PedidoFila
                      key={expedienteId}
                      titulo={titulo || "Pedido de CORA"}
                      detalle={estadoPedido(estado)}
                      onClick={
                        cicloActual
                          ? () => onNavigate("pedidos", { cicloId: cicloActual.cicloId })
                          : undefined
                      }
                    />
                  ))}
                </ul>
              </Card>
            </div>
          ) : null}
        </>
      ) : pedidos.isLoading ? (
        <PedidosCoraSkeleton variant="cora" />
      ) : pedidos.error ? (
        <Alert color="warning">
          No pudimos cargar tus pedidos anteriores. Probá de nuevo en unos minutos.
        </Alert>
      ) : anteriores.length === 0 ? (
        <EmptyState
          tone="cora"
          icon={History}
          title="Todavía no tenés pedidos anteriores"
          text="Acá vas a ver los pedidos de CORA de los últimos 6 meses que ya retiraste o te entregamos."
        />
      ) : (
        <>
          <SearchInput
            tone="cora"
            value={busqueda}
            onChange={setBusqueda}
            onClear={() => setBusqueda("")}
            placeholder="Buscar en tus pedidos"
          />
          {grupos.length === 0 ? (
            <p className={styles.bajada}>No encontramos pedidos con ese producto.</p>
          ) : null}
          {grupos.map((grupo) => (
            <div key={grupo.mes} className={styles.grupo}>
              <h2 className={styles.mes}>{grupo.mes}</h2>
              <Card tone="cora" padding="none">
                <ul>
                  {filasAnteriores(grupo.pedidos).map((fila) => (
                    <PedidoAnterior
                      key={fila.key}
                      fila={fila}
                      onVerDetalle={() =>
                        fila.pedidos.length > 1 ? setEligiendo(fila) : abrir(fila.key)
                      }
                      onRepetir={() =>
                        onNavigate("crear-pedido", { repetir: JSON.stringify(fila.repetir) })
                      }
                    />
                  ))}
                </ul>
              </Card>
            </div>
          ))}
        </>
      )}

      <BottomSheet
        open={eligiendo !== null}
        onClose={() => setEligiendo(null)}
        title="¿Cuál querés ver?"
        subtitle={eligiendo?.productos}
        tone="cora"
      >
        <ul>
          {eligiendo?.pedidos.map((p) => (
            <PedidoFila
              key={p.id}
              titulo={`Pedido N° ${p.id}`}
              detalle={p.cuando}
              onClick={() => abrir(p.id)}
            />
          ))}
        </ul>
      </BottomSheet>
    </section>
  );
}
