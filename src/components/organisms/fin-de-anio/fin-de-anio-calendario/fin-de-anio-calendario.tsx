"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trophy } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import PortalButton from "@/components/atoms/button/button";
import BottomSheet from "@/components/molecules/bottom-sheet/bottom-sheet";
import QrScanner from "@/components/molecules/evento-stands/qr-scanner/qr-scanner";
import CalendarioCartel from "@/components/molecules/fin-de-anio/calendario-cartel/calendario-cartel";
import CalendarioDia from "@/components/molecules/fin-de-anio/calendario-dia/calendario-dia";
import CalendarioRegalo from "@/components/molecules/fin-de-anio/calendario-regalo/calendario-regalo";
import CalendarioSkeleton from "@/components/molecules/fin-de-anio/calendario-skeleton/calendario-skeleton";
import Raspadita from "@/components/molecules/fin-de-anio/raspadita/raspadita";
import RaspaditaCarta from "@/components/molecules/fin-de-anio/raspadita-carta/raspadita-carta";
import RaspaditaRetiro from "@/components/molecules/fin-de-anio/raspadita-retiro/raspadita-retiro";
import RegalosPendientes from "@/components/molecules/fin-de-anio/regalos-pendientes/regalos-pendientes";
import RetiroComprobante from "@/components/molecules/fin-de-anio/retiro-comprobante/retiro-comprobante";
import TriviaPreguntas from "@/components/molecules/fin-de-anio/trivia-preguntas/trivia-preguntas";
import SucursalDestacada from "@/components/molecules/sucursal-destacada/sucursal-destacada";
import IdentityGate from "@/components/molecules/identity-gate/identity-gate";
import TextoLegal from "@/components/molecules/texto-legal/texto-legal";
import PremioSorteo from "@/components/molecules/fin-de-anio/premio-sorteo/premio-sorteo";
import CalendarioRevelado from "@/components/organisms/fin-de-anio/calendario-revelado/calendario-revelado";
import GanadoresPublico from "@/components/organisms/fin-de-anio/ganadores-publico/ganadores-publico";
import SucursalFavoritaPicker from "@/components/organisms/sucursal-favorita-picker/sucursal-favorita-picker";
import { useGlobalToast } from "@/components/ui/global-toast";
import {
  BASES_CALENDARIO,
  CALENDARIO_DIAS,
  CALENDARIO_IMAGENES,
  cartaDeRaspadita,
  casillaSinDatos,
  estadoCerrado,
  extraerCodigoRetiro,
  fechaDelDia,
  fechaLegible,
  hoyArgentina,
  isModoPruebaCalendario,
  pasosRetiroRaspadita,
  RASPADITA,
  textosDeCasilla,
  type CalendarioDia as Dia,
} from "@/lib/fin-de-anio";
import { celularVerificado } from "@/lib/perfil-completo";
import { useIdentidad } from "@/lib/portal-identidad-context";
import { guardarSucursalFavorita, nombreSucursalFavorita } from "@/lib/sucursal-favorita";
import { usePortalSucursales } from "@/lib/use-portal-sucursales";
import { usePortalPerfilContext } from "@/lib/portal-perfil-context";
import { usePortalCalendario } from "@/lib/use-portal-calendario";
import { usePrecargaImagenes } from "@/lib/use-precarga-imagenes";
import { useRaspadas } from "@/lib/use-raspadas";
import { useSucursalConfirmada } from "@/lib/use-sucursal-confirmada";
import type { CalendarioCasilla, CalendarioRetiro } from "@/types/portal-calendario";
import styles from "./fin-de-anio-calendario.module.scss";

type Revelado = { dia: Dia; casilla: CalendarioCasilla; animado: boolean };

const URL_VISTA = "/socios?view=fin-de-anio-calendario";

