// Sincronización de la copia local con Alegra. Sin tareas programadas: corre cuando alguien usa el
// panel (src/pendientes.ts, cada 10 minutos como mucho), con el botón "Sincronizar ahora" y, para lo
// urgente, con los avisos de los webhooks.
//
// Cómo: cada recurso se recorre completo, página por página (30 registros), ordenado de forma
// estable, y el cursor queda guardado entre corridas; así una empresa con miles de documentos se
// copia en varias corridas sin pasarse del límite de 150 peticiones por minuto. Cada documento se
// marca con la pasada en que se vio. Al terminar una pasada se borran los que no aparecieron ni en
// esa ni en la anterior: un documento borrado en Alegra desaparece, y uno que se saltó porque la
// lista se movió a mitad de camino no se borra por error. Una pasada completa también recoge los
// pagos nuevos y los saldos que cambian, que no tienen webhook.
import { and, eq, inArray, isNull, lt, notInArray, sql, asc } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finCompras, finCuentas, finEventos, finFacturas, finGastos, finLineas, finNotas, finPagos, finSincronizacion } from '../db/schema';
import type { Env } from '../env';
import { ahora, uuid, MINUTO } from '../util';
import { alegraConfigurada, cupo, ErrorAlegra, pagina, pedirAlegra, POR_PAGINA, type Parametros } from './alegra';
import { leerKvJson, ponerKv, soltarCandado, tomarCandado } from './kv';
import * as N from './normalizar';

export type ClaveRecurso = 'facturas' | 'compras' | 'pagos_in' | 'pagos_out' | 'notas';

/**
 * Recursos y su orden estable. /bills no ordena por id (solo fecha, nombre o vencimiento): se ordena
 * por fecha y el borrado en dos pasadas cubre los corrimientos. type=all trae también los documentos
 * soporte. Los egresos piden sus cuentas contables y facturas pagadas (fields).
 */
export const RECURSOS: Record<ClaveRecurso, { ruta: string; params: Parametros; nombre: string }> = {
  facturas: { ruta: '/invoices', params: { order_field: 'id', order_direction: 'ASC' }, nombre: 'Facturas de venta' },
  compras: { ruta: '/bills', params: { type: 'all', order_field: 'date', order_direction: 'ASC' }, nombre: 'Facturas de proveedor' },
  pagos_in: { ruta: '/payments', params: { type: 'in', order_field: 'id', order_direction: 'ASC' }, nombre: 'Pagos recibidos' },
  pagos_out: { ruta: '/payments', params: { type: 'out', order_field: 'id', order_direction: 'ASC', fields: 'categories,bills' }, nombre: 'Egresos' },
  notas: { ruta: '/credit-notes', params: {}, nombre: 'Notas crédito' },
};
export const CLAVES_RECURSO = Object.keys(RECURSOS) as ClaveRecurso[];

const CANDADO = 'candado:sincronizacion';
/** Cada cuánto corre sola al usar el panel. */
export const CADA_MS = 10 * MINUTO;
/** Peticiones que se dejan libres del minuto de Alegra (para el panel y los reportes). */
const RESERVA_CUPO = 10;

export interface Presupuesto {
  peticiones: number;
  ms: number;
}
/** Al usar el panel (en segundo plano) y con el botón. */
export const PRESUPUESTO_FONDO: Presupuesto = { peticiones: 25, ms: 20_000 };
export const PRESUPUESTO_BOTON: Presupuesto = { peticiones: 110, ms: 45_000 };

export interface EstadoRecurso {
  recurso: ClaveRecurso;
  nombre: string;
  cursor: number;
  total: number | null;
  pasada: number;
  pasadaCompleta: number | null;
  error: string | null;
}

export interface ResultadoSincronizacion {
  ocupada?: true;
  peticiones: number;
  eventos: number;
  /** Ya hay al menos una pasada completa de cada recurso (los números del tablero están completos). */
  completa: boolean;
  error: { motivo: string; detalle: string | null } | null;
  recursos: EstadoRecurso[];
}

interface Corrida {
  env: Env;
  db: Db;
  moneda: string;
  t0: number;
  presupuesto: Presupuesto;
  peticiones: number;
}

