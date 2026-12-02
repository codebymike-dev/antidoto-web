// De las respuestas de Alegra a las filas de la copia local (tablas fin_*). Funciones puras, con
// pruebas. La documentación de Alegra avisa varias cosas que aquí se toleran:
// - los montos llegan como número o como texto numérico ("2000.0000000000");
// - los ids son texto y algunos recursos ya los crean como UUID v7;
// - los campos sin valor pueden llegar en null o no llegar;
// - las facturas de compra traen `status` en la API y `state` en los webhooks;
// - la cuenta de un pago llega como `bankAccount` en la lista y como `account` en el detalle;
// - un documento en otra moneda trae `currency` con su tasa de cambio (solo con multimoneda).

type Obj = Record<string, unknown>;

const esObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const lista = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(esObj) : []);

/** Número de un monto que puede venir como número o texto; null si no es un número. */
export function num(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v.trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}
const monto = (v: unknown): number => num(v) ?? 0;

/** Texto no vacío, recortado; null si no hay. Los ids numéricos se pasan a texto. */
export function txt(v: unknown, max = 300): string | null {
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return s ? s.slice(0, max) : null;
}

/** AAAA-MM-DD válida (acepta "2026-01-15 10:30:00" y se queda con la fecha); null si no. */
export function dia(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const m = v.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const [, a, me, d] = m.map(Number) as [number, number, number, number];
  const f = new Date(Date.UTC(a, me - 1, d));
  return f.getUTCFullYear() === a && f.getUTCMonth() === me - 1 && f.getUTCDate() === d ? m[0]!.slice(0, 10) : null;
}

/**
 * Identificación sin puntos, espacios ni dígito de verificación, para cruzarla con el NIT de las
 * organizaciones del panel: "900.123.456-7" y "900123456" dan "900123456". Solo se quita lo que va
 * después del último guion si es un solo dígito (así lo escribe Alegra cuando hay DV).
 */
export function normalizarNit(v: unknown): string | null {
  const s = txt(v, 60);
  if (!s) return null;
  const sinDv = s.replace(/-\s*\d\s*$/, '');
  const digitos = sinDv.replace(/\D/g, '');
  return digitos.length >= 5 ? digitos : null;
}

/** Porcentaje de descuento de una línea (número o texto); los objetos de otros países no se usan. */
const descuento = (v: unknown): number => {
  const n = num(v);
  return n !== null && n > 0 && n <= 100 ? n / 100 : 0;
};

/** Base de una línea: precio por cantidad menos el descuento. Sin cantidad se toma 1. */
export function baseLinea(l: Obj): number {
  const precio = monto(l.price);
  const cantidad = num(l.quantity) ?? 1;
  return precio * cantidad * (1 - descuento(l.discount));
}

/** Factor para pasar a la moneda de la empresa. 1 si el documento está en ella o no trae tasa. */
export function factorMoneda(doc: Obj, monedaEmpresa: string): number {
  const c = doc.currency;
  if (!esObj(c)) return 1;
  const codigo = txt(c.code);
  const tasa = num(c.exchangeRate);
  if (!codigo || codigo === monedaEmpresa || !tasa || tasa <= 0) return 1;
  return tasa;
}
const codigoMoneda = (doc: Obj): string | null => (esObj(doc.currency) ? txt(doc.currency.code, 8) : null);

/** Redondeo a centavos para que las sumas no arrastren basura de coma flotante. */
const r2 = (n: number): number => Math.round(n * 100) / 100;

const contacto = (v: unknown): Obj => (esObj(v) ? v : {});
/** Identificación de un contacto: la de identificationObject (sin DV) o la de texto. */
const nitDe = (c: Obj): string | null => normalizarNit(esObj(c.identificationObject) ? c.identificationObject.number : null) ?? normalizarNit(c.identification);

/** Nombre de un contacto: texto, o el objeto por partes de los webhooks de contactos. */
const nombreDe = (c: Obj): string | null => {
  if (typeof c.name === 'string') return txt(c.name, 200);
  if (esObj(c.name)) return txt([c.name.firstName, c.name.secondName, c.name.lastName, c.name.secondLastName].filter((x) => typeof x === 'string' && x).join(' '), 200);
  return txt(c.fullname, 200);
};

