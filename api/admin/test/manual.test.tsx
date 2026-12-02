import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor } from '@testing-library/preact';
import type { ComponentChild } from 'preact';
import type { Permiso } from '@api/permisos';
import { SesionCtx, type Yo } from '../src/sesion';
import Manual from '../src/vistas/Manual';
import { lecciones, Portada } from '../src/manual/capitulos/Finanzas';
import { PeriodosInteractivo } from '../src/manual/escenas-finanzas';
import { CAPITULOS } from '../src/manual/indice';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const yo = (permisos: Permiso[]): Yo => ({ id: 'u1', email: 'admin@ejemplo.co', nombre: 'Admin', rol: 'admin', permisos });
const con = (permisos: Permiso[], hijo: ComponentChild) => render(<SesionCtx.Provider value={yo(permisos)}>{hijo}</SesionCtx.Provider>);
const TODO: Permiso[] = ['finanzas.ver', 'finanzas.gestionar'];
// Guion semilargo y guion largo, armados por código para no escribirlos aquí.
const GUIONES = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);

describe('manual del panel', () => {
  test('las lecciones tienen id único y los enlaces internos llevan a lecciones que existen', () => {
    const ids = lecciones.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of lecciones) {
      const { container } = con(TODO, <l.Contenido />);
      for (const a of container.querySelectorAll('a[href^="/admin/manual/"]')) {
        const [, , , cap, leccion] = a.getAttribute('href')!.split('/');
        expect(cap).toBe('finanzas');
        expect(ids).toContain(leccion);
      }
      cleanup();
    }
  });

  test('una lección muestra su número, el temario y anterior y siguiente', async () => {
    const { container } = con(TODO, <Manual params={['finanzas', 'resumen']} />);
    await waitFor(() => expect(container.querySelector('.leccion')).not.toBeNull());
    const n = lecciones.findIndex((l) => l.id === 'resumen');
    expect(container.textContent).toContain(`Lección ${n + 1} de ${lecciones.length}`);
    expect(container.querySelector('a[aria-current="page"]')?.getAttribute('href')).toBe('/admin/manual/finanzas/resumen');
    expect(container.querySelector('.leccion-antes')?.getAttribute('href')).toBe(`/admin/manual/finanzas/${lecciones[n - 1]!.id}`);
    expect(container.querySelector('.leccion-despues')?.getAttribute('href')).toBe(`/admin/manual/finanzas/${lecciones[n + 1]!.id}`);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
  });

  test('la portada del capítulo lista todas las lecciones', async () => {
    const { container } = con(TODO, <Manual params={['finanzas']} />);
    await waitFor(() => expect(container.querySelector('.temario')).not.toBeNull());
    expect(container.querySelectorAll('.temario a')).toHaveLength(lecciones.length);
  });

  test('una lección que no existe lo dice', async () => {
    const { container } = con(TODO, <Manual params={['finanzas', 'no-existe']} />);
    await waitFor(() => expect(container.textContent).toContain('Esa lección no existe'));
  });

  test('cada capítulo pide el permiso de su módulo y el índice lo respeta', () => {
    expect(CAPITULOS.find((c) => c.clave === 'finanzas')?.permiso).toBe('finanzas.ver');
    const sin = con([], <Manual params={[]} />);
    expect(sin.container.textContent).not.toContain('Finanzas con Alegra');
    cleanup();
    const conPermiso = con(['finanzas.ver'], <Manual params={[]} />);
    expect(conPermiso.container.querySelector('a[href="/admin/manual/finanzas"]')).not.toBeNull();
  });

  test('sin el permiso, abrir el capítulo o una lección por su dirección no la muestra', () => {
    const { container } = con([], <Manual params={['finanzas', 'resumen']} />);
    expect(container.textContent).toContain('no tienes acceso');
    expect(container.querySelector('.leccion')).toBeNull();
  });

  test('el botón a Conexión solo sale a quien la gestiona', async () => {
    const lector = con(['finanzas.ver'], <Manual params={['finanzas', 'conexion']} />);
    await waitFor(() => expect(lector.container.querySelector('.leccion')).not.toBeNull());
    expect(lector.container.querySelector('a[href="/admin/finanzas/conexion"]')).toBeNull();
    cleanup();
    const gestor = con(TODO, <Manual params={['finanzas', 'conexion']} />);
    await waitFor(() => expect(gestor.container.querySelector('a[href="/admin/finanzas/conexion"]')).not.toBeNull());
  });

  test('el selector de periodos cambia lo que abarca y con qué se compara', () => {
    const { container, getByRole } = render(<PeriodosInteractivo />);
    expect(container.textContent).toContain('Del 1 del mes a hoy');
    const ano = getByRole('button', { name: 'Este año' });
    fireEvent.click(ano);
    expect(ano.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Del 1 de enero a hoy');
    expect(container.textContent).toContain('Los mismos días del año pasado');
  });

  test('con movimiento reducido las escenas quedan en su estado final, sin animar ni botón de repetir', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    for (const C of [Portada, ...lecciones.map((l) => l.Contenido)]) {
      const { container } = con(TODO, <C />);
      expect(container.querySelectorAll('.anima')).toHaveLength(0);
      expect(container.textContent).not.toContain('Ver de nuevo');
      for (const l of container.querySelectorAll('.escena-lienzo')) expect(l.getAttribute('aria-label')?.length).toBeGreaterThan(40);
      cleanup();
    }
  });

  test('los textos del manual no usan guiones largos ni semilargos', () => {
    let todo = lecciones.map((l) => l.titulo + l.resumen).join(' ');
    for (const C of [Portada, ...lecciones.map((l) => l.Contenido)]) {
      const { container } = con(TODO, <C />);
      todo += container.textContent + [...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
      cleanup();
    }
    expect(GUIONES.test(todo)).toBe(false);
  });
});
