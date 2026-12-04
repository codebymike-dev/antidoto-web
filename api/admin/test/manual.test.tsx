import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor } from '@testing-library/preact';
import type { ComponentChild } from 'preact';
import type { Permiso } from '@api/permisos';
import { SesionCtx, type Yo } from '../src/sesion';
import Manual from '../src/vistas/Manual';
import { lecciones, Portada } from '../src/manual/capitulos/Finanzas';
import * as Solicitudes from '../src/manual/capitulos/Solicitudes';
import * as Proyectos from '../src/manual/capitulos/Proyectos';
import * as Contenido from '../src/manual/capitulos/Contenido';
import * as Campanas from '../src/manual/capitulos/Campanas';
import * as Equipo from '../src/manual/capitulos/Equipo';
import * as Inicio from '../src/manual/capitulos/Inicio';
import * as Conversaciones from '../src/manual/capitulos/Conversaciones';
import * as Aprobaciones from '../src/manual/capitulos/Aprobaciones';
import * as Misiones from '../src/manual/capitulos/Misiones';
import * as Sistema from '../src/manual/capitulos/Sistema';
import { PeriodosInteractivo } from '../src/manual/escenas-finanzas';
import { EstadosInteractivo } from '../src/manual/escenas-solicitudes';
import { VisibilidadInteractiva } from '../src/manual/escenas-proyectos';
import { TiposInteractivo } from '../src/manual/escenas-contenido';
import { EstadosContactoInteractivo } from '../src/manual/escenas-campanas';
import { RolesInteractivo } from '../src/manual/escenas-equipo';
import { InicioPorRolInteractivo } from '../src/manual/escenas-inicio';
import { ResultadosInteractivo } from '../src/manual/escenas-conversaciones';
import { EstadosPuntoInteractivo } from '../src/manual/escenas-aprobaciones';
import { EstadosActividadInteractivo } from '../src/manual/escenas-misiones';
import { ServiciosInteractivo } from '../src/manual/escenas-sistema';
import { CAPITULOS, type ModuloCapitulo } from '../src/manual/indice';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const yo = (permisos: Permiso[]): Yo => ({ id: 'u1', email: 'admin@ejemplo.co', nombre: 'Admin', rol: 'admin', permisos });
const con = (permisos: Permiso[], hijo: ComponentChild) => render(<SesionCtx.Provider value={yo(permisos)}>{hijo}</SesionCtx.Provider>);
const TODO: Permiso[] = ['sistema.ver', 'misiones.ver', 'asesor.ver', 'finanzas.ver', 'finanzas.gestionar', 'leads.ver', 'proyectos.ver', 'contenido.ver', 'marketing.ver', 'auditoria.ver'];
// Cada capítulo con su módulo, para las pruebas que recorren todo el manual.
const MODULOS: [string, ModuloCapitulo][] = [
  ['finanzas', { lecciones, Portada }],
  ['solicitudes', Solicitudes],
  ['proyectos', Proyectos],
  ['contenido', Contenido],
  ['campanas', Campanas],
  ['equipo', Equipo],
  ['inicio', Inicio],
  ['conversaciones', Conversaciones],
  ['aprobaciones', Aprobaciones],
  ['misiones', Misiones],
  ['sistema', Sistema],
];
const todas = () => MODULOS.flatMap(([, m]) => [m.Portada, ...m.lecciones.map((l) => l.Contenido)]);
// Guion semilargo y guion largo, armados por código para no escribirlos aquí.
const GUIONES = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);

