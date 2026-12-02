// Escenas del capítulo de Finanzas. Son ilustraciones: no llevan cifras ni clientes reales
// (los montos son barras sin valor y los clientes, letras). El estado final de cada una es el
// que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const CARRILES = [
  { clave: 'aviso', texto: 'Avisos de Alegra', tiempo: 'segundos', detalle: 'Facturas de venta y de proveedor' },
  { clave: 'uso', texto: 'Al usar el panel', tiempo: 'cada 10 min', detalle: 'Todo, por tramos' },
  { clave: 'boton', texto: 'Sincronizar ahora', tiempo: 'al momento', detalle: 'Todo, un tramo más grande' },
];
const PANTALLAS = ['Resumen', 'Cartera', 'Por pagar', 'Facturas', 'Gastos', 'Inicio', 'Fichas', 'Portal de clientes'];

export function EscenaFlujo() {
  return (
    <Escena
      titulo="Alegra llega al panel por tres vías: avisos en segundos, cada 10 minutos mientras el panel está abierto y el botón Sincronizar ahora. Todas las pantallas leen de la copia del panel."
      nota="Recorrido de los datos, de Alegra a las pantallas del panel."
    >
      <div class="es-flujo">
        <div class="es-nodo es-alegra">
          <strong>Alegra</strong>
          <span>Facturas, compras, pagos y bancos</span>
        </div>
        <div class="es-carriles">
          {CARRILES.map((c) => (
            <div class={`es-carril es-${c.clave}`}>
              <span class="es-carril-etq">
                {c.texto}
                <em>{c.tiempo}</em>
              </span>
              <span class="es-pista">
                <span class="es-viaje">
                  <i class="es-paquete" />
                </span>
              </span>
              <span class="es-carril-detalle">{c.detalle}</span>
            </div>
          ))}
        </div>
        <div class="es-nodo es-copia">
          <strong>Copia del panel</strong>
          <span>Solo lectura</span>
        </div>
      </div>
      <ul class="es-pantallas">
        {PANTALLAS.map((p, i) => (
          <li style={v(i)}>{p}</li>
        ))}
      </ul>
    </Escena>
  );
}

// Alturas de las columnas de la ilustración (porcentaje del alto), sin relación con datos reales.
const PARES: [number, number][] = [
  [42, 30], [55, 38], [48, 44], [62, 40], [58, 52], [70, 46],
  [64, 50], [76, 54], [68, 60], [82, 58], [74, 62], [88, 64],
];

export function EscenaTablero() {
  return (
    <Escena
      titulo="El Resumen muestra arriba el periodo elegido, luego cuatro cifras del periodo comparadas con el anterior, y debajo las gráficas de 12 meses."
      nota="Ilustración del Resumen, sin cifras reales."
    >
      <div class="es-pantalla">
        <div class="es-chips">
          <span class="es-chip activo">Este mes</span>
          <span class="es-chip">Mes anterior</span>
          <span class="es-chip">Trimestre</span>
          <span class="es-chip">Este año</span>
        </div>
        <div class="es-cifras">
          {['Ventas', 'Gastos', 'Resultado aproximado', 'Recaudo'].map((t, i) => (
            <div class="es-cifra" style={v(i)}>
              <span>{t}</span>
              <b class="es-valor" />
              <small class="es-cambio">frente al periodo anterior</small>
            </div>
          ))}
        </div>
        <div class="es-grafica">
          <span class="es-grafica-titulo">Ventas y gastos por mes</span>
          <div class="es-columnas">
            {PARES.map(([a, b], i) => (
              <div class="es-par" style={v(i)}>
                <i class="es-col es-serie-a" style={{ height: `${a}%` }} />
                <i class="es-col es-serie-b" style={{ height: `${b}%` }} />
              </div>
            ))}
          </div>
          <div class="es-leyenda">
            <span class="es-serie-a">Ventas</span>
            <span class="es-serie-b">Gastos</span>
          </div>
        </div>
      </div>
    </Escena>
  );
}

const TRAMOS = [
  { clave: 'al-dia', texto: 'Al día' },
  { clave: 'd30', texto: '1 a 30 días' },
  { clave: 'd60', texto: '31 a 60 días' },
  { clave: 'd90', texto: '61 a 90 días' },
  { clave: 'mas', texto: 'Más de 90' },
];

export function EscenaAntiguedad() {
  return (
    <Escena
      titulo="Una factura sin pagar pasa de tramo a medida que se aleja su fecha de vencimiento: al día, 1 a 30, 31 a 60, 61 a 90 y más de 90 días. La barra de abajo suma la cartera por tramo."
      nota="Cómo envejece una factura por cobrar. La barra es una ilustración."
    >
      <div class="es-edad">
        <div class="es-tramos">
          {TRAMOS.map((t, i) => (
            <div class={`es-tramo es-t-${t.clave}`} style={v(i)}>
              <span>{t.texto}</span>
            </div>
          ))}
        </div>
        <div class="es-recorrido">
          <span class="es-envejece">
            <span class="es-factura">Factura</span>
          </span>
        </div>
        <div class="es-apilada">
          <span class="es-t-al-dia" />
          <span class="es-t-d30" />
          <span class="es-t-d60" />
          <span class="es-t-d90" />
          <span class="es-t-mas" />
        </div>
      </div>
    </Escena>
  );
}

