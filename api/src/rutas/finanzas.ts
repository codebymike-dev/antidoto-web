// Finanzas en el panel: tablero con la copia local de Alegra (src/finanzas/). Ver con finanzas.ver;
// conectar, sincronizar, webhooks, reportes oficiales, mapa de ítems y el ajuste del portal con
// finanzas.gestionar. Ninguna ruta escribe en Alegra salvo las suscripciones a sus webhooks.
//   GET    /admin/api/finanzas/estado
//   POST   /admin/api/finanzas/probar                 GET /company de Alegra; guarda la empresa
//   POST   /admin/api/finanzas/sincronizar
//   GET    /admin/api/finanzas/resumen?periodo=
//   GET    /admin/api/finanzas/cartera
//   GET    /admin/api/finanzas/pagar
//   GET    /admin/api/finanzas/facturas?q=&estado=&desde=&hasta=&pagina=
//   GET    /admin/api/finanzas/gastos?periodo=
//   GET    /admin/api/finanzas/items                  PUT con { itemId, servicio | null }
//   GET|POST|DELETE /admin/api/finanzas/webhooks
//   PUT    /admin/api/finanzas/ajustes                { portalFacturas }
//   GET    /admin/api/finanzas/reportes?tipo=&desde=&hasta=&fresco=1
//   POST   /admin/api/finanzas/reportes/conectar      devuelve la URL de Alegra para autorizar
//   GET    /admin/api/finanzas/reportes/callback      vuelta de Alegra (redirige al panel)
//   POST   /admin/api/finanzas/reportes/desconectar
//   GET    /admin/api/organizaciones/<id>/finanzas
//   GET|POST|DELETE /admin/api/proyectos/<id>/finanzas   facturas vinculadas al proyecto
import { and, desc, eq, isNull, like, or, sql, type SQL } from 'drizzle-orm';
import type { Db } from '../db/conexion';
import { finCompras, finCuentas, finFacturaProyecto, finFacturas, finGastos, finItemsServicio, finLineas, finNotas, finPagos, organizaciones, proyectos } from '../db/schema';
import { SERVICIOS, type ServicioId } from '../dominio';
import { puede } from '../permisos';
import { ahora, json } from '../util';
import { alegraConfigurada, ErrorAlegra, pedirAlegra, TEXTO_MOTIVO } from '../finanzas/alegra';
import { cifradoDisponible } from '../finanzas/cifrado';
import { leerKv, leerKvJson, ponerKv } from '../finanzas/kv';
import { completarConexion, desconectar, ErrorMcp, estadoConexion, urlAutorizacion } from '../finanzas/mcp';
import * as N from '../finanzas/normalizar';
import { obtenerReporte, vaciarReportes, validarPedido } from '../finanzas/reportes';
import { estadoSincronizacion, PRESUPUESTO_BOTON, sincronizar } from '../finanzas/sincronizar';
import { activarSuscripciones, estadoSuscripciones, haySuscripciones, quitarSuscripciones, urlWebhook } from '../finanzas/suscripciones';
import { eventosPendientes } from '../finanzas/webhook';
import * as C from '../finanzas/calculos';
import { AJUSTE_PORTAL } from '../finanzas/portal';
import { auditar, cuerpoJson, sinPermiso, type Ctx } from './contexto';

const BASE = '/admin/api/finanzas';
const POR_PAGINA = 50;

/** Error de Alegra a una respuesta para el panel (502: el problema está del otro lado). */
function errorAlegra(e: unknown): Response {
  if (e instanceof ErrorAlegra) return json({ error: 'alegra', motivo: e.motivo, texto: TEXTO_MOTIVO[e.motivo], detalle: e.detalle, espera: e.espera }, e.motivo === 'sin_configurar' ? 409 : 502);
  if (e instanceof ErrorMcp) return json({ error: 'mcp', motivo: e.motivo, detalle: e.detalle }, e.motivo === 'sin_clave' || e.motivo === 'desconectado' ? 409 : 502);
  throw e;
}

// Lectura de la copia local -----------------------------------------------------------

