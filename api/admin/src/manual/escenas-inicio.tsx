// Escenas del capítulo de Inicio y Métricas. Son ilustraciones con personas y cifras de ejemplo.
// El estado final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const CIFRAS_INICIO = [
  { etiqueta: 'Sin respuesta', valor: '2', nota: 'nuevas de más de 24 h', alerta: true },
  { etiqueta: 'Esta semana', valor: '5', nota: 'solicitudes nuevas' },
  { etiqueta: 'En curso', valor: '9', nota: 'nuevas, contactadas o cotizadas' },
  { etiqueta: 'Proyectos activos', valor: '3', nota: '2 entregables esta semana' },
];

const RECIENTES = [
  { quien: 'Laura Gómez', que: 'Formaciones', estado: 'Nuevo', tono: 'info' },
  { quien: 'Andrés Ruiz', que: 'Audiovisual', estado: 'Contactado', tono: 'medio' },
  { quien: 'Sara Pérez', que: 'Catering', estado: 'Cotizado', tono: 'alerta' },
];

export function EscenaInicio() {
  return (
    <Escena
      titulo="Inicio saluda por la hora del día y muestra arriba las cifras que pide atención hoy, con Sin respuesta resaltada cuando hay solicitudes nuevas sin atender. Debajo van tarjetas con las últimas solicitudes y los entregables de la semana, donde un entregable vencido se marca como Vencido."
      nota="Inicio de ejemplo, como lo ve Comercial. Cada cifra lleva a su pantalla."
    >
      <div class="es-pantalla es-inicio">
        <b class="es-ini-saludo">Buenos días, Laura</b>
        <div class="es-ini-cifras">
          {CIFRAS_INICIO.map((c, i) => (
            <span class={`es-ini-cifra${c.alerta ? ' es-ini-alerta' : ''}`} style={v(i)}>
              <small>{c.etiqueta}</small>
              <b>{c.valor}</b>
              <span>{c.nota}</span>
            </span>
          ))}
        </div>
        <div class="es-ini-tarjetas">
          <div class="es-ini-tarjeta">
            <small>Últimas solicitudes</small>
            <ul>
              {RECIENTES.map((r, i) => (
                <li style={v(i)}>
                  <span class="es-sesion-donde">
                    <b>{r.quien}</b>
                    <small>{r.que}</small>
                  </span>
                  <Insignia tono={r.tono}>{r.estado}</Insignia>
                </li>
              ))}
            </ul>
          </div>
          <div class="es-ini-tarjeta es-ini-segunda">
            <small>Entregables de la semana</small>
            <ul>
              <li style={v(0)}>
                <span class="es-sesion-donde">
                  <b>Guion del video</b>
                  <small>P-014 · Video de bienvenida</small>
                </span>
                <span class="es-ini-vencido">Vencido</span>
              </li>
              <li style={v(1)}>
                <span class="es-sesion-donde">
                  <b>Agenda de la jornada</b>
                  <small>P-015 · Semana de la seguridad</small>
                </span>
                <span class="es-ini-dia">vie. 6 dic.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Escena>
  );
}

const POR_ROL = [
  {
    clave: 'admin',
    texto: 'Admin y Desarrollo',
    cifras: 'Sin respuesta, Esta semana, En curso, Chat con IA hoy, Proyectos activos, Ventas del mes, Disponible, Cartera vencida, Misiones activas y Lista de novedades.',
    tarjetas: 'Últimas solicitudes, Entregables de la semana, Misiones en marcha, Gasto del chat con IA y Campañas en curso.',
    no: 'Nada queda fuera. Las cifras de Finanzas salen cuando Alegra ya está conectado y sincronizado.',
  },
  {
    clave: 'comercial',
    texto: 'Comercial y Solo lectura',
    cifras: 'Sin respuesta, Esta semana, En curso, Chat con IA hoy, Proyectos activos, Misiones activas y Lista de novedades.',
    tarjetas: 'Últimas solicitudes, Entregables de la semana, Misiones en marcha, Gasto del chat con IA y Campañas en curso.',
    no: 'Las cifras de Finanzas: ventas, disponible y cartera.',
  },
  {
    clave: 'produccion',
    texto: 'Producción',
    cifras: 'Sin respuesta, Esta semana, En curso, Proyectos activos y Misiones activas.',
    tarjetas: 'Últimas solicitudes, Entregables de la semana y Misiones en marcha.',
    no: 'El chat con IA, las campañas, la lista de novedades y Finanzas.',
  },
  {
    clave: 'contenido',
    texto: 'Contenido',
    cifras: 'Chat con IA hoy y Lista de novedades.',
    tarjetas: 'Gasto del chat con IA y Campañas en curso.',
    no: 'Solicitudes, proyectos, misiones y Finanzas. Tampoco tiene la pantalla Métricas.',
  },
] as const;

