import { Instrument_Serif, Jost } from "next/font/google";

// Fuentes del diseño de la raspadita (paleta Navidad 2026).
export const instrumentSerif = Instrument_Serif({ weight: "400", subsets: ["latin"], display: "swap" });
// Variable: un solo archivo para todos los pesos (con weight: [..] Turbopack falla en el build).
export const jost = Jost({ subsets: ["latin"], display: "swap" });