/** Número visible del documento: prefijo más número, o el texto completo de la numeración. */
function numeroDe(doc: Obj): string | null {
  const nt = doc.numberTemplate;
  if (esObj(nt)) {
    const full = txt(nt.fullNumber, 60);
    if (full) return full;
    const n = txt(nt.number, 40);
    if (n) return `${txt(nt.prefix, 20) ?? ''}${n}`;
  }
  return txt(doc.number, 60);
}

/** Estado DIAN si Alegra lo trae: en stamp (legalStatus) o como emissionStatus. */
export function estadoDian(doc: Obj): string | null {
  const s = doc.stamp;
  if (esObj(s)) {
    const v = txt(s.legalStatus, 60) ?? txt(s.status, 60);
    if (v) return v;
  }
  return txt(doc.emissionStatus, 60) ?? txt(doc.emission_status, 60);
}

/** Clasifica el estado DIAN para las alertas del tablero. */
export function claseDian(estado: string | null): 'aceptada' | 'pendiente' | 'rechazada' | null {
  if (!estado) return null;
  const e = estado.toUpperCase();
  if (e.includes('REJECTED') || e.includes('RECHAZ')) return 'rechazada';
  if (e.includes('PENDING') || e.includes('WAITING') || e.includes('PENDIENTE')) return 'pendiente';
  if (e.includes('ACCEPTED') || e.includes('ACEPTAD') || e === 'SUCCESS' || e === 'VALID') return 'aceptada';
  return null;
}

export interface FilaFactura {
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
  pagado: number;
  saldo: number;
  moneda: string | null;
  vendedor: string | null;
  centroCosto: string | null;
  estadoDian: string | null;
}

export interface FilaLinea {
  orden: number;
  itemId: string | null;
  nombre: string | null;
  subtotal: number;
}

/** Factura de venta (GET /invoices). null si no trae id. */
export function factura(doc: unknown, monedaEmpresa = 'COP'): { fila: FilaFactura; lineas: FilaLinea[] } | null {
  if (!esObj(doc)) return null;
  const id = txt(doc.id, 64);
  if (!id) return null;
  const f = factorMoneda(doc, monedaEmpresa);
  const cliente = contacto(doc.client);
  const items = lista(doc.items);
  const lineas = items.map((l, orden) => ({ orden, itemId: txt(l.id, 64), nombre: txt(l.name, 200), subtotal: r2(baseLinea(l) * f) }));
  const total = monto(doc.total) * f;
  // Sin líneas (versión ligera), la base es el total: mejor un dato aproximado que un cero.
  const subtotal = lineas.length ? lineas.reduce((a, l) => a + l.subtotal, 0) : total;
  const pagado = monto(doc.totalPaid) * f;
  const saldo = num(doc.balance) !== null ? monto(doc.balance) * f : Math.max(0, total - pagado);
  return {
    fila: {
      id,
      numero: numeroDe(doc),
      fecha: dia(doc.date),
      vence: dia(doc.dueDate) ?? dia(doc.date),
      estado: txt(doc.status, 20) ?? 'open',
      clienteId: txt(cliente.id, 64),
      clienteNombre: nombreDe(cliente),
      clienteNit: nitDe(cliente),
      subtotal: r2(subtotal),
      total: r2(total),
      pagado: r2(pagado),
      saldo: r2(saldo),
      moneda: codigoMoneda(doc),
      vendedor: esObj(doc.seller) ? txt(doc.seller.name, 120) : null,
      centroCosto: esObj(doc.costCenter) ? (txt(doc.costCenter.name, 120) ?? txt(doc.costCenter.id, 64)) : null,
      estadoDian: estadoDian(doc),
    },
    lineas,
  };
}

export interface FilaCompra {
  id: string;
  numero: string | null;
  fecha: string | null;
  vence: string | null;
  estado: string;
  proveedorId: string | null;
  proveedorNombre: string | null;
  proveedorNit: string | null;
  subtotal: number;
  total: number;
  pagado: number;
  saldo: number;
  moneda: string | null;
  centroCosto: string | null;
}

