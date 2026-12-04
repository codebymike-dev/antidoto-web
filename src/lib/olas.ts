// Lógica pura de las olas del sitio: el trazado (lo comparten el oleaje de la home y las
// orillas entre secciones) y la decisión de cómo poner una orilla entre dos bloques.

/**
 * Trazo de una ola en un viewBox de 2880 x 64: medio periodo es una curva cuadrática con el
 * control al doble de la amplitud. Con un periodo que divide 1440, desplazar la mitad del SVG
 * deja el dibujo calzado consigo mismo.
 */
export function trazoOla(periodo: number, amplitud: number, base: number, fase = 1) {
  let d = `M0 ${base}`;
  for (let x = 0, s = fase; x < 2880; x += periodo / 2, s = -s) {
    d += ` Q${x + periodo / 4} ${base - 2 * amplitud * s} ${x + periodo / 2} ${base}`;
  }
  return `${d} V64 H0 Z`;
}

/** Ritmos distintos (3 y 2 crestas por pantalla) para que el cruce de capas no se vea mecánico. */
export const OLA_FRENTE = trazoOla(480, 9, 34);
export const OLA_FONDO = trazoOla(720, 11, 28, -1);

/** El borde de un bloque: el color que se ve pegado a él y el espacio libre (sin contenido) junto a él, en px. */
export interface Borde {
  color: string;
  espacio: number;
}

export interface Orilla {
  /** `sube`: la ola tiene el color del bloque de abajo y entra en el de arriba; `baja`, al revés. */
  sentido: 'sube' | 'baja';
  color: string;
  alto: number;
}

/**
 * Decide la orilla entre el borde inferior del bloque de arriba y el superior del de abajo.
 * Sin cambio de color no hay orilla. La ola prefiere subir (el líquido del bloque de abajo
 * llena el de arriba); si no cabe entera, va hacia el lado con más espacio libre, y si en
 * ninguno caben `minimo` px, no se pone: nunca tapa contenido.
 */
export function elegirOrilla(arriba: Borde, abajo: Borde, deseado: number, margen = 12, minimo = 20): Orilla | null {
  if (arriba.color === abajo.color) return null;
  const altoSube = Math.min(deseado, arriba.espacio - margen);
  const altoBaja = Math.min(deseado, abajo.espacio - margen);
  if (altoSube >= deseado) return { sentido: 'sube', color: abajo.color, alto: deseado };
  if (altoBaja >= altoSube && altoBaja >= minimo) return { sentido: 'baja', color: arriba.color, alto: altoBaja };
  if (altoSube >= minimo) return { sentido: 'sube', color: abajo.color, alto: altoSube };
  return null;
}