export async function cargarDatos(db: Db): Promise<C.Datos> {
  const [facturas, notas, compras, pagos, gastos, cuentas, lineas, mapa] = await Promise.all([
    db.select().from(finFacturas),
    db.select().from(finNotas),
    db.select().from(finCompras),
    db.select().from(finPagos),
    db.select().from(finGastos),
    db.select().from(finCuentas),
    db.select().from(finLineas),
    db.select().from(finItemsServicio),
  ]);
  return {
    facturas,
    notas,
    compras,
    pagos: pagos.map((p) => ({ ...p, tipo: p.tipo as 'in' | 'out' })),
    gastos,
    cuentas,
    lineas,
    mapa: new Map(mapa.map((m) => [m.itemId, m.servicio as ServicioId])),
  };
}

/** Organizaciones del panel por NIT normalizado (para enlazar clientes de Alegra con su ficha). */
async function organizacionesPorNit(db: Db): Promise<Map<string, { id: string; nombre: string }>> {
  const filas = await db.select({ id: organizaciones.id, nombre: organizaciones.nombre, nit: organizaciones.nit }).from(organizaciones);
  const m = new Map<string, { id: string; nombre: string }>();
  for (const o of filas) {
    const nit = N.normalizarNit(o.nit);
    if (nit && !m.has(nit)) m.set(nit, { id: o.id, nombre: o.nombre });
  }
  return m;
}

async function estado(c: Ctx): Promise<Response> {
  const configurada = alegraConfigurada(c.env);
  const [empresa, sinc, ultima, eventos, suscripciones, reportes, portal] = await Promise.all([
    leerKvJson<N.Empresa>(c.db, 'empresa'),
    estadoSincronizacion(c.db),
    leerKvJson<number>(c.db, 'ultima_sincronizacion'),
    eventosPendientes(c.db),
    haySuscripciones(c.db),
    estadoConexion(c.env, c.db),
    leerKv(c.db, AJUSTE_PORTAL),
  ]);
  return json({
    configurada,
    empresa,
    sincronizacion: { ...sinc, ultima, eventosPendientes: eventos },
    webhooks: { activos: suscripciones, url: urlWebhook(c.appUrl) },
    reportes,
    cifrado: cifradoDisponible(c.env),
    portalFacturas: portal === '1',
    puedeGestionar: puede(c.sesion.usuario.rol, 'finanzas.gestionar'),
  });
}

async function probar(c: Ctx): Promise<Response> {
  try {
    const empresa = N.empresa(await pedirAlegra(c.env, '/company'));
    await ponerKv(c.db, 'empresa', JSON.stringify(empresa));
    return json({ ok: true, empresa });
  } catch (e) {
    return errorAlegra(e);
  }
}

async function resumen(c: Ctx): Promise<Response> {
  const d = await cargarDatos(c.db);
  const r = C.resumen(d, C.aPeriodo(c.url.searchParams.get('periodo')), C.hoy());
  const orgs = await organizacionesPorNit(c.db);
  const conOrg = (g: C.Grupo) => ({ ...g, organizacion: g.clave.startsWith('nit:') ? (orgs.get(g.clave.slice(4)) ?? null) : null });
  return json({ ...r, clientes: r.clientes.map(conOrg), deudores: r.deudores.map(conOrg), vacio: !d.facturas.length && !d.compras.length && !d.pagos.length });
}

async function cartera(c: Ctx): Promise<Response> {
  const hoy = C.hoy();
  const [facturas, orgs] = await Promise.all([db_abiertas(c.db, 'facturas'), organizacionesPorNit(c.db)]);
  const docs = facturas as (typeof finFacturas.$inferSelect)[];
  return json({
    hoy,
    edades: C.edades(docs, hoy),
    total: docs.reduce((a, f) => a + f.saldo, 0),
    deudores: C.topDeudores(docs, hoy, 500).map((g) => ({ ...g, organizacion: g.clave.startsWith('nit:') ? (orgs.get(g.clave.slice(4)) ?? null) : null })),
    documentos: docs
      .map((f) => ({
        id: f.id,
        numero: f.numero,
        fecha: f.fecha,
        vence: f.vence,
        cliente: f.clienteNombre,
        nit: f.clienteNit,
        organizacion: f.clienteNit ? (orgs.get(f.clienteNit) ?? null) : null,
        total: f.total,
        saldo: f.saldo,
        diasVencida: f.vence ? Math.max(0, C.diasEntre(f.vence, hoy)) : 0,
        edad: C.edad(f.vence, hoy),
      }))
      .sort((a, b) => b.diasVencida - a.diasVencida || b.saldo - a.saldo),
  });
}

