// Textos de la pantalla Sistema: la última revisión de pendientes (src/pendientes.ts), el estado de
// la última publicación del sitio (src/publicacion.ts) y el entorno, en frases y no en las claves
// internas de la API. Módulo puro, con pruebas.
import { cuenta } from './formato';

type Frase = (n: number) => string;

/** Cada clave del resumen de la revisión: qué hizo (si hizo algo) y qué parte falló (si vale -1). */
const REVISION: Record<string, { hizo: Frase; parte: string }> = {
  programadas: { hizo: (n) => (n === 1 ? '1 campaña programada empezó a salir' : `${n} campañas programadas empezaron a salir`), parte: 'Arrancar las campañas programadas' },
  abDecididas: { hizo: (n) => (n === 1 ? '1 prueba A/B eligió su asunto ganador' : `${n} pruebas A/B eligieron su asunto ganador`), parte: 'Decidir las pruebas A/B' },
  enviados: { hizo: (n) => `${cuenta(n, 'correo de campaña enviado', 'correos de campañas enviados')}`, parte: 'Enviar los correos de las campañas' },
  fallidos: { hizo: (n) => `${cuenta(n, 'correo de campaña no salió', 'correos de campañas no salieron')}`, parte: 'Enviar los correos de las campañas' },
  invitaciones: { hizo: (n) => `${cuenta(n, 'invitación enviada', 'invitaciones enviadas')} a la lista de novedades`, parte: 'Enviar las invitaciones' },
  publicaciones: { hizo: (n) => `${cuenta(n, 'publicación del sitio reintentada', 'publicaciones del sitio reintentadas')}`, parte: 'Reintentar las publicaciones del sitio' },
  leadsAvisados: { hizo: (n) => `${cuenta(n, 'aviso', 'avisos')} de solicitudes sin respuesta`, parte: 'Avisar las solicitudes sin respuesta' },
  recordatorios: { hizo: (n) => `${cuenta(n, 'recordatorio', 'recordatorios')} para confirmar la suscripción`, parte: 'Enviar los recordatorios de confirmación' },
  conversacionesBorradas: { hizo: (n) => `${cuenta(n, 'conversación vencida borrada', 'conversaciones vencidas borradas')}`, parte: 'Borrar las conversaciones vencidas' },
};

export interface LecturaRevision {
  /** Lo que hizo, en frases. Vacío si no había nada pendiente. */
  hechos: string[];
  /** Las partes que fallaron (sin repetir). */
  fallos: string[];
}

/** Pasa el resumen de la revisión a frases. Una clave desconocida sale con su nombre y su número. */
export function leerRevision(resumen: Record<string, number>): LecturaRevision {
  const hechos: string[] = [];
  const fallos = new Set<string>();
  for (const [clave, n] of Object.entries(resumen)) {
    const t = REVISION[clave];
    if (n < 0) fallos.add(t?.parte ?? clave);
    else if (n > 0) hechos.push(t ? t.hizo(n) : `${clave}: ${n}`);
  }
  return { hechos, fallos: [...fallos] };
}

export type EstadoPublicacion = 'pendiente' | 'disparada' | 'fallida' | 'sin_configurar';

export const ESTADO_PUBLICACION: Record<EstadoPublicacion, { texto: string; tono: string; ayuda: string }> = {
  pendiente: { texto: 'Por enviar a GitHub', tono: 'info', ayuda: 'El pedido está en cola. Se envía en la siguiente revisión, en pocos minutos.' },
  disparada: { texto: 'Enviada a GitHub', tono: 'exito', ayuda: 'GitHub empezó a construir el sitio. Sale unos minutos después; Ver en GitHub dice si terminó bien.' },
  fallida: { texto: 'Falló', tono: 'peligro', ayuda: 'GitHub no recibió el pedido después de 3 intentos. Avísale al equipo técnico con el error.' },
  sin_configurar: { texto: 'Sin configurar', tono: 'alerta', ayuda: 'Falta la configuración para publicar desde el panel. Avísale al equipo técnico.' },
};

/** El estado de una publicación; uno desconocido sale con su nombre, sin romper la pantalla. */
export const estadoPublicacion = (estado: string) => ESTADO_PUBLICACION[estado as EstadoPublicacion] ?? { texto: estado, tono: 'apagado', ayuda: '' };

export const nombreEntorno = (entorno: string): string => (entorno === 'produccion' ? 'Producción' : entorno === 'local' ? 'Local, una copia de pruebas' : entorno);
