// Facturas en el portal de clientes (K-32): cada cliente ve las facturas de venta emitidas a su NIT
// (el de su organización en el panel), con su saldo, y descarga el PDF. Solo si Alegra está
// configurada y el equipo encendió el ajuste en Finanzas > Conexión. Nunca muestra borradores ni
// anuladas, ni datos de otros clientes (se filtra por NIT en la consulta y otra vez al pedir el PDF).
import { and, desc, eq, notInArray } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finFacturas, organizaciones } from '../db/schema';
import type { Env } from '../env';
import { json } from '../util';
import { alegraConfigurada, ErrorAlegra, pedirAlegra } from './alegra';
import { hoy } from './calculos';
import { leerKv } from './kv';
import { normalizarNit } from './normalizar';

export const AJUSTE_PORTAL = 'ajuste:portal_facturas';

export async function portalFacturasActivo(env: Env, db: Db): Promise<boolean> {
  return alegraConfigurada(env) && (await leerKv(db, AJUSTE_PORTAL)) === '1';
}

async function nitDe(db: Db, organizacionId: string): Promise<string | null> {
  const [o] = await db.select({ nit: organizaciones.nit }).from(organizaciones).where(eq(organizaciones.id, organizacionId));
  return normalizarNit(o?.nit);
}

const visibles = (nit: string) => and(eq(finFacturas.clienteNit, nit), notInArray(finFacturas.estado, ['draft', 'void']));

export async function facturasCliente(env: Env, db: Db, organizacionId: string): Promise<Response> {
  if (!(await portalFacturasActivo(env, db))) return json({ activo: false, facturas: [] });
  const nit = await nitDe(db, organizacionId);
  if (!nit) return json({ activo: true, facturas: [] });
  const d = hoy();
  const filas = await db.select().from(finFacturas).where(visibles(nit)).orderBy(desc(finFacturas.fecha)).limit(100);
  return json({
    activo: true,
    facturas: filas.map((f) => ({
      id: f.id,
      numero: f.numero,
      fecha: f.fecha,
      vence: f.vence,
      total: f.total,
      saldo: f.estado === 'open' ? f.saldo : 0,
      moneda: f.moneda,
      estado: f.estado === 'closed' || f.saldo <= 0.5 ? 'pagada' : f.vence && f.vence < d ? 'vencida' : 'pendiente',
    })),
  });
}

/** URL del PDF que da Alegra con fields=pdf (texto, o un objeto con url según la versión). */
export function urlPdf(doc: unknown): string | null {
  const d = (doc && typeof doc === 'object' ? doc : {}) as Record<string, unknown>;
  for (const v of [d.pdf, d.pdfUrl, d.pdf_url]) {
    const u = typeof v === 'string' ? v : v && typeof v === 'object' ? (v as { url?: unknown }).url : null;
    if (typeof u === 'string' && /^https:\/\//.test(u)) return u;
  }
  return null;
}

/** Redirige al PDF de una factura del cliente. 404 si no es suya, no se ve en el portal o Alegra no lo da. */
export async function pdfFactura(env: Env, db: Db, organizacionId: string, facturaId: string): Promise<Response> {
  if (!(await portalFacturasActivo(env, db))) return json({ error: 'no existe' }, 404);
  const nit = await nitDe(db, organizacionId);
  if (!nit) return json({ error: 'no existe' }, 404);
  const [f] = await db.select({ id: finFacturas.id }).from(finFacturas).where(and(eq(finFacturas.id, facturaId), visibles(nit)));
  if (!f) return json({ error: 'no existe' }, 404);
  try {
    const doc = await pedirAlegra(env, `/invoices/${encodeURIComponent(f.id)}`, { fields: 'pdf' });
    // Segunda comprobación con lo que dice Alegra ahora (por si cambió el cliente de la factura).
    const cliente = (doc as { client?: { identification?: unknown; identificationObject?: { number?: unknown } } })?.client;
    if (normalizarNit(cliente?.identificationObject?.number ?? cliente?.identification) !== nit) return json({ error: 'no existe' }, 404);
    const url = urlPdf(doc);
    if (!url) return json({ error: 'pdf' }, 502);
    return new Response(null, { status: 302, headers: { location: url, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
  } catch (e) {
    if (e instanceof ErrorAlegra) return json({ error: 'alegra' }, e.motivo === 'no_existe' ? 404 : 502);
    throw e;
  }
}