/** Documentos abiertos con saldo (facturas de venta o de proveedor). */
async function db_abiertas(db: Db, que: 'facturas' | 'compras') {
  const t = que === 'facturas' ? finFacturas : finCompras;
  return db.select().from(t).where(and(eq(t.estado, 'open'), sql`${t.saldo} > 0.5`));
}

async function pagar(c: Ctx): Promise<Response> {
  const hoy = C.hoy();
  const docs = (await db_abiertas(c.db, 'compras')) as (typeof finCompras.$inferSelect)[];
  const porProveedor = C.agrupar(
    docs,
    (x) => x.proveedorId ?? x.proveedorNombre ?? '',
    (x) => x.proveedorNombre ?? 'Sin nombre',
    (x) => x.saldo,
    500,
    undefined,
    (x) => (x.vence && x.vence < hoy ? x.saldo : 0),
  );
  return json({
    hoy,
    edades: C.edades(docs, hoy),
    total: docs.reduce((a, x) => a + x.saldo, 0),
    proveedores: porProveedor,
    documentos: docs
      .map((x) => ({
        id: x.id,
        numero: x.numero,
        fecha: x.fecha,
        vence: x.vence,
        proveedor: x.proveedorNombre,
        total: x.total,
        saldo: x.saldo,
        diasVencida: x.vence ? Math.max(0, C.diasEntre(x.vence, hoy)) : 0,
        dias: x.vence ? C.diasEntre(hoy, x.vence) : null,
        edad: C.edad(x.vence, hoy),
      }))
      .sort((a, b) => (a.vence ?? '9999') < (b.vence ?? '9999') ? -1 : 1),
  });
}

const ESTADOS_FILTRO = ['open', 'closed', 'void', 'draft', 'vencida', 'dian'] as const;

async function facturas(c: Ctx): Promise<Response> {
  const p = c.url.searchParams;
  const q = (p.get('q') ?? '').trim().slice(0, 80);
  const estadoF = p.get('estado');
  const desde = N.dia(p.get('desde'));
  const hasta = N.dia(p.get('hasta'));
  const pagina = Math.max(1, Math.min(1000, Number(p.get('pagina')) || 1));
  const hoy = C.hoy();
  const cond: SQL[] = [];
  if (q) {
    const patron = `%${q.replace(/[%_]/g, '')}%`;
    const nit = N.normalizarNit(q);
    cond.push(or(like(finFacturas.numero, patron), like(finFacturas.clienteNombre, patron), ...(nit ? [eq(finFacturas.clienteNit, nit)] : []))!);
  }
  if (estadoF && (ESTADOS_FILTRO as readonly string[]).includes(estadoF)) {
    if (estadoF === 'vencida') cond.push(and(eq(finFacturas.estado, 'open'), sql`${finFacturas.saldo} > 0.5`, sql`${finFacturas.vence} < ${hoy}`)!);
    else if (estadoF === 'dian') cond.push(or(like(finFacturas.estadoDian, '%REJECTED%'), like(finFacturas.estadoDian, '%PENDING%'), like(finFacturas.estadoDian, '%WAITING%'))!);
    else cond.push(eq(finFacturas.estado, estadoF));
  }
  if (desde) cond.push(sql`${finFacturas.fecha} >= ${desde}`);
  if (hasta) cond.push(sql`${finFacturas.fecha} <= ${hasta}`);
  const donde = cond.length ? and(...cond) : undefined;
  const [filas, [cuenta], orgs, vinculos] = await Promise.all([
    c.db
      .select()
      .from(finFacturas)
      .where(donde)
      .orderBy(desc(finFacturas.fecha), desc(finFacturas.id))
      .limit(POR_PAGINA)
      .offset((pagina - 1) * POR_PAGINA),
    c.db.select({ n: sql<number>`count(*)`, total: sql<number>`coalesce(sum(${finFacturas.total}), 0)`, saldo: sql<number>`coalesce(sum(${finFacturas.saldo}), 0)` }).from(finFacturas).where(donde),
    organizacionesPorNit(c.db),
    c.db.select({ facturaId: finFacturaProyecto.facturaId, proyectoId: finFacturaProyecto.proyectoId, codigo: proyectos.codigo }).from(finFacturaProyecto).innerJoin(proyectos, eq(proyectos.id, finFacturaProyecto.proyectoId)),
  ]);
  const porFactura = new Map(vinculos.map((v) => [v.facturaId, { id: v.proyectoId, codigo: v.codigo }]));
  return json({
    pagina,
    porPagina: POR_PAGINA,
    total: cuenta?.n ?? 0,
    suma: { total: cuenta?.total ?? 0, saldo: cuenta?.saldo ?? 0 },
    facturas: filas.map((f) => ({
      id: f.id,
      numero: f.numero,
      fecha: f.fecha,
      vence: f.vence,
      estado: f.estado,
      vencida: f.estado === 'open' && f.saldo > 0.5 && !!f.vence && f.vence < hoy,
      cliente: f.clienteNombre,
      nit: f.clienteNit,
      organizacion: f.clienteNit ? (orgs.get(f.clienteNit) ?? null) : null,
      subtotal: f.subtotal,
      total: f.total,
      saldo: f.saldo,
      moneda: f.moneda,
      vendedor: f.vendedor,
      dian: N.claseDian(f.estadoDian),
      estadoDian: f.estadoDian,
      proyecto: porFactura.get(f.id) ?? null,
    })),
  });
}

