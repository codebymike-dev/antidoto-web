// Cálculos del tablero financiero sobre la copia local de Alegra. Funciones puras, con pruebas.
// Criterios (los mismos que explica el panel junto a cada cifra):
// - Ventas: base antes de impuestos de las facturas de venta emitidas (sin borradores ni anuladas)
//   menos la base de las notas crédito del mismo periodo.
// - Gastos: base de las facturas de proveedor y documentos soporte no anulados, más los egresos que
//   van directo a una cuenta contable sin factura. Es una lectura de gestión, no contable: los
//   estados financieros oficiales salen del servidor de reportes de Alegra (src/finanzas/reportes.ts).
// - Recaudo y egresos: pagos recibidos y hechos (caja), sin los anulados.
// - Cartera y cuentas por pagar: saldo de los documentos abiertos; vencida si su vencimiento ya pasó.
import { SERVICIOS, type ServicioId } from '../dominio';
import { claseDian } from './normalizar';

const ZONA = 'America/Bogota';

/** AAAA-MM-DD de hoy en Colombia. */
export function hoy(t = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
}

const partes = (d: string): [number, number, number] => d.split('-').map(Number) as [number, number, number];
const aTexto = (a: number, m: number, d: number): string => new Date(Date.UTC(a, m - 1, d)).toISOString().slice(0, 10);
const ultimoDia = (a: number, m: number): number => new Date(Date.UTC(a, m, 0)).getUTCDate();

/** Suma días a una fecha AAAA-MM-DD. */
export function sumarDias(d: string, n: number): string {
  const [a, m, di] = partes(d);
  return aTexto(a, m, di + n);
}

/** Días entre dos fechas (b - a). */
export function diasEntre(a: string, b: string): number {
  const [a1, m1, d1] = partes(a);
  const [a2, m2, d2] = partes(b);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}

/** Mueve una fecha `meses` meses; si el día no existe en el mes de llegada, se queda en el último. */
export function sumarMeses(d: string, meses: number): string {
  const [a, m, di] = partes(d);
  const total = a * 12 + (m - 1) + meses;
  const na = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return aTexto(na, nm, Math.min(di, ultimoDia(na, nm)));
}

export interface Rango {
  desde: string;
  hasta: string;
}

export const PERIODOS = ['mes', 'mes_anterior', 'trimestre', 'anio', '12m'] as const;
export type ClavePeriodo = (typeof PERIODOS)[number];
export const aPeriodo = (v: unknown): ClavePeriodo => (PERIODOS.includes(v as ClavePeriodo) ? (v as ClavePeriodo) : 'mes');

export interface Periodo extends Rango {
  clave: ClavePeriodo;
  /** Mismo tramo del periodo anterior (por ejemplo, del 1 al 12 del mes pasado). */
  anterior: Rango;
  /** Mismo tramo del año anterior; null cuando el periodo ya es de un año. */
  anioAnterior: Rango | null;
}

/** Desplaza un rango `meses` meses conservando el tramo (el fin no pasa del último día del mes). */
const moverRango = (r: Rango, meses: number): Rango => ({ desde: sumarMeses(r.desde, meses), hasta: sumarMeses(r.hasta, meses) });

export function periodo(clave: ClavePeriodo, dia: string): Periodo {
  const [a, m] = partes(dia);
  if (clave === 'mes') {
    const r = { desde: aTexto(a, m, 1), hasta: dia };
    return { clave, ...r, anterior: moverRango(r, -1), anioAnterior: moverRango(r, -12) };
  }
  if (clave === 'mes_anterior') {
    const desde = sumarMeses(aTexto(a, m, 1), -1);
    const [pa, pm] = partes(desde);
    const r = { desde, hasta: aTexto(pa, pm, ultimoDia(pa, pm)) };
    const mesCompleto = (x: string): Rango => {
      const [xa, xm] = partes(x);
      return { desde: aTexto(xa, xm, 1), hasta: aTexto(xa, xm, ultimoDia(xa, xm)) };
    };
    return { clave, ...r, anterior: mesCompleto(sumarMeses(desde, -1)), anioAnterior: mesCompleto(sumarMeses(desde, -12)) };
  }
  if (clave === 'trimestre') {
    const inicio = aTexto(a, Math.floor((m - 1) / 3) * 3 + 1, 1);
    const r = { desde: inicio, hasta: dia };
    return { clave, ...r, anterior: moverRango(r, -3), anioAnterior: moverRango(r, -12) };
  }
  if (clave === 'anio') {
    const r = { desde: aTexto(a, 1, 1), hasta: dia };
    return { clave, ...r, anterior: moverRango(r, -12), anioAnterior: null };
  }
  const r = { desde: sumarDias(sumarMeses(dia, -12), 1), hasta: dia };
  return { clave, ...r, anterior: moverRango(r, -12), anioAnterior: null };
}