/** Calendario de regalos de diciembre: cada casilla se abre solo en su día y una vez. */
export default function FinDeAnioCalendario() {
  const identidad = useIdentidad();
  const cal = usePortalCalendario({ enabled: identidad.vinculada });
  const { summary, perfil, refresh: refrescarPerfil } = usePortalPerfilContext();
  const { sucursales } = usePortalSucursales();
  const { raspadas, marcar: marcarRaspada, olvidar: olvidarRaspadas } = useRaspadas();
  const router = useRouter();
  // El QR impreso abre /retiro/<codigo>, que redirige acá con ?retiro=<codigo>.
  const codigoRetiro = useSearchParams().get("retiro");
  const retiroProcesado = useRef(false);
  const imagenesListas = usePrecargaImagenes(CALENDARIO_IMAGENES);
  const { pushToast } = useGlobalToast();

  const [revelado, setRevelado] = useState<Revelado | null>(null);
  const [verBases, setVerBases] = useState(false);
  const [verValidar, setVerValidar] = useState(false);
  const [escaneando, setEscaneando] = useState(false);
  const [retirando, setRetirando] = useState(false);
  // Lo que retiró recién: se muestra para que el personal sepa qué entregar.
  const [retiro, setRetiro] = useState<CalendarioRetiro | null>(null);
  const [abriendo, setAbriendo] = useState(false);
  const [reiniciando, setReiniciando] = useState(false);
  // Fecha del sorteo cuyos ganadores se están mirando.
  const [ganadoresDe, setGanadoresDe] = useState<string | null>(null);
  // Raspadita con cupo por sucursal: sin favorita se pide antes de abrir ese día.
  const [pedirSucursal, setPedirSucursal] = useState<Dia | null>(null);
  // Sucursal elegida que falta confirmar ("¿Seguro?") antes de abrir la raspadita.
  const [sucursalAConfirmar, setSucursalAConfirmar] = useState<string | null>(null);
  // La última que tocó, para que "Cambiar sucursal" vuelva con esa marcada.
  const [sucursalElegida, setSucursalElegida] = useState<string | null>(null);
  const [guardandoSucursal, setGuardandoSucursal] = useState(false);
  const [errorSucursal, setErrorSucursal] = useState<string | null>(null);
  const { confirmada: sucursalConfirmada, confirmar: confirmarSucursal } = useSucursalConfirmada(perfil?.id);
  const avisoGanadorMostrado = useRef(false);
  const modoPrueba = isModoPruebaCalendario();
  const cerrarRevelado = useCallback(() => setRevelado(null), []);

  const hoy = cal.calendario?.hoy ?? hoyArgentina();
  const casillaDe = (dia: Dia): CalendarioCasilla =>
    cal.calendario?.casillas.find((c) => c.fecha === fechaDelDia(dia.dia)) ?? casillaSinDatos(dia.dia, hoy);
  // Sin perfil cargado se asume que se lo puede contactar.
  const datosGanador = { celularVerificado: perfil ? celularVerificado(perfil) : true, hoy };
  const ganoSinRetirar = (casilla: CalendarioCasilla) =>
    casilla.sorteo === "GANASTE" && !casilla.sorteoPremio?.retiradoAt && !casilla.sorteoPremio?.vencido;
  const avisar = (title: string, description: string) => pushToast({ variant: "info", title, description });
  // Raspadita abierta que todavía no raspó en este navegador.
  const sinRaspar = (casilla: CalendarioCasilla) =>
    casilla.resultado?.tipo === "RASPADITA" && !raspadas.has(casilla.fecha);

  const abrirDia = async (dia: Dia) => {
    if (abriendo) return;
    setAbriendo(true);
    try {
      const casilla = await cal.abrir(fechaDelDia(dia.dia));
      setRevelado({ dia, casilla, animado: true });
    } catch (e) {
      const code = (e as { code?: string | null }).code ?? null;
      if (code === "CALENDARIO_FALTA_SUCURSAL") {
        setPedirSucursal(dia);
        return;
      }
      if (code === "CALENDARIO_DIA_YA_ABIERTO") {
        // Ya estaba abierta (otro celular o doble toque): se muestra directo.
        const abierta = (await cal.refresh())?.casillas.find((c) => c.fecha === fechaDelDia(dia.dia));
        if (abierta?.estado === "ABIERTA") {
          setRevelado({ dia, casilla: abierta, animado: false });
          return;
        }
      }
      avisar("No pudimos abrir el día", e instanceof Error ? e.message : "Probá de nuevo en un rato.");
    } finally {
      setAbriendo(false);
    }
  };

  const cerrarPedirSucursal = () => {
    setPedirSucursal(null);
    setSucursalAConfirmar(null);
    setSucursalElegida(null);
    setErrorSucursal(null);
  };

  const confirmarSucursalYAbrir = async () => {
    if (!sucursalAConfirmar) return;
    setGuardandoSucursal(true);
    setErrorSucursal(null);
    try {
      if (sucursalAConfirmar !== perfil?.sucursalFavorita) {
        await guardarSucursalFavorita(sucursalAConfirmar);
        await refrescarPerfil();
      }
      confirmarSucursal();
      const dia = pedirSucursal;
      cerrarPedirSucursal();
      if (dia) void abrirDia(dia);
    } catch (e) {
      setErrorSucursal(e instanceof Error ? e.message : "No pudimos guardar tu sucursal. Probá de nuevo.");
    } finally {
      setGuardandoSucursal(false);
    }
  };

  const handleDia = (dia: Dia) => {
    const casilla = casillaDe(dia);
    switch (casilla.estado) {
      case "ABIERTA":
        setRevelado({ dia, casilla, animado: false });
        return;
      case "VENCIDA":
        if (casilla.sorteoHecho) {
          setGanadoresDe(casilla.fecha);
          return;
        }
        avisar("Este día ya pasó", "¡Volvé mañana por la próxima casilla!");
        return;
      case "FUTURA":
        avisar("Todavía no", `Esta casilla se abre el ${fechaLegible(dia.dia)}.`);
        return;
      default:
        if (!identidad.vinculada) setVerValidar(true);
        // Bases 5.4: antes de la primera raspadita elige y confirma dónde retira.
        else if (casilla.tipo === "RASPADITA" && !sucursalConfirmada) setPedirSucursal(dia);
        else void abrirDia(dia);
    }
  };

  const responderTrivia = async (fecha: string, respuestas: Record<string, string>): Promise<string | null> => {
    try {
      const casilla = await cal.responderTrivia(fecha, respuestas);
      setRevelado((prev) => (prev ? { ...prev, casilla, animado: false } : prev));
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : "No pudimos enviar tu respuesta.";
    }
  };

  const leerQr = async (texto: string) => {
    if (retirando) return;
    const codigo = extraerCodigoRetiro(texto);
    if (!codigo) {
      avisar("Ese QR no es para retirar regalos", "Escaneá el QR del calendario que está en la sucursal.");
      return;
    }
    setRetirando(true);
    try {
      setRetiro(await cal.retirar(codigo));
      setEscaneando(false);
    } catch (e) {
      const code = (e as { code?: string | null }).code ?? null;
      const asignada = cal.calendario?.regalosPendientes.find((r) => r.sucursalAsignada)?.sucursalAsignada;
      if (code === "CALENDARIO_OTRA_SUCURSAL" && asignada) {
        avisar("Esta no es tu sucursal", `Ese regalo se retira en ${nombreSucursalFavorita(sucursales, asignada)}.`);
        return;
      }
      avisar("No pudimos registrar el retiro", e instanceof Error ? e.message : "Probá de nuevo.");
    } finally {
      setRetirando(false);
    }
  };

  const reiniciar = async () => {
    setReiniciando(true);
    try {
      await cal.reiniciar();
      olvidarRaspadas();
      pushToast({ variant: "success", title: "Listo", description: "Todas las casillas quedaron cerradas otra vez." });
    } catch (e) {
      avisar("No se pudo reiniciar", e instanceof Error ? e.message : "Probá de nuevo.");
    } finally {
      setReiniciando(false);
    }
  };

  // Llegó desde el QR impreso: retira una sola vez y limpia la URL.
  useEffect(() => {
    if (!codigoRetiro || retiroProcesado.current || identidad.cargando || cal.isLoading) return;
    retiroProcesado.current = true;
    router.replace(URL_VISTA, { scroll: false });
    if (!identidad.vinculada) setVerValidar(true);
    else void leerQr(codigoRetiro);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuando llega el código
  }, [codigoRetiro, identidad.cargando, identidad.vinculada, cal.isLoading]);

  // Ganó un sorteo y todavía no lo vio: se le muestra una sola vez (queda guardado para portal y app).
  const { calendario, marcarAvisoVisto } = cal;
  useEffect(() => {
    if (avisoGanadorMostrado.current || !calendario || !imagenesListas || codigoRetiro) return;
    const ganada = calendario.casillas.find((c) => c.sorteo === "GANASTE" && c.sorteoPremio?.avisoVisto === false);
    const dia = ganada && CALENDARIO_DIAS.find((d) => fechaDelDia(d.dia) === ganada.fecha);
    if (!ganada || !dia) return;
    avisoGanadorMostrado.current = true;
    setRevelado({ dia, casilla: ganada, animado: true });
    void marcarAvisoVisto(ganada.fecha);
  }, [calendario, imagenesListas, codigoRetiro, marcarAvisoVisto]);

  // Debajo del texto: las preguntas de la trivia o la raspadita.
  const extraDe = (casilla: CalendarioCasilla) => {
    if (
      casilla.contenido?.tipo === "TRIVIA" &&
      !casilla.trivia?.respondida &&
      (casilla.fecha === hoy || modoPrueba)
    ) {
      return (
        <TriviaPreguntas
          preguntas={casilla.contenido.preguntas}
          onResponder={(respuestas) => responderTrivia(casilla.fecha, respuestas)}
        />
      );
    }
    if (casilla.contenido?.tipo === "SORTEO") {
      const gano = casilla.sorteo === "GANASTE";
      return (
        <>
          {/* Al ganador no le sirve saber cuántos premios había. */}
          {!gano && (
            <PremioSorteo
              cantidad={casilla.contenido.cantidadRegalos}
              nombre={casilla.contenido.queSeGana ?? null}
              imagenUrl={casilla.contenido.imagenUrl}
            />
          )}
          <div className={styles.accionesSorteo}>
            {ganoSinRetirar(casilla) && !datosGanador.celularVerificado && (
              <button
                type="button"
                className={styles.accionTexto}
                onClick={() => router.push("/socios?view=mi-cuenta")}
              >
                👉 Completar mis datos
              </button>
            )}
            {casilla.sorteoHecho && (
              <button
                type="button"
                className={styles.accionTexto}
                onClick={() => {
                  setRevelado(null);
                  setGanadoresDe(casilla.fecha);
                }}
              >
                <Trophy size={16} aria-hidden />
                Ver ganadores
              </button>
            )}
          </div>
        </>
      );
    }
    if (casilla.resultado?.tipo !== "RASPADITA") return null;
    const { premio } = casilla.resultado;
    const sucursalRetiro = sucursales.find((s) => s.codigo && s.codigo === casilla.raspadita?.sucursalAsignada);
    const carta = (
      <RaspaditaCarta
        {...cartaDeRaspadita(
          premio,
          casilla.raspadita?.sinCuentaPuntos ?? false,
          Boolean(casilla.raspadita?.retiradoAt),
          casilla.raspadita?.vencido ?? false,
        )}
      />
    );
    if (sinRaspar(casilla)) {
      return (
        <Raspadita
          capa={RASPADITA.capa}
          bajada={RASPADITA.capaBajada}
          pista={RASPADITA.pista}
          onRevelada={() => marcarRaspada(casilla.fecha)}
        >
          {carta}
        </Raspadita>
      );
    }
    return (
      <>
        {carta}
        {premio?.tipo === "REGALO" && (
          <RaspaditaRetiro
            sucursal={
              sucursalRetiro && (
                <SucursalDestacada
                  etiqueta="Retiralo hoy en"
                  nombre={sucursalRetiro.nombre}
                  direccion={sucursalRetiro.direccion}
                />
              )
            }
            pasos={pasosRetiroRaspadita(
              nombreSucursalFavorita(sucursales, casilla.raspadita?.sucursalAsignada),
            )}
            textoBoton={RASPADITA.escanear}
            aviso={
              casilla.raspadita?.retiradoAt
                ? { titulo: RASPADITA.entregado }
                : casilla.raspadita?.vencido
                  ? RASPADITA.vencido
                  : null
            }
            onEscanear={() => {
              setRevelado(null);
              setEscaneando(true);
            }}
          />
        )}
      </>
    );
  };

  if (!imagenesListas || (identidad.vinculada && cal.isLoading)) return <CalendarioSkeleton />;

  const regalosPendientes = cal.calendario?.regalosPendientes.length ?? 0;

  return (
    <section className={styles.page}>
      <p className={styles.bajada}>
        Abrí una casilla por día: cada una tiene una sorpresa y solo se puede abrir en su fecha. ¡No te la pierdas!
      </p>

      {modoPrueba && identidad.vinculada && (
        <Alert color="warning">
          Modo prueba: podés abrir cualquier día.{" "}
          <button type="button" className={styles.link} onClick={() => void reiniciar()} disabled={reiniciando}>
            {reiniciando ? "Cerrando…" : "Cerrar todas otra vez"}
          </button>
        </Alert>
      )}
      {cal.error && (
        <Alert color="warning">
          {cal.error}{" "}
          <button type="button" className={styles.link} onClick={() => void cal.refresh()}>
            Reintentar
          </button>
        </Alert>
      )}
      {regalosPendientes > 0 && (
        <RegalosPendientes cantidad={regalosPendientes} onRetirar={() => setEscaneando(true)} />
      )}

      <div className={styles.grilla}>
        <CalendarioCartel variante="titulo" className={styles.titulo} />
        {CALENDARIO_DIAS.map((dia) => {
          const casilla = casillaDe(dia);
          return casilla.estado === "ABIERTA" ? (
            <CalendarioRegalo
              key={dia.dia}
              dia={dia}
              lineas={textosDeCasilla(casilla, dia.dia, !sinRaspar(casilla)).lineas}
              enGrilla
              esHoy={casilla.fecha === hoy}
              onClick={() => handleDia(dia)}
            />
          ) : (
            <CalendarioDia key={dia.dia} dia={dia} estado={estadoCerrado(casilla.estado)} onClick={() => handleDia(dia)} />
          );
        })}
        <CalendarioCartel variante="anio-nuevo" className={styles.anioNuevo} />
      </div>

      <button type="button" className={styles.basesLink} onClick={() => setVerBases(true)}>
        Bases y condiciones
      </button>

      {revelado && (
        <CalendarioRevelado
          dia={revelado.dia}
          textos={textosDeCasilla(revelado.casilla, revelado.dia.dia, !sinRaspar(revelado.casilla), datosGanador)}
          animado={revelado.animado}
          esHoy={revelado.casilla.fecha === hoy}
          extra={extraDe(revelado.casilla)}
          extraEnMarco={
            revelado.casilla.resultado?.tipo === "RASPADITA" ||
            (revelado.casilla.contenido?.tipo === "SORTEO" && revelado.casilla.sorteo !== "GANASTE")
          }
          compacto={revelado.casilla.resultado?.tipo === "RASPADITA"}
          onCerrar={cerrarRevelado}
          onVerBases={() => setVerBases(true)}
        />
      )}

      <BottomSheet
        open={ganadoresDe !== null}
        onClose={() => setGanadoresDe(null)}
        title="Ganadores del sorteo"
        footer={
          <PortalButton tone="socios" onClick={() => setGanadoresDe(null)}>
            Cerrar
          </PortalButton>
        }
      >
        {ganadoresDe && <GanadoresPublico fecha={ganadoresDe} />}
      </BottomSheet>

      <BottomSheet
        open={pedirSucursal !== null}
        onClose={cerrarPedirSucursal}
        title={sucursalAConfirmar ? "Confirmá tu sucursal" : "Elegí tu sucursal favorita"}
        footer={
          sucursalAConfirmar && (
            <div className={styles.confirmarBotones}>
              <PortalButton tone="socios" loading={guardandoSucursal} onClick={() => void confirmarSucursalYAbrir()}>
                Sí, retiro ahí
              </PortalButton>
              <PortalButton
                tone="socios"
                variant="secondary"
                disabled={guardandoSucursal}
                onClick={() => setSucursalAConfirmar(null)}
              >
                Cambiar sucursal
              </PortalButton>
            </div>
          )
        }
      >
        {sucursalAConfirmar ? (
          <div className={styles.confirmarSucursal}>
            <SucursalDestacada
              etiqueta="Vas a retirar tus premios en"
              nombre={nombreSucursalFavorita(sucursales, sucursalAConfirmar) ?? ""}
              direccion={sucursales.find((s) => s.codigo === sucursalAConfirmar)?.direccion}
            />
            <p>
              ¿Estás seguro? Si ganás un regalo en la raspadita, solo te lo pueden entregar en esta sucursal, el
              mismo día.
            </p>
            {errorSucursal && <Alert color="error">{errorSucursal}</Alert>}
          </div>
        ) : (
          <SucursalFavoritaPicker
            actual={sucursalElegida ?? perfil?.sucursalFavorita ?? null}
            bajada="Elegí la sucursal donde vas a retirar los regalos de la raspadita."
            textoBoton="Continuar"
            onGuardar={async (codigo) => {
              setErrorSucursal(null);
              setSucursalElegida(codigo);
              setSucursalAConfirmar(codigo);
              return null;
            }}
          />
        )}
      </BottomSheet>

      {/* A pantalla completa, fuera de una hoja: dentro de la hoja la cámara quedaba recortada. */}
      {escaneando && (
        <QrScanner
          onDetect={(texto) => void leerQr(texto)}
          onClose={() => setEscaneando(false)}
          paused={retirando}
          hint="Apuntá al QR del calendario de la sucursal"
        />
      )}

      <BottomSheet
        open={retiro !== null}
        onClose={() => setRetiro(null)}
        title="¡Listo! Mostrale esto al personal"
        footer={
          <PortalButton tone="socios" onClick={() => setRetiro(null)}>
            Entendido
          </PortalButton>
        }
      >
        {retiro && (
          <RetiroComprobante
            regalos={retiro.retirados}
            sucursal={retiro.sucursal}
            nombre={summary.displayName === "Usuario" ? null : summary.displayName}
            dni={summary.documentNumber || null}
          />
        )}
      </BottomSheet>

      <BottomSheet open={verValidar} onClose={() => setVerValidar(false)} title="Validá tu identidad">
        <IdentityGate
          tone="socios"
          status={identidad.status}
          motivo="Para abrir las casillas del calendario necesitamos confirmar que esta cuenta es tuya."
        />
      </BottomSheet>

      <BottomSheet
        open={verBases}
        onClose={() => setVerBases(false)}
        title="Bases y condiciones"
        footer={
          <PortalButton tone="socios" onClick={() => setVerBases(false)}>
            Cerrar
          </PortalButton>
        }
      >
        <TextoLegal secciones={BASES_CALENDARIO} />
      </BottomSheet>
    </section>
  );
}
