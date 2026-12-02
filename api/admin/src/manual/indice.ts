// Capítulos del manual del panel. Cada capítulo explica un módulo y solo lo ve quien tiene el
// permiso de ese módulo. El contenido se carga aparte, al abrir el capítulo.
import type { ComponentType } from 'preact';
import type { Permiso } from '@api/permisos';

export interface Apartado {
  id: string;
  titulo: string;
}

export interface ModuloCapitulo {
  apartados: Apartado[];
  default: ComponentType;
}

export interface Capitulo {
  clave: string;
  titulo: string;
  resumen: string;
  icono: string;
  permiso?: Permiso;
  /** Pantalla del panel que explica, con el texto del botón que lleva a ella. */
  pantalla: { href: string; texto: string };
  cargar: () => Promise<ModuloCapitulo>;
}

export const CAPITULOS: Capitulo[] = [
  {
    clave: 'finanzas',
    titulo: 'Finanzas con Alegra',
    resumen: 'Ventas, gastos, caja, cartera, cuentas por pagar y estados financieros con los datos de Alegra, de solo lectura.',
    icono: 'finanzas',
    permiso: 'finanzas.ver',
    pantalla: { href: '/admin/finanzas', texto: 'Ir a Finanzas' },
    cargar: () => import('./capitulos/Finanzas'),
  },
];