export interface FilaGasto {
  orden: number;
  fecha: string | null;
  cuentaId: string | null;
  cuenta: string | null;
  subtotal: number;
}

/** Nombre con el que se agrupan los productos comprados (no traen cuenta contable en la factura). */
export const CUENTA_PRODUCTOS = 'Compras de productos';

/** Factura de proveedor o documento soporte (GET /bills). Sus cuentas contables van a fin_gastos. */
export function compra(doc: unknown, monedaEmpresa = 'COP'): { fila: FilaCompra; gastos: FilaGasto[] } | null {
  if (!esObj(doc)) return null;
  const id = txt(doc.id, 64);
  if (!id) return null;
  const f = factorMoneda(doc, monedaEmpresa);
  const proveedor = contacto(doc.provider ?? doc.client);
  const fecha = dia(doc.date);
  const compras = esObj(doc.purchases) ? doc.purchases : {};
  const gastos: FilaGasto[] = [];
  for (const c of lista(compras.categories)) gastos.push({ orden: gastos.length, fecha, cuentaId: txt(c.id, 64), cuenta: txt(c.name, 200), subtotal: r2(baseLinea(c) * f) });
  // Los webhooks traen las líneas en items (sin purchases); la lista, en purchases.items.
  for (const i of [...lista(compras.items), ...(esObj(doc.purchases) ? [] : lista(doc.items))]) gastos.push({ orden: gastos.length, fecha, cuentaId: null, cuenta: CUENTA_PRODUCTOS, subtotal: r2(baseLinea(i) * f) });
  const total = monto(doc.total) * f;
  const subtotal = num(doc.subtotal) !== null ? monto(doc.subtotal) * f : gastos.length ? gastos.reduce((a, g) => a + g.subtotal, 0) : total;
  const pagado = monto(doc.totalPaid) * f;
  const saldo = num(doc.balance) !== null ? monto(doc.balance) * f : Math.max(0, total - pagado);
  const numero = (esObj(doc.numberTemplate) ? numeroDe(doc) : null) ?? (esObj(doc.physicalDocument) ? txt(doc.physicalDocument.number, 60) : null);
  return {
    fila: {
      id,
      numero,
      fecha,
      vence: dia(doc.dueDate) ?? fecha,
      estado: txt(doc.status, 20) ?? txt(doc.state, 20) ?? 'open',
      proveedorId: txt(proveedor.id, 64),
      proveedorNombre: nombreDe(proveedor),
      proveedorNit: nitDe(proveedor),
      subtotal: r2(subtotal),
      total: r2(total),
      pagado: r2(pagado),
      saldo: r2(saldo),
      moneda: codigoMoneda(doc),
      centroCosto: esObj(doc.costCenter) ? (txt(doc.costCenter.name, 120) ?? txt(doc.costCenter.id, 64)) : null,
    },
    gastos,
  };
}

export interface FilaPago {
  id: string;
  tipo: 'in' | 'out';
  numero: string | null;
  fecha: string | null;
  estado: string;
  metodo: string | null;
  contactoId: string | null;
  contactoNombre: string | null;
  cuentaId: string | null;
  cuentaNombre: string | null;
  monto: number;
  documentos: string[];
}

/**
 * Pago recibido o egreso (GET /payments?type=in|out). El tipo lo pone quien llama (la lista se pide
 * filtrada por tipo). Un egreso que va directo a cuentas contables (sin factura de proveedor) deja
 * su gasto en fin_gastos; uno que paga facturas de compra no, porque ese gasto ya está en la compra.
 */
