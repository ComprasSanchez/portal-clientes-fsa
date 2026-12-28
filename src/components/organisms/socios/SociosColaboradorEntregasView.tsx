"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Gift, RefreshCw } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import Card from "@/components/atoms/card/card";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import DataList from "@/components/molecules/data-list/data-list";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import Pagination from "@/components/molecules/pagination/pagination";
import SearchInput from "@/components/molecules/search-input/search-input";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import EntregaFila from "@/components/molecules/socios/entrega-fila/entrega-fila";
import StatTile from "@/components/molecules/stat-tile/stat-tile";
import { Skeleton } from "@/components/ui/skeleton";
import {
  filtrarEntregas,
  marcarEntrega,
  mensajeErrorRaspadita,
  numeroLegible,
  obtenerPanelEntregas,
  type FiltroEntregas,
} from "@/lib/raspadita-colaboradores";
import type { PersonaRaspadita } from "@/types/portal-raspadita";
import styles from "./SociosColaboradorEntregasView.module.scss";

const POR_PAGINA = 20;

const mensaje = (e: unknown) => (e instanceof Error ? e.message : mensajeErrorRaspadita(null));

/** Entrega de premios del "Sorteo fin de año" (solo personal habilitado). */
export function SociosColaboradorEntregasView() {
  const [personas, setPersonas] = useState<PersonaRaspadita[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState<FiltroEntregas>("PENDIENTES");
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(0);
  const [elegida, setElegida] = useState<PersonaRaspadita | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setPersonas((await obtenerPanelEntregas()).personas);
      setError(null);
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const cuentas = useMemo(() => {
    const lista = personas ?? [];
    const rasparon = lista.filter((p) => p.resultado).length;
    const entregados = lista.filter((p) => p.resultado?.entregadoAt).length;
    return { total: lista.length, rasparon, entregados, pendientes: rasparon - entregados };
  }, [personas]);
  const nombrePorDni = useMemo(() => new Map((personas ?? []).map((p) => [p.dni, p.nombre])), [personas]);
  const filtradas = useMemo(
    () => filtrarEntregas(personas ?? [], filtro, busqueda),
    [personas, filtro, busqueda],
  );
  const paginas = Math.ceil(filtradas.length / POR_PAGINA);
  const actual = Math.min(pagina, Math.max(0, paginas - 1));

  const cerrar = useCallback(() => {
    setElegida(null);
    setErrorGuardar(null);
  }, []);

  const deshacer = Boolean(elegida?.resultado?.entregadoAt);
  const guardar = async () => {
    const resultado = elegida?.resultado;
    if (!resultado) return;
    setGuardando(true);
    setErrorGuardar(null);
    try {
      const nuevo = await marcarEntrega(resultado.id, !deshacer);
      setPersonas(
        (prev) =>
          prev?.map((p) =>
            p.resultado?.id === resultado.id ? { ...p, resultado: { ...p.resultado, ...nuevo } } : p,
          ) ?? null,
      );
      setElegida(null);
    } catch (e) {
      setErrorGuardar(mensaje(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className={`${styles.view} tone-socios`}>
      <header className={styles.encabezado}>
        <div>
          <h1 className={styles.titulo}>Entrega de premios</h1>
          <p className={styles.bajada}>Sorteo fin de año: qué ganó cada uno y si ya se lo diste.</p>
        </div>
        <PortalButton
          tone="socios"
          size="sm"
          variant="secondary"
          loading={cargando && personas !== null}
          icon={<RefreshCw size={16} />}
          onClick={() => void cargar()}
        >
          Actualizar
        </PortalButton>
      </header>

      {error && <Alert color="warning">{error}</Alert>}
      {!personas && cargando && <Skeleton className="h-72 w-full rounded-2xl" />}

      {personas && (
        <>
          <div className={styles.numeros}>
            <StatTile label="Rasparon" value={`${cuentas.rasparon} de ${cuentas.total}`} />
            <StatTile label="Por entregar" value={cuentas.pendientes} />
            <StatTile label="Entregados" value={cuentas.entregados} />
          </div>
          <SearchInput
            value={busqueda}
            onChange={(v) => {
              setBusqueda(v);
              setPagina(0);
            }}
            onClear={() => setBusqueda("")}
            placeholder="Nombre, DNI, sucursal, premio o N° de premio"
          />
          <SegmentedControl<FiltroEntregas>
            variant="pills"
            ariaLabel="Qué personas mostrar"
            value={filtro}
            onChange={(v) => {
              setFiltro(v);
              setPagina(0);
            }}
            options={[
              { value: "PENDIENTES", label: "Por entregar" },
              { value: "ENTREGADOS", label: "Entregados" },
              { value: "SIN_RASPAR", label: "Sin raspar" },
              { value: "TODOS", label: "Todos" },
            ]}
          />
          {filtradas.length === 0 ? (
            <EmptyState
              icon={Gift}
              title="No hay nadie para mostrar"
              text={busqueda ? "Probá con otra búsqueda u otro filtro." : "Probá con otro filtro."}
            />
          ) : (
            <Card padding="none">
              <ul>
                {filtradas.slice(actual * POR_PAGINA, (actual + 1) * POR_PAGINA).map((p) => (
                  <EntregaFila
                    key={p.dni}
                    persona={p}
                    entregadoPor={
                      p.resultado?.entregadoPor
                        ? (nombrePorDni.get(p.resultado.entregadoPor) ?? `DNI ${p.resultado.entregadoPor}`)
                        : null
                    }
                    onMarcar={() => setElegida(p)}
                  />
                ))}
              </ul>
            </Card>
          )}
          <Pagination
            page={actual}
            totalPages={paginas}
            onChange={setPagina}
            summary={`${filtradas.length} personas`}
          />
        </>
      )}

      <BottomSheet
        open={elegida !== null}
        onClose={cerrar}
        bloqueado={guardando}
        title={deshacer ? "¿Deshacer la entrega?" : "¿Entregaste este premio?"}
        subtitle={deshacer ? "El premio vuelve a quedar por entregar." : "Confirmá que es la persona y el premio correcto."}
        footer={
          <div className={styles.acciones}>
            <PortalButton tone="socios" loading={guardando} onClick={() => void guardar()}>
              {deshacer ? "Sí, deshacer" : "Sí, entregado"}
            </PortalButton>
            <PortalButton tone="socios" variant="secondary" disabled={guardando} onClick={cerrar}>
              Cancelar
            </PortalButton>
          </div>
        }
      >
        {elegida?.resultado && (
          <DataList
            items={[
              { label: "Persona", value: elegida.nombre },
              { label: "DNI", value: elegida.dni },
              { label: "Premio", value: elegida.resultado.premio },
              ...(elegida.resultado.numero != null
                ? [{ label: "N° de premio", value: numeroLegible(elegida.resultado) ?? "" }]
                : []),
            ]}
          />
        )}
        {errorGuardar && <Alert color="warning">{errorGuardar}</Alert>}
      </BottomSheet>
    </div>
  );
}
