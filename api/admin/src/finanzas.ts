// Tipos y textos de Finanzas en el panel. Las formas vienen de la API (src/finanzas/ y
// src/rutas/finanzas.ts) como tipos, sin código del servidor en el paquete.
import type { ClavePeriodo, Edad, Grupo, Resumen as ResumenApi, Vencimiento, Cuenta } from '@api/finanzas/calculos';
import type { ClaveRecurso, EstadoRecurso } from '@api/finanzas/sincronizar';
import type { EstadoSuscripcion } from '@api/finanzas/suscripciones';
import type { Empresa } from '@api/finanzas/normalizar';
import type { Reporte, Nodo } from '@api/finanzas/reportes';
import type { ServicioId } from '@api/dominio';

export type { ClavePeriodo, Edad, Grupo, Vencimiento, Cuenta, ClaveRecurso, EstadoRecurso, EstadoSuscripcion, Empresa, Reporte, Nodo };

export interface OrgEnlace {
  id: string;
  nombre: string;
}
export type GrupoOrg = Grupo & { organizacion: OrgEnlace | null };

export type Resumen = Omit<ResumenApi, 'clientes' | 'deudores'> & { clientes: GrupoOrg[]; deudores: GrupoOrg[]; vacio: boolean };

export interface EstadoFinanzas {
  configurada: boolean;
  empresa: Empresa | null;
  sincronizacion: { recursos: EstadoRecurso[]; completa: boolean; ultima: number | null; eventosPendientes: number };
  webhooks: { activos: boolean; url: string | null };
  reportes: { disponible: boolean; conectada: boolean; conectadoPor: string | null; conectadoEn: number | null };
  cifrado: boolean;
  portalFacturas: boolean;
  puedeGestionar: boolean;
}

export interface DocCartera {
  id: string;
  numero: string | null;
  fecha: string | null;
  vence: string | null;
  cliente: string | null;
  nit: string | null;
  organizacion: OrgEnlace | null;
  total: number;
  saldo: number;
  diasVencida: number;
  edad: Edad;
}
export interface Tramo {
  edad: Edad;
  monto: number;
  documentos: number;
}
export interface Cartera {
  hoy: string;
  edades: Tramo[];
  total: number;
  deudores: GrupoOrg[];
  documentos: DocCartera[];
}

export interface DocPagar {
  id: string;
  numero: string | null;
  fecha: string | null;
  vence: string | null;
  proveedor: string | null;
  total: number;
  saldo: number;
  diasVencida: number;
  dias: number | null;
  edad: Edad;
}
export interface PorPagar {
  hoy: string;
  edades: Tramo[];
  total: number;
  proveedores: Grupo[];
  documentos: DocPagar[];
}

export interface FilaFactura {
  id: string;
  numero: string | null;
  fecha: string | null;
  vence: string | null;
  estado: string;
  vencida: boolean;
  cliente: string | null;
  nit: string | null;
  organizacion: OrgEnlace | null;
  subtotal: number;
  total: number;
  saldo: number;
  moneda: string | null;
  vendedor: string | null;
  dian: 'aceptada' | 'pendiente' | 'rechazada' | null;
  estadoDian: string | null;
  proyecto: { id: string; codigo: string } | null;
}
export interface ListaFacturas {
  pagina: number;
  porPagina: number;
  total: number;
  suma: { total: number; saldo: number };
  facturas: FilaFactura[];
}

export interface Gastos {
  periodo: { desde: string; hasta: string };
  total: number;
  anterior: number;
  cuentas: Grupo[];
  proveedores: Grupo[];
  serie: { mes: string; gastos: number; egresos: number }[];
}

export interface ItemVendido {
  itemId: string;
  nombre: string;
  monto: number;
  lineas: number;
  servicio: ServicioId | null;
}

export interface Suscripciones {
  url: string | null;
  suscripciones: EstadoSuscripcion[];
  otras: number;
}