describe('manual del panel', () => {
  test('cada capítulo del índice tiene su módulo en estas pruebas', () => {
    expect(CAPITULOS.map((c) => c.clave).sort()).toEqual(MODULOS.map(([c]) => c).sort());
  });

  test('las lecciones tienen id único y los enlaces internos llevan a lecciones que existen', () => {
    for (const [clave, m] of MODULOS) {
      const ids = m.lecciones.map((l) => l.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const l of m.lecciones) {
        const { container } = con(TODO, <l.Contenido />);
        for (const a of container.querySelectorAll('a[href^="/admin/manual/"]')) {
          const [, , , cap, leccion] = a.getAttribute('href')!.split('/');
          expect(cap).toBe(clave);
          expect(ids).toContain(leccion);
        }
        cleanup();
      }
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
    expect(CAPITULOS.find((c) => c.clave === 'solicitudes')?.permiso).toBe('leads.ver');
    const sin = con([], <Manual params={[]} />);
    expect(sin.container.textContent).not.toContain('Finanzas con Alegra');
    expect(sin.container.querySelector('a[href="/admin/manual/solicitudes"]')).toBeNull();
    cleanup();
    const conPermiso = con(['leads.ver'], <Manual params={[]} />);
    expect(conPermiso.container.querySelector('a[href="/admin/manual/solicitudes"]')).not.toBeNull();
    expect(conPermiso.container.querySelector('a[href="/admin/manual/finanzas"]')).toBeNull();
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

  test('el botón a Proyectos de la lección de Solicitudes solo sale a quien ve proyectos', async () => {
    const sin = con(['leads.ver'], <Manual params={['solicitudes', 'proyecto']} />);
    await waitFor(() => expect(sin.container.querySelector('.leccion')).not.toBeNull());
    expect(sin.container.querySelector('a.btn[href="/admin/proyectos"]')).toBeNull();
    cleanup();
    const conP = con(['leads.ver', 'proyectos.ver'], <Manual params={['solicitudes', 'proyecto']} />);
    await waitFor(() => expect(conP.container.querySelector('a.btn[href="/admin/proyectos"]')).not.toBeNull());
  });

  test('el selector de estados explica cada estado de una solicitud', () => {
    const { container, getByRole } = render(<EstadosInteractivo />);
    expect(container.textContent).toContain('Llegó y nadie le ha respondido.');
    const perdido = getByRole('button', { name: 'Perdido' });
    fireEvent.click(perdido);
    expect(perdido.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Pide el motivo de pérdida.');
  });

  test('las casillas de visibilidad cambian lo que ve el cliente', () => {
    const { container, getByRole } = render(<VisibilidadInteractiva />);
    const portal = () => container.querySelector('.visibilidad-portal')!.textContent!;
    expect(portal()).toContain('Corte 1 del video');
    expect(portal()).not.toContain('Confirmamos el rodaje');
    fireEvent.click(getByRole('checkbox', { name: /Nota/ }));
    expect(portal()).toContain('Confirmamos el rodaje');
    fireEvent.click(getByRole('checkbox', { name: /Entregable/ }));
    expect(portal()).not.toContain('Corte 1 del video');
  });

  test('el selector de tipos dice dónde sale cada tipo y su regla', () => {
    const { container, getByRole } = render(<TiposInteractivo />);
    expect(container.textContent).toContain('En /blog/');
    const clientes = getByRole('button', { name: 'Clientes' });
    fireEvent.click(clientes);
    expect(clientes.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Solo marcas con autorización escrita.');
  });

  test('el selector de estados del contacto dice quién recibe campañas', () => {
    const { container, getByRole } = render(<EstadosContactoInteractivo />);
    expect(container.textContent).toContain('Confirmó desde su correo');
    const rebotado = getByRole('button', { name: 'Rebotado' });
    fireEvent.click(rebotado);
    expect(rebotado.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('El correo no existe');
  });

  test('el selector de roles dice qué puede y qué no cada rol', () => {
    const { container, getByRole } = render(<RolesInteractivo />);
    expect(container.textContent).toContain('El contenido del sitio');
    const lectura = getByRole('button', { name: 'Solo lectura' });
    fireEvent.click(lectura);
    expect(lectura.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Cambiar cualquier cosa.');
  });

  test('el capítulo de Equipo lo ve cualquiera y el botón a Auditoría solo quien la ve', async () => {
    const sin = con([], <Manual params={[]} />);
    expect(sin.container.querySelector('a[href="/admin/manual/equipo"]')).not.toBeNull();
    cleanup();
    const lector = con([], <Manual params={['equipo', 'auditoria']} />);
    await waitFor(() => expect(lector.container.querySelector('.leccion')).not.toBeNull());
    expect(lector.container.querySelector('a.btn[href="/admin/auditoria"]')).toBeNull();
    cleanup();
    const admin = con(['auditoria.ver'], <Manual params={['equipo', 'auditoria']} />);
    await waitFor(() => expect(admin.container.querySelector('a.btn[href="/admin/auditoria"]')).not.toBeNull());
  });

  test('el selector de Inicio por rol dice qué cifras trae cada uno', () => {
    const { container, getByRole } = render(<InicioPorRolInteractivo />);
    expect(container.textContent).toContain('Cartera vencida');
    const contenido = getByRole('button', { name: 'Contenido' });
    fireEvent.click(contenido);
    expect(contenido.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Tampoco tiene la pantalla Métricas.');
  });

  test('el capítulo de Inicio lo ve cualquiera y el botón a Métricas solo quien ve solicitudes', async () => {
    const sin = con([], <Manual params={[]} />);
    expect(sin.container.querySelector('a[href="/admin/manual/inicio"]')).not.toBeNull();
    cleanup();
    const editor = con(['marketing.ver'], <Manual params={['inicio', 'metricas']} />);
    await waitFor(() => expect(editor.container.querySelector('.leccion')).not.toBeNull());
    expect(editor.container.querySelector('a.btn[href="/admin/metricas"]')).toBeNull();
    cleanup();
    const comercial = con(['leads.ver'], <Manual params={['inicio', 'metricas']} />);
    await waitFor(() => expect(comercial.container.querySelector('a.btn[href="/admin/metricas"]')).not.toBeNull());
  });

  test('el selector de resultados del chat explica cada insignia', () => {
    const { container, getByRole } = render(<ResultadosInteractivo />);
    expect(container.textContent).toContain('dejó una solicitud');
    const guardia = getByRole('button', { name: 'Guardia' });
    fireEvent.click(guardia);
    expect(guardia.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('cifra de dinero');
  });

  test('el capítulo de Conversaciones solo lo ve quien ve las conversaciones', () => {
    expect(CAPITULOS.find((c) => c.clave === 'conversaciones')?.permiso).toBe('asesor.ver');
    const produccion = con(['leads.ver', 'proyectos.ver'], <Manual params={[]} />);
    expect(produccion.container.querySelector('a[href="/admin/manual/conversaciones"]')).toBeNull();
    cleanup();
    const comercial = con(['asesor.ver'], <Manual params={[]} />);
    expect(comercial.container.querySelector('a[href="/admin/manual/conversaciones"]')).not.toBeNull();
  });

  test('el selector de estados de un punto dice qué pide el formulario', () => {
    const { container, getByRole } = render(<EstadosPuntoInteractivo />);
    expect(container.textContent).toContain('El campo del motivo no aparece.');
    const rechazado = getByRole('button', { name: 'Rechazado' });
    fireEvent.click(rechazado);
    expect(rechazado.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Propón otra solución.');
  });

  test('el capítulo de Aprobaciones solo lo ve quien ve proyectos', () => {
    expect(CAPITULOS.find((c) => c.clave === 'aprobaciones')?.permiso).toBe('proyectos.ver');
    const editor = con(['contenido.ver', 'asesor.ver'], <Manual params={[]} />);
    expect(editor.container.querySelector('a[href="/admin/manual/aprobaciones"]')).toBeNull();
    cleanup();
    const produccion = con(['proyectos.ver'], <Manual params={[]} />);
    expect(produccion.container.querySelector('a[href="/admin/manual/aprobaciones"]')).not.toBeNull();
  });

  test('el selector de estados de una actividad dice qué ven los participantes', () => {
    const { container, getByRole } = render(<EstadosActividadInteractivo />);
    expect(container.textContent).toContain('entran con el código');
    const pausa = getByRole('button', { name: 'En pausa' });
    fireEvent.click(pausa);
    expect(pausa.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('Esta actividad está pausada por tu administrador.');
  });

  test('el capítulo de Misiones solo lo ve quien ve misiones', () => {
    expect(CAPITULOS.find((c) => c.clave === 'misiones')?.permiso).toBe('misiones.ver');
    const editor = con(['contenido.ver', 'asesor.ver'], <Manual params={[]} />);
    expect(editor.container.querySelector('a[href="/admin/manual/misiones"]')).toBeNull();
    cleanup();
    const lector = con(['misiones.ver'], <Manual params={[]} />);
    expect(lector.container.querySelector('a[href="/admin/manual/misiones"]')).not.toBeNull();
  });

  test('el selector de servicios dice qué deja de funcionar si falta cada uno', () => {
    const { container, getByRole } = render(<ServiciosInteractivo />);
    expect(container.textContent).toContain('enlaces para entrar al panel');
    const chat = getByRole('button', { name: 'Chat con IA' });
    fireEvent.click(chat);
    expect(chat.getAttribute('aria-pressed')).toBe('true');
    expect(container.textContent).toContain('ofrece solo WhatsApp');
  });

  test('el capítulo de Sistema solo lo ve quien ve el sistema', () => {
    expect(CAPITULOS.find((c) => c.clave === 'sistema')?.permiso).toBe('sistema.ver');
    const comercial = con(['leads.ver', 'asesor.ver', 'proyectos.ver'], <Manual params={[]} />);
    expect(comercial.container.querySelector('a[href="/admin/manual/sistema"]')).toBeNull();
    cleanup();
    const lector = con(['sistema.ver'], <Manual params={[]} />);
    expect(lector.container.querySelector('a[href="/admin/manual/sistema"]')).not.toBeNull();
  });

  test('Admin no ve el capítulo de Contenido y quien ve contenido sí', () => {
    expect(CAPITULOS.find((c) => c.clave === 'contenido')?.permiso).toBe('contenido.ver');
    const admin = con(['leads.ver', 'proyectos.ver', 'finanzas.ver'], <Manual params={[]} />);
    expect(admin.container.querySelector('a[href="/admin/manual/contenido"]')).toBeNull();
    cleanup();
    const editor = con(['contenido.ver'], <Manual params={[]} />);
    expect(editor.container.querySelector('a[href="/admin/manual/contenido"]')).not.toBeNull();
  });

  test('con movimiento reducido las escenas quedan en su estado final, sin animar ni botón de repetir', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
    for (const C of todas()) {
      const { container } = con(TODO, <C />);
      expect(container.querySelectorAll('.anima')).toHaveLength(0);
      expect(container.textContent).not.toContain('Ver de nuevo');
      for (const l of container.querySelectorAll('.escena-lienzo')) expect(l.getAttribute('aria-label')?.length).toBeGreaterThan(40);
      cleanup();
    }
  });

  test('los textos del manual no usan guiones largos ni semilargos', () => {
    let todo = MODULOS.flatMap(([, m]) => m.lecciones.map((l) => l.titulo + l.resumen)).join(' ') + CAPITULOS.map((c) => c.titulo + c.resumen).join(' ');
    for (const C of todas()) {
      const { container } = con(TODO, <C />);
      todo += container.textContent + [...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
      cleanup();
    }
    expect(GUIONES.test(todo)).toBe(false);
  });
});