export function pago(doc: unknown, tipo: 'in' | 'out', monedaEmpresa = 'COP'): { fila: FilaPago; gastos: FilaGasto[] } | null {
  if (!esObj(doc)) return null;
  const id = txt(doc.id, 64);
  if (!id) return null;
  const f = factorMoneda(doc, monedaEmpresa);
  const fecha = dia(doc.date);
  const cuenta = esObj(doc.bankAccount) ? doc.bankAccount : esObj(doc.account) ? doc.account : {};
  const persona = contacto(doc.client);
  const facturas = lista(doc.invoices);
  const compras = lista(doc.bills);
  const categorias = lista(doc.categories);
  const gastos: FilaGasto[] =
    tipo === 'out' ? categorias.map((c, orden) => ({ orden, fecha, cuentaId: txt(c.id, 64), cuenta: txt(c.name, 200), subtotal: r2(baseLinea(c) * f) })) : [];
  // amount es el valor del pago; si no viene (la lista de ejemplo no lo trae), se suma lo que paga.
  const suma = [...facturas, ...compras].reduce((a, d) => a + monto(d.amount), 0) + categorias.reduce((a, c) => a + (num(c.total) ?? baseLinea(c)), 0);
  const valor = (num(doc.amount) ?? suma) * f;
  return {
    fila: {
      id,
      tipo,
      numero: txt(doc.number, 60),
      fecha,
      estado: txt(doc.status, 20) ?? 'open',
      metodo: txt(doc.paymentMethod, 40),
      contactoId: txt(persona.id, 64),
      contactoNombre: nombreDe(persona),
      cuentaId: txt(cuenta.id, 64),
      cuentaNombre: txt(cuenta.name, 120),
      monto: r2(valor),
      documentos: [...facturas, ...compras].map((d) => txt(d.id, 64)).filter((x): x is string => !!x),
    },
    gastos,
  };
}

export interface FilaNota {
  id: string;
  numero: string | null;
  fecha: string | null;
  estado: string;
  clienteId: string | null;
  clienteNombre: string | null;
  clienteNit: string | null;
  subtotal: number;
  total: number;
}

/** Nota crédito de venta (GET /credit-notes). */
export function nota(doc: unknown, monedaEmpresa = 'COP'): FilaNota | null {
  if (!esObj(doc)) return null;
  const id = txt(doc.id, 64);
  if (!id) return null;
  const f = factorMoneda(doc, monedaEmpresa);
  const cliente = contacto(doc.client);
  const items = lista(doc.items);
  const total = monto(doc.total) * f;
  const subtotal = items.length ? items.reduce((a, l) => a + baseLinea(l) * f, 0) : total;
  return {
    id,
    numero: numeroDe(doc),
    fecha: dia(doc.date),
    estado: txt(doc.status, 20) ?? 'open',
    clienteId: txt(cliente.id, 64),
    clienteNombre: nombreDe(cliente),
    clienteNit: nitDe(cliente),
    subtotal: r2(subtotal),
    total: r2(total),
  };
}

export interface FilaCuenta {
  id: string;
  nombre: string;
  numero: string | null;
  tipo: string;
  estado: string;
  saldo: number | null;
}

/** Cuenta de banco, caja o tarjeta (GET /bank-accounts?includeBalance=true). */
export function cuenta(doc: unknown): FilaCuenta | null {
  if (!esObj(doc)) return null;
  const id = txt(doc.id, 64);
  if (!id) return null;
  return {
    id,
    nombre: txt(doc.name, 120) ?? `Cuenta ${id}`,
    numero: txt(doc.number, 60),
    tipo: txt(doc.type, 20) ?? 'bank',
    estado: txt(doc.status, 20) ?? 'active',
    saldo: num(doc.balance),
  };
}

/** Empresa de Alegra (GET /company): lo que el panel muestra al probar la conexión. */
export interface Empresa {
  nombre: string | null;
  nit: string | null;
  moneda: string;
  version: string | null;
  zona: string | null;
}

export function empresa(doc: unknown): Empresa {
  const d = esObj(doc) ? doc : {};
  const id = esObj(d.identificationObject) ? d.identificationObject : null;
  const nit = id ? [txt(id.number, 40), txt(id.dv, 2)].filter(Boolean).join('-') : txt(d.identification, 40);
  return {
    nombre: txt(d.name, 200),
    nit: nit || null,
    moneda: (esObj(d.currency) ? txt(d.currency.code, 8) : null) ?? 'COP',
    version: txt(d.applicationVersion, 40),
    zona: txt(d.timezone, 60),
  };
}
