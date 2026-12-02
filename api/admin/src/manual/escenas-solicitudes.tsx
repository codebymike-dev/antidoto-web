// Escenas del capítulo de Solicitudes. Son ilustraciones: las personas y empresas son de ejemplo
// (Persona A, Empresa de ejemplo) y no hay cifras reales. El estado final de cada una es el que
// pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const SALIDAS = [
  { donde: 'Panel', que: 'Solicitud nueva en la lista', tono: 'info', marca: 'Nuevo' },
  { donde: 'Correo al equipo', que: 'Con los datos y el botón para abrirla', tono: 'medio', marca: 'Aviso' },
  { donde: 'Correo a la persona', que: 'Confirmación en su idioma', tono: 'exito', marca: 'Recibido' },
];

export function EscenaLlegada() {
  return (
    <Escena
      titulo="Cuando alguien usa el cotizador del sitio y marca la autorización de datos, la solicitud llega al panel como Nueva, el equipo recibe un correo con los datos y la persona recibe una confirmación en su idioma."
      nota="Lo que pasa en el instante en que alguien cotiza. Ilustración."
      class="escena-llegada"
    >
      <div class="es-alcance es-llegada">
        <div class="es-nodo es-alegra">
          <strong>Cotizador</strong>
          <span>En el sitio</span>
          <ul class="es-mini">
            {['Servicio', 'Datos', 'Autorización'].map((d, i) => (
              <li style={v(i)}>{d}</li>
            ))}
          </ul>
        </div>
        <div class="es-vias">
          <div class="es-via es-lee">
            <span class="es-via-etq">Enviar</span>
            <span class="es-pista">
              <span class="es-viaje es-viaje-llegada">
                <i class="es-paquete" />
              </span>
            </span>
          </div>
          <span class="es-candado">WhatsApp se abre igual</span>
        </div>
        <ul class="es-salidas">
          {SALIDAS.map((s, i) => (
            <li style={v(i)}>
              <span class="es-salida-texto">
                <b>{s.donde}</b>
                <span>{s.que}</span>
              </span>
              <Insignia tono={s.tono}>{s.marca}</Insignia>
            </li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

const FILAS = [
  { quien: 'Persona A', servicio: 'Formaciones', estado: 'Nuevo', tono: 'info', nueva: true },
  { quien: 'Persona B', servicio: 'Catering', estado: 'Cotizado', tono: 'alerta', nueva: false },
  { quien: 'Persona C', servicio: 'Audiovisual', estado: 'Nuevo', tono: 'info', nueva: true },
  { quien: 'Persona D', servicio: 'SG-SST', estado: 'Ganado', tono: 'exito', nueva: false },
  { quien: 'Persona E', servicio: 'Diseño', estado: 'Contactado', tono: 'medio', nueva: false },
  { quien: 'Persona F', servicio: 'IA', estado: 'Perdido', tono: 'apagado', nueva: false },
];

export function EscenaBandeja() {
  return (
    <Escena
      titulo="En la lista de Solicitudes, al tocar el filtro Nuevo quedan resaltadas solo las solicitudes sin atender y el total cambia de 6 a 2. Cada filtro muestra cuántas hay en ese estado."
      nota="Ilustración con personas de ejemplo."
    >
      <div class="es-pantalla es-lista">
        <div class="es-chips">
          <span class="es-chip es-todas">Todas</span>
          <span class="es-chip es-elegido">Nuevo 2</span>
          <span class="es-chip">Contactado 1</span>
          <span class="es-chip">Cotizado 1</span>
          <span class="es-chip">Ganado 1</span>
        </div>
        <p class="es-conteo">
          <span class="es-antes">6 solicitudes</span>
          <span class="es-despues">2 solicitudes</span>
        </p>
        <ul class="es-filas">
          {FILAS.map((f, i) => (
            <li class={f.nueva ? 'es-sigue' : 'es-sale'} style={v(i)}>
              <strong>{f.quien}</strong>
              <span>{f.servicio}</span>
              <Insignia tono={f.tono}>{f.estado}</Insignia>
            </li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

const SECCIONES = [
  { t: 'Datos', d: 'Organización, contacto, fecha, personas, ciudad, origen' },
  { t: 'Mensaje', d: 'Lo que escribió en el cotizador' },
  { t: 'Gestión', d: 'Estado, valor estimado y notas internas' },
  { t: 'Novedades', d: 'Si está suscrita y qué abre' },
  { t: 'Historial', d: 'Cada cambio, con fecha y autor' },
  { t: 'Autorización', d: 'El texto que aceptó y cuándo' },
];

export function EscenaFicha() {
  return (
    <Escena
      titulo="Al abrir una solicitud se despliega su ficha al lado de la lista: arriba el estado y los botones de WhatsApp, Correo y Llamar; debajo los datos, el mensaje, la gestión, las novedades, el historial y la autorización de datos."
      nota="La ficha de una solicitud, de arriba abajo. Persona de ejemplo."
    >
      <div class="es-ficha">
        <div class="es-ficha-lista" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <i class={i === 0 ? 'activa' : undefined} />
          ))}
        </div>
        <div class="es-ficha-panel">
          <small>Formaciones vivenciales</small>
          <strong>Persona A</strong>
          <div class="es-ficha-estado">
            <Insignia tono="info">Nuevo</Insignia>
            <span>Llegó hoy</span>
          </div>
          <div class="es-ficha-botones">
            <span class="es-boton-falso primario">WhatsApp</span>
            <span class="es-boton-falso">Correo</span>
            <span class="es-boton-falso">Llamar</span>
          </div>
          <ol class="es-ficha-secciones">
            {SECCIONES.map((s, i) => (
              <li style={v(i)}>
                <b>{s.t}</b>
                <span>{s.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Escena>
  );
}

const CAMINO = ['Nuevo', 'Contactado', 'Cotizado', 'Ganado'];

export function EscenaEmbudo() {
  return (
    <Escena
      titulo="Una solicitud avanza por el embudo: Nuevo, Contactado, Cotizado y Ganado. En cualquier punto puede salir como Perdido, con el motivo. Ganado abre la puerta a crear el proyecto."
      nota="El camino de una solicitud. Se puede volver atrás si hace falta."
    >
      <div class="es-embudo">
        <ol class="es-camino">
          {CAMINO.map((p, i) => (
            <li style={v(i)} class={i === CAMINO.length - 1 ? 'es-meta' : undefined}>
              <span class="es-check" />
              <span>{p}</span>
            </li>
          ))}
        </ol>
        <div class="es-salida-perdido">
          <span class="es-ramal" />
          <span class="es-perdido">
            <b>Perdido</b>
            <span>con el motivo</span>
          </span>
        </div>
        <p class="es-lista-final">
          <span>Crear proyecto</span>
        </p>
      </div>
    </Escena>
  );
}

const ESTADOS = [
  {
    clave: 'nuevo',
    texto: 'Nuevo',
    tono: 'info',
    significa: 'Llegó y nadie le ha respondido.',
    cuando: 'Lo pone el sistema al llegar. No hace falta elegirlo.',
    pasa: 'Si sigue así pasado el plazo, el equipo recibe el aviso de sin respuesta y sale en Inicio.',
  },
  {
    clave: 'contactado',
    texto: 'Contactado',
    tono: 'medio',
    significa: 'Ya se habló con la persona.',
    cuando: 'Después de la primera llamada, correo o WhatsApp.',
    pasa: 'Al salir de Nuevo queda registrada la primera respuesta, que mide el tiempo de respuesta en Métricas.',
  },
  {
    clave: 'cotizado',
    texto: 'Cotizado',
    tono: 'alerta',
    significa: 'Se le envió una propuesta con precio.',
    cuando: 'Cuando la cotización ya salió, por correo o WhatsApp.',
    pasa: 'Conviene anotar el valor estimado: Métricas lo suma cuando se gana.',
  },
  {
    clave: 'ganado',
    texto: 'Ganado',
    tono: 'exito',
    significa: 'El cliente aceptó.',
    cuando: 'Cuando hay confirmación del cliente.',
    pasa: 'Aparece el botón Crear proyecto en la ficha. Cuenta en la tasa de cierre.',
  },
  {
    clave: 'perdido',
    texto: 'Perdido',
    tono: 'apagado',
    significa: 'No se concretó.',
    cuando: 'Si el cliente dice que no, no responde más o no es para Antídoto.',
    pasa: 'Pide el motivo de pérdida. Cuenta en la tasa de cierre. Si se reabre, el motivo se borra.',
  },
] as const;

/** Selector de estados que se puede tocar: qué significa cada uno, cuándo usarlo y qué pasa. */
export function EstadosInteractivo() {
  const [sel, setSel] = useState(0);
  const e = ESTADOS[sel]!;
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
          <dt>Significa</dt>
          <dd>
            <Insignia tono={e.tono}>{e.texto}</Insignia> {e.significa}
          </dd>
        </div>
        <div>
          <dt>Cuándo usarlo</dt>
          <dd>{e.cuando}</dd>
        </div>
        <div>
          <dt>Qué pasa</dt>
          <dd>{e.pasa}</dd>
        </div>
      </dl>
    </div>
  );
}

export function EscenaAviso() {
  return (
    <Escena
      titulo="Una solicitud que sigue en Nuevo pasadas 24 horas dispara un solo correo al equipo con el asunto 1 lead sin respuesta después de 24 h, y suma en la cifra Sin respuesta de Inicio."
      nota="El plazo por defecto es de 24 horas. Ilustración."
    >
      <div class="es-aviso-escena">
        <div class="es-reloj">
          <span class="es-reloj-etq">
            <Insignia tono="info">Nuevo</Insignia> Persona A
          </span>
          <span class="es-reloj-pista">
            <i />
          </span>
          <span class="es-reloj-marcas">
            <span>Llega</span>
            <span>12 h</span>
            <span>24 h</span>
          </span>
        </div>
        <div class="es-aviso-salidas">
          <div class="es-correo">
            <small>Correo al equipo</small>
            <strong>1 lead sin respuesta después de 24 h</strong>
            <span>Persona A · Formaciones vivenciales · hace 1 d</span>
          </div>
          <div class="es-cifra-inicio">
            <small>Inicio</small>
            <span>Sin respuesta</span>
            <b>1</b>
          </div>
        </div>
      </div>
    </Escena>
  );
}

const CREA = [
  { t: 'Organización', d: 'La que tenga el mismo nombre, o una nueva' },
  { t: 'Contacto', d: 'La persona, con su correo y teléfono' },
  { t: 'Proyecto', d: 'Planeado, con el valor estimado' },
];
const ETAPAS = ['Diagnóstico con el cliente', 'Diseño de la experiencia', 'Logística y materiales', 'Sesión', 'Informe y cierre'];

export function EscenaProyecto() {
  return (
    <Escena
      titulo="En una solicitud ganada, el botón Crear proyecto arma de una vez la organización, el contacto y el proyecto con las etapas de su línea. En formaciones vivenciales son cinco etapas, del diagnóstico al informe."
      nota="De solicitud ganada a proyecto, con las etapas reales de Formaciones vivenciales."
    >
      <div class="es-aproyecto">
        <div class="es-nodo es-origen">
          <Insignia tono="exito">Ganado</Insignia>
          <strong>Persona A</strong>
          <span class="es-boton-falso primario">Crear proyecto</span>
        </div>
        <div class="es-flecha-larga" aria-hidden="true" />
        <div class="es-crea">
          <ul>
            {CREA.map((c, i) => (
              <li style={v(i)}>
                <b>{c.t}</b>
                <span>{c.d}</span>
              </li>
            ))}
          </ul>
          <ol class="es-etapas">
            {ETAPAS.map((e, i) => (
              <li style={v(i)}>{e}</li>
            ))}
          </ol>
        </div>
      </div>
    </Escena>
  );
}

const CAMPOS = [
  { c: 'Nombre', valor: 'Persona A', borra: true },
  { c: 'Correo', valor: 'persona@ejemplo.co', borra: true },
  { c: 'Teléfono', valor: '300 000 0000', borra: true },
  { c: 'Mensaje y notas', valor: 'Queremos una jornada para...', borra: true },
  { c: 'Servicio', valor: 'Formaciones vivenciales', borra: false },
  { c: 'Estado y fechas', valor: 'Perdido, llegó en marzo', borra: false },
];

export function EscenaSupresion() {
  return (
    <Escena
      titulo="Al suprimir los datos personales se borran el nombre, el correo, el teléfono, el mensaje y las notas. Se conservan el servicio, el estado y las fechas, sin nada que identifique a la persona, para que las métricas sigan cuadrando."
      nota="Supresión de datos. Persona y datos de ejemplo."
    >
      <ul class="es-supresion">
        {CAMPOS.map((f, i) => (
          <li class={f.borra ? 'es-borra' : 'es-queda'} style={v(i)}>
            <span class="es-campo">{f.c}</span>
            {f.borra ? (
              <span class="es-valor-celda">
                <span class="es-valor-antes">{f.valor}</span>
                <span class="es-valor-despues">Suprimido</span>
              </span>
            ) : (
              <span class="es-valor-celda">{f.valor}</span>
            )}
            <Insignia tono={f.borra ? 'peligro' : 'exito'}>{f.borra ? 'Se borra' : 'Se conserva'}</Insignia>
          </li>
        ))}
      </ul>
    </Escena>
  );
}
