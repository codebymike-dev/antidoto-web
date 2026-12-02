// Estados financieros oficiales desde el servidor MCP de Alegra (src/finanzas/mcp.ts): estado de
// resultados (reports_get_profit_and_loss), balance general (reports_get_general_balance) y flujo de
// caja (reports_get_cash_flow). Salen de la contabilidad de Alegra, así que son los que valen ante el
// contador; el tablero de la copia local es una lectura de gestión. Cada respuesta se pasa a una
// forma común (árbol de cuentas con nombre, código y valor) tolerando montos como texto, y se guarda
// una hora en fin_reportes para no pedir lo mismo cada vez que alguien abre la pantalla.
import { eq, lt } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finReportes } from '../db/schema';
import type { Env } from '../env';
import { ahora, HORA, DIA } from '../util';
import { dia, num, txt } from './normalizar';
import { llamarHerramienta } from './mcp';

export const TIPOS_REPORTE = ['resultados', 'balance', 'flujo'] as const;
export type TipoReporte = (typeof TIPOS_REPORTE)[number];

export interface Nodo {
  nombre: string;
  codigo: string | null;
  valor: number;
  hijos: Nodo[];
}

export interface Seccion {
  clave: string;
  nombre: string;
  total: number;
  cuentas: Nodo[];
}

export interface ReporteResultados {
  tipo: 'resultados';
  desde: string;
  hasta: string;
  secciones: Seccion[];
  totales: { ingresos: number; costos: number; gastos: number; utilidad: number };
}

export interface ReporteBalance {
  tipo: 'balance';
  fecha: string;
  secciones: Seccion[];
  totales: { activos: number; pasivos: number; patrimonio: number };
}

export interface MesFlujo {
  mes: string;
  inicial: number | null;
  ingresos: number;
  egresos: number;
  balance: number;
  final: number | null;
}

export interface ReporteFlujo {
  tipo: 'flujo';
  desde: string;
  hasta: string;
  moneda: string | null;
  meses: MesFlujo[];
}

export type Reporte = ReporteResultados | ReporteBalance | ReporteFlujo;

type Obj = Record<string, unknown>;
const esObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Valor de una cuenta: total, balance, amount o el primer balance por periodo. */
function valorDe(o: Obj): number {
  for (const k of ['total', 'balance', 'amount', 'value']) {
    const n = num(o[k]);
    if (n !== null) return n;
  }
  if (Array.isArray(o.balances) && esObj(o.balances[0])) return num(o.balances[0].balance) ?? 0;
  return 0;
}

const MAX_PROFUNDIDAD = 8;

export function arbol(v: unknown, prof = 0): Nodo[] {
  if (!Array.isArray(v) || prof > MAX_PROFUNDIDAD) return [];
  return v.filter(esObj).map((o) => ({
    nombre: txt(o.name, 200) ?? txt(o.accountName, 200) ?? 'Sin nombre',
    codigo: txt(o.contableCode, 30) ?? txt(o.code, 30),
    valor: r2(valorDe(o)),
    hijos: arbol(o.children, prof + 1),
  }));
}

const sumaNodos = (ns: Nodo[]) => r2(ns.reduce((a, n) => a + n.valor, 0));

/** Estado de resultados. Secciones de Alegra: income, cost, productionCost, expense (y otras si llegan). */
export function aResultados(d: unknown, desde: string, hasta: string): ReporteResultados {
  const o = esObj(d) ? d : {};
  const nombres: Record<string, string> = { income: 'Ingresos', cost: 'Costos de venta', productionCost: 'Costos de producción', expense: 'Gastos' };
  const secciones = Object.keys(nombres)
    .map((clave) => {
      const cuentas = arbol(o[clave]);
      return { clave, nombre: nombres[clave]!, total: sumaNodos(cuentas), cuentas };
    })
    .filter((s) => s.cuentas.length > 0);
  const t = esObj(o.totals) ? o.totals : {};
  const de = (clave: string) => secciones.find((s) => s.clave === clave)?.total ?? 0;
  const ingresos = num(t.income) ?? de('income');
  const costos = num(t.cost) ?? de('cost') + de('productionCost');
  const gastos = num(t.expense) ?? de('expense');
  return { tipo: 'resultados', desde, hasta, secciones, totales: { ingresos, costos, gastos, utilidad: num(t.netIncome) ?? r2(ingresos - costos - gastos) } };
}

