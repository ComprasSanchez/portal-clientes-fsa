"use client";

import { useState } from "react";
import { QrCode, Smartphone, UserPlus, Users } from "lucide-react";
import Alert from "@/components/atoms/alert/alert";
import ExcelButton from "@/components/atoms/excel-button/excel-button";
import EmptyState from "@/components/molecules/empty-state/empty-state";
import SegmentedControl from "@/components/molecules/segmented-control/segmented-control";
import StatTile from "@/components/molecules/stat-tile/stat-tile";
import TablaSimple from "@/components/molecules/tabla-simple/tabla-simple";
import { Skeleton } from "@/components/ui/skeleton";
import {
  descargarLinksQr,
  descargarResumenQr,
  linkQrDescarga,
  nombreSucursalQr,
  PERIODOS_MARKETING,
  rangoDelPeriodo,
  sucursalesConCodigo,
  totalesPorSucursal,
  totalGeneral,
  type PeriodoMarketing,
} from "@/lib/marketing-qr";
import { usePortalMarketingQr } from "@/lib/use-portal-marketing-qr";
import { usePortalSucursales } from "@/lib/use-portal-sucursales";
import { toneClass } from "@/types/ui-tone";
import styles from "./marketing-qr.module.scss";

const COLUMNAS_SUCURSAL = [
  { titulo: "Sucursal" },
  { titulo: "App iPhone", alineacion: "derecha" as const },
  { titulo: "App Android", alineacion: "derecha" as const },
  { titulo: "App otro equipo", alineacion: "derecha" as const },
  { titulo: "QR crear cuenta", alineacion: "derecha" as const },
  { titulo: "Cuentas nuevas", alineacion: "derecha" as const },
];

/** Colaboradores → Marketing → QR por sucursal: escaneos, cuentas nuevas y links de los QR. */
export default function MarketingQr() {
  const [periodo, setPeriodo] = useState<PeriodoMarketing>("30-dias");
  const { desde, hasta } = rangoDelPeriodo(periodo);
  const { data, loading, error, refresh } = usePortalMarketingQr(desde, hasta);
  const { sucursales } = usePortalSucursales();
  const origen = typeof window === "undefined" ? "" : window.location.origin;

  const filas = data?.filas ?? [];
  const total = totalGeneral(filas);
  const porSucursal = totalesPorSucursal(filas);
  const conCodigo = sucursalesConCodigo(sucursales);

  return (
    <div className={`${styles.vista} ${toneClass("socios")}`}>
      <SegmentedControl
        options={PERIODOS_MARKETING}
        value={periodo}
        onChange={setPeriodo}
        variant="pills"
        ariaLabel="Período"
      />

      {error && (
        <Alert color="error">
          {error}{" "}
          <button type="button" className={styles.reintentar} onClick={() => void refresh()}>
            Reintentar
          </button>
        </Alert>
      )}
      {data && !data.altasDisponibles && (
        <Alert color="warning">No pudimos traer las cuentas nuevas. Los escaneos están al día.</Alert>
      )}

      {loading && !data ? (
        <Skeleton className={styles.skeleton} />
      ) : (
        <div className={styles.totales}>
          <StatTile
            label="Escaneos para descargar la app"
            value={total.descargas}
            hint={`iPhone ${total.descargaIos} · Android ${total.descargaAndroid}`}
            icon={<Smartphone size={18} />}
          />
          <StatTile label="Escaneos para crear cuenta" value={total.escaneosAlta} icon={<QrCode size={18} />} />
          <StatTile label="Cuentas nuevas desde una sucursal" value={total.altas} icon={<UserPlus size={18} />} />
        </div>
      )}

      <section className={styles.seccion}>
        <div className={styles.encabezado}>
          <h3 className={styles.titulo}>Por sucursal</h3>
          <ExcelButton
            title="Descargar el detalle por día en Excel"
            onClick={() => data && descargarResumenQr(data, sucursales)}
            disabled={!data || filas.length === 0}
          />
        </div>
        {data && porSucursal.length === 0 ? (
          <EmptyState icon={Users} text="Todavía no hay escaneos ni cuentas nuevas en este período." variant="dashed" />
        ) : (
          data && (
            <TablaSimple
              ariaLabel="Escaneos y cuentas nuevas por sucursal"
              columnas={COLUMNAS_SUCURSAL}
              filas={porSucursal.map((t) => ({
                id: t.sucursal ?? "general",
                celdas: [
                  nombreSucursalQr(sucursales, t.sucursal),
                  t.descargaIos,
                  t.descargaAndroid,
                  t.descargaOtro,
                  t.escaneosAlta,
                  t.altas,
                ],
              }))}
              pie={["Total", total.descargaIos, total.descargaAndroid, total.descargaOtro, total.escaneosAlta, total.altas]}
            />
          )
        )}
        <p className={styles.nota}>
          Las descargas se cuentan al escanear el QR. Cuántas instalaciones hubo se ve en las tiendas de Apple y Google, en
          la campaña de cada sucursal.
        </p>
      </section>

      <section className={styles.seccion}>
        <div className={styles.encabezado}>
          <h3 className={styles.titulo}>Links de los QR para descargar la app</h3>
          <ExcelButton
            title="Descargar los links en Excel"
            onClick={() => descargarLinksQr(sucursales, origen)}
            disabled={conCodigo.length === 0}
          />
        </div>
        {conCodigo.length === 0 ? (
          <Skeleton className={styles.skeleton} />
        ) : (
          <TablaSimple
            ariaLabel="Links de los QR por sucursal"
            columnas={[{ titulo: "Sucursal" }, { titulo: "Link" }]}
            filas={conCodigo.map((s) => ({
              id: s.codigo,
              celdas: [nombreSucursalQr(sucursales, s.codigo), linkQrDescarga(origen, s.codigo)],
            }))}
          />
        )}
      </section>
    </div>
  );
}
