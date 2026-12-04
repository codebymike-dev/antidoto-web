// Escenas del capítulo de Misiones. Son ilustraciones con empresas, actividades y cifras de
// ejemplo. El estado final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const ENTRADA = [
  { donde: 'Panel', que: 'Pulsas Abrir la plataforma', marca: 'Solo Admin', tono: 'apagado' },
  { donde: 'Pase', que: 'El panel firma un pase de un minuto', marca: 'Un solo uso', tono: 'info' },
  { donde: 'Misiones', que: 'Se abre en otra pestaña, ya con tu sesión', marca: 'Sin contraseña', tono: 'exito' },
  { donde: 'Auditoría', que: 'Queda anotado quién entró', marca: 'Entró a misiones', tono: 'medio' },
];

export function EscenaEntrar() {
  return (
    <Escena
      titulo="Al pulsar Abrir la plataforma, el panel firma un pase que sirve una sola vez y vence en un minuto. La plataforma de misiones se abre en otra pestaña con la sesión de esa persona, sin pedir otra contraseña, y la entrada queda anotada en la auditoría."
      nota="Entrada de ejemplo. El pase no sirve dos veces."
    >
      <ol class="es-camino-proy es-camino-uno">
        {ENTRADA.map((p, i) => (
          <li style={v(i)} class={i === 2 ? 'es-en-portal' : undefined}>
            <small>{p.donde}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
    </Escena>
  );
}

const CIFRAS = [
  { etiqueta: 'Actividades activas', valor: '3', nota: '1 en pausa, 2 vencidas' },
  { etiqueta: 'Participantes', valor: '84', nota: 'en las actividades sin archivar' },
  { etiqueta: 'Terminan', valor: '62 %', nota: 'completaron su actividad' },
  { etiqueta: 'Empresas', valor: '4', nota: 'con acceso a la plataforma' },
];

const MARCHA = [
  { actividad: 'Recorrido de seguridad', sub: 'Empresa de ejemplo A · código K7P2Q', gente: '32 participantes', avance: 74 },
  { actividad: 'Reto de equipo', sub: 'Empresa de ejemplo B · código M3T8D · vence el 12 dic.', gente: '18 participantes', avance: 41 },
];

const ancho = (i: number, p: number): JSX.CSSProperties => ({ '--i': i, '--p': `${p}%` }) as JSX.CSSProperties;

export function EscenaResumen() {
  return (
    <Escena
      titulo="La pantalla Misiones muestra arriba cuatro cifras: actividades activas, con cuántas en pausa y vencidas, participantes, el porcentaje que terminó y empresas. Debajo, En marcha lista las actividades activas con su empresa, su código, cuántos participantes tienen y el avance promedio, con una barra."
      nota="Resumen de ejemplo. Los datos se leen de la plataforma cada vez."
    >
      <div class="es-pantalla es-inicio">
        <div class="es-ini-cifras">
          {CIFRAS.map((c, i) => (
            <span class="es-ini-cifra" style={v(i)}>
              <small>{c.etiqueta}</small>
              <b>{c.valor}</b>
              <span>{c.nota}</span>
            </span>
          ))}
        </div>
        <div class="es-ini-tarjeta es-mis-marcha">
          <small>En marcha</small>
          <ul>
            {MARCHA.map((a, i) => (
              <li style={ancho(i, a.avance)}>
                <span class="es-sesion-donde">
                  <b>{a.actividad}</b>
                  <small>{a.sub}</small>
                </span>
                <span class="es-mis-avance">
                  <small>
                    {a.gente} · {a.avance} %
                  </small>
                  <span class="es-gasto-barra">
                    <i />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Escena>
  );
}

const ESTADOS = [
  {
    clave: 'activo',
    texto: 'Activa',
    que: 'Abierta: los participantes entran con el código y juegan.',
    ven: 'La actividad, normal.',
    donde: 'Sale en En marcha y suma en Actividades activas.',
  },
  {
    clave: 'pausado',
    texto: 'En pausa',
    que: 'Alguien la pausó en la plataforma: nadie puede jugar hasta que se reanude. El código sigue sirviendo para después.',
    ven: 'Quien está jugando lee: Esta actividad está pausada por tu administrador.',
    donde: 'No sale en En marcha. Se cuenta en la nota de Actividades activas.',
  },
  {
    clave: 'vencido',
    texto: 'Vencida',
    que: 'Pasó su fecha de vencimiento.',
    ven: 'Quien intenta seguir lee: Esta actividad ya venció.',
    donde: 'No sale en En marcha. Se cuenta en la nota de Actividades activas.',
  },
] as const;

/** Selector de estados de una actividad: qué quiere decir, qué ven los participantes y dónde sale. */
export function EstadosActividadInteractivo() {
  const [sel, setSel] = useState(0);
  const r = ESTADOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un estado">
        {ESTADOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Qué quiere decir</dt>
          <dd>{r.que}</dd>
        </div>
        <div>
          <dt>Qué ven los participantes</dt>
          <dd>{r.ven}</dd>
        </div>
        <div>
          <dt>En el panel</dt>
          <dd>{r.donde}</dd>
        </div>
      </dl>
    </div>
  );
}

export function EscenaEnlazar() {
  return (
    <Escena
      titulo="En la ficha de una organización, la tarjeta Misiones dice que todavía no tiene empresa en la plataforma. Al pulsar Crear la empresa con el nombre de la organización, la tarjeta pasa a mostrar la empresa y sus actividades, cada una con su código, participantes, avance y estado."
      nota="Organización de ejemplo. Enlazar no copia datos: se leen de la plataforma."
    >
      <div class="es-pantalla es-mis-ficha">
        <small class="es-mis-titulo">Misiones</small>
        <div class="es-mis-par">
          <div class="es-acceso-antes es-mis-vacia">
            <p>Esta organización todavía no tiene empresa en la plataforma de misiones.</p>
            <span class="es-boton-falso es-pc-pulsa">Crear la empresa "Empresa de ejemplo A"</span>
          </div>
          <div class="es-acceso-despues es-mis-llena">
            <b>Empresa de ejemplo A</b>
            <ul>
              <li style={v(0)}>
                <span class="es-sesion-donde">
                  <b>Recorrido de seguridad</b>
                  <small>Código K7P2Q · 32 participantes · 74 % de avance</small>
                </span>
                <Insignia tono="exito">Activa</Insignia>
              </li>
              <li style={v(1)}>
                <span class="es-sesion-donde">
                  <b>Semana de la seguridad</b>
                  <small>Código R5W9C · 25 participantes · 100 % de avance</small>
                </span>
                <Insignia tono="apagado">Vencida</Insignia>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Escena>
  );
}

export function EscenaConexion() {
  return (
    <Escena
      titulo="Si la plataforma de misiones no responde, solo su parte lo dice: en la ficha de una organización, las tarjetas de datos y de proyectos cargan normal y la de Misiones muestra que la plataforma no respondió, con un botón para intentar de nuevo."
      nota="Ficha de ejemplo. Una caída de misiones no tumba el panel."
    >
      <div class="es-pantalla es-ini-tarjetas es-mis-caida">
        <div class="es-ini-tarjeta" style={v(0)}>
          <small>Datos de la organización</small>
          <span class="es-mis-linea" />
          <span class="es-mis-linea es-mis-corta" />
          <Insignia tono="exito">Cargó</Insignia>
        </div>
        <div class="es-ini-tarjeta" style={v(1)}>
          <small>Proyectos</small>
          <span class="es-mis-linea" />
          <span class="es-mis-linea es-mis-corta" />
          <Insignia tono="exito">Cargó</Insignia>
        </div>
        <div class="es-ini-tarjeta es-mis-falla" style={v(2)}>
          <small>Misiones</small>
          <p>La plataforma de misiones no respondió.</p>
          <span class="es-mis-reintentar">Intentar de nuevo</span>
        </div>
      </div>
    </Escena>
  );
}
