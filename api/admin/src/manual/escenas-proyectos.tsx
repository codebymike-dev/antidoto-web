// Escenas del capítulo de Proyectos, organizaciones y portal. Son ilustraciones: proyectos,
// empresas y personas de ejemplo, sin cifras reales. El estado final de cada una es el que pinta
// el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const RECORRIDO = [
  { donde: 'Panel', que: 'Solicitud ganada', marca: 'Ganado', tono: 'exito' },
  { donde: 'Panel', que: 'Proyecto con etapas', marca: 'En curso', tono: 'medio' },
  { donde: 'Panel', que: 'Entregable visible', marca: 'En revisión', tono: 'info' },
  { donde: 'Portal', que: 'El cliente lo revisa', marca: 'Aprobado', tono: 'exito' },
];

export function EscenaRecorrido() {
  return (
    <Escena
      titulo="El recorrido de un proyecto: la solicitud ganada se vuelve proyecto con sus etapas, el equipo sube un entregable visible, el cliente lo revisa en su portal y lo aprueba. Cada paso queda en la bitácora."
      nota="De la solicitud ganada a la aprobación del cliente. Ilustración."
    >
      <ol class="es-camino-proy">
        {RECORRIDO.map((p, i) => (
          <li style={v(i)} class={p.donde === 'Portal' ? 'es-en-portal' : undefined}>
            <small>{p.donde}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
      <p class="es-camino-proy-pie">
        <span>Todo queda en la bitácora</span>
      </p>
    </Escena>
  );
}

const FILAS = [
  { nombre: 'Formaciones para Empresa A', codigo: 'P-2026-004', estado: 'En curso', tono: 'medio', proximo: 'Entregable vencido', vencido: true },
  { nombre: 'Video para Empresa B', codigo: 'P-2026-003', estado: 'En curso', tono: 'medio', proximo: 'Entregable el viernes', vencido: false },
  { nombre: 'Catering para Empresa C', codigo: 'P-2026-002', estado: 'Planeado', tono: 'info', proximo: 'Entrega en dos semanas', vencido: false },
  { nombre: 'SG-SST para Empresa D', codigo: 'P-2026-001', estado: 'En pausa', tono: 'alerta', proximo: 'Sin fecha', vencido: false },
];

export function EscenaListaProyectos() {
  return (
    <Escena
      titulo="La lista de proyectos muestra por defecto los activos, con el código, la organización, el estado y lo próximo que vence. Un entregable vencido se marca en rojo para atenderlo primero."
      nota="Lista de proyectos con empresas de ejemplo."
    >
      <div class="es-pantalla">
        <div class="es-chips">
          <span class="es-chip activo">Activos 4</span>
          <span class="es-chip">Entregado</span>
          <span class="es-chip">Cerrado</span>
          <span class="es-chip">Cancelado</span>
        </div>
        <ul class="es-proyectos">
          {FILAS.map((f, i) => (
            <li style={v(i)} class={f.vencido ? 'es-urgente' : undefined}>
              <span class="es-proy-nombre">
                <b>{f.nombre}</b>
                <small>{f.codigo}</small>
              </span>
              <Insignia tono={f.tono}>{f.estado}</Insignia>
              <span class={`es-proy-proximo${f.vencido ? ' vencido' : ''}`}>{f.proximo}</span>
            </li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

const ESTADOS = [
  { clave: 'planeado', texto: 'Planeado', tono: 'info', significa: 'Está creado y todavía no arranca.', activo: true, cliente: 'Lo ve en su portal.' },
  { clave: 'en_curso', texto: 'En curso', tono: 'medio', significa: 'El equipo está trabajando en él.', activo: true, cliente: 'Lo ve en su portal.' },
  { clave: 'en_pausa', texto: 'En pausa', tono: 'alerta', significa: 'Está detenido, por ejemplo esperando algo del cliente.', activo: true, cliente: 'Lo ve en su portal.' },
  { clave: 'entregado', texto: 'Entregado', tono: 'exito', significa: 'Se entregó todo y falta cerrarlo.', activo: false, cliente: 'Lo sigue viendo en su portal.' },
  { clave: 'cerrado', texto: 'Cerrado', tono: 'apagado', significa: 'Terminó, sin nada pendiente.', activo: false, cliente: 'Lo sigue viendo en su portal.' },
  { clave: 'cancelado', texto: 'Cancelado', tono: 'apagado', significa: 'No va a seguir.', activo: false, cliente: 'Deja de verlo en su portal.' },
] as const;

/** Selector de estados del proyecto: qué significa cada uno y cómo afecta la lista y el portal. */
export function EstadosProyectoInteractivo() {
  const [sel, setSel] = useState(1);
  const e = ESTADOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un estado del proyecto">
        {ESTADOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Significa</dt>
          <dd>
            <Insignia tono={e.tono}>{e.texto}</Insignia> {e.significa}
          </dd>
        </div>
        <div>
          <dt>En la lista</dt>
          <dd>{e.activo ? 'Sale en Activos, el filtro de entrada.' : `Sale en su propio filtro, ${e.texto}.`}</dd>
        </div>
        <div>
          <dt>El cliente</dt>
          <dd>{e.cliente} El cambio queda en la bitácora.</dd>
        </div>
      </dl>
    </div>
  );
}

const PRINCIPAL = [
  { t: 'Etapas', d: '3 de 5 hechas' },
  { t: 'Entregables', d: 'Archivos, estado y versión' },
  { t: 'Tareas', d: 'Internas, con responsable' },
  { t: 'Bitácora', d: 'Todo lo que pasó' },
];
const LATERAL = ['Datos del proyecto', 'Facturación', 'Organización', 'Portal de proyectos'];

export function EscenaFichaProyecto() {
  return (
    <Escena
      titulo="La ficha de un proyecto tiene dos columnas: a la izquierda etapas, entregables, tareas y bitácora; a la derecha los datos del proyecto, la facturación, la organización con sus contactos y los accesos al portal."
      nota="Cómo se reparte la ficha de un proyecto. Ilustración."
    >
      <div class="es-ficha-proy">
        <div class="es-proy-principal">
          {PRINCIPAL.map((s, i) => (
            <div class="es-proy-bloque" style={v(i)}>
              <b>{s.t}</b>
              <span>{s.d}</span>
              {i === 0 && (
                <span class="es-etapas-barra" aria-hidden="true">
                  {[1, 1, 1, 0, 0].map((h) => (
                    <i class={h ? 'hecha' : undefined} />
                  ))}
                </span>
              )}
            </div>
          ))}
        </div>
        <ul class="es-proy-lateral">
          {LATERAL.map((t, i) => (
            <li style={v(i)}>{t}</li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

const RONDAS = [
  { quien: 'Equipo', que: 'Crea el entregable y sube el archivo', marca: 'En preparación', tono: 'apagado', version: 'v1' },
  { quien: 'Equipo', que: 'Lo marca visible y en revisión', marca: 'En revisión del cliente', tono: 'info', version: 'v1' },
  { quien: 'Cliente', que: 'Pide cambios con un comentario', marca: 'Con cambios pedidos', tono: 'alerta', version: 'v1' },
  { quien: 'Equipo', que: 'Sube la corrección y lo pasa a revisión', marca: 'En revisión del cliente', tono: 'info', version: 'v2' },
  { quien: 'Cliente', que: 'Lo aprueba', marca: 'Aprobado', tono: 'exito', version: 'v2' },
];

export function EscenaEntregable() {
  return (
    <Escena
      titulo="Un entregable pasa por rondas: el equipo lo prepara y lo pone en revisión, el cliente pide cambios, el equipo sube la corrección y vuelve a revisión como versión 2, y el cliente lo aprueba."
      nota="Las rondas de un entregable. Cada vuelta a revisión después de cambios sube la versión."
    >
      <ol class="es-rondas">
        {RONDAS.map((r, i) => (
          <li style={v(i)} class={r.quien === 'Cliente' ? 'es-del-cliente' : undefined}>
            <span class="es-ronda-quien">{r.quien}</span>
            <span class="es-ronda-que">{r.que}</span>
            <Insignia tono={r.tono}>{r.marca}</Insignia>
            <span class="es-ronda-version">{r.version}</span>
          </li>
        ))}
      </ol>
    </Escena>
  );
}

/** Casillas de visibilidad que se pueden tocar: a la derecha cambia lo que ve el cliente en su portal. */
export function VisibilidadInteractiva() {
  const [entregable, setEntregable] = useState(true);
  const [nota, setNota] = useState(false);
  return (
    <div class="visibilidad">
      <div class="visibilidad-panel">
        <p class="visibilidad-titulo">En el panel</p>
        <label class="visibilidad-item">
          <input type="checkbox" checked={entregable} onChange={(e) => setEntregable((e.target as HTMLInputElement).checked)} />
          <span>
            <b>Entregable: Corte 1 del video</b>
            <small>Visible en el portal</small>
          </span>
        </label>
        <label class="visibilidad-item">
          <input type="checkbox" checked={nota} onChange={(e) => setNota((e.target as HTMLInputElement).checked)} />
          <span>
            <b>Nota: Confirmamos el rodaje para el martes</b>
            <small>Visible para el cliente</small>
          </span>
        </label>
        <div class="visibilidad-item fijo">
          <span>
            <b>Tareas, valor y notas internas</b>
            <small>Nunca salen en el portal</small>
          </span>
        </div>
      </div>
      <div class="visibilidad-portal" aria-live="polite">
        <p class="visibilidad-titulo">Lo que ve el cliente</p>
        <p class="visibilidad-siempre">Avance: etapas del proyecto</p>
        {entregable && (
          <p class="visibilidad-aparece">
            <b>Corte 1 del video</b> con su archivo
          </p>
        )}
        {nota && (
          <p class="visibilidad-aparece">
            <b>Equipo de Antídoto:</b> Confirmamos el rodaje para el martes
          </p>
        )}
        {!entregable && !nota && <p class="visibilidad-vacio">Nada más que el avance.</p>}
      </div>
    </div>
  );
}

export function EscenaOrganizacion() {
  return (
    <Escena
      titulo="La ficha de una organización reúne sus proyectos, las solicitudes que llegaron por el cotizador y las conversaciones con el chat, y a un lado sus datos con el NIT, los contactos, la facturación, las misiones y los accesos al portal."
      nota="Ficha de una organización. Empresa de ejemplo."
    >
      <div class="es-org-ficha">
        <div class="es-org-cabeza">
          <strong>Empresa de ejemplo</strong>
          <span>Sector de ejemplo · NIT 900123456</span>
        </div>
        <ul class="es-org-cifras">
          {['Proyectos', 'Valor de los proyectos', 'Solicitudes', 'Conversaciones'].map((t, i) => (
            <li style={v(i)}>
              <span>{t}</span>
              <b class="es-valor" />
            </li>
          ))}
        </ul>
        <div class="es-org-cuerpo">
          <div class="es-org-listas">
            {['Proyectos', 'Solicitudes', 'Conversaciones con el chat'].map((t, i) => (
              <div class="es-proy-bloque" style={v(i + 4)}>
                <b>{t}</b>
                <i class="es-linea-gris" />
                <i class="es-linea-gris corta" />
              </div>
            ))}
          </div>
          <ul class="es-proy-lateral">
            {['Datos y NIT', 'Contactos', 'Facturación', 'Misiones', 'Portal de proyectos'].map((t, i) => (
              <li style={v(i + 4)}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </Escena>
  );
}

const ACCESO = [
  { quien: 'Panel', que: 'Dar acceso a un contacto con correo' },
  { quien: 'Correo', que: 'Le llega la invitación al portal' },
  { quien: 'Portal', que: 'Escribe su correo y pide el enlace' },
  { quien: 'Correo', que: 'Enlace de un solo uso, vence en 15 minutos' },
  { quien: 'Portal', que: 'Pulsa Entrar y queda dentro por 14 días' },
];

export function EscenaAcceso() {
  return (
    <Escena
      titulo="Dar acceso al portal en cinco pasos: en el panel se da acceso a un contacto con correo, le llega una invitación, en el portal pide un enlace, el enlace sirve una vez y vence en 15 minutos, y al pulsar Entrar queda dentro por 14 días."
      nota="Sin contraseñas: el cliente entra con un enlace a su correo."
    >
      <ol class="es-puesta">
        {ACCESO.map((p, i) => (
          <li style={v(i)}>
            <span class="es-check" />
            <span class="es-puesta-texto">
              <b>{p.quien}</b>
              <span>{p.que}</span>
            </span>
          </li>
        ))}
      </ol>
      <p class="es-lista-final">
        <span>El cliente ve sus proyectos</span>
      </p>
    </Escena>
  );
}

export function EscenaPortalCliente() {
  return (
    <Escena
      titulo="En el portal, el cliente ve el avance de su proyecto y los entregables en revisión con los botones Aprobar y Pedir cambios. Al aprobar, el responsable del proyecto recibe un correo y el entregable queda Aprobado."
      nota="Portal del cliente con un proyecto de ejemplo."
    >
      <div class="es-portal-cliente">
        <div class="es-portal-vista">
          <small>Portal de proyectos</small>
          <strong>Video para Empresa B</strong>
          <span class="es-avance" aria-hidden="true">
            {[1, 1, 1, 0, 0].map((h) => (
              <i class={h ? 'hecha' : undefined} />
            ))}
          </span>
          <div class="es-pc-entregable">
            <span>
              <b>Corte 1 del video</b>
              <small>Versión 2 · archivo para descargar</small>
            </span>
            <span class="es-pc-estado">
              <span class="es-pc-antes">
                <Insignia tono="info">En revisión</Insignia>
              </span>
              <span class="es-pc-despues">
                <Insignia tono="exito">Aprobado</Insignia>
              </span>
            </span>
          </div>
          <div class="es-ficha-botones es-pc-botones">
            <span class="es-boton-falso primario es-pc-pulsa">Aprobar</span>
            <span class="es-boton-falso">Pedir cambios</span>
          </div>
        </div>
        <div class="es-flecha-larga" aria-hidden="true" />
        <div class="es-correo es-pc-correo">
          <small>Correo al responsable</small>
          <strong>Aprobó Corte 1 del video</strong>
          <span>Con el enlace al proyecto en el panel</span>
        </div>
      </div>
    </Escena>
  );
}
