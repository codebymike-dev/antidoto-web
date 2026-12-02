// Suscripciones a los webhooks de Alegra, creadas desde el panel (Finanzas > Conexión). Alegra pide
// las credenciales de un administrador activo de la empresa y muestra el secreto de firma una sola
// vez, al crear (o al rotar con { rotateSigningSecret: true }): aquí se guarda en fin_suscripciones.
// Solo se usan los eventos de facturas de venta y de compra (los de contactos e ítems no mueven cifras).
// Límites de esta API de Alegra: 30 cambios por minuto, 100 pruebas de URL por día y, con más de 50
// respuestas 4xx en una hora, bloqueo de la empresa; por eso se consulta antes de crear.
import { eq, inArray } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finSuscripciones } from '../db/schema';
import type { Env } from '../env';
import { ahora } from '../util';
import { ErrorAlegra, pedirAlegra } from './alegra';

export const EVENTOS = ['new-invoice', 'edit-invoice', 'delete-invoice', 'new-bill', 'edit-bill', 'delete-bill'] as const;
export type EventoWebhook = (typeof EVENTOS)[number];

export const RUTA_WEBHOOK = '/v1/alegra/webhook';

interface SuscripcionAlegra {
  id: string;
  event: string;
  url: string;
  status: 'ACTIVE' | 'SUSPENDED' | string;
  signed?: boolean;
  suspendedAt?: string;
  deleteAfter?: string;
}

/**
 * URL que se registra en Alegra: sin http(s):// (así la pide), dominio público y HTTPS en el puerto
 * 443. null si la API corre en local o en una dirección que Alegra no aceptaría.
 */
export function urlWebhook(appUrl: string): string | null {
  let u: URL;
  try {
    u = new URL(appUrl);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.port || /^(localhost|127\.|0\.0\.0\.0|\[)/.test(u.hostname) || /^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)) return null;
  return `${u.hostname}${RUTA_WEBHOOK}`;
}

const normalizarUrl = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/+$/, '').toLowerCase();

export interface EstadoSuscripcion {
  evento: EventoWebhook;
  id: string | null;
  estado: 'activa' | 'suspendida' | 'sin_secreto' | 'falta';
  borraDespues: string | null;
}

/** Las suscripciones de la empresa en Alegra que apuntan a nuestra URL, cruzadas con los secretos guardados. */
export async function estadoSuscripciones(env: Env, db: Db, appUrl: string): Promise<{ url: string | null; suscripciones: EstadoSuscripcion[]; otras: number }> {
  const url = urlWebhook(appUrl);
  const [r, locales] = await Promise.all([pedirAlegra<{ subscriptions?: SuscripcionAlegra[] }>(env, '/webhooks/subscriptions'), db.select().from(finSuscripciones)]);
  const todas = Array.isArray(r?.subscriptions) ? r.subscriptions : [];
  const nuestras = url ? todas.filter((s) => normalizarUrl(s.url) === normalizarUrl(url)) : [];
  const conSecreto = new Set(locales.map((l) => l.id));
  return {
    url,
    otras: todas.length - nuestras.length,
    suscripciones: EVENTOS.map((evento) => {
      const s = nuestras.find((x) => x.event === evento);
      if (!s) return { evento, id: null, estado: 'falta', borraDespues: null };
      if (!conSecreto.has(s.id)) return { evento, id: s.id, estado: 'sin_secreto', borraDespues: s.deleteAfter ?? null };
      return { evento, id: s.id, estado: s.status === 'SUSPENDED' ? 'suspendida' : 'activa', borraDespues: s.deleteAfter ?? null };
    }),
  };
}

async function guardarSecreto(db: Db, id: string, evento: string, secreto: string, autor: string): Promise<void> {
  const v = { id, evento, secreto, creado: ahora(), autor };
  await db.insert(finSuscripciones).values(v).onConflictDoUpdate({ target: finSuscripciones.id, set: { secreto, evento, autor, creado: v.creado } });
}

/**
 * Deja las seis suscripciones activas y con su secreto guardado: crea las que faltan, genera un
 * secreto nuevo para las que existen sin el nuestro y reactiva las suspendidas (PUT con la URL).
 */
export async function activarSuscripciones(env: Env, db: Db, appUrl: string, autor: string): Promise<{ url: string | null; suscripciones: EstadoSuscripcion[]; otras: number }> {
  const actual = await estadoSuscripciones(env, db, appUrl);
  if (!actual.url) return actual;
  for (const s of actual.suscripciones) {
    if (s.estado === 'falta') {
      const r = await pedirAlegra<{ subscription?: SuscripcionAlegra; signingSecret?: string }>(env, '/webhooks/subscriptions', {}, { metodo: 'POST', cuerpo: { event: s.evento, url: actual.url } });
      if (r?.subscription?.id && r.signingSecret) await guardarSecreto(db, r.subscription.id, s.evento, r.signingSecret, autor);
    } else if (s.estado === 'sin_secreto' && s.id) {
      const r = await pedirAlegra<{ signingSecret?: string }>(env, `/webhooks/subscriptions/${encodeURIComponent(s.id)}`, {}, { metodo: 'PUT', cuerpo: { rotateSigningSecret: true } });
      if (r?.signingSecret) await guardarSecreto(db, s.id, s.evento, r.signingSecret, autor);
    } else if (s.estado === 'suspendida' && s.id) {
      await pedirAlegra(env, `/webhooks/subscriptions/${encodeURIComponent(s.id)}`, {}, { metodo: 'PUT', cuerpo: { url: actual.url } });
    }
  }
  return estadoSuscripciones(env, db, appUrl);
}

/** Quita de Alegra nuestras suscripciones y borra sus secretos. */
export async function quitarSuscripciones(env: Env, db: Db, appUrl: string): Promise<{ url: string | null; suscripciones: EstadoSuscripcion[]; otras: number }> {
  const actual = await estadoSuscripciones(env, db, appUrl);
  const ids = actual.suscripciones.map((s) => s.id).filter((x): x is string => !!x);
  for (const id of ids) {
    try {
      await pedirAlegra(env, `/webhooks/subscriptions/${encodeURIComponent(id)}`, {}, { metodo: 'DELETE' });
    } catch (e) {
      // Ya no existía: igual se borra el secreto.
      if (!(e instanceof ErrorAlegra) || e.motivo !== 'no_existe') throw e;
    }
  }
  if (ids.length) await db.delete(finSuscripciones).where(inArray(finSuscripciones.id, ids));
  return estadoSuscripciones(env, db, appUrl);
}

export async function haySuscripciones(db: Db): Promise<boolean> {
  const [f] = await db.select({ id: finSuscripciones.id }).from(finSuscripciones).limit(1);
  return !!f;
}

export async function borrarSecreto(db: Db, id: string): Promise<void> {
  await db.delete(finSuscripciones).where(eq(finSuscripciones.id, id));
}
