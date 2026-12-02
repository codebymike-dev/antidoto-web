// Finanzas > Conexión (pasos para conectar Alegra, sincronización, webhooks, reportes oficiales,
// facturas en el portal y mapa de ítems a líneas de servicio) y Finanzas > Estados financieros.
import { useState } from 'preact/hooks';
import { SERVICIOS as LISTA_SERVICIOS, type ServicioId } from '@api/dominio';
import { api, ErrorApi, mensajeError, useDatos } from '../api';
import { useUbicacion } from '../ruteo';
import { fechaLarga, hace, mes, numero, pesos } from '../formato';
import { SERVICIOS } from '../textos';
import { dia, MOTIVO_REPORTES, type EstadoFinanzas, type ItemVendido, type Nodo, type Reporte, type Suscripciones } from '../finanzas';
import { Aviso, Boton, Cargando, Casilla, Chips, Datos, FalloCarga, Insignia, Tarjeta, Vacio } from '../ui/base';
import { TablaDatos } from '../ui/graficas';

const EVENTO: Record<string, string> = {
  'new-invoice': 'Factura de venta creada',
  'edit-invoice': 'Factura de venta editada',
  'delete-invoice': 'Factura de venta borrada',
  'new-bill': 'Factura de proveedor creada',
  'edit-bill': 'Factura de proveedor editada',
  'delete-bill': 'Factura de proveedor borrada',
};
const ESTADO_SUS: Record<string, { texto: string; tono: string }> = {
  activa: { texto: 'Activa', tono: 'exito' },
  suspendida: { texto: 'Suspendida por Alegra', tono: 'peligro' },
  sin_secreto: { texto: 'Sin secreto guardado', tono: 'alerta' },
  falta: { texto: 'No existe', tono: 'apagado' },
};

const textoError = (e: unknown): string => (e instanceof ErrorApi && typeof e.datos.texto === 'string' ? e.datos.texto : mensajeError(e));

export function Conexion({ estado, recargar }: { estado: EstadoFinanzas; recargar: () => void }) {
  const { query } = useUbicacion();
  const resultado = query.get('reportes');
  if (!estado.puedeGestionar)
    return (
      <Vacio titulo="Solo una persona con rol Admin gestiona la conexión">
        {estado.configurada ? 'Alegra está conectada.' : 'Alegra todavía no está conectada.'}
      </Vacio>
    );
  return (
    <>
      {resultado && MOTIVO_REPORTES[resultado] && <Aviso tono={resultado === 'ok' ? 'exito' : 'alerta'}>{MOTIVO_REPORTES[resultado]}</Aviso>}
      {!estado.configurada ? <Pasos /> : <ApiRest estado={estado} recargar={recargar} />}
      {estado.configurada && (
        <>
          <Webhooks />
          <Reportes estado={estado} recargar={recargar} />
          <Portal estado={estado} recargar={recargar} />
          <Items />
        </>
      )}
    </>
  );
}

function Pasos() {
  return (
    <Tarjeta titulo="Cómo conectar Alegra">
      <ol class="pasos-lista">
        <li>
          En Alegra, con un usuario que pueda ver ventas, compras, pagos y bancos, abre <strong>Configuración, Integraciones con otros sistemas, API</strong> y copia el token. Si el plan no incluye
          la integración con otras aplicaciones, Alegra responde que no está disponible.
        </li>
        <li>
          En el proyecto de Vercel <strong>antidoto-web</strong>, agrega <code>ALEGRA_EMAIL</code> (el correo de ese usuario) y <code>ALEGRA_TOKEN</code> (el token), y <code>FINANZAS_CLAVE</code> con
          32 caracteres o más al azar (por ejemplo, el resultado de <code>openssl rand -base64 32</code>) para los estados financieros. Después, vuelve a desplegar.
        </li>
        <li>Vuelve aquí y usa "Probar conexión". La primera copia de los documentos se hace en varias vueltas (Alegra deja 150 consultas por minuto).</li>
        <li>Activa los avisos de Alegra (webhooks) para que las facturas nuevas lleguen en segundos y no en 10 minutos.</li>
      </ol>
      <p class="suave">El panel solo lee de Alegra: nunca crea, edita ni borra facturas, pagos ni contactos.</p>
    </Tarjeta>
  );
}

