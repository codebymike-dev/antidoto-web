// Finanzas: tablero con los datos de Alegra (copia local de solo lectura). Una pantalla con
// subsecciones por ruta: resumen, cartera, por pagar, facturas, gastos, estados financieros
// oficiales y conexión. Las cifras de gestión salen de la copia local; los estados financieros,
// del servidor de reportes de Alegra.
import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { api, mensajeError, useDatos } from '../api';
import { navegar, ponerQuery, useUbicacion } from '../ruteo';
import { hace, mes, numero, pesos } from '../formato';
import { SERVICIOS } from '../textos';
import {
  cambio,
  descargarCsv,
  dia,
  DIAN,
  EDADES,
  ESTADO_FACTURA,
  PERIODOS,
  TIPO_CUENTA,
  type Cartera,
  type ClavePeriodo,
  type EstadoFinanzas,
  type Gastos,
  type ListaFacturas,
  type PorPagar,
  type Resumen,
  type Vencimiento,
} from '../finanzas';
import { Aviso, Boton, Buscador, Cabecera, Cargando, Chips, Cifra, Cifras, FalloCarga, Insignia, Paginacion, Tarjeta, Vacio } from '../ui/base';
import { Barras, ColumnasDobles, Columnas, TablaDatos } from '../ui/graficas';
import { Conexion, Estados } from './FinanzasConexion';

const SECCIONES = [
  { clave: '', texto: 'Resumen' },
  { clave: 'cartera', texto: 'Cartera' },
  { clave: 'pagar', texto: 'Por pagar' },
  { clave: 'facturas', texto: 'Facturas' },
  { clave: 'gastos', texto: 'Gastos' },
  { clave: 'estados', texto: 'Estados financieros' },
  { clave: 'conexion', texto: 'Conexión' },
] as const;

export default function Finanzas({ params }: { params: string[] }) {
  const seccion = params[0] ?? '';
  const est = useDatos<EstadoFinanzas>('/admin/api/finanzas/estado');
  const [sincronizando, setSincronizando] = useState(false);
  const [aviso, setAviso] = useState<{ tono: 'exito' | 'alerta' | 'error'; texto: string } | null>(null);
  const [vuelta, setVuelta] = useState(0);

  const sincronizar = async () => {
    setSincronizando(true);
    setAviso(null);
    try {
      const r = await api<{ ocupada?: true; error: { motivo: string } | null; texto: string | null; completa: boolean; peticiones: number }>('/admin/api/finanzas/sincronizar', { body: {} });
      if (r.ocupada) setAviso({ tono: 'alerta', texto: 'Ya hay una sincronización en curso. Espera un momento y recarga.' });
      else if (r.error) setAviso({ tono: r.error.motivo === 'limite' ? 'alerta' : 'error', texto: r.texto ?? 'Alegra devolvió un error.' });
      else setAviso({ tono: 'exito', texto: r.completa ? 'Datos al día con Alegra.' : 'Se avanzó con la copia. Faltan documentos: vuelve a sincronizar en un minuto.' });
      est.recargar();
      setVuelta((v) => v + 1);
    } catch (e) {
      setAviso({ tono: 'error', texto: mensajeError(e) });
    } finally {
      setSincronizando(false);
    }
  };

  const e = est.datos;
  const ultima = e?.sincronizacion.ultima;
  return (
    <>
      <Cabecera
        titulo="Finanzas"
        descripcion={
          <>
            Datos de Alegra, de solo lectura.
            {e?.configurada && (ultima ? ` Última sincronización ${hace(ultima)}.` : ' Todavía no se ha sincronizado.')} <a href="/admin/manual/finanzas">Cómo funciona</a>
          </>
        }
        acciones={
          e?.configurada &&
          e.puedeGestionar && (
            <Boton variante="primario" onClick={sincronizar} disabled={sincronizando}>
              {sincronizando ? 'Sincronizando' : 'Sincronizar ahora'}
            </Boton>
          )
        }
      />
      <nav class="subnav" aria-label="Secciones de Finanzas">
        {SECCIONES.filter((s) => s.clave !== 'conexion' || e?.puedeGestionar || !e?.configurada).map((s) => (
          <a class="subnav-enlace" href={`/admin/finanzas${s.clave ? `/${s.clave}` : ''}`} aria-current={s.clave === seccion ? 'page' : undefined}>
            {s.texto}
          </a>
        ))}
      </nav>
      {aviso && <Aviso tono={aviso.tono}>{aviso.texto}</Aviso>}
      {est.error ? (
        <FalloCarga error={est.error} reintentar={est.recargar} />
      ) : !e ? (
        <Cargando />
      ) : seccion === 'conexion' ? (
        <Conexion estado={e} recargar={est.recargar} />
      ) : !e.configurada ? (
        <SinConfigurar puede={e.puedeGestionar} />
      ) : seccion === 'estados' ? (
        <Estados estado={e} />
      ) : (
        <div key={vuelta}>
          {!e.sincronizacion.completa && (
            <Aviso tono="info">
              La copia de Alegra todavía no está completa: las cifras pueden quedarse cortas.{' '}
              {e.puedeGestionar ? 'Usa "Sincronizar ahora" hasta que este aviso desaparezca.' : 'Se completa sola mientras el equipo usa el panel.'}
            </Aviso>
          )}
          {seccion === '' && <VistaResumen />}
          {seccion === 'cartera' && <VistaCartera />}
          {seccion === 'pagar' && <VistaPagar />}
          {seccion === 'facturas' && <VistaFacturas />}
          {seccion === 'gastos' && <VistaGastos />}
        </div>
      )}
    </>
  );
}

