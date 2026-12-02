// Finanzas con Alegra: normalización de respuestas (montos como texto, NIT con DV, multimoneda),
// cálculos del tablero, sincronización por pasadas contra una Alegra simulada (paginación de 30,
// borrados en dos pasadas, avisos de webhooks), firma de los webhooks, permisos, rutas del panel,
// facturas en el portal y la conexión OAuth del servidor MCP de reportes.
import { describe, test, expect, beforeAll, beforeEach } from 'vitest';
import { createHmac } from 'node:crypto';
import { prepararPruebas, APP } from './ayudas';
import { consulta } from './entorno';
import * as N from '../src/finanzas/normalizar';
import * as C from '../src/finanzas/calculos';
import { firmaValida, interpretar } from '../src/finanzas/webhook';
import { urlWebhook } from '../src/finanzas/suscripciones';
import { mensajeRpc, contenidoHerramienta } from '../src/finanzas/mcp';
import { aBalance, aFlujo, aResultados, validarPedido } from '../src/finanzas/reportes';
import { cifrar, descifrar } from '../src/finanzas/cifrado';
import { urlPdf } from '../src/finanzas/portal';
import { motivoDeStatus } from '../src/finanzas/alegra';
import { puede } from '../src/permisos';
import type { Env } from '../src/env';

const HOY = C.hoy();
const hace = (d: number) => C.sumarDias(HOY, -d);

// Alegra simulada -------------------------------------------------------------------------

type Doc = Record<string, unknown>;
const alegra = {
  invoices: [] as Doc[],
  bills: [] as Doc[],
  paymentsIn: [] as Doc[],
  paymentsOut: [] as Doc[],
  creditNotes: [] as Doc[],
  bankAccounts: [] as Doc[],
  suscripciones: [] as Doc[],
  llamadas: [] as string[],
  limite: false,
  pdf: true,
};
const EMAIL = 'contabilidad@antidoto.test';
const TOKEN = 'token-de-prueba';
const BASIC = `Basic ${Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64')}`;

/** Respuesta paginada como la de Alegra (start, limit, metadata=true). */
function paginar(lista: Doc[], u: URL): Response {
  const start = Number(u.searchParams.get('start') ?? 0);
  const limit = Number(u.searchParams.get('limit') ?? 30);
  if (limit > 30) return Response.json({ code: 903, message: 'limit' }, { status: 400 });
  const datos = lista.slice(start, start + limit);
  return u.searchParams.get('metadata') === 'true' ? Response.json({ metadata: { total: lista.length }, data: datos }) : Response.json(datos);
}

const mcp = { tokens: 0, renovaciones: 0, sesion: 'ses-1', registro: 0, rechazarAcceso: false };

