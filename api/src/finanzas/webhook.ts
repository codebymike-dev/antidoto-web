// POST /v1/alegra/webhook: avisos de Alegra cuando se crea, edita o borra una factura de venta o de
// proveedor (developer.alegra.com/reference/descripción-general). El cuerpo del aviso no se usa como
// dato: solo dice qué documento volver a leer de la API (así un aviso falso, aunque pasara la firma,
// no puede meter cifras inventadas). Reglas de Alegra que se cumplen aquí:
// - responder 2xx en menos de 10 s (lo demás se hace después, en diferido);
// - la prueba de URL al crear la suscripción es un POST con cuerpo {} firmado con un secreto que
//   todavía no conocemos: se responde 200 sin verificar ni procesar nada;
// - firma: HMAC-SHA256 con el secreto completo (incluido "whsec_") sobre "<timestamp>.<cuerpo crudo>",
//   en hexadecimal, contra cualquiera de las entradas v1= (dos durante una rotación); se rechaza si el
//   timestamp se aleja más de 5 minutos;
// - un evento puede llegar más de una vez: se deduplica por X-Alegra-Webhook-Id.
import { sql } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finEventos, finSuscripciones } from '../db/schema';
import type { Env } from '../env';
import { ahora, json, uuid } from '../util';
import { txt } from './normalizar';
import { sincronizar } from './sincronizar';

const MAX_BYTES = 512 * 1024;
export const TOLERANCIA_S = 300;

const hex = (buf: ArrayBuffer): string => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Comparación en tiempo constante de dos textos de igual largo. */
function iguales(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function firmar(secreto: string, timestamp: string, cuerpo: string): Promise<string> {
  const clave = await crypto.subtle.importKey('raw', new TextEncoder().encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', clave, new TextEncoder().encode(`${timestamp}.${cuerpo}`)));
}

/** ¿La firma corresponde a alguno de los secretos? `ahoraS` en segundos Unix. */
export async function firmaValida(cuerpo: string, timestamp: string | null, firma: string | null, secretos: string[], ahoraS = Math.floor(ahora() / 1000)): Promise<boolean> {
  if (!timestamp || !firma || !/^\d{9,11}$/.test(timestamp) || Math.abs(ahoraS - Number(timestamp)) > TOLERANCIA_S) return false;
  const recibidas = firma
    .split(',')
    .map((x) => x.trim().split('='))
    .filter(([esquema, valor]) => esquema === 'v1' && !!valor && /^[0-9a-f]{64}$/i.test(valor))
    .map(([, valor]) => valor!.toLowerCase());
  if (!recibidas.length) return false;
  for (const s of secretos) {
    const esperada = await firmar(s, timestamp, cuerpo);
    if (recibidas.some((r) => iguales(r, esperada))) return true;
  }
  return false;
}

/** Evento de Alegra a lo que hay que hacer en la copia local; null si no nos interesa. */
export function interpretar(d: Record<string, unknown>): { recurso: 'factura' | 'compra'; id: string; borrado: boolean } | null {
  const m = String(d.subject ?? '').match(/^(new|edit|delete)-(invoice|bill)$/);
  if (!m) return null;
  const entidad = m[2] as 'invoice' | 'bill';
  const mensaje = d.message && typeof d.message === 'object' ? (d.message as Record<string, unknown>) : {};
  const doc = mensaje[entidad] && typeof mensaje[entidad] === 'object' ? (mensaje[entidad] as Record<string, unknown>) : {};
  const id = txt(doc.id, 64);
  return id ? { recurso: entidad === 'invoice' ? 'factura' : 'compra', id, borrado: m[1] === 'delete' } : null;
}

export async function webhookAlegra(req: Request, env: Env, db: Db, diferir: (p: Promise<unknown>) => void): Promise<Response> {
  const largo = Number(req.headers.get('content-length') ?? 0);
  if (largo > MAX_BYTES) return json({ ok: false }, 413);
  const crudo = await req.text();
  if (crudo.length > MAX_BYTES) return json({ ok: false }, 413);
  let d: unknown;
  try {
    d = JSON.parse(crudo);
  } catch {
    return json({ ok: false }, 400);
  }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return json({ ok: false }, 400);
  const datos = d as Record<string, unknown>;
  // Prueba de URL de Alegra (cuerpo {} o sin evento): 200 y nada más.
  if (!('subject' in datos)) return json({ ok: true });

  const secretos = (await db.select({ s: finSuscripciones.secreto }).from(finSuscripciones)).map((x) => x.s);
  const valida = secretos.length > 0 && (await firmaValida(crudo, req.headers.get('x-alegra-timestamp'), req.headers.get('x-alegra-signature'), secretos));
  if (!valida) return json({ ok: false }, 401);

  const evento = interpretar(datos);
  if (!evento) return json({ ok: true });
  const id = txt(req.headers.get('x-alegra-webhook-id'), 100) ?? uuid();
  const [nuevo] = await db
    .insert(finEventos)
    .values({ id, recurso: evento.recurso, recursoId: evento.id, borrado: evento.borrado, recibido: ahora() })
    .onConflictDoNothing()
    .returning({ id: finEventos.id });
  // Solo el primero de los reintentos dispara la lectura; si el candado está tomado, lo recoge la próxima corrida.
  if (nuevo) diferir(sincronizar(env, db, { peticiones: 6, ms: 8000 }, { soloEventos: true }).catch((e) => console.error('[finanzas] aviso', e)));
  return json({ ok: true });
}

/** Avisos recibidos y sin procesar (para el panel). */
export async function eventosPendientes(db: Db): Promise<number> {
  const [r] = await db.select({ n: sql<number>`count(*)` }).from(finEventos).where(sql`${finEventos.procesado} is null`);
  return r?.n ?? 0;
}
