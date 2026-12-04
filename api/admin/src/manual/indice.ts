// Capítulos del manual del panel. Cada capítulo explica un módulo y solo lo ve quien tiene el
// permiso de ese módulo. El contenido se carga aparte, al abrir el capítulo, y va por lecciones
// cortas (/admin/manual/<capitulo>/<leccion>), no en una sola página larga.
import type { ComponentType } from 'preact';
import type { Permiso } from '@api/permisos';

/** Una lección: una pantalla corta del capítulo, con su escena y lo esencial. */
export interface Leccion {
  id: string;
  titulo: string;
  /** Una frase: qué se aprende. Va en la tarjeta de la portada y bajo el título. */
  resumen: string;
  icono: string;
  /** Pantalla del panel que explica, si hay una, con el permiso para entrar a ella. */
  pantalla?: { href: string; texto: string; permiso?: Permiso };
  Contenido: ComponentType;
}

export interface ModuloCapitulo {
  /** Lo que va arriba en la portada del capítulo: el módulo en un vistazo. */
  Portada: ComponentType;
  lecciones: Leccion[];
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
    clave: 'inicio',
    titulo: 'Inicio y Métricas',
    resumen: 'Lo que pide atención hoy según tu rol, el buscador del panel y las cifras de solicitudes, clics del sitio y lista de novedades.',
    icono: 'inicio',
    pantalla: { href: '/admin/', texto: 'Ir a Inicio' },
    cargar: () => import('./capitulos/Inicio'),
  },
  {
    clave: 'solicitudes',
    titulo: 'Solicitudes',
    resumen: 'Lo que llega del cotizador del sitio: responder, llevar cada solicitud por el embudo y pasarla a proyecto.',
    icono: 'bandeja',
    permiso: 'leads.ver',
    pantalla: { href: '/admin/solicitudes', texto: 'Ir a Solicitudes' },
    cargar: () => import('./capitulos/Solicitudes'),
  },
  {
    clave: 'conversaciones',
    titulo: 'Conversaciones del chat',
    resumen: 'Lo que la gente le pregunta al asistente con IA del sitio: cómo terminó cada conversación, qué se guarda y cuánto cuesta el chat.',
    icono: 'chat',
    permiso: 'asesor.ver',
    pantalla: { href: '/admin/conversaciones', texto: 'Ir a Conversaciones' },
    cargar: () => import('./capitulos/Conversaciones'),
  },
  {
    clave: 'proyectos',
    titulo: 'Proyectos, organizaciones y portal',
    resumen: 'El trabajo con cada cliente después de la venta, la ficha de cada empresa y el portal donde el cliente revisa y aprueba.',
    icono: 'proyectos',
    permiso: 'proyectos.ver',
    pantalla: { href: '/admin/proyectos', texto: 'Ir a Proyectos' },
    cargar: () => import('./capitulos/Proyectos'),
  },
  {
    clave: 'aprobaciones',
    titulo: 'Aprobaciones',
    resumen: 'Lo que responden los clientes en el formulario de aprobación del sitio: los tres estados de cada punto, los envíos y las correcciones.',
    icono: 'aprobacion',
    permiso: 'proyectos.ver',
    pantalla: { href: '/admin/aprobaciones', texto: 'Ir a Aprobaciones' },
    cargar: () => import('./capitulos/Aprobaciones'),
  },
  {
    clave: 'contenido',
    titulo: 'Contenido del sitio',
    resumen: 'Blog, portafolio, vacantes, preguntas frecuentes, clientes y juegos: escribirlos en tres idiomas, publicarlos y publicar el sitio.',
    icono: 'contenido',
    permiso: 'contenido.ver',
    pantalla: { href: '/admin/contenido', texto: 'Ir a Contenido' },
    cargar: () => import('./capitulos/Contenido'),
  },
  {
    clave: 'misiones',
    titulo: 'Misiones',
    resumen: 'El resumen de la plataforma de actividades, cómo entrar a ella sin otra contraseña y cómo enlazar cada organización con su empresa.',
    icono: 'misiones',
    permiso: 'misiones.ver',
    pantalla: { href: '/admin/misiones', texto: 'Ir a Misiones' },
    cargar: () => import('./capitulos/Misiones'),
  },
  {
    clave: 'campanas',
    titulo: 'Campañas y Contactos',
    resumen: 'La lista de novedades: quién está suscrito, cómo se escribe, prueba y envía una campaña, y qué pasó con cada correo.',
    icono: 'correo',
    permiso: 'marketing.ver',
    pantalla: { href: '/admin/campanas', texto: 'Ir a Campañas' },
    cargar: () => import('./capitulos/Campanas'),
  },
  {
    clave: 'equipo',
    titulo: 'Equipo, cuenta, ajustes y auditoría',
    resumen: 'Cómo se entra al panel, qué puede cada rol, cómo se agrega o se quita a alguien, los ajustes sin desplegar y el registro de cambios.',
    icono: 'equipo',
    pantalla: { href: '/admin/equipo', texto: 'Ir a Equipo' },
    cargar: () => import('./capitulos/Equipo'),
  },
  {
    clave: 'finanzas',
    titulo: 'Finanzas con Alegra',
    resumen: 'Ventas, gastos, caja, cartera, cuentas por pagar y estados financieros con los datos de Alegra, de solo lectura.',
    icono: 'finanzas',
    permiso: 'finanzas.ver',
    pantalla: { href: '/admin/finanzas', texto: 'Ir a Finanzas' },
    cargar: () => import('./capitulos/Finanzas'),
  },
  {
    clave: 'sistema',
    titulo: 'Sistema',
    resumen: 'Qué servicios están configurados, el trabajo pendiente que corre al usar el panel y cómo va la última publicación del sitio.',
    icono: 'sistema',
    permiso: 'sistema.ver',
    pantalla: { href: '/admin/sistema', texto: 'Ir a Sistema' },
    cargar: () => import('./capitulos/Sistema'),
  },
];