const p = prepararPruebas(async (url, init) => {
  if (url.startsWith('https://api.alegra.com/api/v1')) {
    const u = new URL(url);
    const ruta = u.pathname.replace('/api/v1', '');
    const metodo = init?.method ?? 'GET';
    alegra.llamadas.push(`${metodo} ${ruta}${u.search}`);
    if (new Headers(init?.headers).get('authorization') !== BASIC) return Response.json({ code: 401, message: 'No autorizado' }, { status: 401 });
    if (alegra.limite) return new Response('{"message":"limite"}', { status: 429, headers: { 'x-rate-limit-reset': '42' } });
    const cab = { 'x-rate-limit-limit': '150', 'x-rate-limit-remaining': '140', 'x-rate-limit-reset': '30' };
    const con = (r: Response) => {
      for (const [k, v] of Object.entries(cab)) r.headers.set(k, v);
      return r;
    };
    if (ruta === '/company') return con(Response.json({ name: 'Antídoto SAS', identificationObject: { number: '901234567', dv: '8' }, currency: { code: 'COP' }, applicationVersion: 'colombia' }));
    if (ruta === '/invoices') {
      const ids = u.searchParams.get('id');
      if (ids) return con(Response.json(alegra.invoices.filter((f) => ids.split(',').includes(String(f.id)))));
      return con(paginar(alegra.invoices, u));
    }
    const mi = ruta.match(/^\/invoices\/(.+)$/);
    if (mi) {
      const f = alegra.invoices.find((x) => x.id === mi[1]);
      if (!f) return Response.json({ code: 404, message: 'no' }, { status: 404 });
      return con(Response.json({ ...f, ...(alegra.pdf && u.searchParams.get('fields') === 'pdf' ? { pdf: `https://cdn.alegra.test/pdf/${f.id}.pdf` } : {}) }));
    }
    if (ruta === '/bills') {
      if (u.searchParams.get('type') !== 'all') return Response.json({ message: 'falta type' }, { status: 400 });
      return con(paginar(alegra.bills, u));
    }
    const mb = ruta.match(/^\/bills\/(.+)$/);
    if (mb) {
      const b = alegra.bills.find((x) => x.id === mb[1]);
      return b ? con(Response.json(b)) : Response.json({ code: 404, message: 'no' }, { status: 404 });
    }
    if (ruta === '/payments') return con(paginar(u.searchParams.get('type') === 'out' ? alegra.paymentsOut : alegra.paymentsIn, u));
    if (ruta === '/credit-notes') return con(paginar(alegra.creditNotes, u));
    if (ruta === '/bank-accounts') return con(paginar(alegra.bankAccounts, u));
    if (ruta === '/webhooks/subscriptions' && metodo === 'GET') return con(Response.json({ subscriptions: alegra.suscripciones }));
    if (ruta === '/webhooks/subscriptions' && metodo === 'POST') {
      const b = JSON.parse(String(init!.body)) as { event: string; url: string };
      const s = { id: `sub-${alegra.suscripciones.length + 1}`, event: b.event, url: b.url, status: 'ACTIVE', signed: true };
      alegra.suscripciones.push(s);
      return con(Response.json({ subscription: s, signingSecret: `whsec_${s.id}` }, { status: 201 }));
    }
    const ms = ruta.match(/^\/webhooks\/subscriptions\/(.+)$/);
    if (ms && metodo === 'DELETE') {
      alegra.suscripciones = alegra.suscripciones.filter((s) => s.id !== ms[1]);
      return con(new Response(null, { status: 204 }));
    }
    return Response.json({ message: 'no existe' }, { status: 404 });
  }
  // OAuth y MCP de Alegra.
  if (url === 'https://mcp.alegra.com/.well-known/oauth-protected-resource') return Response.json({ resource: 'https://mcp.alegra.com', authorization_servers: ['https://auth-api.alegra.com'] });
  if (url === 'https://auth-api.alegra.com/.well-known/oauth-authorization-server')
    return Response.json({ authorization_endpoint: 'https://auth-api.alegra.com/oauth/authorize', token_endpoint: 'https://auth-api.alegra.com/oauth/token', registration_endpoint: 'https://auth-api.alegra.com/oauth/register' });
  if (url === 'https://auth-api.alegra.com/oauth/register') {
    mcp.registro++;
    const b = JSON.parse(String(init!.body));
    expect(b.token_endpoint_auth_method).toBe('none');
    return Response.json({ client_id: 'cliente-panel', redirect_uris: b.redirect_uris }, { status: 201 });
  }
  if (url === 'https://auth-api.alegra.com/oauth/token') {
    const b = new URLSearchParams(String(init!.body));
    if (b.get('grant_type') === 'authorization_code') {
      if (b.get('code') !== 'codigo-bueno' || !b.get('code_verifier')) return Response.json({ error: 'invalid_grant' }, { status: 400 });
      mcp.tokens++;
      return Response.json({ access_token: 'acceso-1', refresh_token: 'renovar-1', expires_in: 3600, token_type: 'Bearer' });
    }
    if (b.get('grant_type') === 'refresh_token') {
      mcp.renovaciones++;
      return Response.json({ access_token: `acceso-r${mcp.renovaciones}`, expires_in: 3600 });
    }
  }
  if (url === 'https://mcp.alegra.com/mcp') {
    const auth = new Headers(init?.headers).get('authorization');
    if (mcp.rechazarAcceso || !auth?.startsWith('Bearer acceso')) return new Response('', { status: 401 });
    const b = JSON.parse(String(init!.body));
    if (!('id' in b)) return new Response(null, { status: 202 });
    if (b.method === 'initialize') return Response.json({ jsonrpc: '2.0', id: b.id, result: { protocolVersion: '2025-06-18', capabilities: {} } }, { headers: { 'mcp-session-id': mcp.sesion } });
    expect(new Headers(init?.headers).get('mcp-session-id')).toBe(mcp.sesion);
    const datos =
      b.params.name === 'reports_get_profit_and_loss'
        ? { income: [{ name: 'Ingresos operacionales', total: '58200000', children: [{ name: 'Ventas', contableCode: '4135', total: 58200000 }] }], cost: [{ name: 'Costo de ventas', total: 31450000 }], expense: [{ name: 'Gastos', total: 12680000 }], totals: { income: 58200000, cost: 31450000, expense: 12680000, netIncome: 14070000 } }
        : { error: 'otra' };
    // Respuesta en SSE, como puede llegar del servidor MCP.
    return new Response(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: b.id, result: { content: [{ type: 'text', text: JSON.stringify(datos) }] } })}\n\n`, { headers: { 'content-type': 'text/event-stream' } });
  }
  if (url.startsWith('https://auth-api.alegra.com/') || url.startsWith('https://mcp.alegra.com/')) return new Response('', { status: 404 });
  return null;
});

const configurar = (env: Env) => {
  env.ALEGRA_EMAIL = EMAIL;
  env.ALEGRA_TOKEN = TOKEN;
  env.FINANZAS_CLAVE = 'clave-de-finanzas-para-pruebas-con-32-o-mas';
};

const factura = (id: number, o: Partial<Doc> = {}): Doc => ({
  id: String(id),
  numberTemplate: { prefix: 'FE', number: String(id) },
  date: hace(10),
  dueDate: hace(-20),
  status: 'open',
  client: { id: '5', name: 'Ruta 5 SAS', identification: '900.123.456-7' },
  items: [{ id: '1', name: 'Taller vivencial', price: '1000000', quantity: 2, discount: '10' }],
  total: '2142000.00',
  totalPaid: 0,
  balance: '2142000.00',
  stamp: { legalStatus: 'STAMPED_AND_ACCEPTED' },
  ...o,
});

let admin = '';
let comercial = '';
let lectura = '';
const ORG = '00000000-0000-4000-8000-0000000000f1';
const ORG_OTRA = '00000000-0000-4000-8000-0000000000f2';
const PROYECTO = '00000000-0000-4000-8000-0000000000f3';
const enviar = (ck: string, ruta: string, metodo = 'GET', cuerpo?: unknown) => p.conSesion(ck, ruta, { method: metodo, ...(cuerpo !== undefined ? { body: JSON.stringify(cuerpo) } : {}) });
const leer = async <T = Record<string, any>>(r: Response | Promise<Response>) => (await (await r).json()) as T;

beforeAll(async () => {
  admin = await p.entrarComo('admin-fin@antidoto.co', 'admin');
  comercial = await p.entrarComo('com-fin@antidoto.co', 'comercial');
  lectura = await p.entrarComo('lec-fin@antidoto.co', 'lectura');
  const t = Date.now();
  await consulta(p.env.DB, 'insert into organizaciones (id, nombre, nit, creado, actualizado) values (?, ?, ?, ?, ?)', ORG, 'Ruta 5', '900123456-7', t, t).run();
  await consulta(p.env.DB, 'insert into organizaciones (id, nombre, nit, creado, actualizado) values (?, ?, ?, ?, ?)', ORG_OTRA, 'Otra', '800999111', t, t).run();
  await consulta(p.env.DB, "insert into proyectos (id, codigo, organizacion_id, nombre, linea, estado, valor, creado, actualizado) values (?, 'P-F1', ?, 'Taller anual', 'formaciones', 'en_curso', 5000000, ?, ?)", PROYECTO, ORG, t, t).run();
});

// Funciones puras ---------------------------------------------------------------------------

describe('normalización', () => {
  test('montos como texto o número, y basura como null', () => {
    expect(N.num('2000.0000000000')).toBe(2000);
    expect(N.num(15)).toBe(15);
    expect(N.num('')).toBeNull();
    expect(N.num('abc')).toBeNull();
    expect(N.num(null)).toBeNull();
  });

  test('NIT sin puntos ni dígito de verificación', () => {
    expect(N.normalizarNit('900.123.456-7')).toBe('900123456');
    expect(N.normalizarNit('900123456')).toBe('900123456');
    expect(N.normalizarNit(' 1.020.304.050 ')).toBe('1020304050');
    expect(N.normalizarNit('123')).toBeNull();
    expect(N.normalizarNit(null)).toBeNull();
  });

  test('fechas válidas y con hora', () => {
    expect(N.dia('2026-02-28 10:00:00')).toBe('2026-02-28');
    expect(N.dia('2026-02-30')).toBeNull();
    expect(N.dia(20260101)).toBeNull();
  });

  test('factura: base de las líneas con descuento, saldo y NIT del objeto de identificación', () => {
    const r = N.factura(factura(7, { client: { id: '5', name: 'Ruta 5', identificationObject: { number: '900123456', dv: '7' }, identification: 'otra' } }))!;
    expect(r.fila.subtotal).toBe(1800000);
    expect(r.fila.total).toBe(2142000);
    expect(r.fila.saldo).toBe(2142000);
    expect(r.fila.numero).toBe('FE7');
    expect(r.fila.clienteNit).toBe('900123456');
    expect(r.fila.estadoDian).toBe('STAMPED_AND_ACCEPTED');
    expect(r.lineas).toEqual([{ orden: 0, itemId: '1', nombre: 'Taller vivencial', subtotal: 1800000 }]);
  });

  test('otra moneda se pasa a la de la empresa con la tasa', () => {
    const r = N.factura(factura(8, { currency: { code: 'USD', exchangeRate: '4000' }, items: [{ id: '1', price: 100, quantity: 1 }], total: 119, balance: 119 }), 'COP')!;
    expect(r.fila.subtotal).toBe(400000);
    expect(r.fila.total).toBe(476000);
    expect(r.fila.moneda).toBe('USD');
    expect(N.factura(factura(9, { currency: { code: 'COP', exchangeRate: 1 } }), 'COP')!.fila.total).toBe(2142000);
  });

  test('sin id no hay fila', () => {
    expect(N.factura({ total: 1 })).toBeNull();
    expect(N.compra(null)).toBeNull();
  });

  test('compra: estado en status o state, cuentas contables y productos', () => {
    const r = N.compra({ id: 'b1', date: hace(3), state: 'open', provider: { id: '9', name: 'Proveedor' }, purchases: { categories: [{ id: '5012', name: 'Arriendo', price: '300000', quantity: 1 }], items: [{ id: '3', price: 50000, quantity: 2 }] }, total: 476000, balance: 476000 })!;
    expect(r.fila.estado).toBe('open');
    expect(r.gastos.map((g) => [g.cuenta, g.subtotal])).toEqual([
      ['Arriendo', 300000],
      [N.CUENTA_PRODUCTOS, 100000],
    ]);
    expect(r.fila.subtotal).toBe(400000);
  });

  test('pago: monto calculado si no viene, cuenta en bankAccount o account, gasto directo en egresos', () => {
    const entra = N.pago({ id: 'p1', date: hace(1), status: 'open', bankAccount: { id: '1', name: 'Bancolombia' }, invoices: [{ id: '7', amount: '1000' }, { id: '8', amount: 500 }] }, 'in')!;
    expect(entra.fila.monto).toBe(1500);
    expect(entra.fila.cuentaNombre).toBe('Bancolombia');
    expect(entra.fila.documentos).toEqual(['7', '8']);
    expect(entra.gastos).toEqual([]);
    const sale = N.pago({ id: 'p2', date: hace(1), amount: 200000, account: { id: '2', name: 'Caja' }, categories: [{ id: '51', name: 'Transporte', price: 200000, quantity: 1 }] }, 'out')!;
    expect(sale.fila.cuentaNombre).toBe('Caja');
    expect(sale.gastos.map((g) => g.cuenta)).toEqual(['Transporte']);
  });

  test('estado DIAN', () => {
    expect(N.claseDian('STAMPED_AND_REJECTED')).toBe('rechazada');
    expect(N.claseDian('STAMPED_AND_WAITING_RESPONSE')).toBe('pendiente');
    expect(N.claseDian('STAMPED_AND_ACCEPTED_WITH_OBSERVATIONS')).toBe('aceptada');
    expect(N.claseDian(null)).toBeNull();
  });

  test('códigos de Alegra a motivos', () => {
    expect(motivoDeStatus(401)).toBe('credenciales');
    expect(motivoDeStatus(402)).toBe('plan');
    expect(motivoDeStatus(429)).toBe('limite');
  });
});

describe('cálculos', () => {
  test('periodos en fechas de Colombia con sus comparaciones', () => {
    const m = C.periodo('mes', '2026-03-31');
    expect([m.desde, m.hasta]).toEqual(['2026-03-01', '2026-03-31']);
    expect(m.anterior).toEqual({ desde: '2026-02-01', hasta: '2026-02-28' });
    expect(m.anioAnterior).toEqual({ desde: '2025-03-01', hasta: '2025-03-31' });
    const a = C.periodo('mes_anterior', '2026-01-15');
    expect([a.desde, a.hasta]).toEqual(['2025-12-01', '2025-12-31']);
    expect(a.anterior).toEqual({ desde: '2025-11-01', hasta: '2025-11-30' });
    const t = C.periodo('trimestre', '2026-05-10');
    expect(t.desde).toBe('2026-04-01');
    const d = C.periodo('12m', '2026-05-10');
    expect(d.desde).toBe('2025-05-11');
    expect(C.aPeriodo('otro')).toBe('mes');
  });

  test('edades de cartera', () => {
    expect(C.edad('2026-05-10', '2026-05-10')).toBe('al_dia');
    expect(C.edad('2026-05-09', '2026-05-10')).toBe('d1_30');
    expect(C.edad('2026-03-01', '2026-05-10')).toBe('d61_90');
    expect(C.edad('2025-01-01', '2026-05-10')).toBe('d90');
    const tramos = C.edades(
      [
        { vence: '2026-05-20', saldo: 100, estado: 'open' },
        { vence: '2026-04-30', saldo: 50, estado: 'open' },
        { vence: '2026-04-30', saldo: 50, estado: 'closed' },
      ],
      '2026-05-10',
    );
    expect(tramos.find((t) => t.edad === 'al_dia')!.monto).toBe(100);
    expect(tramos.find((t) => t.edad === 'd1_30')).toEqual({ edad: 'd1_30', monto: 50, documentos: 1 });
  });

  test('ventas sin borradores ni anuladas y menos notas crédito', () => {
    const f = (estado: string, subtotal: number): C.Factura => ({ id: estado, numero: null, fecha: '2026-05-02', vence: null, estado, clienteId: '1', clienteNombre: 'X', clienteNit: null, subtotal, total: subtotal, saldo: 0, estadoDian: null });
    const r = { desde: '2026-05-01', hasta: '2026-05-31' };
    const notas: C.Nota[] = [{ fecha: '2026-05-03', estado: 'open', subtotal: 30, clienteId: '1', clienteNombre: 'X', clienteNit: null }];
    expect(C.ventas([f('open', 100), f('closed', 200), f('draft', 999), f('void', 999)], notas, r)).toBe(270);
    expect(C.variacion(150, 100)).toBe(0.5);
    expect(C.variacion(5, 0)).toBeNull();
  });

  test('ventas por servicio con lo no mapeado al final', () => {
    const fact: C.Factura[] = [{ id: 'a', numero: null, fecha: '2026-05-02', vence: null, estado: 'open', clienteId: null, clienteNombre: null, clienteNit: null, subtotal: 0, total: 0, saldo: 0, estadoDian: null }];
    const lineas: C.Linea[] = [
      { facturaId: 'a', itemId: '1', nombre: 'Taller', subtotal: 100 },
      { facturaId: 'a', itemId: '2', nombre: 'Otra', subtotal: 300 },
    ];
    const r = C.ventasPorServicio(lineas, fact, new Map([['1', 'formaciones']]), { desde: '2026-05-01', hasta: '2026-05-31' });
    expect(r).toEqual([
      { servicio: 'formaciones', monto: 100 },
      { servicio: C.SIN_ASIGNAR, monto: 300 },
    ]);
  });

  test('días de cobro y doce meses de serie', () => {
    const f: C.Factura = { id: 'a', numero: null, fecha: '2026-05-02', vence: '2026-06-01', estado: 'open', clienteId: null, clienteNombre: null, clienteNit: null, subtotal: 900, total: 900, saldo: 450, estadoDian: null };
    expect(C.diasDeCobro([f], '2026-05-10')).toBe(45);
    expect(C.diasDeCobro([], '2026-05-10')).toBeNull();
    const s = C.serieMensual([f], [], [], [], '2026-05-10');
    expect(s).toHaveLength(12);
    expect(s[0]!.mes).toBe('2025-06');
    expect(s.at(-1)).toEqual({ mes: '2026-05', ventas: 900, gastos: 0, recaudo: 0, egresos: 0 });
  });
});

describe('firma de los webhooks', () => {
  const secreto = 'whsec_abc123';
  const cuerpo = '{"subject":"new-invoice","message":{"invoice":{"id":"7"}}}';
  const ts = '1767225600';
  const firma = createHmac('sha256', secreto).update(`${ts}.${cuerpo}`).digest('hex');

  test('acepta cualquiera de las firmas v1 y rechaza lo alterado o viejo', async () => {
    expect(await firmaValida(cuerpo, ts, `v1=${firma}`, [secreto], 1767225600)).toBe(true);
    expect(await firmaValida(cuerpo, ts, `v1=${'0'.repeat(64)},v1=${firma}`, [secreto], 1767225700)).toBe(true);
    expect(await firmaValida(cuerpo, ts, `v1=${firma}`, ['whsec_otro', secreto], 1767225600)).toBe(true);
    expect(await firmaValida(`${cuerpo} `, ts, `v1=${firma}`, [secreto], 1767225600)).toBe(false);
    expect(await firmaValida(cuerpo, ts, `v1=${firma}`, [secreto], 1767225600 + 301)).toBe(false);
    expect(await firmaValida(cuerpo, ts, `v0=${firma}`, [secreto], 1767225600)).toBe(false);
    expect(await firmaValida(cuerpo, null, `v1=${firma}`, [secreto], 1767225600)).toBe(false);
  });

  test('solo interesan facturas de venta y de compra', () => {
    expect(interpretar({ subject: 'edit-bill', message: { bill: { id: 'b1' } } })).toEqual({ recurso: 'compra', id: 'b1', borrado: false });
    expect(interpretar({ subject: 'delete-invoice', message: { invoice: { id: 3 } } })).toEqual({ recurso: 'factura', id: '3', borrado: true });
    expect(interpretar({ subject: 'new-client', message: { client: { id: '1' } } })).toBeNull();
  });

  test('la URL registrada va sin esquema y solo en un dominio público con HTTPS', () => {
    expect(urlWebhook('https://antidotocolombia.com')).toBe('antidotocolombia.com/v1/alegra/webhook');
    expect(urlWebhook('http://127.0.0.1:8787')).toBeNull();
    expect(urlWebhook('https://localhost')).toBeNull();
  });
});

describe('MCP y reportes', () => {
  test('lee respuestas JSON y SSE', () => {
    expect(mensajeRpc('{"jsonrpc":"2.0","id":3,"result":{"x":1}}', 'application/json', 3)).toEqual({ jsonrpc: '2.0', id: 3, result: { x: 1 } });
    const sse = 'event: message\ndata: {"jsonrpc":"2.0","method":"ping"}\n\nevent: message\ndata: {"jsonrpc":"2.0","id":4,"result":{}}\n\n';
    expect(mensajeRpc(sse, 'text/event-stream', 4)).toEqual({ jsonrpc: '2.0', id: 4, result: {} });
    expect(mensajeRpc('no json', 'application/json', 1)).toBeNull();
  });

  test('contenido de la herramienta: structuredContent, JSON en texto o error', () => {
    expect(contenidoHerramienta({ structuredContent: { a: 1 }, content: [] })).toEqual({ a: 1 });
    expect(contenidoHerramienta({ content: [{ type: 'text', text: '{"b":2}' }] })).toEqual({ b: 2 });
    expect(() => contenidoHerramienta({ isError: true, content: [{ type: 'text', text: 'sin permiso' }] })).toThrow(/sin permiso/);
  });

  test('estado de resultados, balance y flujo a la forma común', () => {
    const r = aResultados({ income: [{ name: 'Ingresos', total: '100', children: [{ name: 'Ventas', contableCode: '4135', total: 100 }] }], expense: [{ name: 'Gastos', total: 30 }] }, '2026-01-01', '2026-03-31');
    expect(r.totales).toEqual({ ingresos: 100, costos: 0, gastos: 30, utilidad: 70 });
    expect(r.secciones[0]!.cuentas[0]!.hijos[0]).toEqual({ nombre: 'Ventas', codigo: '4135', valor: 100, hijos: [] });
    const b = aBalance({ '2026-09-30': { assets: [{ name: 'Bancos', balance: '500' }], liabilities: [], equity: [], sectionTotals: { assets: 500, liabilities: 0, equity: 500 } } }, '2026-09-30');
    expect(b.totales).toEqual({ activos: 500, pasivos: 0, patrimonio: 500 });
    const f = aFlujo({ currency: 'COP', monthly: [{ month: '2026-09', sections: [{ code: 'INCOME', amount: 10 }, { code: 'EXPENSES', amount: 4 }] }] }, '2026-09-01', '2026-09-30');
    expect(f.meses).toEqual([{ mes: '2026-09', inicial: null, ingresos: 10, egresos: 4, balance: 6, final: null }]);
  });

  test('valida los pedidos de reporte', () => {
    expect(validarPedido('resultados', '2026-01-01', '2026-03-31')).toEqual({ tipo: 'resultados', desde: '2026-01-01', hasta: '2026-03-31' });
    expect(validarPedido('balance', null, '2026-03-31')).toEqual({ tipo: 'balance', desde: '2026-03-31', hasta: '2026-03-31' });
    expect(validarPedido('resultados', '2026-04-01', '2026-03-31')).toBeNull();
    expect(validarPedido('resultados', '2020-01-01', '2026-03-31')).toBeNull();
    expect(validarPedido('otro', '2026-01-01', '2026-03-31')).toBeNull();
  });

  test('cifrado de tokens: ida y vuelta, y nada con otra clave', async () => {
    const env = { FINANZAS_CLAVE: 'a'.repeat(40) } as Env;
    const c = await cifrar(env, 'secreto');
    expect(c).not.toContain('secreto');
    expect(await descifrar(env, c)).toBe('secreto');
    expect(await descifrar({ FINANZAS_CLAVE: 'b'.repeat(40) } as Env, c)).toBeNull();
  });

  test('URL del PDF solo si es HTTPS', () => {
    expect(urlPdf({ pdf: 'https://x.test/a.pdf' })).toBe('https://x.test/a.pdf');
    expect(urlPdf({ pdf: { url: 'https://x.test/b.pdf' } })).toBe('https://x.test/b.pdf');
    expect(urlPdf({ pdf: 'http://x.test/a.pdf' })).toBeNull();
  });
});

// Punta a punta -------------------------------------------------------------------------------

describe('permisos', () => {
  test('solo admin y dev gestionan; nadie más ve Finanzas', () => {
    expect(puede('admin', 'finanzas.gestionar')).toBe(true);
    expect(puede('dev', 'finanzas.ver')).toBe(true);
    for (const rol of ['comercial', 'produccion', 'contenido', 'lectura']) expect(puede(rol, 'finanzas.ver')).toBe(false);
  });

  test('las rutas responden 403 sin permiso', async () => {
    expect((await enviar(comercial, '/admin/api/finanzas/resumen')).status).toBe(403);
    expect((await enviar(lectura, '/admin/api/finanzas/estado')).status).toBe(403);
    expect((await enviar(lectura, `/admin/api/organizaciones/${ORG}/finanzas`)).status).toBe(403);
  });
});

describe('sin Alegra configurada', () => {
  test('el estado lo dice y sincronizar responde 409', async () => {
    const e = await leer(enviar(admin, '/admin/api/finanzas/estado'));
    expect(e.configurada).toBe(false);
    expect(e.puedeGestionar).toBe(true);
    const s = await enviar(admin, '/admin/api/finanzas/sincronizar', 'POST');
    expect(s.status).toBe(409);
    expect((await enviar(admin, '/admin/api/finanzas/probar', 'POST')).status).toBe(409);
  });
});

describe('con Alegra', () => {
  beforeAll(() => {
    configurar(p.env);
    alegra.invoices = Array.from({ length: 35 }, (_, i) => factura(i + 1, { date: hace(i), dueDate: hace(-30) }));
    // Una vencida hace 45 días, una pagada, una anulada y una rechazada por la DIAN.
    alegra.invoices[2] = factura(3, { date: hace(75), dueDate: hace(45) });
    alegra.invoices[3] = factura(4, { status: 'closed', balance: 0, totalPaid: 2142000 });
    alegra.invoices[4] = factura(5, { status: 'void' });
    alegra.invoices[5] = factura(6, { stamp: { legalStatus: 'STAMPED_AND_REJECTED' }, client: { id: '8', name: 'Otro cliente', identification: '800999111' } });
    alegra.bills = [{ id: 'b1', date: hace(2), dueDate: hace(-5), status: 'open', provider: { id: '9', name: 'Arriendos SAS' }, purchases: { categories: [{ id: '5120', name: 'Arrendamientos', price: '1000000', quantity: 1 }] }, total: 1000000, balance: '1000000' }];
    alegra.paymentsIn = [{ id: 'pi1', date: hace(1), status: 'open', bankAccount: { id: '1', name: 'Bancolombia' }, invoices: [{ id: '4', amount: '2142000' }] }];
    alegra.paymentsOut = [{ id: 'po1', date: hace(1), amount: 150000, status: 'open', account: { id: '2', name: 'Caja general' }, categories: [{ id: '5195', name: 'Transporte', price: 150000, quantity: 1 }] }];
    alegra.creditNotes = [{ id: 'nc1', date: hace(1), status: 'open', client: { id: '5', name: 'Ruta 5 SAS', identification: '900123456' }, items: [{ price: 100000, quantity: 1 }], total: 119000 }];
    alegra.bankAccounts = [
      { id: '1', name: 'Bancolombia', type: 'bank', status: 'active', balance: '12000000' },
      { id: '2', name: 'Caja general', type: 'cash', status: 'active', balance: 500000 },
      { id: '3', name: 'Tarjeta', type: 'credit-card', status: 'active', balance: -300000 },
    ];
  });

  test('probar la conexión guarda la empresa', async () => {
    const r = await leer(enviar(admin, '/admin/api/finanzas/probar', 'POST'));
    expect(r.empresa).toEqual({ nombre: 'Antídoto SAS', nit: '901234567-8', moneda: 'COP', version: 'colombia', zona: null });
  });

  test('credenciales malas: motivo claro', async () => {
    p.env.ALEGRA_TOKEN = 'malo';
    const r = await enviar(admin, '/admin/api/finanzas/probar', 'POST');
    expect(r.status).toBe(502);
    expect((await leer(r)).motivo).toBe('credenciales');
    p.env.ALEGRA_TOKEN = TOKEN;
  });

  test('sincroniza todo en páginas de 30 sin pasarse', async () => {
    alegra.llamadas = [];
    const r = await leer(enviar(admin, '/admin/api/finanzas/sincronizar', 'POST'));
    expect(r.error).toBeNull();
    expect(r.completa).toBe(true);
    expect(alegra.llamadas.filter((l) => l.startsWith('GET /invoices?')).length).toBe(2);
    expect(alegra.llamadas.every((l) => !l.includes('limit=') || l.includes('limit=30'))).toBe(true);
    expect(alegra.llamadas.some((l) => l.startsWith('GET /bills?') && l.includes('type=all') && l.includes('order_field=date'))).toBe(true);
    expect(alegra.llamadas.some((l) => l.startsWith('GET /payments?') && l.includes('type=out') && l.includes('fields=categories%2Cbills'))).toBe(true);
    expect(await consulta(p.env.DB, 'select count(*) n from fin_facturas').first('n')).toBe(35);
    expect(await consulta(p.env.DB, 'select count(*) n from fin_cuentas').first('n')).toBe(3);
  });

  test('el resumen cuadra con los datos', async () => {
    const r = await leer(enviar(admin, '/admin/api/finanzas/resumen?periodo=12m'));
    expect(r.vacio).toBe(false);
    expect(r.caja).toMatchObject({ disponible: 12500000, tarjetas: -300000 });
    // 33 emitidas (sin la anulada; la pagada sí cuenta) de 1.800.000 de base, menos la nota de 100.000.
    expect(r.ventas.actual).toBe(34 * 1800000 - 100000);
    expect(r.gastos.actual).toBe(1150000);
    expect(r.recaudo.actual).toBe(2142000);
    expect(r.egresos.actual).toBe(150000);
    expect(r.cartera.vencida).toBe(2142000);
    expect(r.cartera.documentos).toBe(33);
    expect(r.porPagar.total).toBe(1000000);
    expect(r.dian).toEqual({ rechazadas: 1, pendientes: 0, informado: true });
    expect(r.deudores[0].organizacion).toEqual({ id: ORG, nombre: 'Ruta 5' });
    expect(r.servicios).toEqual([{ servicio: 'sin_asignar', monto: 34 * 1800000 }]);
    expect(r.serie).toHaveLength(12);
  });

  test('mapa de ítems: las ventas pasan a su línea de servicio', async () => {
    const i = await leer(enviar(admin, '/admin/api/finanzas/items'));
    expect(i.items[0]).toMatchObject({ itemId: '1', nombre: 'Taller vivencial', servicio: null });
    expect((await enviar(admin, '/admin/api/finanzas/items', 'PUT', { itemId: '1', servicio: 'no-existe' })).status).toBe(400);
    expect((await enviar(admin, '/admin/api/finanzas/items', 'PUT', { itemId: '1', servicio: 'formaciones' })).status).toBe(200);
    const r = await leer(enviar(admin, '/admin/api/finanzas/resumen?periodo=12m'));
    expect(r.servicios).toEqual([{ servicio: 'formaciones', monto: 34 * 1800000 }]);
  });

  test('cartera, por pagar, facturas y gastos', async () => {
    const ca = await leer(enviar(admin, '/admin/api/finanzas/cartera'));
    expect(ca.documentos[0]).toMatchObject({ numero: 'FE3', diasVencida: 45, edad: 'd31_60', organizacion: { id: ORG } });
    const pp = await leer(enviar(admin, '/admin/api/finanzas/pagar'));
    expect(pp.documentos).toHaveLength(1);
    expect(pp.documentos[0]).toMatchObject({ proveedor: 'Arriendos SAS', dias: 5 });
    const fa = await leer(enviar(admin, '/admin/api/finanzas/facturas?q=FE3'));
    expect(fa.facturas.map((f: { numero: string }) => f.numero)).toContain('FE3');
    expect((await leer(enviar(admin, '/admin/api/finanzas/facturas?estado=vencida'))).total).toBe(1);
    expect((await leer(enviar(admin, '/admin/api/finanzas/facturas?estado=dian'))).facturas[0].dian).toBe('rechazada');
    expect((await leer(enviar(admin, '/admin/api/finanzas/facturas?q=900.123.456-7'))).total).toBe(34);
    const ga = await leer(enviar(admin, '/admin/api/finanzas/gastos?periodo=12m'));
    expect(ga.total).toBe(1150000);
    expect(ga.cuentas.map((c: { nombre: string }) => c.nombre)).toEqual(['Arrendamientos', 'Transporte']);
  });

  test('lo borrado en Alegra sale tras dos pasadas completas', async () => {
    alegra.invoices = alegra.invoices.filter((f) => f.id !== '35');
    await enviar(admin, '/admin/api/finanzas/sincronizar', 'POST');
    expect(await consulta(p.env.DB, "select count(*) n from fin_facturas where id = '35'").first('n')).toBe(1);
    await enviar(admin, '/admin/api/finanzas/sincronizar', 'POST');
    expect(await consulta(p.env.DB, "select count(*) n from fin_facturas where id = '35'").first('n')).toBe(0);
    expect(await consulta(p.env.DB, "select count(*) n from fin_lineas where factura_id = '35'").first('n')).toBe(0);
  });

  test('el límite por minuto no deja error en los recursos', async () => {
    alegra.limite = true;
    const r = await leer(enviar(admin, '/admin/api/finanzas/sincronizar', 'POST'));
    expect(r.error.motivo).toBe('limite');
    expect(r.recursos.every((x: { error: string | null }) => x.error === null)).toBe(true);
    alegra.limite = false;
  });

  test('ficha de organización y facturas de un proyecto', async () => {
    const o = await leer(enviar(admin, `/admin/api/organizaciones/${ORG}/finanzas`));
    expect(o.nit).toBe('900123456');
    expect(o.totales.vencido).toBe(2142000);
    const antes = await leer(enviar(admin, `/admin/api/proyectos/${PROYECTO}/finanzas`));
    expect(antes.valor).toBe(5000000);
    expect(antes.candidatas.length).toBeGreaterThan(0);
    expect((await enviar(comercial, `/admin/api/proyectos/${PROYECTO}/finanzas`, 'POST', { facturaId: '1' })).status).toBe(403);
    expect((await enviar(admin, `/admin/api/proyectos/${PROYECTO}/finanzas`, 'POST', { facturaId: '1' })).status).toBe(200);
    const despues = await leer(enviar(admin, `/admin/api/proyectos/${PROYECTO}/finanzas`));
    expect(despues.facturado).toBe(2142000);
    expect(despues.candidatas.some((f: { id: string }) => f.id === '1')).toBe(false);
    expect((await leer(enviar(admin, '/admin/api/finanzas/facturas?q=FE1'))).facturas.find((f: { id: string }) => f.id === '1').proyecto.codigo).toBe('P-F1');
    await enviar(admin, `/admin/api/proyectos/${PROYECTO}/finanzas?factura=1`, 'DELETE');
    expect((await leer(enviar(admin, `/admin/api/proyectos/${PROYECTO}/finanzas`))).facturas).toEqual([]);
  });

  test('Inicio y el buscador muestran Finanzas solo a quien puede', async () => {
    const i = await leer(enviar(admin, '/admin/api/inicio'));
    expect(i.finanzas.caja).toBe(12500000);
    expect((await leer(enviar(comercial, '/admin/api/inicio'))).finanzas).toBeUndefined();
    const b = await leer(enviar(admin, '/admin/api/buscar?q=FE3'));
    expect(b.resultados.some((r: { tipo: string }) => r.tipo === 'factura')).toBe(true);
    expect((await leer(enviar(comercial, '/admin/api/buscar?q=FE3'))).resultados.some((r: { tipo: string }) => r.tipo === 'factura')).toBe(false);
  });
});

describe('webhooks', () => {
  beforeEach(() => configurar(p.env));

  test('la prueba de URL de Alegra recibe 200 sin firma', async () => {
    const r = await p.llamar('/v1/alegra/webhook', { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' } });
    expect(r.status).toBe(200);
  });

  test('activar crea las seis suscripciones con su secreto', async () => {
    const r = await leer(enviar(admin, '/admin/api/finanzas/webhooks', 'POST'));
    expect(r.url).toBe('api.test/v1/alegra/webhook');
    expect(r.suscripciones.map((s: { estado: string }) => s.estado)).toEqual(Array(6).fill('activa'));
    expect(await consulta(p.env.DB, 'select count(*) n from fin_suscripciones').first('n')).toBe(6);
    // Repetir no crea duplicados en Alegra.
    await enviar(admin, '/admin/api/finanzas/webhooks', 'POST');
    expect(alegra.suscripciones).toHaveLength(6);
  });

  const firmado = (cuerpo: string, secreto: string, id: string) => {
    const ts = String(Math.floor(Date.now() / 1000));
    return { method: 'POST', body: cuerpo, headers: { 'content-type': 'application/json', 'x-alegra-timestamp': ts, 'x-alegra-signature': `v1=${createHmac('sha256', secreto).update(`${ts}.${cuerpo}`).digest('hex')}`, 'x-alegra-webhook-id': id } };
  };

  test('un aviso firmado vuelve a leer la factura de Alegra (el cuerpo no se usa como dato)', async () => {
    alegra.invoices.push(factura(99, { total: 5000000, balance: 5000000, items: [{ id: '1', price: 4201681, quantity: 1 }] }));
    const cuerpo = JSON.stringify({ subject: 'new-invoice', message: { invoice: { id: '99', total: 1 } } });
    const r = await p.llamar('/v1/alegra/webhook', firmado(cuerpo, 'whsec_sub-1', 'ev-1'));
    expect(r.status).toBe(200);
    expect(await consulta(p.env.DB, "select total from fin_facturas where id = '99'").first('total')).toBe(5000000);
    expect(await consulta(p.env.DB, "select procesado from fin_eventos where id = 'ev-1'").first('procesado')).not.toBeNull();
    // El reintento del mismo evento no se procesa dos veces.
    alegra.llamadas = [];
    await p.llamar('/v1/alegra/webhook', firmado(cuerpo, 'whsec_sub-1', 'ev-1'));
    expect(alegra.llamadas).toEqual([]);
  });

  test('borrar en Alegra borra en la copia; sin firma válida, 401', async () => {
    const cuerpo = JSON.stringify({ subject: 'delete-invoice', message: { invoice: { id: '99' } } });
    expect((await p.llamar('/v1/alegra/webhook', firmado(cuerpo, 'whsec_falso', 'ev-2'))).status).toBe(401);
    expect(await consulta(p.env.DB, "select count(*) n from fin_facturas where id = '99'").first('n')).toBe(1);
    await p.llamar('/v1/alegra/webhook', firmado(cuerpo, 'whsec_sub-3', 'ev-3'));
    expect(await consulta(p.env.DB, "select count(*) n from fin_facturas where id = '99'").first('n')).toBe(0);
  });

  test('una compra editada se lee por id y una que ya no existe se borra', async () => {
    alegra.bills[0]!.total = 2000000;
    await p.llamar('/v1/alegra/webhook', firmado(JSON.stringify({ subject: 'edit-bill', message: { bill: { id: 'b1' } } }), 'whsec_sub-5', 'ev-4'));
    expect(await consulta(p.env.DB, "select total from fin_compras where id = 'b1'").first('total')).toBe(2000000);
    alegra.bills = [];
    await p.llamar('/v1/alegra/webhook', firmado(JSON.stringify({ subject: 'edit-bill', message: { bill: { id: 'b1' } } }), 'whsec_sub-5', 'ev-5'));
    expect(await consulta(p.env.DB, "select count(*) n from fin_compras where id = 'b1'").first('n')).toBe(0);
  });

  test('quitar las borra en Alegra y olvida los secretos', async () => {
    await enviar(admin, '/admin/api/finanzas/webhooks', 'DELETE');
    expect(alegra.suscripciones).toHaveLength(0);
    expect(await consulta(p.env.DB, 'select count(*) n from fin_suscripciones').first('n')).toBe(0);
  });
});

describe('reportes oficiales con OAuth', () => {
  test('conectar, volver con el código y leer el estado de resultados', async () => {
    const r = await leer(enviar(admin, '/admin/api/finanzas/reportes/conectar', 'POST'));
    const u = new URL(r.url);
    expect(u.origin + u.pathname).toBe('https://auth-api.alegra.com/oauth/authorize');
    expect(u.searchParams.get('code_challenge_method')).toBe('S256');
    expect(u.searchParams.get('scope')).toBe('owner');
    expect(u.searchParams.get('resource')).toBe('https://mcp.alegra.com');
    expect(u.searchParams.get('redirect_uri')).toBe(`${APP}/admin/api/finanzas/reportes/callback`);
    const estado = u.searchParams.get('state')!;

    // Otra persona no puede completar la conexión con ese estado.
    const otro = await p.entrarComo('dev-fin@antidoto.co', 'dev');
    const ajeno = await p.conSesion(otro, `/admin/api/finanzas/reportes/callback?code=codigo-bueno&state=${estado}`);
    expect(ajeno.headers.get('location')).toBe(`${APP}/admin/finanzas/conexion?reportes=vencido`);

    const r2 = await leer(enviar(admin, '/admin/api/finanzas/reportes/conectar', 'POST'));
    const estado2 = new URL(r2.url).searchParams.get('state')!;
    const vuelta = await p.conSesion(admin, `/admin/api/finanzas/reportes/callback?code=codigo-bueno&state=${estado2}`);
    expect(vuelta.headers.get('location')).toBe(`${APP}/admin/finanzas/conexion?reportes=ok`);
    expect(mcp.registro).toBe(1);
    // El estado es de un solo uso.
    const otraVez = await p.conSesion(admin, `/admin/api/finanzas/reportes/callback?code=codigo-bueno&state=${estado2}`);
    expect(otraVez.headers.get('location')).toContain('reportes=vencido');

    const guardado = String(await consulta(p.env.DB, "select valor from fin_kv where clave = 'mcp:tokens'").first('valor'));
    expect(guardado).not.toContain('acceso-1');

    const e = await leer(enviar(admin, '/admin/api/finanzas/estado'));
    expect(e.reportes).toMatchObject({ disponible: true, conectada: true, conectadoPor: 'admin-fin@antidoto.co' });

    const rep = await leer(enviar(admin, '/admin/api/finanzas/reportes?tipo=resultados&desde=2026-01-01&hasta=2026-09-30'));
    expect(rep.reporte.totales).toEqual({ ingresos: 58200000, costos: 31450000, gastos: 12680000, utilidad: 14070000 });
    expect((await enviar(admin, '/admin/api/finanzas/reportes?tipo=resultados&desde=2026-10-01&hasta=2026-09-30')).status).toBe(400);
  });

  test('con el acceso rechazado se desconecta y lo dice', async () => {
    mcp.rechazarAcceso = true;
    const r = await enviar(admin, '/admin/api/finanzas/reportes?tipo=resultados&desde=2025-01-01&hasta=2025-03-31');
    expect(r.status).toBe(409);
    expect((await leer(r)).motivo).toBe('desconectado');
    expect(mcp.renovaciones).toBeGreaterThan(0);
    expect((await leer(enviar(admin, '/admin/api/finanzas/estado'))).reportes.conectada).toBe(false);
    mcp.rechazarAcceso = false;
  });
});

describe('facturas en el portal', () => {
  let cliente = '';
  let clienteOtra = '';

  async function entrarCliente(email: string, org: string): Promise<string> {
    const t = Date.now();
    const contacto = crypto.randomUUID();
    await consulta(p.env.DB, 'insert into contactos_cliente (id, organizacion_id, nombre, email, creado) values (?, ?, ?, ?, ?)', contacto, org, 'Ana', email, t).run();
    await enviar(admin, `/admin/api/organizaciones/${org}/accesos`, 'POST', { contactoId: contacto });
    const antes = p.correos.length;
    await p.llamar('/portal/auth/enlace', { method: 'POST', body: JSON.stringify({ email }), headers: { origin: APP, 'content-type': 'application/json' } });
    const enlace = p.correos.slice(antes).find((c) => c.to.includes(email))?.text.match(/https:\/\/\S+/)?.[0];
    const tk = new URL(enlace!).searchParams.get('t')!;
    const r = await p.llamar('/portal/auth/entrar', { method: 'POST', body: new URLSearchParams({ t: tk }), headers: { origin: APP } });
    return r.headers.get('set-cookie')!.split(';')[0]!;
  }

  beforeAll(async () => {
    configurar(p.env);
    cliente = await entrarCliente('ana@ruta5.co', ORG);
    clienteOtra = await entrarCliente('ana@otra.co', ORG_OTRA);
  });

  test('apagado por defecto', async () => {
    const r = await leer(p.conSesion(cliente, '/portal/api/facturas'));
    expect(r).toEqual({ activo: false, facturas: [] });
  });

  test('encendido: cada cliente ve solo lo de su NIT, sin anuladas', async () => {
    expect((await enviar(comercial, '/admin/api/finanzas/ajustes', 'PUT', { portalFacturas: true })).status).toBe(403);
    expect((await enviar(admin, '/admin/api/finanzas/ajustes', 'PUT', { portalFacturas: true })).status).toBe(200);
    const r = await leer(p.conSesion(cliente, '/portal/api/facturas'));
    expect(r.activo).toBe(true);
    const ids = r.facturas.map((f: { id: string }) => f.id);
    expect(ids).not.toContain('5');
    expect(ids).not.toContain('6');
    expect(r.facturas.find((f: { id: string }) => f.id === '3').estado).toBe('vencida');
    expect(r.facturas.find((f: { id: string }) => f.id === '4').estado).toBe('pagada');
    const otra = await leer(p.conSesion(clienteOtra, '/portal/api/facturas'));
    expect(otra.facturas.map((f: { id: string }) => f.id)).toEqual(['6']);
  });

  test('el PDF redirige a Alegra solo para facturas propias', async () => {
    const r = await p.conSesion(cliente, '/portal/api/facturas/3/pdf');
    expect(r.status).toBe(302);
    expect(r.headers.get('location')).toBe('https://cdn.alegra.test/pdf/3.pdf');
    expect((await p.conSesion(clienteOtra, '/portal/api/facturas/3/pdf')).status).toBe(404);
    expect((await p.conSesion(cliente, '/portal/api/facturas/5/pdf')).status).toBe(404);
  });
});