function SinConfigurar({ puede }: { puede: boolean }) {
  return (
    <Vacio
      titulo="Alegra todavía no está conectada"
      accion={
        puede ? (
          <Boton variante="primario" onClick={() => navegar('/admin/finanzas/conexion')}>
            Ver cómo conectarla
          </Boton>
        ) : undefined
      }
    >
      {puede
        ? 'Hacen falta el correo y el token de un usuario de Alegra en las variables del proyecto. En Conexión están los pasos.'
        : 'Pide a una persona con rol Admin que conecte la cuenta de Alegra.'}
    </Vacio>
  );
}

function Periodo({ valor }: { valor: ClavePeriodo }) {
  return (
    <div class="barra-filtros">
      <Chips etiqueta="Periodo" opciones={PERIODOS} valor={valor} alCambiar={(v) => ponerQuery({ periodo: v === 'mes' ? null : v })} />
    </div>
  );
}

const usePeriodo = (): ClavePeriodo => {
  const { query } = useUbicacion();
  const v = query.get('periodo');
  return PERIODOS.some((p) => p.valor === v) ? (v as ClavePeriodo) : 'mes';
};

/** Nota de comparación de una cifra: "12 % más que el periodo anterior". */
const comparacion = (actual: number, antes: number, texto = 'que el periodo anterior') => {
  const c = cambio(actual, antes);
  return c ? (c === 'igual' ? `Igual ${texto}` : `${c} ${texto}`) : 'Sin periodo anterior para comparar';
};