async function gastos(c: Ctx): Promise<Response> {
  const d = await cargarDatos(c.db);
  const hoy = C.hoy();
  const p = C.periodo(C.aPeriodo(c.url.searchParams.get('periodo')), hoy);
  return json({
    periodo: p,
    total: C.gastos(d.gastos, p),
    anterior: C.gastos(d.gastos, p.anterior),
    cuentas: C.gastosPorCuenta(d.gastos, p, 40),
    proveedores: C.proveedores(d.compras, p, 15),
    serie: C.serieMensual(d.facturas, d.notas, d.gastos, d.pagos, hoy).map((m) => ({ mes: m.mes, gastos: m.gastos, egresos: m.egresos })),
  });
}

// Mapa de ítems a líneas de servicio ---------------------------------------------------

async function items(c: Ctx): Promise<Response> {
  const desde = C.sumarDias(C.sumarMeses(C.hoy(), -12), 1);
  const [vendidos, mapa] = await Promise.all([
    c.db
      .select({
        itemId: finLineas.itemId,
        nombre: sql<string>`max(${finLineas.nombre})`,
        monto: sql<number>`coalesce(sum(case when ${finFacturas.fecha} >= ${desde} then ${finLineas.subtotal} else 0 end), 0)`,
        lineas: sql<number>`count(*)`,
      })
      .from(finLineas)
      .innerJoin(finFacturas, eq(finFacturas.id, finLineas.facturaId))
      .where(and(sql`${finLineas.itemId} is not null`, sql`${finFacturas.estado} not in ('void', 'draft')`))
      .groupBy(finLineas.itemId),
    c.db.select().from(finItemsServicio),
  ]);
  const m = new Map(mapa.map((x) => [x.itemId, x.servicio]));
  return json({
    servicios: SERVICIOS,
    items: vendidos.map((v) => ({ ...v, servicio: m.get(v.itemId!) ?? null })).sort((a, b) => b.monto - a.monto),
  });
}

async function ponerItem(c: Ctx): Promise<Response> {
  const d = await cuerpoJson(c.req);
  const itemId = N.txt(d.itemId, 64);
  if (!itemId) return json({ error: 'itemId' }, 400);
  if (d.servicio === null) {
    await c.db.delete(finItemsServicio).where(eq(finItemsServicio.itemId, itemId));
    return auditar(c, json({ ok: true }), 'finanzas.item', 'item', itemId, { servicio: null });
  }
  if (!SERVICIOS.includes(d.servicio as ServicioId)) return json({ error: 'servicio' }, 400);
  const v = { itemId, servicio: d.servicio as ServicioId, actualizado: ahora(), autor: c.sesion.usuario.email };
  await c.db.insert(finItemsServicio).values(v).onConflictDoUpdate({ target: finItemsServicio.itemId, set: v });
  return auditar(c, json({ ok: true }), 'finanzas.item', 'item', itemId, { servicio: v.servicio });
}

// Reportes oficiales (MCP) ---------------------------------------------------------------

/** Solo se vuelve a una ruta del propio panel (nunca a una URL que traiga la petición). */
const volver = (c: Ctx, resultado: string) => Response.redirect(`${c.appUrl}/admin/finanzas/conexion?reportes=${encodeURIComponent(resultado)}`, 302);