/** Balance general: { "<fecha>": { assets, liabilities, equity, sectionTotals } } (toma la fecha pedida o la primera). */
export function aBalance(d: unknown, fecha: string): ReporteBalance {
  const o = esObj(d) ? d : {};
  const corte = esObj(o[fecha]) ? (o[fecha] as Obj) : esObj(o.assets) || Array.isArray(o.assets) ? o : ((Object.values(o).find(esObj) as Obj | undefined) ?? {});
  const nombres: Record<string, string> = { assets: 'Activos', liabilities: 'Pasivos', equity: 'Patrimonio' };
  const secciones = Object.keys(nombres).map((clave) => {
    const cuentas = arbol(corte[clave]);
    return { clave, nombre: nombres[clave]!, total: sumaNodos(cuentas), cuentas };
  });
  const t = esObj(corte.sectionTotals) ? corte.sectionTotals : {};
  const de = (clave: string) => num(t[clave]) ?? secciones.find((s) => s.clave === clave)!.total;
  return { tipo: 'balance', fecha, secciones, totales: { activos: de('assets'), pasivos: de('liabilities'), patrimonio: de('equity') } };
}

/** Flujo de caja mensual: secciones con código (saldo inicial, ingresos, egresos, balance y saldo final). */
export function aFlujo(d: unknown, desde: string, hasta: string): ReporteFlujo {
  const o = esObj(d) ? d : {};
  const meses = (Array.isArray(o.monthly) ? o.monthly : []).filter(esObj).map((m) => {
    const sec = (Array.isArray(m.sections) ? m.sections : []).filter(esObj);
    const de = (codigo: string) => {
      const s = sec.find((x) => x.code === codigo);
      return s ? num(s.amount) : null;
    };
    const ingresos = de('INCOME') ?? 0;
    const egresos = de('EXPENSES') ?? 0;
    return {
      mes: txt(m.month, 7) ?? '',
      inicial: de('INITIAL_CASH_AND_BANKS_BALANCE'),
      ingresos,
      egresos,
      balance: de('BALANCE_OF_THE_PERIOD') ?? r2(ingresos - egresos),
      final: de('FINAL_BALANCE_IN_CASH_AND_BANKS'),
    };
  });
  return { tipo: 'flujo', desde, hasta, moneda: txt(o.currency, 8), meses: meses.filter((m) => /^\d{4}-\d{2}$/.test(m.mes)) };
}

export interface PedidoReporte {
  tipo: TipoReporte;
  desde: string;
  hasta: string;
}

/** Valida las fechas del pedido: AAAA-MM-DD, desde <= hasta y como mucho tres años de rango. */
export function validarPedido(tipo: unknown, desde: unknown, hasta: unknown): PedidoReporte | null {
  if (!TIPOS_REPORTE.includes(tipo as TipoReporte)) return null;
  const h = dia(hasta);
  const d = tipo === 'balance' ? h : dia(desde);
  if (!d || !h || d > h) return null;
  if (Date.parse(h) - Date.parse(d) > 3 * 366 * DIA) return null;
  return { tipo: tipo as TipoReporte, desde: d, hasta: h };
}

const VIGENCIA = HORA;

/** Pide el reporte (o lo da de la caché de una hora). `fresco` salta la caché. */
export async function obtenerReporte(env: Env, db: Db, p: PedidoReporte, fresco = false): Promise<{ reporte: Reporte; creado: number }> {
  const clave = `${p.tipo}:${p.desde}:${p.hasta}`;
  const t = ahora();
  if (!fresco) {
    const [c] = await db.select().from(finReportes).where(eq(finReportes.clave, clave));
    if (c && t - c.creado < VIGENCIA) return { reporte: JSON.parse(c.datos) as Reporte, creado: c.creado };
  }
  let reporte: Reporte;
  if (p.tipo === 'resultados') {
    const d = await llamarHerramienta(env, db, 'reports_get_profit_and_loss', {
      from: p.desde,
      to: p.hasta,
      includeComparativeAnalysis: false,
      includeHorizontalAnalysis: false,
      includeVerticalAnalysis: false,
      includeZeroBalanceAccounts: false,
      decimalPrecision: 0,
    });
    reporte = aResultados(d, p.desde, p.hasta);
  } else if (p.tipo === 'balance') {
    const d = await llamarHerramienta(env, db, 'reports_get_general_balance', { date: p.hasta, filterZeroBalance: true });
    reporte = aBalance(d, p.hasta);
  } else {
    const d = await llamarHerramienta(env, db, 'reports_get_cash_flow', { dateFrom: p.desde, dateTo: p.hasta });
    reporte = aFlujo(d, p.desde, p.hasta);
  }
  await db.insert(finReportes).values({ clave, datos: JSON.stringify(reporte), creado: t }).onConflictDoUpdate({ target: finReportes.clave, set: { datos: JSON.stringify(reporte), creado: t } });
  // Limpieza: lo de más de un día ya no sirve.
  await db.delete(finReportes).where(lt(finReportes.creado, t - DIA));
  return { reporte, creado: t };
}

export async function vaciarReportes(db: Db): Promise<void> {
  await db.delete(finReportes);
}