const queda = (c: Corrida): boolean =>
  c.peticiones < c.presupuesto.peticiones && Date.now() - c.t0 < c.presupuesto.ms && (cupo.quedan === null || cupo.quedan > RESERVA_CUPO);

async function pedir<T>(c: Corrida, ruta: string, params: Parametros = {}): Promise<T> {
  c.peticiones++;
  return pedirAlegra<T>(c.env, ruta, params);
}

/** Moneda de la empresa (de GET /company, guardada al probar la conexión). COP si aún no se sabe. */
async function monedaEmpresa(db: Db): Promise<string> {
  return (await leerKvJson<N.Empresa>(db, 'empresa'))?.moneda ?? 'COP';
}

type Lote = Parameters<Db['batch']>[0];
const correrLote = async (db: Db, sentencias: unknown[]): Promise<void> => {
  if (sentencias.length) await db.batch(sentencias as unknown as Lote);
};

// Guardado ---------------------------------------------------------------------------

async function guardarFacturas(db: Db, docs: unknown[], moneda: string, pasada: number, t: number): Promise<string[]> {
  const filas = docs.map((d) => N.factura(d, moneda)).filter((x) => !!x);
  if (!filas.length) return [];
  const ids = filas.map((f) => f.fila.id);
  const s: unknown[] = [db.delete(finLineas).where(inArray(finLineas.facturaId, ids))];
  for (const { fila, lineas } of filas) {
    const v = { ...fila, pasada, actualizado: t };
    s.push(db.insert(finFacturas).values(v).onConflictDoUpdate({ target: finFacturas.id, set: v }));
    if (lineas.length) s.push(db.insert(finLineas).values(lineas.map((l) => ({ ...l, facturaId: fila.id }))));
  }
  await correrLote(db, s);
  return ids;
}

async function guardarCompras(db: Db, docs: unknown[], moneda: string, pasada: number, t: number): Promise<string[]> {
  const filas = docs.map((d) => N.compra(d, moneda)).filter((x) => !!x);
  if (!filas.length) return [];
  const ids = filas.map((f) => f.fila.id);
  const s: unknown[] = [db.delete(finGastos).where(and(eq(finGastos.origen, 'compra'), inArray(finGastos.origenId, ids)))];
  for (const { fila, gastos } of filas) {
    const v = { ...fila, pasada, actualizado: t };
    s.push(db.insert(finCompras).values(v).onConflictDoUpdate({ target: finCompras.id, set: v }));
    // Una compra anulada no cuenta como gasto.
    if (gastos.length && fila.estado !== 'void') s.push(db.insert(finGastos).values(gastos.map((g) => ({ ...g, origen: 'compra' as const, origenId: fila.id }))));
  }
  await correrLote(db, s);
  return ids;
}

async function guardarPagos(db: Db, docs: unknown[], tipo: 'in' | 'out', moneda: string, pasada: number, t: number): Promise<string[]> {
  const filas = docs.map((d) => N.pago(d, tipo, moneda)).filter((x) => !!x);
  if (!filas.length) return [];
  const ids = filas.map((f) => f.fila.id);
  const s: unknown[] = [db.delete(finGastos).where(and(eq(finGastos.origen, 'pago'), inArray(finGastos.origenId, ids)))];
  for (const { fila, gastos } of filas) {
    const v = { ...fila, documentos: JSON.stringify(fila.documentos), pasada, actualizado: t };
    s.push(db.insert(finPagos).values(v).onConflictDoUpdate({ target: finPagos.id, set: v }));
    if (gastos.length && fila.estado !== 'void') s.push(db.insert(finGastos).values(gastos.map((g) => ({ ...g, origen: 'pago' as const, origenId: fila.id }))));
  }
  await correrLote(db, s);
  return ids;
}

async function guardarNotas(db: Db, docs: unknown[], moneda: string, pasada: number, t: number): Promise<string[]> {
  const filas = docs.map((d) => N.nota(d, moneda)).filter((x) => !!x);
  await correrLote(
    db,
    filas.map((f) => {
      const v = { ...f, pasada, actualizado: t };
      return db.insert(finNotas).values(v).onConflictDoUpdate({ target: finNotas.id, set: v });
    }),
  );
  return filas.map((f) => f.id);
}