async function callback(c: Ctx): Promise<Response> {
  const p = c.url.searchParams;
  if (p.get('error')) return volver(c, p.get('error') === 'access_denied' ? 'cancelado' : 'error');
  const codigo = p.get('code');
  const estado = p.get('state');
  if (!codigo || !estado) return volver(c, 'error');
  try {
    await completarConexion(c.env, c.db, c.appUrl, codigo, estado, c.sesion.usuario);
    await vaciarReportes(c.db);
    auditar(c, json({ ok: true }), 'finanzas.reportes.conectar');
    return volver(c, 'ok');
  } catch (e) {
    if (e instanceof ErrorMcp) {
      console.error('[finanzas] conexión de reportes', e.message);
      return volver(c, e.motivo === 'estado' ? 'vencido' : 'error');
    }
    throw e;
  }
}

async function reportes(c: Ctx): Promise<Response> {
  const p = c.url.searchParams;
  const pedido = validarPedido(p.get('tipo'), p.get('desde'), p.get('hasta'));
  if (!pedido) return json({ error: 'pedido' }, 400);
  try {
    return json(await obtenerReporte(c.env, c.db, pedido, p.get('fresco') === '1'));
  } catch (e) {
    return errorAlegra(e);
  }
}

// Fichas de organización y proyecto -----------------------------------------------------

async function finanzasOrganizacion(c: Ctx, id: string): Promise<Response> {
  const [o] = await c.db.select({ nit: organizaciones.nit }).from(organizaciones).where(eq(organizaciones.id, id));
  if (!o) return json({ error: 'no existe' }, 404);
  const nit = N.normalizarNit(o.nit);
  if (!nit) return json({ configurada: alegraConfigurada(c.env), nit: null, facturas: [], totales: null });
  const hoy = C.hoy();
  const docs = await c.db.select().from(finFacturas).where(eq(finFacturas.clienteNit, nit)).orderBy(desc(finFacturas.fecha));
  const emitidas = docs.filter(C.emitida);
  const anio = { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy };
  return json({
    configurada: alegraConfigurada(c.env),
    nit,
    totales: {
      facturadoAnio: C.facturado(emitidas as C.Factura[], anio),
      facturadoTotal: emitidas.reduce((a, f) => a + f.total, 0),
      saldo: docs.filter(C.abierta).reduce((a, f) => a + f.saldo, 0),
      vencido: docs.filter((f) => C.abierta(f) && f.vence && f.vence < hoy).reduce((a, f) => a + f.saldo, 0),
      ultima: emitidas[0]?.fecha ?? null,
    },
    facturas: docs.slice(0, 20).map((f) => ({ id: f.id, numero: f.numero, fecha: f.fecha, vence: f.vence, estado: f.estado, total: f.total, saldo: f.saldo, vencida: C.abierta(f) && !!f.vence && f.vence < hoy })),
  });
}

async function finanzasProyecto(c: Ctx, id: string): Promise<Response> {
  const [p] = await c.db.select({ id: proyectos.id, valor: proyectos.valor, nit: organizaciones.nit }).from(proyectos).innerJoin(organizaciones, eq(organizaciones.id, proyectos.organizacionId)).where(eq(proyectos.id, id));
  if (!p) return json({ error: 'no existe' }, 404);
  const nit = N.normalizarNit(p.nit);
  const hoy = C.hoy();
  const vinculadas = await c.db
    .select({ f: finFacturas })
    .from(finFacturaProyecto)
    .innerJoin(finFacturas, eq(finFacturas.id, finFacturaProyecto.facturaId))
    .where(eq(finFacturaProyecto.proyectoId, id))
    .orderBy(desc(finFacturas.fecha));
  const fs = vinculadas.map((v) => v.f);
  // Candidatas: facturas emitidas del NIT de la organización que no están en ningún proyecto.
  const candidatas = nit
    ? await c.db
        .select({ f: finFacturas })
        .from(finFacturas)
        .leftJoin(finFacturaProyecto, eq(finFacturaProyecto.facturaId, finFacturas.id))
        .where(and(eq(finFacturas.clienteNit, nit), isNull(finFacturaProyecto.facturaId), sql`${finFacturas.estado} not in ('void', 'draft')`))
        .orderBy(desc(finFacturas.fecha))
        .limit(30)
    : [];
  const emitidas = fs.filter(C.emitida);
  const verValor = puede(c.sesion.usuario.rol, 'proyectos.valor');
  return json({
    configurada: alegraConfigurada(c.env),
    nit,
    valor: verValor ? p.valor : null,
    facturado: emitidas.reduce((a, f) => a + f.total, 0),
    base: emitidas.reduce((a, f) => a + f.subtotal, 0),
    cobrado: emitidas.reduce((a, f) => a + (f.total - f.saldo), 0),
    saldo: emitidas.filter(C.abierta).reduce((a, f) => a + f.saldo, 0),
    facturas: fs.map((f) => ({ id: f.id, numero: f.numero, fecha: f.fecha, estado: f.estado, subtotal: f.subtotal, total: f.total, saldo: f.saldo, vencida: C.abierta(f) && !!f.vence && f.vence < hoy })),
    candidatas: candidatas.map(({ f }) => ({ id: f.id, numero: f.numero, fecha: f.fecha, total: f.total, saldo: f.saldo })),
  });
}

