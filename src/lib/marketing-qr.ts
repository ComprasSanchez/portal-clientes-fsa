// Apartado Marketing: escaneos de los QR por sucursal y cuentas nuevas.
import { descargarExcel } from "@/lib/excel-simple";
import type { FilaResumenQr, ResumenQr } from "@/types/marketing";
import type { Sucursal } from "@/types/sucursal";

const BASE = "/api/portal/me/colaborador/marketing";

export type PeriodoMarketing = "7-dias" | "30-dias" | "este-mes" | "mes-anterior";

export const PERIODOS_MARKETING: { value: PeriodoMarketing; label: string }[] = [
  { value: "7-dias", label: "7 días" },
  { value: "30-dias", label: "30 días" },
  { value: "este-mes", label: "Este mes" },
  { value: "mes-anterior", label: "Mes anterior" },
];

const hoyArgentina = (ahora: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(ahora);

const sumarDias = (fecha: string, dias: number) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
};

/** Días "YYYY-MM-DD" (Argentina), ambos inclusive. */
export function rangoDelPeriodo(periodo: PeriodoMarketing, ahora = new Date()): { desde: string; hasta: string } {
  const hoy = hoyArgentina(ahora);
  const inicioMes = `${hoy.slice(0, 8)}01`;
  if (periodo === "7-dias") return { desde: sumarDias(hoy, -6), hasta: hoy };
  if (periodo === "30-dias") return { desde: sumarDias(hoy, -29), hasta: hoy };
  if (periodo === "este-mes") return { desde: inicioMes, hasta: hoy };
  const finAnterior = sumarDias(inicioMes, -1);
  return { desde: `${finAnterior.slice(0, 8)}01`, hasta: finAnterior };
}

export type TotalSucursal = {
  sucursal: string | null;
  descargaIos: number;
  descargaAndroid: number;
  descargaOtro: number;
  escaneosAlta: number;
  altas: number;
};

const sumar = (a: TotalSucursal, f: FilaResumenQr) => {
  a.descargaIos += f.descargaIos;
  a.descargaAndroid += f.descargaAndroid;
  a.descargaOtro += f.descargaOtro;
  a.escaneosAlta += f.escaneosAlta;
  a.altas += f.altas;
};

/** Suma el período por sucursal; las que más traen, primero (el QR general al final). */
export function totalesPorSucursal(filas: FilaResumenQr[]): TotalSucursal[] {
  const porSucursal = new Map<string, TotalSucursal>();
  for (const f of filas) {
    const clave = f.sucursal ?? "";
    const actual = porSucursal.get(clave) ?? {
      sucursal: f.sucursal,
      descargaIos: 0,
      descargaAndroid: 0,
      descargaOtro: 0,
      escaneosAlta: 0,
      altas: 0,
    };
    sumar(actual, f);
    porSucursal.set(clave, actual);
  }
  const peso = (t: TotalSucursal) => t.descargaIos + t.descargaAndroid + t.descargaOtro + t.escaneosAlta + t.altas;
  return [...porSucursal.values()].sort(
    (a, b) => Number(a.sucursal === null) - Number(b.sucursal === null) || peso(b) - peso(a),
  );
}

export function totalGeneral(filas: FilaResumenQr[]) {
  const total: TotalSucursal = { sucursal: null, descargaIos: 0, descargaAndroid: 0, descargaOtro: 0, escaneosAlta: 0, altas: 0 };
  filas.forEach((f) => sumar(total, f));
  return { ...total, descargas: total.descargaIos + total.descargaAndroid + total.descargaOtro };
}

/** "Sucursal N° 30" sale del nombre (desde la 26 no coincide con cod_sucursal). */
export function nombreSucursalQr(sucursales: Sucursal[], codigo: string | null): string {
  if (codigo === null) return "QR general (sin sucursal)";
  const s = sucursales.find((x) => x.codigo === codigo);
  if (!s) return `Sucursal (código ${codigo})`;
  const numero = s.nombre.match(/\d+/)?.[0];
  return numero ? `Sucursal N° ${numero} · ${s.nombre}` : s.nombre;
}

/** Link del QR de descarga de la app de una sucursal. */
export const linkQrDescarga = (origen: string, codigo: string) => `${origen}/app?s=${encodeURIComponent(codigo)}`;

/** Sucursales con código, ordenadas por número (para la lista de links). */
export const sucursalesConCodigo = (sucursales: Sucursal[]) =>
  sucursales
    .filter((s): s is Sucursal & { codigo: string } => Boolean(s.codigo))
    .sort((a, b) => Number(a.codigo) - Number(b.codigo));

export function descargarResumenQr(resumen: ResumenQr, sucursales: Sucursal[]) {
  descargarExcel(
    `qr-por-sucursal-${resumen.desde}-al-${resumen.hasta}`,
    "QR por sucursal",
    [
      { titulo: "Fecha", ancho: 12 },
      { titulo: "Código", ancho: 9 },
      { titulo: "Sucursal", ancho: 36 },
      { titulo: "Descarga iPhone", ancho: 16 },
      { titulo: "Descarga Android", ancho: 17 },
      { titulo: "Descarga otro equipo", ancho: 20 },
      { titulo: "Escaneos para crear cuenta", ancho: 26 },
      { titulo: "Cuentas nuevas", ancho: 15 },
    ],
    resumen.filas.map((f) => [
      f.fecha,
      f.sucursal ?? "",
      nombreSucursalQr(sucursales, f.sucursal),
      f.descargaIos,
      f.descargaAndroid,
      f.descargaOtro,
      f.escaneosAlta,
      f.altas,
    ]),
  );
}

export function descargarLinksQr(sucursales: Sucursal[], origen: string) {
  descargarExcel(
    "links-qr-descarga-app",
    "Links QR",
    [
      { titulo: "Código", ancho: 9 },
      { titulo: "Sucursal", ancho: 36 },
      { titulo: "Link del QR para descargar la app", ancho: 55 },
    ],
    sucursalesConCodigo(sucursales).map((s) => [s.codigo, nombreSucursalQr(sucursales, s.codigo), linkQrDescarga(origen, s.codigo)]),
  );
}

export async function consultarPermisoMarketing(): Promise<{ habilitado: boolean }> {
  const res = await fetch(`${BASE}/permiso`, { cache: "no-store" });
  if (!res.ok) return { habilitado: false };
  return (await res.json()) as { habilitado: boolean };
}

export async function pedirResumenQr(desde: string, hasta: string, signal?: AbortSignal): Promise<ResumenQr> {
  const qs = new URLSearchParams({ desde, hasta });
  const res = await fetch(`${BASE}/qr?${qs.toString()}`, { cache: "no-store", signal });
  if (res.status === 403) throw new Error("No tenés permiso para ver esta sección.");
  if (!res.ok) throw new Error("No pudimos traer los números. Probá de nuevo en un rato.");
  return (await res.json()) as ResumenQr;
}