/** Selector de rol: qué cifras y tarjetas trae Inicio para cada uno. */
export function InicioPorRolInteractivo() {
  const [sel, setSel] = useState(0);
  const r = POR_ROL[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un rol">
        {POR_ROL.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Cifras de arriba</dt>
          <dd>{r.cifras}</dd>
        </div>
        <div>
          <dt>Tarjetas</dt>
          <dd>{r.tarjetas}</dd>
        </div>
        <div>
          <dt>No ve</dt>
          <dd>{r.no}</dd>
        </div>
      </dl>
    </div>
  );
}

const GASTO = [
  { cuanto: 'US$ 1,40 de US$ 5,00', nivel: 28, tono: 'normal', estado: 'Encendido', insignia: 'exito', texto: 'Responde con normalidad.' },
  { cuanto: 'US$ 4,30 de US$ 5,00', nivel: 86, tono: 'alto', estado: 'Cerca del tope', insignia: 'alerta', texto: 'Pasó el 80 %: la barra se pone naranja.' },
  { cuanto: 'US$ 5,00 de US$ 5,00', nivel: 100, tono: 'lleno', estado: 'Llegó al tope', insignia: 'peligro', texto: 'Ofrece solo WhatsApp hasta medianoche.' },
];

export function EscenaGastoChat() {
  return (
    <Escena
      titulo="Tres días de ejemplo del gasto del chat con IA frente a su tope diario: con poco gasto la barra va normal y el chat responde; pasado el 80 % la barra se pone naranja; al llegar al tope la barra queda llena y el chat ofrece solo WhatsApp hasta medianoche, hora de Colombia."
      nota="Tope y gastos de ejemplo. El tope real se fija en Ajustes."
    >
      <ul class="es-gasto">
        {GASTO.map((g, i) => (
          <li style={v(i)}>
            <span class="es-gasto-cabeza">
              <b>{g.cuanto}</b>
              <Insignia tono={g.insignia}>{g.estado}</Insignia>
            </span>
            <span class={`es-gasto-barra es-gasto-${g.tono}`}>
              <i style={{ width: `${g.nivel}%` }} />
            </span>
            <small>{g.texto}</small>
          </li>
        ))}
      </ul>
    </Escena>
  );
}

const RESULTADOS = [
  { grupo: 'Solicitudes', titulo: 'Laura Gómez', detalle: 'Formaciones · laura@ejemplo.co' },
  { grupo: 'Contactos', titulo: 'laura@ejemplo.co', detalle: 'Empresa de ejemplo' },
  { grupo: 'Proyectos', titulo: 'Semana de la seguridad', detalle: 'P-015 · Empresa de ejemplo' },
];

export function EscenaBuscar() {
  return (
    <Escena
      titulo="Con Ctrl K se abre el buscador del panel. Al escribir gómez aparecen los resultados agrupados por tipo: una solicitud, un contacto y un proyecto. El primero queda marcado y Enter lo abre."
      nota="Búsqueda de ejemplo. Solo salen los módulos que tu rol puede ver."
    >
      <div class="es-pantalla es-buscar">
        <div class="es-buscar-campo">
          <span class="es-buscar-texto">gómez</span>
          <kbd>Esc</kbd>
        </div>
        <ul class="es-buscar-lista">
          {RESULTADOS.map((r, i) => (
            <li style={v(i)}>
              <small>{r.grupo}</small>
              <span class={`es-buscar-opcion${i === 0 ? ' es-buscar-activa' : ''}`}>
                <b>{r.titulo}</b>
                <span>{r.detalle}</span>
              </span>
            </li>
          ))}
        </ul>
        <p class="es-buscar-estado">3 resultados</p>
      </div>
    </Escena>
  );
}

export function EscenaPeriodo() {
  return (
    <Escena
      titulo="En Métricas, al pasar el periodo de Últimos 90 días a Último año, cambian las cifras de solicitudes y de clics del sitio. La lista de novedades sigue midiendo 12 semanas y las misiones muestran su estado actual: no dependen del periodo."
      nota="El periodo manda sobre solicitudes y clics. Cifras de ejemplo."
    >
      <div class="es-pantalla es-periodo">
        <div class="es-chips">
          <span class="es-chip">Últimos 30 días</span>
          <span class="es-chip es-todas">Últimos 90 días</span>
          <span class="es-chip es-elegido">Último año</span>
        </div>
        <div class="es-periodo-bloques">
          <div class="es-periodo-bloque es-periodo-cambia">
            <small>Solicitudes y clics del sitio</small>
            <p class="es-conteo">
              <span class="es-antes">18 solicitudes en 90 días</span>
              <span class="es-despues">64 solicitudes en 365 días</span>
            </p>
            <Insignia tono="medio">Sigue el periodo</Insignia>
          </div>
          <div class="es-periodo-bloque">
            <small>Lista de novedades</small>
            <p>Siempre las últimas 12 semanas</p>
            <Insignia tono="apagado">No cambia</Insignia>
          </div>
          <div class="es-periodo-bloque">
            <small>Misiones</small>
            <p>Lo que hay hoy en la plataforma</p>
            <Insignia tono="apagado">No cambia</Insignia>
          </div>
        </div>
      </div>
    </Escena>
  );
}

const SOLICITUDES = [
  'ganado', 'abierto', 'perdido', 'ganado', 'abierto',
  'abierto', 'ganado', 'abierto', 'perdido', 'abierto',
] as const;

export function EscenaTasaCierre() {
  return (
    <Escena
      titulo="De 10 solicitudes del periodo, 3 están ganadas, 2 perdidas y 5 siguen abiertas. Las abiertas se apagan porque no cuentan: la tasa de cierre es 3 ganadas sobre 5 cerradas, un 60 %."
      nota="Diez solicitudes de ejemplo. Las abiertas no bajan ni suben la tasa."
    >
      <div class="es-tasa">
        <ul class="es-tasa-puntos">
          {SOLICITUDES.map((s, i) => (
            <li class={`es-tasa-${s}`} style={v(i)}>
              <span class="sr">{s === 'ganado' ? 'Ganada' : s === 'perdido' ? 'Perdida' : 'Abierta'}</span>
            </li>
          ))}
        </ul>
        <div class="es-leyenda es-tasa-leyenda">
          <span class="es-tasa-l-ganado">3 ganadas</span>
          <span class="es-tasa-l-perdido">2 perdidas</span>
          <span class="es-tasa-l-abierto">5 abiertas, no cuentan</span>
        </div>
        <p class="es-tasa-cuenta">
          <span>3 ganadas ÷ 5 cerradas</span>
          <b>60 %</b>
        </p>
      </div>
    </Escena>
  );
}

const CLIC = [
  { donde: 'Sitio', que: 'Alguien toca WhatsApp en /servicios/', marca: 'Sin cookies', tono: 'apagado' },
  { donde: 'API', que: 'Suma 1 al día, el tipo y la página', marca: 'Sin datos personales', tono: 'info' },
  { donde: 'Métricas', que: 'WhatsApp sube en 1', marca: 'Por periodo', tono: 'exito' },
];

export function EscenaClics() {
  return (
    <Escena
      titulo="Cuando alguien toca el botón de WhatsApp en una página del sitio, la API suma 1 al contador de ese día, ese tipo de clic y esa página, sin cookies ni datos de la persona, y Métricas lo muestra en Clics del sitio."
      nota="Se cuenta el clic, no quién lo hizo."
    >
      <ol class="es-camino-proy es-camino-tres">
        {CLIC.map((p, i) => (
          <li style={v(i)} class={i === 2 ? 'es-en-portal' : undefined}>
            <small>{p.donde}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
      <p class="es-no-guarda">
        <small>No se guarda</small>
        {['Nombre', 'Teléfono', 'Dirección IP', 'Cookies'].map((x, i) => (
          <span style={v(i)}>{x}</span>
        ))}
      </p>
    </Escena>
  );
}

const SEMANAS = {
  Altas: [20, 35, 25, 50, 40, 30, 60, 45, 55, 70, 50, 65],
  Confirmaciones: [15, 25, 20, 40, 30, 25, 45, 35, 45, 55, 40, 50],
  Bajas: [5, 0, 5, 10, 0, 5, 5, 0, 10, 5, 0, 5],
};

export function EscenaNovedades() {
  return (
    <Escena
      titulo="El bloque Lista de novedades de Métricas tiene tres gráficas de las últimas 12 semanas: altas, confirmaciones y bajas, una columna por semana."
      nota="Doce semanas de ejemplo. Al pasar o enfocar una columna, la gráfica real dice la cifra."
    >
      <div class="es-mini-graficas">
        {Object.entries(SEMANAS).map(([titulo, serie]) => (
          <div class="es-grafica">
            <span class="es-grafica-titulo">{titulo} por semana</span>
            <div class="es-columnas es-columnas-bajas">
              {serie.map((n, i) => (
                <div class="es-par" style={v(i)}>
                  <i class="es-col es-serie-a" style={{ height: `${Math.max(n, 2)}%` }} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Escena>
  );
}