export interface FinanzasOrganizacion {
  configurada: boolean;
  nit: string | null;
  totales: { facturadoAnio: number; facturadoTotal: number; saldo: number; vencido: number; ultima: string | null } | null;
  facturas: { id: string; numero: string | null; fecha: string | null; vence: string | null; estado: string; total: number; saldo: number; vencida: boolean }[];
}

export interface FinanzasProyecto {
  configurada: boolean;
  nit: string | null;
  valor: number | null;
  facturado: number;
  base: number;
  cobrado: number;
  saldo: number;
  facturas: { id: string; numero: string | null; fecha: string | null; estado: string; subtotal: number; total: number; saldo: number; vencida: boolean }[];
  candidatas: { id: string; numero: string | null; fecha: string | null; total: number; saldo: number }[];
}

export const PERIODOS: { valor: ClavePeriodo; texto: string }[] = [
  { valor: 'mes', texto: 'Este mes' },
  { valor: 'mes_anterior', texto: 'Mes anterior' },
  { valor: 'trimestre', texto: 'Trimestre' },
  { valor: 'anio', texto: 'Este año' },
  { valor: '12m', texto: 'Últimos 12 meses' },
];

export const EDADES: Record<Edad, string> = {
  al_dia: 'Al día',
  d1_30: '1 a 30 días',
  d31_60: '31 a 60 días',
  d61_90: '61 a 90 días',
  d90: 'Más de 90 días',
};

export const ESTADO_FACTURA: Record<string, { texto: string; tono: string }> = {
  open: { texto: 'Por cobrar', tono: 'info' },
  closed: { texto: 'Pagada', tono: 'exito' },
  void: { texto: 'Anulada', tono: 'apagado' },
  draft: { texto: 'Borrador', tono: 'apagado' },
};

export const DIAN: Record<'aceptada' | 'pendiente' | 'rechazada', { texto: string; tono: string }> = {
  aceptada: { texto: 'Aceptada', tono: 'exito' },
  pendiente: { texto: 'En espera', tono: 'alerta' },
  rechazada: { texto: 'Rechazada', tono: 'peligro' },
};

export const TIPO_CUENTA: Record<string, string> = { bank: 'Banco', cash: 'Efectivo', 'credit-card': 'Tarjeta de crédito' };

export const MOTIVO_REPORTES: Record<string, string> = {
  ok: 'Listo: la cuenta de Alegra quedó conectada para los estados financieros.',
  cancelado: 'Se canceló la autorización en Alegra. No se conectó nada.',
  vencido: 'El enlace de autorización venció o ya se usó. Vuelve a intentarlo desde aquí.',
  error: 'Alegra no completó la conexión. Intenta de nuevo en unos minutos.',
};

/** "12 % más" o "8 % menos" frente a la base; null si no hay con qué comparar. */
export function cambio(actual: number, antes: number | null | undefined): string | null {
  if (antes === null || antes === undefined || Math.abs(antes) < 1) return null;
  const v = Math.round(((actual - antes) / Math.abs(antes)) * 100);
  if (v === 0) return 'igual';
  return `${Math.abs(v)} % ${v > 0 ? 'más' : 'menos'}`;
}

/** AAAA-MM-DD a "12 mar 2026" (sin hora; la fecha ya viene en hora de Colombia). */
export function dia(d: string | null | undefined): string {
  if (!d) return '';
  const [a, m, x] = d.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(a!, m! - 1, x!));
}

/** Descarga un CSV (separado por punto y coma, como lo abre Excel en español) armado en el navegador. */
export function descargarCsv(nombre: string, cabeza: string[], filas: (string | number | null | undefined)[][]): void {
  const celda = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'number') return String(v).replace('.', ',');
    // Texto que Excel tomaría como fórmula: se antepone una comilla simple.
    const s = /^[=+\-@]/.test(v) ? `'${v}` : v;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const texto = '﻿' + [cabeza, ...filas].map((f) => f.map(celda).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