async function vincular(c: Ctx, proyectoId: string): Promise<Response> {
  const d = await cuerpoJson(c.req);
  const facturaId = N.txt(d.facturaId, 64);
  if (!facturaId) return json({ error: 'facturaId' }, 400);
  const [[p], [f]] = await Promise.all([
    c.db.select({ id: proyectos.id }).from(proyectos).where(eq(proyectos.id, proyectoId)),
    c.db.select({ id: finFacturas.id }).from(finFacturas).where(eq(finFacturas.id, facturaId)),
  ]);
  if (!p || !f) return json({ error: 'no existe' }, 404);
  const v = { facturaId, proyectoId, creado: ahora(), autor: c.sesion.usuario.email };
  await c.db.insert(finFacturaProyecto).values(v).onConflictDoUpdate({ target: finFacturaProyecto.facturaId, set: v });
  return auditar(c, json({ ok: true }), 'finanzas.vincular', 'proyecto', proyectoId, { factura: facturaId });
}

async function desvincular(c: Ctx, proyectoId: string): Promise<Response> {
  const facturaId = N.txt(c.url.searchParams.get('factura'), 64);
  if (!facturaId) return json({ error: 'factura' }, 400);
  await c.db.delete(finFacturaProyecto).where(and(eq(finFacturaProyecto.proyectoId, proyectoId), eq(finFacturaProyecto.facturaId, facturaId)));
  return auditar(c, json({ ok: true }), 'finanzas.desvincular', 'proyecto', proyectoId, { factura: facturaId });
}

const RE_ORG = /^\/admin\/api\/organizaciones\/([0-9a-f-]{36})\/finanzas$/;
const RE_PROYECTO = /^\/admin\/api\/proyectos\/([0-9a-f-]{36})\/finanzas$/;