function guardar(db: Db, recurso: ClaveRecurso, docs: unknown[], moneda: string, pasada: number, t: number): Promise<string[]> {
  if (recurso === 'facturas') return guardarFacturas(db, docs, moneda, pasada, t);
  if (recurso === 'compras') return guardarCompras(db, docs, moneda, pasada, t);
  if (recurso === 'notas') return guardarNotas(db, docs, moneda, pasada, t);
  return guardarPagos(db, docs, recurso === 'pagos_in' ? 'in' : 'out', moneda, pasada, t);
}

/** Al cerrar una pasada: borra lo que no se vio ni en esta ni en la anterior, y lo que quedó colgando. */
async function cerrarPasada(db: Db, recurso: ClaveRecurso, pasada: number): Promise<void> {
  const viejo = pasada - 1;
  const s: unknown[] = [];
  if (recurso === 'facturas') {
    s.push(db.delete(finFacturas).where(lt(finFacturas.pasada, viejo)));
    s.push(db.delete(finLineas).where(sql`${finLineas.facturaId} not in (select id from fin_facturas)`));
  } else if (recurso === 'compras') {
    s.push(db.delete(finCompras).where(lt(finCompras.pasada, viejo)));
    s.push(db.delete(finGastos).where(and(eq(finGastos.origen, 'compra'), sql`${finGastos.origenId} not in (select id from fin_compras)`)));
  } else if (recurso === 'notas') {
    s.push(db.delete(finNotas).where(lt(finNotas.pasada, viejo)));
  } else {
    s.push(db.delete(finPagos).where(and(eq(finPagos.tipo, recurso === 'pagos_in' ? 'in' : 'out'), lt(finPagos.pasada, viejo))));
    s.push(db.delete(finGastos).where(and(eq(finGastos.origen, 'pago'), sql`${finGastos.origenId} not in (select id from fin_pagos)`)));
  }
  await correrLote(db, s);
}

// Avance ----------------------------------------------------------------------------

async function estados(db: Db): Promise<Map<ClaveRecurso, typeof finSincronizacion.$inferSelect>> {
  const filas = await db.select().from(finSincronizacion);
  return new Map(filas.map((f) => [f.recurso as ClaveRecurso, f]));
}

async function guardarEstado(db: Db, recurso: ClaveRecurso, cambios: Partial<typeof finSincronizacion.$inferInsert>, t = ahora()): Promise<void> {
  await db
    .insert(finSincronizacion)
    .values({ recurso, cursor: 0, pasada: 1, ...cambios, actualizado: t })
    .onConflictDoUpdate({ target: finSincronizacion.recurso, set: { ...cambios, actualizado: t } });
}

export async function estadoSincronizacion(db: Db): Promise<{ recursos: EstadoRecurso[]; completa: boolean }> {
  const m = await estados(db);
  const recursos = CLAVES_RECURSO.map((recurso) => {
    const f = m.get(recurso);
    return {
      recurso,
      nombre: RECURSOS[recurso].nombre,
      cursor: f?.cursor ?? 0,
      total: f?.total ?? null,
      pasada: f?.pasada ?? 1,
      pasadaCompleta: f?.pasadaCompleta ?? null,
      error: f?.error ?? null,
    };
  });
  return { recursos, completa: recursos.every((r) => r.pasadaCompleta !== null) };
}

// Avisos de webhooks ------------------------------------------------------------------

