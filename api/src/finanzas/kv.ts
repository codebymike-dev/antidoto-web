// Datos sueltos de Finanzas en fin_kv (empresa de Alegra, cliente y tokens OAuth, estados de un
// inicio de sesión, candado de la sincronización).
import { and, eq, lt, or, isNull } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finKv } from '../db/schema';
import { ahora } from '../util';

export async function leerKv(db: Db, clave: string, t = ahora()): Promise<string | null> {
  const [f] = await db.select().from(finKv).where(eq(finKv.clave, clave));
  if (!f) return null;
  return f.expira !== null && f.expira < t ? null : f.valor;
}

export async function leerKvJson<T>(db: Db, clave: string): Promise<T | null> {
  const v = await leerKv(db, clave);
  if (v === null) return null;
  try {
    return JSON.parse(v) as T;
  } catch {
    return null;
  }
}

export async function ponerKv(db: Db, clave: string, valor: string, expira: number | null = null, t = ahora()): Promise<void> {
  await db.insert(finKv).values({ clave, valor, expira, actualizado: t }).onConflictDoUpdate({ target: finKv.clave, set: { valor, expira, actualizado: t } });
}

export async function borrarKv(db: Db, clave: string): Promise<void> {
  await db.delete(finKv).where(eq(finKv.clave, clave));
}

/** Lee y borra en una sola sentencia (estados de un solo uso). */
export async function tomarKv(db: Db, clave: string, t = ahora()): Promise<string | null> {
  const [f] = await db.delete(finKv).where(eq(finKv.clave, clave)).returning();
  if (!f) return null;
  return f.expira !== null && f.expira < t ? null : f.valor;
}

/**
 * Candado con vencimiento: true si quedó en manos de `dueno`. Solo se toma si no existe o si el
 * anterior ya venció (una corrida que murió a mitad no lo deja tomado para siempre).
 */
export async function tomarCandado(db: Db, clave: string, dueno: string, duracionMs: number, t = ahora()): Promise<boolean> {
  const [f] = await db
    .insert(finKv)
    .values({ clave, valor: dueno, expira: t + duracionMs, actualizado: t })
    .onConflictDoUpdate({ target: finKv.clave, set: { valor: dueno, expira: t + duracionMs, actualizado: t }, setWhere: or(isNull(finKv.expira), lt(finKv.expira, t)) })
    .returning({ valor: finKv.valor });
  return f?.valor === dueno;
}

export async function soltarCandado(db: Db, clave: string, dueno: string): Promise<void> {
  await db.delete(finKv).where(and(eq(finKv.clave, clave), eq(finKv.valor, dueno)));
}