const dentro = (f: string | null, r: Rango): boolean => !!f && f >= r.desde && f <= r.hasta;

// Entradas ---------------------------------------------------------------------------

export interface Factura {
  id: string;
  numero: string | null;
  fecha: string | null;
  vence: string | null;
  estado: string;
  clienteId: string | null;
  clienteNombre: string | null;
  clienteNit: string | null;
  subtotal: number;
  total: number;
  saldo: number;
  estadoDian: string | null;
}
export interface Nota {
  fecha: string | null;
  estado: string;
  subtotal: number;
  clienteId: string | null;
  clienteNombre: string | null;
  clienteNit: string | null;
}
export interface Compra {
  id: string;
  numero: string | null;
  fecha: string | null;
  vence: string | null;
  estado: string;
  proveedorId: string | null;
  proveedorNombre: string | null;
  subtotal: number;
  total: number;
  saldo: number;
}
export interface Pago {
  tipo: 'in' | 'out';
  fecha: string | null;
  estado: string;
  monto: number;
}
export interface Gasto {
  fecha: string | null;
  cuenta: string | null;
  subtotal: number;
}
export interface Cuenta {
  id: string;
  nombre: string;
  tipo: string;
  estado: string;
  saldo: number | null;
}
export interface Linea {
  facturaId: string;
  itemId: string | null;
  nombre: string | null;
  subtotal: number;
}

/** Una factura cuenta como venta si se emitió: ni borrador ni anulada. */
export const emitida = (f: { estado: string }): boolean => f.estado !== 'void' && f.estado !== 'draft';
const vigente = (x: { estado: string }): boolean => x.estado !== 'void';
/** Documento con saldo por cobrar o pagar. */
export const abierta = (x: { estado: string; saldo: number }): boolean => x.estado === 'open' && x.saldo > 0.5;

const suma = <T>(xs: T[], f: (x: T) => number): number => Math.round(xs.reduce((a, x) => a + f(x), 0) * 100) / 100;

export function ventas(facturas: Factura[], notas: Nota[], r: Rango): number {
  return suma(facturas.filter((f) => emitida(f) && dentro(f.fecha, r)), (f) => f.subtotal) - suma(notas.filter((n) => vigente(n) && dentro(n.fecha, r)), (n) => n.subtotal);
}
export const facturado = (facturas: Factura[], r: Rango): number => suma(facturas.filter((f) => emitida(f) && dentro(f.fecha, r)), (f) => f.total);
export const gastos = (g: Gasto[], r: Rango): number => suma(g.filter((x) => dentro(x.fecha, r)), (x) => x.subtotal);
export const caja = (pagos: Pago[], tipo: 'in' | 'out', r: Rango): number => suma(pagos.filter((p) => p.tipo === tipo && vigente(p) && dentro(p.fecha, r)), (p) => p.monto);

/** Variación relativa; null si no hay base para comparar. */
export function variacion(actual: number, antes: number | null): number | null {
  if (antes === null || Math.abs(antes) < 1) return null;
  return (actual - antes) / Math.abs(antes);
}

// Edades ------------------------------------------------------------------------------

export const EDADES = ['al_dia', 'd1_30', 'd31_60', 'd61_90', 'd90'] as const;
export type Edad = (typeof EDADES)[number];

/** Tramo de antigüedad según los días vencidos (0 o menos: al día). */
export function edad(vence: string | null, dia: string): Edad {
  const d = vence ? diasEntre(vence, dia) : 0;
  if (d <= 0) return 'al_dia';
  if (d <= 30) return 'd1_30';
  if (d <= 60) return 'd31_60';
  if (d <= 90) return 'd61_90';
  return 'd90';
}

export interface Tramo {
  edad: Edad;
  monto: number;
  documentos: number;
}

export function edades(docs: { vence: string | null; saldo: number; estado: string }[], dia: string): Tramo[] {
  const t = new Map<Edad, Tramo>(EDADES.map((e) => [e, { edad: e, monto: 0, documentos: 0 }]));
  for (const d of docs.filter(abierta)) {
    const x = t.get(edad(d.vence, dia))!;
    x.monto += d.saldo;
    x.documentos++;
  }
  return [...t.values()].map((x) => ({ ...x, monto: Math.round(x.monto * 100) / 100 }));
}

