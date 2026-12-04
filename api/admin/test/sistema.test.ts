import { describe, test, expect } from 'vitest';
import { estadoPublicacion, leerRevision, nombreEntorno } from '../src/sistema';

describe('textos de Sistema', () => {
  test('la revisión sale en frases y solo con lo que hizo algo', () => {
    const r = leerRevision({ programadas: 1, abDecididas: 0, enviados: 120, fallidos: 0, leadsAvisados: 2, conversacionesBorradas: 1 });
    expect(r.hechos).toEqual(['1 campaña programada empezó a salir', '120 correos de campañas enviados', '2 avisos de solicitudes sin respuesta', '1 conversación vencida borrada']);
    expect(r.fallos).toEqual([]);
  });

  test('sin nada pendiente no hay frases', () => {
    expect(leerRevision({ programadas: 0, enviados: 0 })).toEqual({ hechos: [], fallos: [] });
  });

  test('un -1 es una parte que falló, sin repetirla', () => {
    const r = leerRevision({ enviados: -1, fallidos: -1, recordatorios: -1, invitaciones: 3 });
    expect(r.fallos).toEqual(['Enviar los correos de las campañas', 'Enviar los recordatorios de confirmación']);
    expect(r.hechos).toEqual(['3 invitaciones enviadas a la lista de novedades']);
  });

  test('una clave nueva de la API no rompe la pantalla', () => {
    expect(leerRevision({ otraCosa: 4 }).hechos).toEqual(['otraCosa: 4']);
  });

  test('estados de la publicación y entorno en palabras', () => {
    expect(estadoPublicacion('disparada').texto).toBe('Enviada a GitHub');
    expect(estadoPublicacion('sin_configurar').texto).toBe('Sin configurar');
    expect(estadoPublicacion('rara').texto).toBe('rara');
    expect(nombreEntorno('produccion')).toBe('Producción');
  });
});
