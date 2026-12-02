import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/preact';
import type { ComponentChild } from 'preact';
import type { Permiso } from '@api/permisos';
import { SesionCtx, type Yo } from '../src/sesion';
import Manual from '../src/vistas/Manual';
import CapituloFinanzas, { apartados } from '../src/manual/capitulos/Finanzas';
import { CAPITULOS } from '../src/manual/indice';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const yo = (permisos: Permiso[]): Yo => ({ id: 'u1', email: 'admin@ejemplo.co', nombre: 'Admin', rol: 'admin', permisos });
const con = (permisos: Permiso[], hijo: ComponentChild) => render(<SesionCtx.Provider value={yo(permisos)}>{hijo}</SesionCtx.Provider>);
// Guion semilargo y guion largo, armados por código para no escribirlos aquí.
const GUIONES = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);

describe('manual del panel', () => {
  test('cada apartado del índice está en el capítulo, en el mismo orden, y las anclas internas existen', () => {
    const { container } = con(['finanzas.ver', 'finanzas.gestionar'], <CapituloFinanzas />);
    const ids = [...container.querySelectorAll('[data-apartado]')].map((s) => s.id);
    expect(ids).toEqual(apartados.map((a) => a.id));
    for (const a of container.querySelectorAll('a[href^="#"]')) expect(ids).toContain(a.getAttribute('href')!.slice(1));
    expect(container.querySelectorAll('h2')).toHaveLength(apartados.length);
  });

  test('cada capítulo pide el permiso de su módulo y el índice lo respeta', () => {
    expect(CAPITULOS.find((c) => c.clave === 'finanzas')?.permiso).toBe('finanzas.ver');
    const sin = con([], <Manual params={[]} />);
    expect(sin.container.textContent).not.toContain('Finanzas con Alegra');
    cleanup();
    const conPermiso = con(['finanzas.ver'], <Manual params={[]} />);
    expect(conPermiso.container.querySelector('a[href="/admin/manual/finanzas"]')).not.toBeNull();
  });

  test('sin el permiso, abrir el capítulo por su dirección no lo muestra', () => {
    const { container } = con([], <Manual params={['finanzas']} />);
    expect(container.textContent).toContain('no tienes acceso');
    expect(container.querySelector('[data-apartado]')).toBeNull();
  });

  test('el enlace a Conexión solo sale a quien la gestiona', () => {
    const lector = con(['finanzas.ver'], <CapituloFinanzas />);
    expect(lector.container.querySelector('a[href="/admin/finanzas/conexion"]')).toBeNull();
    cleanup();
    const gestor = con(['finanzas.ver', 'finanzas.gestionar'], <CapituloFinanzas />);
    expect(gestor.container.querySelector('a[href="/admin/finanzas/conexion"]')).not.toBeNull();
  });

  test('con movimiento reducido las escenas quedan en su estado final, sin animar ni botón de repetir', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    const { container } = con(['finanzas.ver'], <CapituloFinanzas />);
    expect(container.querySelectorAll('.escena').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.escena.anima')).toHaveLength(0);
    expect(container.textContent).not.toContain('Ver de nuevo');
    for (const l of container.querySelectorAll('.escena-lienzo')) expect(l.getAttribute('aria-label')?.length).toBeGreaterThan(40);
  });

  test('los textos del manual no usan guiones largos ni semilargos', () => {
    const { container } = con(['finanzas.ver', 'finanzas.gestionar'], <CapituloFinanzas />);
    const todo = container.textContent + [...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
    expect(GUIONES.test(todo)).toBe(false);
  });
});