export async function rutasFinanzas(c: Ctx): Promise<Response | null> {
  const { ruta, metodo } = c;
  const mo = ruta.match(RE_ORG);
  if (mo && metodo === 'GET') return sinPermiso(c, 'finanzas.ver') ?? finanzasOrganizacion(c, mo[1]!);
  const mp = ruta.match(RE_PROYECTO);
  if (mp) {
    if (metodo === 'GET') return sinPermiso(c, 'finanzas.ver') ?? finanzasProyecto(c, mp[1]!);
    if (metodo === 'POST') return sinPermiso(c, 'finanzas.ver') ?? sinPermiso(c, 'proyectos.editar') ?? vincular(c, mp[1]!);
    if (metodo === 'DELETE') return sinPermiso(c, 'finanzas.ver') ?? sinPermiso(c, 'proyectos.editar') ?? desvincular(c, mp[1]!);
    return null;
  }
  if (!ruta.startsWith(`${BASE}/`)) return null;
  const sub = ruta.slice(BASE.length);

  if (metodo === 'GET') {
    if (sub === '/estado') return sinPermiso(c, 'finanzas.ver') ?? estado(c);
    if (sub === '/resumen') return sinPermiso(c, 'finanzas.ver') ?? resumen(c);
    if (sub === '/cartera') return sinPermiso(c, 'finanzas.ver') ?? cartera(c);
    if (sub === '/pagar') return sinPermiso(c, 'finanzas.ver') ?? pagar(c);
    if (sub === '/facturas') return sinPermiso(c, 'finanzas.ver') ?? facturas(c);
    if (sub === '/gastos') return sinPermiso(c, 'finanzas.ver') ?? gastos(c);
    if (sub === '/items') return sinPermiso(c, 'finanzas.ver') ?? items(c);
    if (sub === '/reportes') return sinPermiso(c, 'finanzas.ver') ?? reportes(c);
    if (sub === '/reportes/callback') return sinPermiso(c, 'finanzas.gestionar') ?? callback(c);
    if (sub === '/webhooks') {
      const no = sinPermiso(c, 'finanzas.gestionar');
      if (no) return no;
      try {
        return json(await estadoSuscripciones(c.env, c.db, c.appUrl));
      } catch (e) {
        return errorAlegra(e);
      }
    }
    return null;
  }

  const no = sinPermiso(c, 'finanzas.gestionar');
  if (no) return no;
  try {
    if (sub === '/probar' && metodo === 'POST') return auditar(c, await probar(c), 'finanzas.probar');
    if (sub === '/sincronizar' && metodo === 'POST') {
      const r = await sincronizar(c.env, c.db, PRESUPUESTO_BOTON);
      if (r.error?.motivo === 'sin_configurar') return json({ error: 'alegra', motivo: 'sin_configurar', texto: TEXTO_MOTIVO.sin_configurar }, 409);
      return json({ ...r, texto: r.error ? TEXTO_MOTIVO[r.error.motivo as keyof typeof TEXTO_MOTIVO] ?? null : null });
    }
    if (sub === '/items' && metodo === 'PUT') return ponerItem(c);
    if (sub === '/webhooks' && metodo === 'POST') {
      if (!urlWebhook(c.appUrl)) return json({ error: 'url', texto: 'Los webhooks de Alegra necesitan la API en un dominio público con HTTPS.' }, 409);
      return auditar(c, json(await activarSuscripciones(c.env, c.db, c.appUrl, c.sesion.usuario.email)), 'finanzas.webhooks.activar');
    }
    if (sub === '/webhooks' && metodo === 'DELETE') return auditar(c, json(await quitarSuscripciones(c.env, c.db, c.appUrl)), 'finanzas.webhooks.quitar');
    if (sub === '/ajustes' && metodo === 'PUT') {
      const d = await cuerpoJson(c.req);
      if (typeof d.portalFacturas !== 'boolean') return json({ error: 'portalFacturas' }, 400);
      await ponerKv(c.db, AJUSTE_PORTAL, d.portalFacturas ? '1' : '0');
      return auditar(c, json({ ok: true, portalFacturas: d.portalFacturas }), 'finanzas.ajustes', null, null, { portalFacturas: d.portalFacturas });
    }
    if (sub === '/reportes/conectar' && metodo === 'POST') return json({ url: await urlAutorizacion(c.env, c.db, c.appUrl, c.sesion.usuario.id) });
    if (sub === '/reportes/desconectar' && metodo === 'POST') {
      await desconectar(c.db);
      await vaciarReportes(c.db);
      return auditar(c, json({ ok: true }), 'finanzas.reportes.desconectar');
    }
  } catch (e) {
    return errorAlegra(e);
  }
  return null;
}

/** Bloque de Finanzas para la pantalla de Inicio (null si Alegra no está conectada o no hay datos). */
export async function inicioFinanzas(db: Db): Promise<{ caja: number; carteraVencida: number; ventasMes: number; ventasMesAnterior: number; ultima: number | null } | null> {
  const [hay] = await db.select({ n: sql<number>`count(*)` }).from(finFacturas);
  const [cuentas] = await db.select({ n: sql<number>`count(*)` }).from(finCuentas);
  if (!hay?.n && !cuentas?.n) return null;
  const d = await cargarDatos(db);
  const hoy = C.hoy();
  const p = C.periodo('mes', hoy);
  return {
    caja: d.cuentas.filter((x) => x.saldo !== null && x.tipo !== 'credit-card').reduce((a, x) => a + (x.saldo ?? 0), 0),
    carteraVencida: d.facturas.filter((f) => C.abierta(f) && f.vence && f.vence < hoy).reduce((a, f) => a + f.saldo, 0),
    ventasMes: C.ventas(d.facturas, d.notas, p),
    ventasMesAnterior: C.ventas(d.facturas, d.notas, p.anterior),
    ultima: await leerKvJson<number>(db, 'ultima_sincronizacion'),
  };
}