/** Vuelve a leer de Alegra los documentos que avisaron los webhooks (hasta agotar el presupuesto). */
async function procesarEventos(c: Corrida, t: number): Promise<number> {
  const pendientes = await c.db.select().from(finEventos).where(isNull(finEventos.procesado)).orderBy(asc(finEventos.recibido)).limit(120);
  if (!pendientes.length) return 0;
  const m = await estados(c.db);
  const pasadaDe = (r: ClaveRecurso) => m.get(r)?.pasada ?? 1;
  const hechos: string[] = [];

  // Borrados: se quitan sin preguntar (el webhook delete-* ya lo dice).
  const borrados = pendientes.filter((e) => e.borrado);
  const facturasBorradas = borrados.filter((e) => e.recurso === 'factura').map((e) => e.recursoId);
  const comprasBorradas = borrados.filter((e) => e.recurso === 'compra').map((e) => e.recursoId);
  await correrLote(c.db, [
    ...(facturasBorradas.length ? [c.db.delete(finLineas).where(inArray(finLineas.facturaId, facturasBorradas)), c.db.delete(finFacturas).where(inArray(finFacturas.id, facturasBorradas))] : []),
    ...(comprasBorradas.length
      ? [c.db.delete(finGastos).where(and(eq(finGastos.origen, 'compra'), inArray(finGastos.origenId, comprasBorradas))), c.db.delete(finCompras).where(inArray(finCompras.id, comprasBorradas))]
      : []),
  ]);
  hechos.push(...borrados.map((e) => e.id));

  // Facturas nuevas o editadas: GET /invoices?id=a,b,c (hasta 30 por consulta). La que no vuelve, ya no existe.
  const facturas = pendientes.filter((e) => !e.borrado && e.recurso === 'factura');
  const idsFacturas = [...new Set(facturas.map((e) => e.recursoId))];
  for (let i = 0; i < idsFacturas.length && queda(c); i += POR_PAGINA) {
    const grupo = idsFacturas.slice(i, i + POR_PAGINA);
    const docs = await pedir<unknown[]>(c, '/invoices', { id: grupo.join(',') });
    const vistos = await guardarFacturas(c.db, Array.isArray(docs) ? docs : [], c.moneda, pasadaDe('facturas'), t);
    const faltan = grupo.filter((id) => !vistos.includes(id));
    if (faltan.length) await correrLote(c.db, [c.db.delete(finLineas).where(inArray(finLineas.facturaId, faltan)), c.db.delete(finFacturas).where(inArray(finFacturas.id, faltan))]);
    hechos.push(...facturas.filter((e) => grupo.includes(e.recursoId)).map((e) => e.id));
  }

  // Compras: /bills no filtra por id, así que una por una (GET /bills/{id}; 404 es que se borró).
  const compras = pendientes.filter((e) => !e.borrado && e.recurso === 'compra');
  for (const id of [...new Set(compras.map((e) => e.recursoId))]) {
    if (!queda(c)) break;
    try {
      const doc = await pedir<unknown>(c, `/bills/${encodeURIComponent(id)}`);
      await guardarCompras(c.db, [doc], c.moneda, pasadaDe('compras'), t);
    } catch (e) {
      if (!(e instanceof ErrorAlegra) || e.motivo !== 'no_existe') throw e;
      await correrLote(c.db, [c.db.delete(finGastos).where(and(eq(finGastos.origen, 'compra'), eq(finGastos.origenId, id))), c.db.delete(finCompras).where(eq(finCompras.id, id))]);
    }
    hechos.push(...compras.filter((e) => e.recursoId === id).map((e) => e.id));
  }

  if (hechos.length) await c.db.update(finEventos).set({ procesado: t }).where(inArray(finEventos.id, hechos));
  return hechos.length;
}

/** Cuentas de banco, caja y tarjetas con su saldo actual (casi nunca pasan de una página). */
async function sincronizarCuentas(c: Corrida, t: number): Promise<void> {
  const vistas: string[] = [];
  for (let start = 0; queda(c); start += POR_PAGINA) {
    c.peticiones++;
    const { datos } = await pagina(c.env, '/bank-accounts', start, { includeBalance: true, includeInactive: true });
    const filas = datos.map(N.cuenta).filter((x) => !!x);
    await correrLote(
      c.db,
      filas.map((f) => c.db.insert(finCuentas).values({ ...f, actualizado: t }).onConflictDoUpdate({ target: finCuentas.id, set: { ...f, actualizado: t } })),
    );
    vistas.push(...filas.map((f) => f.id));
    if (datos.length < POR_PAGINA) {
      await c.db.delete(finCuentas).where(vistas.length ? notInArray(finCuentas.id, vistas) : sql`1 = 1`);
      return;
    }
  }
}

// Corrida ---------------------------------------------------------------------------

/**
 * Una corrida: avisos de webhooks, cuentas bancarias y una página de cada recurso por vuelta hasta
 * agotar el presupuesto o cerrar la pasada de todos. Si ya hay otra corrida, no hace nada.
 */