// Agrupaciones ------------------------------------------------------------------------

export interface Grupo {
  clave: string;
  nombre: string;
  monto: number;
  /** Segundo valor del grupo (por ejemplo, lo vencido de un deudor). */
  extra?: number;
  documentos: number;
}

/** Agrupa, ordena de mayor a menor y deja los `max` primeros; el resto va a "Otros" si se pide. */
export function agrupar<T>(xs: T[], clave: (x: T) => string, nombre: (x: T) => string, valor: (x: T) => number, max: number, otros?: string, extra?: (x: T) => number): Grupo[] {
  const m = new Map<string, Grupo>();
  for (const x of xs) {
    const k = clave(x);
    const g = m.get(k) ?? { clave: k, nombre: nombre(x), monto: 0, documentos: 0, ...(extra ? { extra: 0 } : {}) };
    g.monto += valor(x);
    if (extra) g.extra = (g.extra ?? 0) + extra(x);
    g.documentos++;
    m.set(k, g);
  }
  const todos = [...m.values()].map((g) => ({ ...g, monto: Math.round(g.monto * 100) / 100 })).sort((a, b) => b.monto - a.monto);
  if (!otros || todos.length <= max) return todos.slice(0, max);
  const resto = todos.slice(max - 1);
  return [
    ...todos.slice(0, max - 1),
    { clave: '_otros', nombre: otros, monto: suma(resto, (g) => g.monto), documentos: resto.reduce((a, g) => a + g.documentos, 0), ...(extra ? { extra: suma(resto, (g) => g.extra ?? 0) } : {}) },
  ];
}

/** Clave de un cliente: su NIT si lo tiene (así se junta con la organización del panel), si no su id. */
export const claveCliente = (x: { clienteNit: string | null; clienteId: string | null; clienteNombre: string | null }): string =>
  x.clienteNit ? `nit:${x.clienteNit}` : x.clienteId ? `id:${x.clienteId}` : `nombre:${x.clienteNombre ?? ''}`;

export function topClientes(facturas: Factura[], notas: Nota[], r: Rango, max = 8): Grupo[] {
  const movs = [
    ...facturas.filter((f) => emitida(f) && dentro(f.fecha, r)).map((f) => ({ ...f, valor: f.subtotal })),
    ...notas.filter((n) => vigente(n) && dentro(n.fecha, r)).map((n) => ({ ...n, valor: -n.subtotal })),
  ];
  return agrupar(movs, claveCliente, (x) => x.clienteNombre ?? 'Sin nombre', (x) => x.valor, max).filter((g) => g.monto > 0);
}

export function topDeudores(facturas: Factura[], dia: string, max = 8): Grupo[] {
  return agrupar(
    facturas.filter(abierta),
    claveCliente,
    (x) => x.clienteNombre ?? 'Sin nombre',
    (x) => x.saldo,
    max,
    undefined,
    (x) => (x.vence && x.vence < dia ? x.saldo : 0),
  );
}

export function gastosPorCuenta(g: Gasto[], r: Rango, max = 8): Grupo[] {
  return agrupar(
    g.filter((x) => dentro(x.fecha, r)),
    (x) => x.cuenta ?? 'Sin cuenta',
    (x) => x.cuenta ?? 'Sin cuenta',
    (x) => x.subtotal,
    max,
    'Otras cuentas',
  ).filter((x) => x.monto > 0);
}

export function proveedores(compras: Compra[], r: Rango, max = 8): Grupo[] {
  return agrupar(
    compras.filter((c) => vigente(c) && dentro(c.fecha, r)),
    (x) => x.proveedorId ?? x.proveedorNombre ?? '',
    (x) => x.proveedorNombre ?? 'Sin nombre',
    (x) => x.subtotal,
    max,
    'Otros proveedores',
  );
}

export const SIN_ASIGNAR = 'sin_asignar';