function VistaResumen() {
  const periodo = usePeriodo();
  const r = useDatos<Resumen>(`/admin/api/finanzas/resumen?periodo=${periodo}`);
  if (r.error) return <FalloCarga error={r.error} reintentar={r.recargar} />;
  if (!r.datos) return <Cargando />;
  const d = r.datos;
  if (d.vacio)
    return (
      <Vacio titulo="Sin documentos todavía">
        Cuando la copia de Alegra tenga facturas, compras o pagos, aquí aparecen las cifras.
      </Vacio>
    );
  const pctVencida = d.cartera.total ? Math.round((d.cartera.vencida / d.cartera.total) * 100) : 0;
  return (
    <div class={r.cargando ? 'recargando' : ''}>
      <Periodo valor={periodo} />
      {d.dian.rechazadas > 0 && (
        <Aviso tono="error">
          {d.dian.rechazadas === 1 ? 'Una factura de los últimos 90 días fue rechazada' : `${d.dian.rechazadas} facturas de los últimos 90 días fueron rechazadas`} por la DIAN.{' '}
          <a href="/admin/finanzas/facturas?estado=dian">Ver cuáles</a>
        </Aviso>
      )}
      <h2 class="titulo-bloque">
        Resultado del periodo <span class="suave">({dia(d.periodo.desde)} a {dia(d.periodo.hasta)})</span>
      </h2>
      <Cifras>
        <Cifra etiqueta="Ventas" valor={pesos(d.ventas.actual)} nota={`Sin impuestos, menos notas crédito. ${comparacion(d.ventas.actual, d.ventas.anterior)}`} href="/admin/finanzas/facturas" />
        <Cifra etiqueta="Gastos" valor={pesos(d.gastos.actual)} nota={`Compras, documentos soporte y egresos directos. ${comparacion(d.gastos.actual, d.gastos.anterior)}`} href={`/admin/finanzas/gastos${periodo === 'mes' ? '' : `?periodo=${periodo}`}`} />
        <Cifra etiqueta="Resultado aproximado" valor={pesos(d.resultado.actual)} nota="Ventas menos gastos. Los estados financieros oficiales están en su sección." tono={d.resultado.actual < 0 ? 'alerta' : undefined} />
        <Cifra etiqueta="Recaudo" valor={pesos(d.recaudo.actual)} nota={`Pagos recibidos. ${comparacion(d.recaudo.actual, d.recaudo.anterior)}`} />
      </Cifras>
      <h2 class="titulo-bloque">Situación hoy</h2>
      <Cifras>
        <Cifra etiqueta="Disponible en bancos y caja" valor={pesos(d.caja.disponible)} nota={d.caja.tarjetas ? `Tarjetas de crédito: ${pesos(d.caja.tarjetas)}` : 'Saldo según Alegra'} />
        <Cifra
          etiqueta="Cartera por cobrar"
          valor={pesos(d.cartera.total)}
          nota={d.cartera.vencida ? `${pesos(d.cartera.vencida)} vencida (${pctVencida} %)` : 'Nada vencido'}
          href="/admin/finanzas/cartera"
          tono={pctVencida >= 30 ? 'alerta' : undefined}
        />
        <Cifra etiqueta="Cuentas por pagar" valor={pesos(d.porPagar.total)} nota={d.porPagar.vencida ? `${pesos(d.porPagar.vencida)} vencido` : 'Nada vencido'} href="/admin/finanzas/pagar" tono={d.porPagar.vencida ? 'alerta' : undefined} />
        <Cifra etiqueta="Días promedio de cobro" valor={d.cartera.diasDeCobro === null ? 'Sin datos' : `${d.cartera.diasDeCobro} días`} nota="Cartera sobre lo facturado en los últimos 90 días" />
      </Cifras>

      <div class="rejilla-2">
        <Tarjeta titulo="Ventas y gastos por mes">
          <ColumnasDobles series={['Ventas', 'Gastos']} formato={pesos} puntos={d.serie.map((m) => ({ etiqueta: mes(m.mes), a: m.ventas, b: m.gastos }))} />
        </Tarjeta>
        <Tarjeta titulo="Entradas y salidas de caja por mes">
          <ColumnasDobles series={['Recaudo', 'Egresos']} formato={pesos} puntos={d.serie.map((m) => ({ etiqueta: mes(m.mes), a: m.recaudo, b: m.egresos }))} />
        </Tarjeta>
        <Tarjeta titulo="Cartera por antigüedad" acciones={<a href="/admin/finanzas/cartera">Ver cartera</a>}>
          <Barras formato={pesos} vacio="No hay cartera abierta." filas={d.cartera.edades.filter((t) => t.monto > 0).map((t) => ({ etiqueta: EDADES[t.edad], n: t.monto, extra: `${t.documentos} ${t.documentos === 1 ? 'factura' : 'facturas'}` }))} />
        </Tarjeta>
        <Tarjeta titulo="Ventas por línea de servicio">
          <Barras
            formato={pesos}
            vacio="Sin ventas en el periodo."
            filas={d.servicios.map((s) => ({ etiqueta: s.servicio === 'sin_asignar' ? 'Sin asignar' : SERVICIOS[s.servicio], n: s.monto }))}
          />
          {d.servicios.some((s) => s.servicio === 'sin_asignar') && <p class="suave nota-tarjeta">Los ítems de Alegra se asignan a una línea en Conexión, en "Ítems y líneas de servicio".</p>}
        </Tarjeta>
        <Tarjeta titulo="Clientes con más ventas">
          <Barras formato={pesos} vacio="Sin ventas en el periodo." filas={d.clientes.map((g) => ({ etiqueta: g.nombre, n: g.monto, href: g.organizacion ? `/admin/organizaciones/${g.organizacion.id}` : undefined }))} />
        </Tarjeta>
        <Tarjeta titulo="Clientes que más deben">
          <Barras
            formato={pesos}
            vacio="Nadie debe nada."
            filas={d.deudores.map((g) => ({ etiqueta: g.nombre, n: g.monto, extra: g.extra ? `${pesos(g.extra)} vencido` : undefined, href: g.organizacion ? `/admin/organizaciones/${g.organizacion.id}` : undefined }))}
          />
        </Tarjeta>
        <Tarjeta titulo="Gastos por cuenta" acciones={<a href={`/admin/finanzas/gastos${periodo === 'mes' ? '' : `?periodo=${periodo}`}`}>Ver gastos</a>}>
          <Barras formato={pesos} vacio="Sin gastos en el periodo." filas={d.cuentasGasto.map((g) => ({ etiqueta: g.nombre, n: g.monto }))} />
        </Tarjeta>
        <Tarjeta titulo="Bancos, caja y tarjetas" sinRelleno>
          {d.caja.cuentas.length ? (
            <table class="tabla">
              <thead>
                <tr>
                  <th scope="col">Cuenta</th>
                  <th scope="col">Tipo</th>
                  <th scope="col" class="num">
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody>
                {d.caja.cuentas.map((c) => (
                  <tr>
                    <th scope="row">
                      {c.nombre}
                      {c.estado !== 'active' && <span class="suave"> (inactiva)</span>}
                    </th>
                    <td>{TIPO_CUENTA[c.tipo] ?? c.tipo}</td>
                    <td class="num">{c.saldo === null ? 'Sin dato' : pesos(c.saldo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p class="suave relleno">Sin cuentas en Alegra.</p>
          )}
        </Tarjeta>
        <Tarjeta titulo="Por cobrar en los próximos 15 días" sinRelleno>
          <ListaVencimientos v={d.proximosCobrar} vacio="Nada vence en los próximos 15 días." />
        </Tarjeta>
        <Tarjeta titulo="Por pagar en los próximos 15 días" sinRelleno>
          <ListaVencimientos v={d.proximosPagar} vacio="Nada vence en los próximos 15 días." />
        </Tarjeta>
      </div>
      {d.dian.pendientes > 0 && (
        <p class="suave">
          {d.dian.pendientes} {d.dian.pendientes === 1 ? 'factura sigue' : 'facturas siguen'} esperando respuesta de la DIAN. <a href="/admin/finanzas/facturas?estado=dian">Revisarlas</a>
        </p>
      )}
    </div>
  );
}

function ListaVencimientos({ v, vacio }: { v: Vencimiento[]; vacio: string }) {
  if (!v.length) return <p class="suave relleno">{vacio}</p>;
  return (
    <table class="tabla">
      <thead>
        <tr>
          <th scope="col">Documento</th>
          <th scope="col">Vence</th>
          <th scope="col" class="num">
            Saldo
          </th>
        </tr>
      </thead>
      <tbody>
        {v.map((x) => (
          <tr>
            <th scope="row">
              {x.nombre ?? 'Sin nombre'}
              <span class="suave fila-sub">{x.numero ?? x.id}</span>
            </th>
            <td>{x.dias === 0 ? 'Hoy' : x.dias === 1 ? 'Mañana' : `En ${x.dias} días`}</td>
            <td class="num">{pesos(x.saldo)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Tabla({ cabeza, children }: { cabeza: (string | [string, 'num'])[]; children: ComponentChildren }) {
  return (
    <div class="tabla-desplazable">
      <table class="tabla">
        <thead>
          <tr>
            {cabeza.map((c) =>
              Array.isArray(c) ? (
                <th scope="col" class="num">
                  {c[0]}
                </th>
              ) : (
                <th scope="col">{c}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function VistaCartera() {
  const c = useDatos<Cartera>('/admin/api/finanzas/cartera');
  const [edad, setEdad] = useState<string>('todas');
  if (c.error) return <FalloCarga error={c.error} reintentar={c.recargar} />;
  if (!c.datos) return <Cargando />;
  const d = c.datos;
  const vencida = d.edades.filter((t) => t.edad !== 'al_dia').reduce((a, t) => a + t.monto, 0);
  const docs = edad === 'todas' ? d.documentos : d.documentos.filter((x) => x.edad === edad);
  const csv = () =>
    descargarCsv(
      `cartera-${d.hoy}.csv`,
      ['Factura', 'Cliente', 'NIT', 'Fecha', 'Vence', 'Días vencida', 'Total', 'Saldo'],
      d.documentos.map((x) => [x.numero ?? x.id, x.cliente, x.nit, x.fecha, x.vence, x.diasVencida, x.total, x.saldo]),
    );
  return (
    <>
      <Cifras>
        <Cifra etiqueta="Cartera por cobrar" valor={pesos(d.total)} nota={`${d.documentos.length} ${d.documentos.length === 1 ? 'factura abierta' : 'facturas abiertas'}`} />
        <Cifra etiqueta="Vencida" valor={pesos(vencida)} nota={d.total ? `${Math.round((vencida / d.total) * 100)} % del total` : undefined} tono={vencida ? 'alerta' : undefined} />
        <Cifra etiqueta="Más de 90 días" valor={pesos(d.edades.find((t) => t.edad === 'd90')?.monto ?? 0)} nota="Difícil de cobrar si sigue creciendo" />
      </Cifras>
      <div class="rejilla-2">
        <Tarjeta titulo="Por antigüedad">
          <Barras formato={pesos} filas={d.edades.map((t) => ({ etiqueta: EDADES[t.edad], n: t.monto, extra: `${t.documentos}` }))} />
        </Tarjeta>
        <Tarjeta titulo="Por cliente">
          <Barras
            formato={pesos}
            vacio="Nadie debe nada."
            filas={d.deudores.slice(0, 10).map((g) => ({ etiqueta: g.nombre, n: g.monto, extra: g.extra ? `${pesos(g.extra)} vencido` : undefined, href: g.organizacion ? `/admin/organizaciones/${g.organizacion.id}` : undefined }))}
          />
        </Tarjeta>
      </div>
      <Tarjeta
        titulo="Facturas por cobrar"
        sinRelleno
        acciones={
          <Boton chico onClick={csv} disabled={!d.documentos.length}>
            Descargar CSV
          </Boton>
        }
      >
        <div class="relleno-filtros">
          <Chips
            etiqueta="Antigüedad"
            valor={edad}
            alCambiar={setEdad}
            opciones={[{ valor: 'todas', texto: 'Todas', n: d.documentos.length }, ...d.edades.map((t) => ({ valor: t.edad as string, texto: EDADES[t.edad], n: t.documentos }))]}
          />
        </div>
        {docs.length ? (
          <Tabla cabeza={['Factura', 'Cliente', 'Vence', ['Días vencida', 'num'], ['Saldo', 'num']]}>
            {docs.map((x) => (
              <tr>
                <th scope="row">{x.numero ?? x.id}</th>
                <td>
                  {x.organizacion ? <a href={`/admin/organizaciones/${x.organizacion.id}`}>{x.cliente ?? x.organizacion.nombre}</a> : (x.cliente ?? 'Sin nombre')}
                  {x.nit && <span class="suave fila-sub">NIT {x.nit}</span>}
                </td>
                <td>{dia(x.vence)}</td>
                <td class="num">{x.diasVencida ? <Insignia tono={x.diasVencida > 60 ? 'peligro' : 'alerta'}>{x.diasVencida}</Insignia> : <span class="suave">Al día</span>}</td>
                <td class="num">{pesos(x.saldo)}</td>
              </tr>
            ))}
          </Tabla>
        ) : (
          <p class="suave relleno">No hay facturas en este tramo.</p>
        )}
      </Tarjeta>
    </>
  );
}

function VistaPagar() {
  const c = useDatos<PorPagar>('/admin/api/finanzas/pagar');
  if (c.error) return <FalloCarga error={c.error} reintentar={c.recargar} />;
  if (!c.datos) return <Cargando />;
  const d = c.datos;
  const vencido = d.edades.filter((t) => t.edad !== 'al_dia').reduce((a, t) => a + t.monto, 0);
  const semana = d.documentos.filter((x) => x.dias !== null && x.dias >= 0 && x.dias <= 7).reduce((a, x) => a + x.saldo, 0);
  const csv = () =>
    descargarCsv(
      `por-pagar-${d.hoy}.csv`,
      ['Documento', 'Proveedor', 'Fecha', 'Vence', 'Días vencido', 'Total', 'Saldo'],
      d.documentos.map((x) => [x.numero ?? x.id, x.proveedor, x.fecha, x.vence, x.diasVencida, x.total, x.saldo]),
    );
  return (
    <>
      <Cifras>
        <Cifra etiqueta="Cuentas por pagar" valor={pesos(d.total)} nota={`${d.documentos.length} ${d.documentos.length === 1 ? 'documento abierto' : 'documentos abiertos'}`} />
        <Cifra etiqueta="Vencido" valor={pesos(vencido)} tono={vencido ? 'alerta' : undefined} />
        <Cifra etiqueta="Vence en 7 días" valor={pesos(semana)} />
      </Cifras>
      <div class="rejilla-2">
        <Tarjeta titulo="Por antigüedad">
          <Barras formato={pesos} filas={d.edades.map((t) => ({ etiqueta: EDADES[t.edad], n: t.monto, extra: `${t.documentos}` }))} />
        </Tarjeta>
        <Tarjeta titulo="Por proveedor">
          <Barras formato={pesos} vacio="No hay nada por pagar." filas={d.proveedores.slice(0, 10).map((g) => ({ etiqueta: g.nombre, n: g.monto, extra: g.extra ? `${pesos(g.extra)} vencido` : undefined }))} />
        </Tarjeta>
      </div>
      <Tarjeta
        titulo="Documentos por pagar"
        sinRelleno
        acciones={
          <Boton chico onClick={csv} disabled={!d.documentos.length}>
            Descargar CSV
          </Boton>
        }
      >
        {d.documentos.length ? (
          <Tabla cabeza={['Documento', 'Proveedor', 'Vence', 'Estado', ['Saldo', 'num']]}>
            {d.documentos.map((x) => (
              <tr>
                <th scope="row">{x.numero ?? x.id}</th>
                <td>{x.proveedor ?? 'Sin nombre'}</td>
                <td>{dia(x.vence)}</td>
                <td>
                  {x.diasVencida ? (
                    <Insignia tono="peligro">Vencido hace {x.diasVencida} d</Insignia>
                  ) : x.dias !== null && x.dias <= 7 ? (
                    <Insignia tono="alerta">{x.dias === 0 ? 'Vence hoy' : `En ${x.dias} d`}</Insignia>
                  ) : (
                    <span class="suave">Al día</span>
                  )}
                </td>
                <td class="num">{pesos(x.saldo)}</td>
              </tr>
            ))}
          </Tabla>
        ) : (
          <p class="suave relleno">No hay nada por pagar.</p>
        )}
      </Tarjeta>
    </>
  );
}

const FILTROS_FACTURA = [
  { valor: '', texto: 'Todas' },
  { valor: 'open', texto: 'Por cobrar' },
  { valor: 'vencida', texto: 'Vencidas' },
  { valor: 'closed', texto: 'Pagadas' },
  { valor: 'dian', texto: 'DIAN pendiente o rechazada' },
  { valor: 'void', texto: 'Anuladas' },
];

function VistaFacturas() {
  const { query } = useUbicacion();
  const q = query.get('q') ?? '';
  const estado = query.get('estado') ?? '';
  const desde = query.get('desde') ?? '';
  const hasta = query.get('hasta') ?? '';
  const pagina = Number(query.get('pagina')) || 1;
  const params = new URLSearchParams({ ...(q && { q }), ...(estado && { estado }), ...(desde && { desde }), ...(hasta && { hasta }), ...(pagina > 1 && { pagina: String(pagina) }) });
  const l = useDatos<ListaFacturas>(`/admin/api/finanzas/facturas?${params}`);
  const csv = () =>
    l.datos &&
    descargarCsv(
      'facturas.csv',
      ['Número', 'Fecha', 'Vence', 'Cliente', 'NIT', 'Estado', 'DIAN', 'Base', 'Total', 'Saldo', 'Proyecto'],
      l.datos.facturas.map((f) => [f.numero ?? f.id, f.fecha, f.vence, f.cliente, f.nit, ESTADO_FACTURA[f.estado]?.texto ?? f.estado, f.estadoDian, f.subtotal, f.total, f.saldo, f.proyecto?.codigo]),
    );
  return (
    <>
      <div class="barra-filtros">
        <Buscador valor={q} alCambiar={(v) => ponerQuery({ q: v, pagina: null })} placeholder="Número, cliente o NIT" etiqueta="Buscar facturas" />
        <label class="campo-en-linea">
          <span>Desde</span>
          <input type="date" value={desde} onChange={(e) => ponerQuery({ desde: (e.target as HTMLInputElement).value, pagina: null })} />
        </label>
        <label class="campo-en-linea">
          <span>Hasta</span>
          <input type="date" value={hasta} onChange={(e) => ponerQuery({ hasta: (e.target as HTMLInputElement).value, pagina: null })} />
        </label>
      </div>
      <div class="barra-filtros">
        <Chips etiqueta="Estado" opciones={FILTROS_FACTURA} valor={estado} alCambiar={(v) => ponerQuery({ estado: v, pagina: null })} />
      </div>
      {l.error ? (
        <FalloCarga error={l.error} reintentar={l.recargar} />
      ) : !l.datos ? (
        <Cargando />
      ) : (
        <Tarjeta
          sinRelleno
          class={l.cargando ? 'recargando' : ''}
          titulo={`${numero(l.datos.total)} ${l.datos.total === 1 ? 'factura' : 'facturas'}`}
          acciones={
            <>
              <span class="suave">
                Total {pesos(l.datos.suma.total)} · saldo {pesos(l.datos.suma.saldo)}
              </span>
              <Boton chico onClick={csv} disabled={!l.datos.facturas.length}>
                Descargar CSV
              </Boton>
            </>
          }
        >
          {l.datos.facturas.length ? (
            <Tabla cabeza={['Factura', 'Cliente', 'Fecha', 'Estado', 'DIAN', ['Total', 'num'], ['Saldo', 'num']]}>
              {l.datos.facturas.map((f) => (
                <tr>
                  <th scope="row">
                    {f.numero ?? f.id}
                    {f.proyecto && (
                      <a class="fila-sub" href={`/admin/proyectos/${f.proyecto.id}`}>
                        {f.proyecto.codigo}
                      </a>
                    )}
                  </th>
                  <td>
                    {f.organizacion ? <a href={`/admin/organizaciones/${f.organizacion.id}`}>{f.cliente ?? f.organizacion.nombre}</a> : (f.cliente ?? 'Sin nombre')}
                    {f.nit && <span class="suave fila-sub">NIT {f.nit}</span>}
                  </td>
                  <td>{dia(f.fecha)}</td>
                  <td>{f.vencida ? <Insignia tono="peligro">Vencida</Insignia> : <Insignia tono={ESTADO_FACTURA[f.estado]?.tono ?? 'apagado'}>{ESTADO_FACTURA[f.estado]?.texto ?? f.estado}</Insignia>}</td>
                  <td>{f.dian ? <Insignia tono={DIAN[f.dian].tono}>{DIAN[f.dian].texto}</Insignia> : <span class="suave">Sin dato</span>}</td>
                  <td class="num">
                    {pesos(f.total)}
                    {f.moneda && f.moneda !== 'COP' && <span class="suave fila-sub">Original en {f.moneda}</span>}
                  </td>
                  <td class="num">{f.saldo > 0.5 && f.estado === 'open' ? pesos(f.saldo) : <span class="suave">0</span>}</td>
                </tr>
              ))}
            </Tabla>
          ) : (
            <p class="suave relleno">Ninguna factura cumple el filtro.</p>
          )}
          <div class="relleno-filtros">
            <Paginacion total={l.datos.total} pagina={l.datos.pagina} porPagina={l.datos.porPagina} alCambiar={(p) => ponerQuery({ pagina: p === 1 ? null : p })} />
          </div>
        </Tarjeta>
      )}
    </>
  );
}

function VistaGastos() {
  const periodo = usePeriodo();
  const g = useDatos<Gastos>(`/admin/api/finanzas/gastos?periodo=${periodo}`);
  if (g.error) return <FalloCarga error={g.error} reintentar={g.recargar} />;
  if (!g.datos) return <Cargando />;
  const d = g.datos;
  const csv = () => descargarCsv(`gastos-${d.periodo.desde}-${d.periodo.hasta}.csv`, ['Cuenta', 'Monto', 'Movimientos'], d.cuentas.map((c) => [c.nombre, c.monto, c.documentos]));
  return (
    <div class={g.cargando ? 'recargando' : ''}>
      <Periodo valor={periodo} />
      <Cifras>
        <Cifra etiqueta="Gastos del periodo" valor={pesos(d.total)} nota={comparacion(d.total, d.anterior)} />
        <Cifra etiqueta="Cuenta más grande" valor={d.cuentas[0] ? pesos(d.cuentas[0].monto) : 'Sin gastos'} nota={d.cuentas[0]?.nombre} />
      </Cifras>
      <div class="rejilla-2">
        <Tarjeta titulo="Gastos por mes">
          <Columnas titulo="Gastos" formato={pesos} puntos={d.serie.map((m) => ({ etiqueta: mes(m.mes), n: m.gastos }))} />
        </Tarjeta>
        <Tarjeta titulo="Proveedores con más compras">
          <Barras formato={pesos} vacio="Sin compras en el periodo." filas={d.proveedores.map((p) => ({ etiqueta: p.nombre, n: p.monto, extra: `${p.documentos}` }))} />
        </Tarjeta>
      </div>
      <Tarjeta
        titulo="Por cuenta contable"
        acciones={
          <Boton chico onClick={csv} disabled={!d.cuentas.length}>
            Descargar CSV
          </Boton>
        }
      >
        <Barras formato={pesos} vacio="Sin gastos en el periodo." filas={d.cuentas.map((c) => ({ etiqueta: c.nombre, n: c.monto }))} />
        {d.cuentas.length > 0 && (
          <details class="ver-tabla">
            <summary>Ver tabla</summary>
            <TablaDatos cabeza={['Cuenta', 'Monto', 'Movimientos']} filas={d.cuentas.map((c) => [c.nombre, pesos(c.monto), numero(c.documentos)])} pie={['Total', pesos(d.total), '']} />
          </details>
        )}
      </Tarjeta>
    </div>
  );
}