export async function sincronizar(env: Env, db: Db, presupuesto: Presupuesto = PRESUPUESTO_FONDO, opciones: { soloEventos?: boolean } = {}): Promise<ResultadoSincronizacion> {
  const t = ahora();
  const dueno = uuid();
  const base = { peticiones: 0, eventos: 0, error: null };
  if (!alegraConfigurada(env)) return { ...base, ...(await estadoSincronizacion(db)), error: { motivo: 'sin_configurar', detalle: null } };
  if (!(await tomarCandado(db, CANDADO, dueno, presupuesto.ms + 30_000, t))) return { ...base, ocupada: true, ...(await estadoSincronizacion(db)) };

  const c: Corrida = { env, db, moneda: await monedaEmpresa(db), t0: Date.now(), presupuesto, peticiones: 0 };
  let eventos = 0;
  let error: ResultadoSincronizacion['error'] = null;
  // Recurso que estaba pidiendo cuando falló, para anotarle el error.
  let enCurso: ClaveRecurso | null = null;
  try {
    eventos = await procesarEventos(c, t);
    if (!opciones.soloEventos) {
      if (queda(c)) await sincronizarCuentas(c, t);
      const m = await estados(db);
      const terminados = new Set<ClaveRecurso>();
      while (queda(c) && terminados.size < CLAVES_RECURSO.length) {
        for (const recurso of CLAVES_RECURSO) {
          if (terminados.has(recurso) || !queda(c)) continue;
          enCurso = recurso;
          const s = m.get(recurso) ?? { recurso, cursor: 0, pasada: 1, total: null, pasadaCompleta: null, error: null, actualizado: t };
          c.peticiones++;
          const { datos, total } = await pagina(env, RECURSOS[recurso].ruta, s.cursor, RECURSOS[recurso].params);
          await guardar(db, recurso, datos, c.moneda, s.pasada, t);
          let siguiente = { ...s, cursor: s.cursor + datos.length, total: total ?? s.total, error: null as string | null };
          if (datos.length < POR_PAGINA) {
            await cerrarPasada(db, recurso, s.pasada);
            siguiente = { ...siguiente, cursor: 0, pasada: s.pasada + 1, pasadaCompleta: ahora() };
            terminados.add(recurso);
          }
          m.set(recurso, siguiente);
          await guardarEstado(db, recurso, { cursor: siguiente.cursor, pasada: siguiente.pasada, total: siguiente.total, pasadaCompleta: siguiente.pasadaCompleta, error: null });
          enCurso = null;
        }
      }
    }
  } catch (e) {
    if (!(e instanceof ErrorAlegra)) throw e;
    error = { motivo: e.motivo, detalle: e.detalle };
    // El límite por minuto no es un error del recurso: se sigue en la próxima corrida.
    if (e.motivo !== 'limite') {
      const texto = `${e.motivo}${e.detalle ? `: ${e.detalle}` : ''}`.slice(0, 300);
      for (const r of enCurso ? [enCurso] : CLAVES_RECURSO) await guardarEstado(db, r, { error: texto });
    }
  } finally {
    // También si falló: así una credencial mala no repite la consulta en cada uso del panel.
    await ponerKv(db, 'ultima_sincronizacion', String(ahora()));
    // Los avisos ya procesados se guardan una semana (sirven para no procesar dos veces el mismo).
    await db.delete(finEventos).where(lt(finEventos.procesado, t - 7 * 24 * 60 * MINUTO));
    await soltarCandado(db, CANDADO, dueno);
  }
  return { peticiones: c.peticiones, eventos, error, ...(await estadoSincronizacion(db)) };
}

/** Desde src/pendientes.ts: corre si hay avisos sin procesar o si pasaron 10 minutos desde la última. */
export async function sincronizarSiToca(env: Env, db: Db, t = ahora()): Promise<void> {
  if (!alegraConfigurada(env)) return;
  const [ultima, [pend]] = await Promise.all([
    leerKvJson<number>(db, 'ultima_sincronizacion'),
    db.select({ n: sql<number>`count(*)` }).from(finEventos).where(isNull(finEventos.procesado)),
  ]);
  if ((pend?.n ?? 0) === 0 && ultima !== null && t - ultima < CADA_MS) return;
  await sincronizar(env, db, PRESUPUESTO_FONDO);
}
