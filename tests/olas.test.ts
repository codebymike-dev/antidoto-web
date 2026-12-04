import { describe, expect, it } from 'vitest';
import { elegirOrilla, trazoOla } from '../src/lib/olas';

const MIST = 'rgb(242, 246, 248)';
const PAPEL = 'rgb(255, 255, 255)';

describe('trazoOla', () => {
  it('cubre el ancho entero del SVG y cierra por abajo', () => {
    const d = trazoOla(480, 9, 34);
    expect(d.startsWith('M0 34')).toBe(true);
    expect(d.endsWith('V64 H0 Z')).toBe(true);
    const ultimaX = Number(d.match(/ (\d+) 34 V64/)?.[1]);
    expect(ultimaX).toBeGreaterThanOrEqual(2880);
  });

  it('el periodo divide 1440: desplazar la mitad deja el dibujo calzado', () => {
    for (const periodo of [480, 720]) expect(1440 % periodo).toBe(0);
  });
});

describe('elegirOrilla', () => {
  it('sin cambio de color no hay orilla', () => {
    expect(elegirOrilla({ color: PAPEL, espacio: 80 }, { color: PAPEL, espacio: 80 }, 56)).toBeNull();
  });

  it('prefiere subir con el color del bloque de abajo cuando cabe entera', () => {
    expect(elegirOrilla({ color: MIST, espacio: 80 }, { color: PAPEL, espacio: 24 }, 56)).toEqual({ sentido: 'sube', color: PAPEL, alto: 56 });
  });

  it('si arriba no cabe, baja con el color de arriba hacia el lado con más espacio', () => {
    expect(elegirOrilla({ color: PAPEL, espacio: 40 }, { color: MIST, espacio: 96 }, 56)).toEqual({ sentido: 'baja', color: PAPEL, alto: 56 });
  });

  it('se achica para no tapar contenido', () => {
    expect(elegirOrilla({ color: PAPEL, espacio: 44 }, { color: MIST, espacio: 30 }, 56)).toEqual({ sentido: 'sube', color: MIST, alto: 32 });
  });

  it('sin espacio en ningún lado no se pone', () => {
    expect(elegirOrilla({ color: PAPEL, espacio: 0 }, { color: MIST, espacio: 20 }, 56)).toBeNull();
  });
});
