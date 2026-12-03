// Escenas del capítulo de Equipo, cuenta, ajustes y auditoría. Son ilustraciones con personas de
// ejemplo. El estado final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const ENTRADA = [
  { donde: 'Panel', que: 'Escribe su correo', marca: 'Sin contraseña', tono: 'apagado' },
  { donde: 'Su correo', que: 'Llega el enlace', marca: 'Vence en 15 min', tono: 'alerta' },
  { donde: 'Panel', que: 'Pulsa Entrar', marca: 'Un solo uso', tono: 'info' },
  { donde: 'Sesión', que: 'Ya está adentro', marca: 'Hasta 30 días', tono: 'exito' },
];

export function EscenaEntrar() {
  return (
    <Escena
      titulo="Para entrar al panel no hay contraseña: la persona escribe su correo, le llega un enlace que vence en 15 minutos, pulsa Entrar (el enlace sirve una sola vez) y queda con una sesión abierta hasta 30 días."
      nota="Sin contraseñas: cada entrada es un enlace al correo del equipo."
    >
      <ol class="es-camino-proy">
        {ENTRADA.map((p, i) => (
          <li style={v(i)} class={i === 3 ? 'es-en-portal' : undefined}>
            <small>{p.donde}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
    </Escena>
  );
}

const SESIONES = [
  { donde: 'Chrome en Windows', cuando: 'Ahora', esta: true },
  { donde: 'Safari en iPhone', cuando: 'Hace 2 días', esta: false },
  { donde: 'Firefox en un portátil prestado', cuando: 'Hace 9 días', esta: false, cierra: true },
];

export function EscenaSesiones() {
  return (
    <Escena
      titulo="En Mi cuenta se ven las sesiones abiertas en cada navegador. La sesión de un portátil prestado se cierra con su botón Cerrar y queda marcada como Cerrada; la sesión actual queda marcada como Esta sesión."
      nota="Sesiones de ejemplo. Cerrar una saca al panel en ese navegador."
    >
      <ul class="es-sesiones">
        {SESIONES.map((s, i) => (
          <li style={v(i)} class={s.cierra ? 'es-sesion-cierra' : undefined}>
            <span class="es-sesion-donde">
              <b>{s.donde}</b>
              <small>Último uso: {s.cuando}</small>
            </span>
            {s.esta ? (
              <Insignia tono="exito">Esta sesión</Insignia>
            ) : s.cierra ? (
              <span class="es-acceso-boton">
                <span class="es-boton-falso es-acceso-antes es-pc-pulsa">Cerrar</span>
                <span class="es-acceso-despues">
                  <Insignia tono="apagado">Cerrada</Insignia>
                </span>
              </span>
            ) : (
              <span class="es-boton-falso">Cerrar</span>
            )}
          </li>
        ))}
      </ul>
    </Escena>
  );
}

const ROLES = [
  {
    clave: 'admin',
    texto: 'Admin',
    puede: 'Todo lo operativo: solicitudes, campañas, conversaciones, proyectos con su valor, portal, finanzas, misiones, el equipo, los ajustes, la auditoría y la supresión de datos personales.',
    no: 'El contenido del sitio (blog, portafolio, vacantes, preguntas, clientes y juegos).',
  },
  {
    clave: 'comercial',
    texto: 'Comercial',
    puede: 'Solicitudes (con exportar), campañas y contactos (también enviarlas), conversaciones del chat, proyectos con su valor. Ve el contenido y el resumen de misiones.',
    no: 'Portal de clientes, finanzas, equipo, ajustes, auditoría y supresión de datos.',
  },
  {
    clave: 'produccion',
    texto: 'Producción',
    puede: 'Proyectos y entregables, y el acceso de los clientes al portal. Ve las solicitudes, el contenido y el resumen de misiones.',
    no: 'El valor de los proyectos, campañas, conversaciones, finanzas, equipo y ajustes.',
  },
  {
    clave: 'contenido',
    texto: 'Contenido',
    puede: 'Todo el contenido del sitio, publicarlo y publicar el sitio en la vista previa. Prepara campañas y ve las conversaciones del chat.',
    no: 'Enviar campañas, solicitudes, proyectos, finanzas, equipo y ajustes.',
  },
  {
    clave: 'lectura',
    texto: 'Solo lectura',
    puede: 'Ver solicitudes, campañas, conversaciones, contenido, proyectos (sin valor), misiones y el estado del sistema.',
    no: 'Cambiar cualquier cosa.',
  },
  {
    clave: 'dev',
    texto: 'Desarrollo',
    puede: 'Todo, incluido el contenido del sitio y publicar en producción. Es el equipo técnico.',
    no: 'No se asigna desde Equipo: entra solo con su cuenta de GitHub y nadie lo cambia desde el panel.',
  },
] as const;

/** Selector de roles: qué puede y qué no puede cada uno. */
export function RolesInteractivo() {
  const [sel, setSel] = useState(0);
  const r = ROLES[sel]!;
  return (
    <div class="periodos estados-int es-roles-int">
      <div class="periodos-botones" role="group" aria-label="Elige un rol">
        {ROLES.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Puede</dt>
          <dd>{r.puede}</dd>
        </div>
        <div>
          <dt>{r.clave === 'dev' ? 'Ojo' : 'No puede'}</dt>
          <dd>{r.no}</dd>
        </div>
      </dl>
    </div>
  );
}

export function EscenaQuitarAcceso() {
  return (
    <Escena
      titulo="En Equipo, al pulsar Quitar acceso en la fila de una persona, su estado pasa de Activo a Sin acceso y se cierran todas sus sesiones al instante. El botón cambia a Devolver acceso."
      nota="Quitar el acceso cierra sus sesiones al instante. Persona de ejemplo."
    >
      <div class="es-pantalla es-acceso-fila">
        <span class="es-sesion-donde">
          <b>Laura Gómez</b>
          <small>laura@ejemplo.co · Comercial</small>
        </span>
        <span class="es-acceso-estado">
          <span class="es-acceso-antes">
            <Insignia tono="exito">Activo</Insignia>
          </span>
          <span class="es-acceso-despues">
            <Insignia tono="apagado">Sin acceso</Insignia>
          </span>
        </span>
        <span class="es-acceso-boton">
          <span class="es-boton-falso es-acceso-antes es-pc-pulsa">Quitar acceso</span>
          <span class="es-boton-falso es-acceso-despues">Devolver acceso</span>
        </span>
        <p class="es-acceso-nota">Sus 2 sesiones abiertas se cerraron.</p>
      </div>
    </Escena>
  );
}

export function EscenaAjustes() {
  return (
    <Escena
      titulo="Los ajustes del chat con IA se aplican al instante al guardar. Los del sitio (el regalo por suscribirse y el video del hero) se guardan, pero solo cambian en el sitio cuando se publica de nuevo."
      nota="Dos tiempos: el chat cambia ya; el sitio, al publicarlo."
    >
      <div class="es-dos-tiempos">
        <div class="es-tiempo">
          <small>Chat con IA</small>
          <b>Encendido y tope diario</b>
          <span class="es-tiempo-cuando">
            <Insignia tono="exito">Al instante</Insignia>
          </span>
        </div>
        <div class="es-tiempo es-tiempo-sitio">
          <small>Sitio</small>
          <b>Regalo y video del hero</b>
          <span class="es-tiempo-cuando">
            <Insignia tono="info">Al publicar el sitio</Insignia>
          </span>
        </div>
      </div>
    </Escena>
  );
}

const REGISTROS = [
  { cuando: '3 dic., 9:14', quien: 'laura@ejemplo.co', que: 'Envió una campaña' },
  { cuando: '3 dic., 9:02', quien: 'andres@ejemplo.co', que: 'Editó un proyecto' },
  { cuando: '3 dic., 8:47', quien: 'Sin sesión', que: 'Intento de entrada con un enlace vencido' },
  { cuando: '3 dic., 8:30', quien: 'laura@ejemplo.co', que: 'Entró al panel' },
];

export function EscenaAuditoria() {
  return (
    <Escena
      titulo="La auditoría lista cada cambio hecho desde el panel, del más reciente al más antiguo, con cuándo, quién y qué. También registra entradas al panel y los intentos con enlaces vencidos, que aparecen como Sin sesión."
      nota="Registros de ejemplo. El más nuevo entra arriba."
    >
      <ul class="es-auditoria">
        {REGISTROS.map((r, i) => (
          <li style={v(i)}>
            <span class="es-aud-cuando">{r.cuando}</span>
            <span class="es-aud-quien">{r.quien}</span>
            <b>{r.que}</b>
          </li>
        ))}
      </ul>
    </Escena>
  );
}