const FILAS = [
  { numero: 'FE 1208', cliente: 'Cliente A', estado: 'Por cobrar', tono: 'info', vencida: false },
  { numero: 'FE 1207', cliente: 'Cliente B', estado: 'Vencida', tono: 'peligro', vencida: true },
  { numero: 'FE 1206', cliente: 'Cliente C', estado: 'Pagada', tono: 'exito', vencida: false },
  { numero: 'FE 1205', cliente: 'Cliente A', estado: 'Vencida', tono: 'peligro', vencida: true },
  { numero: 'FE 1204', cliente: 'Cliente D', estado: 'Pagada', tono: 'exito', vencida: false },
  { numero: 'FE 1203', cliente: 'Cliente B', estado: 'Anulada', tono: 'apagado', vencida: false },
];

export function EscenaFiltros() {
  return (
    <Escena
      titulo="En Facturas, al elegir el filtro Vencidas quedan resaltadas solo las facturas vencidas y el total de arriba cambia de 6 a 2 facturas."
      nota="Ilustración con facturas y clientes de ejemplo."
    >
      <div class="es-pantalla es-lista">
        <div class="es-chips">
          <span class="es-chip es-todas">Todas</span>
          <span class="es-chip">Por cobrar</span>
          <span class="es-chip es-vencidas">Vencidas</span>
          <span class="es-chip">Pagadas</span>
        </div>
        <p class="es-conteo">
          <span class="es-antes">6 facturas</span>
          <span class="es-despues">2 facturas</span>
        </p>
        <ul class="es-filas">
          {FILAS.map((f, i) => (
            <li class={f.vencida ? 'es-sigue' : 'es-sale'} style={v(i)}>
              <strong>{f.numero}</strong>
              <span>{f.cliente}</span>
              <Insignia tono={f.tono}>{f.estado}</Insignia>
            </li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

export function EscenaNit() {
  return (
    <Escena
      titulo="El NIT de la organización se compara sin puntos ni dígito de verificación. Las facturas de Alegra con ese mismo NIT se cruzan con la organización; las de otro NIT quedan fuera."
      nota="Cruce por NIT con datos de ejemplo."
    >
      <div class="es-nit">
        <div class="es-org">
          <small>Organización en el panel</small>
          <strong>Empresa de ejemplo</strong>
          <span class="es-nit-cambio">
            <span class="es-nit-antes">NIT 900.123.456-7</span>
            <span class="es-nit-despues">900123456</span>
          </span>
        </div>
        <div class="es-flecha" aria-hidden="true">
          <span>se compara con</span>
        </div>
        <ul class="es-docs">
          <li class="es-coincide" style={v(0)}>
            <span>Factura FE 1201</span>
            <small>NIT 900123456</small>
            <b class="es-marca">Coincide</b>
          </li>
          <li class="es-coincide" style={v(1)}>
            <span>Factura FE 1188</span>
            <small>NIT 900123456-7</small>
            <b class="es-marca">Coincide</b>
          </li>
          <li class="es-otra" style={v(2)}>
            <span>Factura FE 1190</span>
            <small>NIT 800987654</small>
          </li>
        </ul>
      </div>
    </Escena>
  );
}

const PASOS_OAUTH = [
  { quien: 'Panel', que: 'Pulsas Conectar con Alegra' },
  { quien: 'Alegra', que: 'Inicias sesión y autorizas' },
  { quien: 'Panel', que: 'Guarda el permiso cifrado' },
  { quien: 'Consultar', que: 'Alegra calcula el reporte' },
];
const ARBOL = [
  { texto: 'Ingresos', nivel: 0 },
  { texto: 'Ingresos de actividades ordinarias', nivel: 1 },
  { texto: 'Costos de venta', nivel: 0 },
  { texto: 'Gastos de administración', nivel: 0 },
  { texto: 'Utilidad del periodo', nivel: 2 },
];

export function EscenaEstados() {
  return (
    <Escena
      titulo="Los estados financieros se conectan una sola vez: pulsas Conectar con Alegra, autorizas en Alegra y el panel guarda el permiso cifrado. Después cada consulta la calcula Alegra y llega como tabla por cuentas."
      nota="La conexión se hace una vez; las consultas, cuando quieras."
    >
      <div class="es-estados">
        <ol class="es-pasos">
          {PASOS_OAUTH.map((p, i) => (
            <li style={v(i)}>
              <b>{p.quien}</b>
              <span>{p.que}</span>
            </li>
          ))}
        </ol>
        <div class="es-arbol">
          <span class="es-arbol-titulo">Estado de resultados</span>
          {ARBOL.map((f, i) => (
            <div class={`es-rama es-n${f.nivel}`} style={v(i)}>
              <span>{f.texto}</span>
              <i />
            </div>
          ))}
        </div>
      </div>
    </Escena>
  );
}

export function EscenaPortal() {
  return (
    <Escena
      titulo="Al encender la casilla de Facturas en el portal de clientes, cada cliente ve en su portal sus facturas con el saldo, el estado y el botón para descargar el PDF."
      nota="Del ajuste en Conexión a lo que ve el cliente. Facturas de ejemplo."
    >
      <div class="es-portal">
        <div class="es-ajuste">
          <span class="es-interruptor">
            <i />
          </span>
          <span>Mostrar a cada cliente sus facturas de venta, con el saldo y el PDF</span>
        </div>
        <div class="es-portal-vista">
          <small>Portal del cliente</small>
          <strong>Facturas</strong>
          <ul>
            {[
              ['FE 1208', 'Pendiente', 'info'],
              ['FE 1199', 'Vencida', 'peligro'],
              ['FE 1180', 'Pagada', 'exito'],
            ].map(([n, e, t], i) => (
              <li style={v(i)}>
                <span>{n}</span>
                <Insignia tono={t!}>{e}</Insignia>
                <span class="es-pdf">PDF</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Escena>
  );
}