/** Ventas por línea de servicio según el mapa de ítems; lo que no está mapeado va a "Sin asignar". */
export function ventasPorServicio(lineas: Linea[], facturas: Factura[], mapa: Map<string, ServicioId>, r: Rango): { servicio: ServicioId | typeof SIN_ASIGNAR; monto: number }[] {
  const validas = new Set(facturas.filter((f) => emitida(f) && dentro(f.fecha, r)).map((f) => f.id));
  const m = new Map<string, number>();
  for (const l of lineas) {
    if (!validas.has(l.facturaId)) continue;
    const s = (l.itemId && mapa.get(l.itemId)) || SIN_ASIGNAR;
    m.set(s, (m.get(s) ?? 0) + l.subtotal);
  }
  return [...SERVICIOS, SIN_ASIGNAR]
    .map((s) => ({ servicio: s as ServicioId | typeof SIN_ASIGNAR, monto: Math.round((m.get(s) ?? 0) * 100) / 100 }))
    .filter((x) => x.monto !== 0)
    .sort((a, b) => (a.servicio === SIN_ASIGNAR ? 1 : b.servicio === SIN_ASIGNAR ? -1 : b.monto - a.monto));
}

/** Últimos `n` meses (AAAA-MM), del más viejo al actual. */
export function meses(dia: string, n = 12): string[] {
  return Array.from({ length: n }, (_, i) => sumarMeses(`${dia.slice(0, 7)}-01`, i - n + 1).slice(0, 7));
}

export interface Mes {
  mes: string;
  ventas: number;
  gastos: number;
  recaudo: number;
  egresos: number;
}

export function serieMensual(facturas: Factura[], notas: Nota[], g: Gasto[], pagos: Pago[], dia: string, n = 12): Mes[] {
  const m = new Map<string, Mes>(meses(dia, n).map((x) => [x, { mes: x, ventas: 0, gastos: 0, recaudo: 0, egresos: 0 }]));
  const sumar = (fecha: string | null, campo: Exclude<keyof Mes, 'mes'>, valor: number) => {
    const x = fecha ? m.get(fecha.slice(0, 7)) : undefined;
    if (x) x[campo] += valor;
  };
  for (const f of facturas) if (emitida(f)) sumar(f.fecha, 'ventas', f.subtotal);
  for (const x of notas) if (vigente(x)) sumar(x.fecha, 'ventas', -x.subtotal);
  for (const x of g) sumar(x.fecha, 'gastos', x.subtotal);
  for (const p of pagos) if (vigente(p)) sumar(p.fecha, p.tipo === 'in' ? 'recaudo' : 'egresos', p.monto);
  const r = (n: number) => Math.round(n * 100) / 100;
  return [...m.values()].map((x) => ({ mes: x.mes, ventas: r(x.ventas), gastos: r(x.gastos), recaudo: r(x.recaudo), egresos: r(x.egresos) }));
}

/**
 * Días promedio de cobro (DSO): cartera sobre lo facturado (con impuestos) en los últimos 90 días,
 * por 90. null si no se facturó nada en ese tiempo.
 */
export function diasDeCobro(facturas: Factura[], dia: string): number | null {
  const ventas90 = facturado(facturas, { desde: sumarDias(dia, -89), hasta: dia });
  if (ventas90 < 1) return null;
  const cartera = suma(facturas.filter(abierta), (f) => f.saldo);
  return Math.round((cartera / ventas90) * 90);
}

export interface Vencimiento {
  id: string;
  numero: string | null;
  nombre: string | null;
  vence: string;
  saldo: number;
  /** Días para el vencimiento (negativo: vencido). */
  dias: number;
}

/** Documentos abiertos que vencen entre hoy y `dias` días. */
export function proximos<T extends { id: string; numero: string | null; vence: string | null; saldo: number; estado: string }>(docs: T[], nombre: (x: T) => string | null, dia: string, dias = 15, max = 10): Vencimiento[] {
  const fin = sumarDias(dia, dias);
  return docs
    .filter((d) => abierta(d) && d.vence && d.vence >= dia && d.vence <= fin)
    .sort((a, b) => (a.vence! < b.vence! ? -1 : a.vence! > b.vence! ? 1 : b.saldo - a.saldo))
    .slice(0, max)
    .map((d) => ({ id: d.id, numero: d.numero, nombre: nombre(d), vence: d.vence!, saldo: d.saldo, dias: diasEntre(dia, d.vence!) }));
}

/** Facturas emitidas en los últimos 90 días con la DIAN pendiente o rechazada. */
export function alertasDian(facturas: Factura[], dia: string): { rechazadas: Factura[]; pendientes: Factura[]; informado: boolean } {
  const desde = sumarDias(dia, -89);
  const recientes = facturas.filter((f) => emitida(f) && f.fecha && f.fecha >= desde);
  const porClase = (c: 'rechazada' | 'pendiente') => recientes.filter((f) => claseDian(f.estadoDian) === c).sort((a, b) => ((a.fecha ?? '') < (b.fecha ?? '') ? 1 : -1));
  return { rechazadas: porClase('rechazada'), pendientes: porClase('pendiente'), informado: facturas.some((f) => f.estadoDian !== null) };
}