function ApiRest({ estado, recargar }: { estado: EstadoFinanzas; recargar: () => void }) {
  const [probando, setProbando] = useState(false);
  const [msj, setMsj] = useState<{ tono: 'exito' | 'error'; texto: string } | null>(null);
  const probar = async () => {
    setProbando(true);
    setMsj(null);
    try {
      const r = await api<{ empresa: { nombre: string | null } }>('/admin/api/finanzas/probar', { body: {} });
      setMsj({ tono: 'exito', texto: `Conexión correcta con ${r.empresa.nombre ?? 'la empresa'}.` });
      recargar();
    } catch (e) {
      setMsj({ tono: 'error', texto: textoError(e) });
    } finally {
      setProbando(false);
    }
  };
  const s = estado.sincronizacion;
  return (
    <>
      <Tarjeta
        titulo="Cuenta de Alegra"
        acciones={
          <Boton chico onClick={probar} disabled={probando}>
            {probando ? 'Probando' : 'Probar conexión'}
          </Boton>
        }
      >
        {msj && <Aviso tono={msj.tono}>{msj.texto}</Aviso>}
        <Datos
          filas={[
            ['Empresa', estado.empresa?.nombre ?? 'Sin probar todavía'],
            ['NIT', estado.empresa?.nit],
            ['Moneda', estado.empresa?.moneda],
            ['Última sincronización', s.ultima ? `${fechaLarga(s.ultima)} (${hace(s.ultima)})` : 'Nunca'],
            ['Avisos por procesar', s.eventosPendientes ? numero(s.eventosPendientes) : null],
          ]}
        />
      </Tarjeta>
      <Tarjeta titulo="Copia local" sinRelleno>
        <table class="tabla">
          <thead>
            <tr>
              <th scope="col">Tipo</th>
              <th scope="col">Documentos copiados</th>
              <th scope="col">Última pasada completa</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {s.recursos.map((r) => (
              <tr>
                <th scope="row">{r.nombre}</th>
                <td>{r.cursor === 0 && r.pasadaCompleta ? `${numero(r.total ?? 0)} en la copia` : r.total ? `${numero(Math.min(r.cursor, r.total))} de ${numero(r.total)}` : r.cursor ? numero(r.cursor) : 'Sin empezar'}</td>
                <td>{r.pasadaCompleta ? hace(r.pasadaCompleta) : 'Ninguna'}</td>
                <td>{r.error ? <Insignia tono="peligro">{r.error}</Insignia> : r.pasadaCompleta ? <Insignia tono="exito">Completa</Insignia> : <Insignia tono="info">En curso</Insignia>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p class="suave relleno">
          Se actualiza sola cada 10 minutos mientras alguien usa el panel, y al momento con los avisos de Alegra. Lo borrado en Alegra sale de la copia después de dos pasadas completas.
        </p>
      </Tarjeta>
    </>
  );
}

function Webhooks() {
  const w = useDatos<Suscripciones>('/admin/api/finanzas/webhooks');
  const [ocupado, setOcupado] = useState(false);
  const [msj, setMsj] = useState<string | null>(null);
  const hacer = async (metodo: 'POST' | 'DELETE') => {
    setOcupado(true);
    setMsj(null);
    try {
      w.poner(await api<Suscripciones>('/admin/api/finanzas/webhooks', { method: metodo, body: {} }));
    } catch (e) {
      setMsj(textoError(e));
    } finally {
      setOcupado(false);
    }
  };
  const todas = w.datos?.suscripciones.every((s) => s.estado === 'activa');
  const alguna = w.datos?.suscripciones.some((s) => s.id);
  return (
    <Tarjeta
      titulo="Avisos de Alegra (webhooks)"
      acciones={
        w.datos?.url && (
          <>
            {!todas && (
              <Boton chico variante="primario" onClick={() => hacer('POST')} disabled={ocupado}>
                Activar avisos
              </Boton>
            )}
            {alguna && (
              <Boton chico variante="fantasma" onClick={() => hacer('DELETE')} disabled={ocupado}>
                Quitar avisos
              </Boton>
            )}
          </>
        )
      }
    >
      <p class="suave">Alegra avisa al panel cuando se crea, edita o borra una factura de venta o de proveedor. Los pagos no tienen aviso: llegan con la sincronización de cada 10 minutos.</p>
      {msj && <Aviso tono="error">{msj}</Aviso>}
      {w.error ? (
        <FalloCarga error={w.error} reintentar={w.recargar} />
      ) : !w.datos ? (
        <Cargando />
      ) : !w.datos.url ? (
        <Aviso tono="info">Los avisos necesitan la API en un dominio público con HTTPS. En local no se pueden activar.</Aviso>
      ) : (
        <>
          <ul class="lista-estado">
            {w.datos.suscripciones.map((s) => (
              <li>
                <span>{EVENTO[s.evento] ?? s.evento}</span>
                <Insignia tono={ESTADO_SUS[s.estado]!.tono}>{ESTADO_SUS[s.estado]!.texto}</Insignia>
              </li>
            ))}
          </ul>
          <p class="suave">
            Dirección: <code>{w.datos.url}</code>
            {w.datos.otras > 0 && ` · La empresa tiene ${w.datos.otras} ${w.datos.otras === 1 ? 'suscripción' : 'suscripciones'} de otras aplicaciones (no se tocan).`}
          </p>
          {w.datos.suscripciones.some((s) => s.estado === 'suspendida') && (
            <Aviso tono="alerta">Alegra suspende un aviso cuando el panel no responde durante días. "Activar avisos" lo reanuda.</Aviso>
          )}
        </>
      )}
    </Tarjeta>
  );
}

function Reportes({ estado, recargar }: { estado: EstadoFinanzas; recargar: () => void }) {
  const [ocupado, setOcupado] = useState(false);
  const [msj, setMsj] = useState<string | null>(null);
  const r = estado.reportes;
  const conectar = async () => {
    setOcupado(true);
    setMsj(null);
    try {
      const { url } = await api<{ url: string }>('/admin/api/finanzas/reportes/conectar', { body: {} });
      location.assign(url);
    } catch (e) {
      setMsj(textoError(e));
      setOcupado(false);
    }
  };
  const desconectar = async () => {
    setOcupado(true);
    try {
      await api('/admin/api/finanzas/reportes/desconectar', { body: {} });
      recargar();
    } catch (e) {
      setMsj(textoError(e));
    } finally {
      setOcupado(false);
    }
  };
  return (
    <Tarjeta
      titulo="Estados financieros oficiales"
      acciones={
        r.disponible &&
        (r.conectada ? (
          <Boton chico variante="fantasma" onClick={desconectar} disabled={ocupado}>
            Desconectar
          </Boton>
        ) : (
          <Boton chico variante="primario" onClick={conectar} disabled={ocupado}>
            Conectar con Alegra
          </Boton>
        ))
      }
    >
      <p class="suave">
        El estado de resultados, el balance general y el flujo de caja salen de la contabilidad de Alegra por su servidor de reportes, que pide autorizar la cuenta una vez (entras a Alegra y
        aceptas). El permiso es de lectura para el panel; Alegra lo concede con el alcance de propietario.
      </p>
      {msj && <Aviso tono="error">{msj}</Aviso>}
      {!r.disponible ? (
        <Aviso tono="info">
          Falta <code>FINANZAS_CLAVE</code> (32 caracteres o más) en el proyecto de Vercel: con ella se guardan cifrados los permisos de Alegra.
        </Aviso>
      ) : r.conectada ? (
        <Datos
          filas={[
            ['Conectada por', r.conectadoPor],
            ['Desde', r.conectadoEn ? fechaLarga(r.conectadoEn) : null],
          ]}
        />
      ) : (
        <p>Sin conectar.</p>
      )}
    </Tarjeta>
  );
}

function Portal({ estado, recargar }: { estado: EstadoFinanzas; recargar: () => void }) {
  const [valor, setValor] = useState(estado.portalFacturas);
  const [msj, setMsj] = useState<string | null>(null);
  const cambiar = async (v: boolean) => {
    setValor(v);
    setMsj(null);
    try {
      await api('/admin/api/finanzas/ajustes', { method: 'PUT', body: { portalFacturas: v } });
      recargar();
    } catch (e) {
      setValor(!v);
      setMsj(textoError(e));
    }
  };
  return (
    <Tarjeta titulo="Facturas en el portal de clientes">
      <Casilla checked={valor} onChange={(e) => cambiar((e.target as HTMLInputElement).checked)}>
        Mostrar a cada cliente sus facturas de venta, con el saldo y el PDF
      </Casilla>
      <p class="suave">
        Cada cliente ve solo las facturas emitidas al NIT de su organización en el panel (sin borradores ni anuladas). Revisa que las organizaciones tengan el NIT correcto antes de encenderlo.
      </p>
      {msj && <Aviso tono="error">{msj}</Aviso>}
    </Tarjeta>
  );
}

function Items() {
  const it = useDatos<{ items: ItemVendido[] }>('/admin/api/finanzas/items');
  const [msj, setMsj] = useState<string | null>(null);
  const poner = async (itemId: string, servicio: ServicioId | null) => {
    setMsj(null);
    try {
      await api('/admin/api/finanzas/items', { method: 'PUT', body: { itemId, servicio } });
      if (it.datos) it.poner({ items: it.datos.items.map((x) => (x.itemId === itemId ? { ...x, servicio } : x)) });
    } catch (e) {
      setMsj(textoError(e));
    }
  };
  return (
    <Tarjeta titulo="Ítems y líneas de servicio" sinRelleno>
      <p class="suave relleno">Cada ítem facturado en Alegra se asigna a una línea de servicio para ver las ventas por línea. Lo que no se asigna sale como "Sin asignar".</p>
      {msj && <Aviso tono="error">{msj}</Aviso>}
      {it.error ? (
        <FalloCarga error={it.error} reintentar={it.recargar} />
      ) : !it.datos ? (
        <Cargando />
      ) : !it.datos.items.length ? (
        <p class="suave relleno">Todavía no hay ítems en las facturas de la copia.</p>
      ) : (
        <table class="tabla">
          <thead>
            <tr>
              <th scope="col">Ítem de Alegra</th>
              <th scope="col" class="num">
                Ventas en 12 meses
              </th>
              <th scope="col">Línea de servicio</th>
            </tr>
          </thead>
          <tbody>
            {it.datos.items.map((x) => (
              <tr>
                <th scope="row">{x.nombre || `Ítem ${x.itemId}`}</th>
                <td class="num">{pesos(x.monto)}</td>
                <td>
                  <select
                    aria-label={`Línea de servicio de ${x.nombre || x.itemId}`}
                    value={x.servicio ?? ''}
                    onChange={(e) => {
                      const v = (e.target as HTMLSelectElement).value;
                      poner(x.itemId, v ? (v as ServicioId) : null);
                    }}
                  >
                    <option value="">Sin asignar</option>
                    {LISTA_SERVICIOS.map((s) => (
                      <option value={s}>{SERVICIOS[s]}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Tarjeta>
  );
}

// Estados financieros --------------------------------------------------------------------

type TipoReporte = 'resultados' | 'balance' | 'flujo';
const TIPOS: { valor: TipoReporte; texto: string }[] = [
  { valor: 'resultados', texto: 'Estado de resultados' },
  { valor: 'balance', texto: 'Balance general' },
  { valor: 'flujo', texto: 'Flujo de caja' },
];

/** Hoy en Colombia (AAAA-MM-DD). */
const hoyCo = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

export function Estados({ estado }: { estado: EstadoFinanzas }) {
  const hoy = hoyCo();
  const [tipo, setTipo] = useState<TipoReporte>('resultados');
  const [desde, setDesde] = useState(`${hoy.slice(0, 4)}-01-01`);
  const [hasta, setHasta] = useState(hoy);
  const [pedido, setPedido] = useState<string | null>(null);
  const r = useDatos<{ reporte: Reporte; creado: number }>(pedido);

  if (!estado.reportes.conectada)
    return (
      <Vacio titulo="Los estados financieros oficiales no están conectados">
        {estado.puedeGestionar ? (
          <>
            Se conectan una vez en <a href="/admin/finanzas/conexion">Conexión</a>, en "Estados financieros oficiales".
          </>
        ) : (
          'Pide a una persona con rol Admin que los conecte en Finanzas, Conexión.'
        )}
      </Vacio>
    );

  const consultar = (fresco = false) => {
    const q = new URLSearchParams({ tipo, desde, hasta, ...(fresco && { fresco: '1', t: String(Date.now()) }) });
    setPedido(`/admin/api/finanzas/reportes?${q}`);
  };

  return (
    <>
      <Tarjeta>
        <form
          class="form-reporte"
          onSubmit={(e) => {
            e.preventDefault();
            consultar();
          }}
        >
          <Chips etiqueta="Reporte" opciones={TIPOS} valor={tipo} alCambiar={setTipo} />
          <div class="form-reporte-fechas">
            {tipo !== 'balance' && (
              <label class="campo-en-linea">
                <span>Desde</span>
                <input type="date" value={desde} max={hasta} required onChange={(e) => setDesde((e.target as HTMLInputElement).value)} />
              </label>
            )}
            <label class="campo-en-linea">
              <span>{tipo === 'balance' ? 'Fecha de corte' : 'Hasta'}</span>
              <input type="date" value={hasta} required onChange={(e) => setHasta((e.target as HTMLInputElement).value)} />
            </label>
            <Boton type="submit" variante="primario">
              Consultar
            </Boton>
          </div>
        </form>
      </Tarjeta>
      {!pedido ? (
        <p class="suave">Elige el reporte y las fechas. Alegra lo calcula al momento; puede tardar unos segundos.</p>
      ) : r.error ? (
        r.error.status === 409 || r.error.status === 502 ? (
          <Aviso tono="error">
            {r.error.datos.motivo === 'desconectado'
              ? 'Alegra ya no acepta la conexión de los estados financieros. Vuelve a conectarla en Conexión.'
              : r.error.datos.motivo === 'herramienta'
                ? `Alegra no pudo calcular el reporte${typeof r.error.datos.detalle === 'string' ? `: ${r.error.datos.detalle}` : '.'}`
                : 'Alegra no respondió. Intenta de nuevo en unos minutos.'}
          </Aviso>
        ) : (
          <FalloCarga error={r.error} reintentar={r.recargar} />
        )
      ) : !r.datos ? (
        <Cargando texto="Alegra está calculando el reporte" />
      ) : (
        <div class={r.cargando ? 'recargando' : ''}>
          <p class="suave">
            Calculado por Alegra {hace(r.datos.creado)}.{' '}
            <button type="button" class="enlace" onClick={() => consultar(true)}>
              Calcular de nuevo
            </button>
          </p>
          <VerReporte r={r.datos.reporte} />
        </div>
      )}
    </>
  );
}

function Arbol({ nodos, nivel = 0 }: { nodos: Nodo[]; nivel?: number }) {
  return (
    <>
      {nodos.map((n) => (
        <>
          <tr class={`arbol-n${Math.min(nivel, 3)}`}>
            <th scope="row" style={{ paddingLeft: `${16 + nivel * 18}px` }}>
              {n.codigo && <span class="suave arbol-codigo">{n.codigo}</span>}
              {n.nombre}
            </th>
            <td class="num">{pesos(n.valor)}</td>
          </tr>
          {nivel < 3 && n.hijos.length > 0 && <Arbol nodos={n.hijos} nivel={nivel + 1} />}
        </>
      ))}
    </>
  );
}

function VerReporte({ r }: { r: Reporte }) {
  if (r.tipo === 'flujo')
    return (
      <Tarjeta titulo={`Flujo de caja del ${dia(r.desde)} al ${dia(r.hasta)}`} sinRelleno>
        {r.meses.length ? (
          <TablaDatos
            cabeza={['Mes', 'Saldo inicial', 'Ingresos', 'Egresos', 'Balance', 'Saldo final']}
            filas={r.meses.map((m) => [mes(m.mes), m.inicial === null ? '' : pesos(m.inicial), pesos(m.ingresos), pesos(m.egresos), pesos(m.balance), m.final === null ? '' : pesos(m.final)])}
            pie={['Total', '', pesos(r.meses.reduce((a, m) => a + m.ingresos, 0)), pesos(r.meses.reduce((a, m) => a + m.egresos, 0)), pesos(r.meses.reduce((a, m) => a + m.balance, 0)), '']}
          />
        ) : (
          <p class="suave relleno">Alegra no devolvió movimientos en esas fechas.</p>
        )}
      </Tarjeta>
    );
  const titulo = r.tipo === 'resultados' ? `Estado de resultados del ${dia(r.desde)} al ${dia(r.hasta)}` : `Balance general al ${dia(r.fecha)}`;
  const totales: [string, number][] =
    r.tipo === 'resultados'
      ? [
          ['Ingresos', r.totales.ingresos],
          ['Costos', r.totales.costos],
          ['Gastos', r.totales.gastos],
          ['Utilidad', r.totales.utilidad],
        ]
      : [
          ['Activos', r.totales.activos],
          ['Pasivos', r.totales.pasivos],
          ['Patrimonio', r.totales.patrimonio],
        ];
  return (
    <>
      <div class="cifras">
        {totales.map(([k, v]) => (
          <div class={`cifra${k === 'Utilidad' && v < 0 ? ' cifra-alerta' : ''}`}>
            <p class="cifra-etq">{k}</p>
            <p class="cifra-valor">{pesos(v)}</p>
          </div>
        ))}
      </div>
      <Tarjeta titulo={titulo} sinRelleno>
        {r.secciones.every((s) => !s.cuentas.length) ? (
          <p class="suave relleno">Alegra no devolvió cuentas con saldo en esas fechas.</p>
        ) : (
          <table class="tabla tabla-arbol">
            {r.secciones.map((s) => (
              <tbody>
                <tr class="arbol-seccion">
                  <th scope="rowgroup">{s.nombre}</th>
                  <td class="num">{pesos(s.total)}</td>
                </tr>
                <Arbol nodos={s.cuentas} />
              </tbody>
            ))}
          </table>
        )}
      </Tarjeta>
      <p class="suave">Cifras de la contabilidad de Alegra. Para declaraciones y cierres, valen las que revise el contador en Alegra.</p>
    </>
  );
}
