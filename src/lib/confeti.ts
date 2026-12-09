const COLORES_SOCIOS = ["#007c98", "#0d6075", "#f3c94d", "#f4bc05", "#ffffff"];

// La librería se carga recién al festejar, para no sumar peso al abrir la página.
export async function lanzarConfeti(colores: string[] = COLORES_SOCIOS): Promise<void> {
  const { default: confetti } = await import("canvas-confetti");
  const base = { colors: colores, disableForReducedMotion: true, zIndex: 100 };

  confetti({ ...base, particleCount: 120, spread: 80, origin: { y: 0.6 } });
  confetti({ ...base, particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
  confetti({ ...base, particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
}
