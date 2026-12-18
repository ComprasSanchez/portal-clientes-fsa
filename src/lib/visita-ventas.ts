// Una "visita" a Ventas dura mientras haya alguna sección de Ventas en pantalla:
// pasar de Resumen a Cómo te fue no cuenta como entrar de nuevo; salir y volver, sí.
let secciones = 0;
let avisoMostrado = false;

/** ¿Hay que mostrar el aviso de bienvenida en esta visita? */
export const debeMostrarBienvenida = () => !avisoMostrado;

/** Llamar al montar una sección de Ventas; devuelve la función para cuando se desmonta. */
export const entrarAVentas = () => {
  secciones += 1;
  avisoMostrado = true;
  return () => {
    secciones -= 1;
    // Se espera un instante: al cambiar de sección, la nueva se monta enseguida.
    setTimeout(() => {
      if (secciones === 0) avisoMostrado = false;
    }, 0);
  };
};