export interface Resumen {
  hoy: string;
  periodo: Periodo;
  ventas: { actual: number; anterior: number; anioAnterior: number | null };
  facturado: number;
  gastos: { actual: number; anterior: number; anioAnterior: number | null };
  resultado: { actual: number; anterior: number };
  recaudo: { actual: number; anterior: number };
  egresos: { actual: number; anterior: number };
  caja: { disponible: number; tarjetas: number; cuentas: Cuenta[] };
  cartera: { total: number; vencida: number; documentos: number; edades: Tramo[]; diasDeCobro: number | null };
  porPagar: { total: number; vencida: number; documentos: number; edades: Tramo[] };
  serie: Mes[];
  clientes: Grupo[];
  deudores: Grupo[];
  cuentasGasto: Grupo[];
  servicios: { servicio: ServicioId | typeof SIN_ASIGNAR; monto: number }[];
  proximosCobrar: Vencimiento[];
  proximosPagar: Vencimiento[];
  dian: { rechazadas: number; pendientes: number; informado: boolean };
}

export interface Datos {
  facturas: Factura[];
  notas: Nota[];
  compras: Compra[];
  pagos: Pago[];
  gastos: Gasto[];
  cuentas: Cuenta[];
  lineas: Linea[];
  mapa: Map<string, ServicioId>;
}

export function resumen(d: Datos, clave: ClavePeriodo, dia: string): Resumen {
  const p = periodo(clave, dia);
  const v = (r: Rango) => ventas(d.facturas, d.notas, r);
  const gs = (r: Rango) => gastos(d.gastos, r);
  const activas = d.cuentas.filter((c) => c.saldo !== null);
  const abiertasF = d.facturas.filter(abierta);
  const abiertasC = d.compras.filter(abierta);
  const dian = alertasDian(d.facturas, dia);
  return {
    hoy: dia,
    periodo: p,
    ventas: { actual: v(p), anterior: v(p.anterior), anioAnterior: p.anioAnterior ? v(p.anioAnterior) : null },
    facturado: facturado(d.facturas, p),
    gastos: { actual: gs(p), anterior: gs(p.anterior), anioAnterior: p.anioAnterior ? gs(p.anioAnterior) : null },
    resultado: { actual: Math.round((v(p) - gs(p)) * 100) / 100, anterior: Math.round((v(p.anterior) - gs(p.anterior)) * 100) / 100 },
    recaudo: { actual: caja(d.pagos, 'in', p), anterior: caja(d.pagos, 'in', p.anterior) },
    egresos: { actual: caja(d.pagos, 'out', p), anterior: caja(d.pagos, 'out', p.anterior) },
    caja: {
      disponible: suma(activas.filter((c) => c.tipo !== 'credit-card'), (c) => c.saldo ?? 0),
      tarjetas: suma(activas.filter((c) => c.tipo === 'credit-card'), (c) => c.saldo ?? 0),
      cuentas: [...d.cuentas].sort((a, b) => (b.saldo ?? 0) - (a.saldo ?? 0)),
    },
    cartera: {
      total: suma(abiertasF, (f) => f.saldo),
      vencida: suma(abiertasF.filter((f) => f.vence && f.vence < dia), (f) => f.saldo),
      documentos: abiertasF.length,
      edades: edades(d.facturas, dia),
      diasDeCobro: diasDeCobro(d.facturas, dia),
    },
    porPagar: {
      total: suma(abiertasC, (c) => c.saldo),
      vencida: suma(abiertasC.filter((c) => c.vence && c.vence < dia), (c) => c.saldo),
      documentos: abiertasC.length,
      edades: edades(d.compras, dia),
    },
    serie: serieMensual(d.facturas, d.notas, d.gastos, d.pagos, dia),
    clientes: topClientes(d.facturas, d.notas, p),
    deudores: topDeudores(d.facturas, dia),
    cuentasGasto: gastosPorCuenta(d.gastos, p),
    servicios: ventasPorServicio(d.lineas, d.facturas, d.mapa, p),
    proximosCobrar: proximos(d.facturas, (f) => f.clienteNombre, dia),
    proximosPagar: proximos(d.compras, (c) => c.proveedorNombre, dia),
    dian: { rechazadas: dian.rechazadas.length, pendientes: dian.pendientes.length, informado: dian.informado },
  };
}
