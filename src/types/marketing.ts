/** Escaneos de QR y cuentas nuevas por día y sucursal (apartado Marketing). */
export type FilaResumenQr = {
  fecha: string;
  /** cod_sucursal; null = QR general sin sucursal. */
  sucursal: string | null;
  descargaIos: number;
  descargaAndroid: number;
  descargaOtro: number;
  escaneosAlta: number;
  altas: number;
};

export type ResumenQr = {
  desde: string;
  hasta: string;
  /** false = no se pudieron traer las cuentas nuevas (vienen en 0). */
  altasDisponibles: boolean;
  filas: FilaResumenQr[];
};
