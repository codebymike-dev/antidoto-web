// Escenas del capítulo de Conversaciones del chat. Son ilustraciones con preguntas de ejemplo,
// sin conversaciones reales. El estado final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const RECORRIDO = [
  { donde: 'Sitio', que: 'Alguien pregunta en el chat', marca: 'Burbuja o facilitador', tono: 'apagado' },
  { donde: 'Asistente', que: 'Responde con lo publicado', marca: 'Sin precios', tono: 'info' },
  { donde: 'Cierre', que: 'Deja listo WhatsApp o el cotizador', marca: 'Aviso al equipo', tono: 'alerta' },
  { donde: 'Panel', que: 'Queda en Conversaciones', marca: '90 días', tono: 'exito' },
];

export function EscenaRecorrido() {
  return (
    <Escena
      titulo="Una persona pregunta en el chat del sitio, desde la burbuja o desde el facilitador del mundo pixel. El asistente responde con lo que publica el sitio, sin dar precios. Si la persona quiere avanzar, le deja listo WhatsApp o el cotizador y el equipo recibe un aviso por correo. La conversación queda en Conversaciones durante 90 días."
      nota="Recorrido de una conversación de ejemplo."
    >
      <ol class="es-camino-proy es-camino-uno">
        {RECORRIDO.map((p, i) => (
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

const FILAS = [
  { primera: '¿Hacen formaciones en Medellín?', sub: 'Formaciones · 4 preguntas', resultado: 'Cotizó', tono: 'exito', cuando: 'hace 1 h' },
  { primera: 'Quiero un video para la empresa', sub: 'Audiovisual · 3 preguntas', resultado: 'WhatsApp', tono: 'exito', cuando: 'hace 3 h' },
  { primera: '¿Para cuántas personas es un taller?', sub: 'Formaciones · 2 preguntas', resultado: 'Cotizador', tono: 'info', cuando: 'ayer' },
  { primera: '¿Cuánto cuesta el catering?', sub: 'Catering · 2 preguntas', resultado: 'Guardia', tono: 'alerta', cuando: 'ayer' },
  { primera: 'Hola', sub: 'Inicio · 1 pregunta', resultado: 'Sin cierre', tono: 'apagado', cuando: 'hace 2 días' },
];

export function EscenaLista() {
  return (
    <Escena
      titulo="La lista de Conversaciones muestra cada conversación con su primera pregunta, el servicio y cuántas preguntas tuvo, una insignia con cómo terminó (Cotizó, WhatsApp, Cotizador, Guardia o Sin cierre) y cuándo fue su última actividad. La más reciente va arriba."
      nota="Conversaciones de ejemplo. La insignia dice cómo terminó cada una."
    >
      <ul class="es-pantalla es-conv-lista">
        {FILAS.map((f, i) => (
          <li style={v(i)}>
            <span class="es-sesion-donde">
              <b>{f.primera}</b>
              <small>{f.sub}</small>
            </span>
            <span class="es-conv-insignia">
              <Insignia tono={f.tono}>{f.resultado}</Insignia>
            </span>
            <span class="es-conv-cuando">{f.cuando}</span>
          </li>
        ))}
      </ul>
    </Escena>
  );
}

const RESULTADOS = [
  {
    clave: 'cotizo',
    texto: 'Cotizó',
    que: 'La persona llenó el cotizador en la misma visita y dejó una solicitud. La conversación queda ligada a esa solicitud.',
    hacer: 'Atiende la solicitud en Solicitudes. La conversación te dice qué preguntó antes de cotizar.',
  },
  {
    clave: 'whatsapp',
    texto: 'WhatsApp',
    que: 'El asistente le dejó listo el botón de WhatsApp con un resumen de lo que necesita. No garantiza que la persona lo haya enviado.',
    hacer: 'Si escribió, la conversación sigue en el WhatsApp del equipo. El resumen que armó está en el detalle.',
  },
  {
    clave: 'cotizador',
    texto: 'Cotizador',
    que: 'El asistente le mostró el enlace al cotizador, pero la persona no dejó una solicitud en esa visita.',
    hacer: 'Nada que contestar: sin solicitud no hay datos de contacto. Sirve para ver qué dudas quedan antes de cotizar.',
  },
  {
    clave: 'guardia',
    texto: 'Guardia',
    que: 'El asistente intentó dar una cifra de dinero y la guardia la quitó al menos una vez.',
    hacer: 'Lee la conversación. Si pasa seguido con la misma pregunta, avísale al equipo técnico para revisar el prompt.',
  },
  {
    clave: 'sin_cierre',
    texto: 'Sin cierre',
    que: 'La persona preguntó y se fue sin pedir WhatsApp ni el cotizador.',
    hacer: 'Mira qué preguntó: si muchas se van con la misma duda, es algo que conviene explicar mejor en el sitio.',
  },
] as const;

/** Selector de resultados: qué quiere decir cada insignia de la lista y qué hacer. */
export function ResultadosInteractivo() {
  const [sel, setSel] = useState(0);
  const r = RESULTADOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un resultado">
        {RESULTADOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Qué pasó</dt>
          <dd>{r.que}</dd>
        </div>
        <div>
          <dt>Qué hacer</dt>
          <dd>{r.hacer}</dd>
        </div>
      </dl>
    </div>
  );
}

export function EscenaDetalle() {
  return (
    <Escena
      titulo="El detalle de una conversación se lee como un chat. El visitante pregunta por una jornada para su equipo y su celular aparece tapado como [teléfono]; la pregunta lleva el tema Tamaño del grupo. El asistente responde, la persona pide seguir y el asistente le deja listo WhatsApp, con la insignia Preparó WhatsApp y el mensaje que armó."
      nota="Conversación de ejemplo. Los teléfonos y correos llegan tapados."
    >
      <ol class="chat es-chat">
        <li class="chat-msg chat-usuario" style={v(0)}>
          <span class="chat-quien">Visitante · 9:14 · Tamaño del grupo</span>
          <p class="chat-burbuja">Necesitamos una jornada de seguridad para 40 personas. Mi celular es [teléfono].</p>
        </li>
        <li class="chat-msg chat-asesor" style={v(1)}>
          <span class="chat-quien">Asistente · 9:14</span>
          <p class="chat-burbuja">Con gusto. Antídoto arma jornadas vivenciales a la medida de cada equipo. ¿Te dejo listo el mensaje para seguir con el equipo por WhatsApp?</p>
        </li>
        <li class="chat-msg chat-usuario" style={v(2)}>
          <span class="chat-quien">Visitante · 9:15</span>
          <p class="chat-burbuja">Sí, por favor.</p>
        </li>
        <li class="chat-msg chat-asesor" style={v(3)}>
          <span class="chat-quien">Asistente · 9:15</span>
          <p class="chat-burbuja">Listo. Toca el botón y envía el mensaje: el equipo te responde por ahí.</p>
          <span class="chat-notas es-chat-nota">
            <Insignia tono="info">Preparó WhatsApp</Insignia>
            <span class="es-chat-resumen">Mensaje de WhatsApp que armó</span>
          </span>
        </li>
      </ol>
    </Escena>
  );
}

export function EscenaTapado() {
  return (
    <Escena
      titulo="Antes de guardar cada pregunta, el teléfono y el correo que escribió la persona se cambian por [teléfono] y [correo]. La conversación se guarda 90 días y después se borra sola; si la persona toca Empezar de nuevo en el chat, se borra antes."
      nota="Datos de ejemplo. El original nunca se guarda ni llega a la IA."
    >
      <div class="es-tapado">
        <div class="es-pantalla es-tapado-frases">
          <p class="es-tapado-escribe">
            <small>Lo que escribe</small>
            <span>
              Escríbanme al <mark class="es-tapado-dato">300 000 0000</mark> o a <mark class="es-tapado-dato">ana@ejemplo.co</mark>
            </span>
          </p>
          <p class="es-tapado-guarda">
            <small>Lo que se guarda</small>
            <span>
              Escríbanme al <mark class="es-tapado-marca">[teléfono]</mark> o a <mark class="es-tapado-marca">[correo]</mark>
            </span>
          </p>
        </div>
        <ol class="es-tapado-dias">
          <li style={v(0)}>
            <small>Día 1</small>
            <b>Se guarda tapada</b>
          </li>
          <li style={v(1)}>
            <small>Antes, si quiere</small>
            <b>Empezar de nuevo la borra</b>
          </li>
          <li style={v(2)}>
            <small>Día 90</small>
            <b>Se borra sola</b>
          </li>
        </ol>
      </div>
    </Escena>
  );
}

export function EscenaGuardia() {
  return (
    <Escena
      titulo="El asistente escribe una respuesta que dice que el catering cuesta unos 3 millones. La guardia encuentra la cifra de dinero, la tacha y pide reescribir la respuesta. La respuesta que llega al visitante no tiene cifras: dice que la propuesta es a la medida y ofrece WhatsApp."
      nota="La cifra es de ejemplo: es justo lo que la guardia no deja pasar."
    >
      <ol class="es-camino-proy es-camino-tres es-guardia">
        <li style={v(0)}>
          <small>Borrador del asistente</small>
          <b>
            El catering cuesta unos <span class="es-guardia-cifra">3 millones</span>.
          </b>
          <Insignia tono="peligro">Cifra de dinero</Insignia>
        </li>
        <li style={v(1)}>
          <small>Guardia</small>
          <b>Lo devuelve una vez para reescribirlo</b>
          <Insignia tono="alerta">Sin precios</Insignia>
        </li>
        <li style={v(2)} class="es-en-portal">
          <small>Lo que lee el visitante</small>
          <b>La propuesta es a la medida. Te dejo listo WhatsApp para cotizar.</b>
          <Insignia tono="exito">Sin cifras</Insignia>
        </li>
      </ol>
    </Escena>
  );
}

const DERIVACION = ['whatsapp', 'sin', 'cotizador', 'sin', 'whatsapp', 'sin', 'sin', 'whatsapp', 'sin', 'sin'] as const;
const NOMBRE_DERIVACION = { whatsapp: 'Fue a WhatsApp', cotizador: 'Fue al cotizador', sin: 'Sin cierre' } as const;

export function EscenaDerivacion() {
  return (
    <Escena
      titulo="De 10 conversaciones del periodo, 3 terminaron con WhatsApp listo, 1 con el cotizador y 6 sin cierre. Las que no pasaron al equipo se apagan: la derivación es 4 de 10, un 40 %."
      nota="Diez conversaciones de ejemplo."
    >
      <div class="es-tasa">
        <ul class="es-tasa-puntos">
          {DERIVACION.map((d, i) => (
            <li class={d === 'sin' ? 'es-tasa-abierto es-der-sin' : `es-der-${d}`} style={v(i)}>
              <span class="sr">{NOMBRE_DERIVACION[d]}</span>
            </li>
          ))}
        </ul>
        <div class="es-leyenda es-tasa-leyenda">
          <span class="es-der-l-whatsapp">3 a WhatsApp</span>
          <span class="es-der-l-cotizador">1 al cotizador</span>
          <span class="es-der-l-sin">6 sin cierre</span>
        </div>
        <p class="es-tasa-cuenta">
          <span>4 derivadas ÷ 10 conversaciones</span>
          <b>40 %</b>
        </p>
      </div>
    </Escena>
  );
}

const PREGUNTAS_TEMA = [
  { p: '¿Viajan a Cali?', tema: 'Ciudades y lugar' },
  { p: '¿Es presencial o virtual?', tema: 'Formato y duración' },
  { p: '¿Cuánto cuesta y cuándo pueden?', tema: 'Precios', nota: 'Gana el primero de la lista' },
];

export function EscenaTemas() {
  return (
    <Escena
      titulo="Cada pregunta recibe un tema por sus palabras, sin usar la IA. ¿Viajan a Cali? queda en Ciudades y lugar; ¿Es presencial o virtual? en Formato y duración; y ¿Cuánto cuesta y cuándo pueden?, que habla de precio y de fechas, queda en Precios porque gana el primer tema de la lista."
      nota="Preguntas de ejemplo. El tema sale de palabras clave."
    >
      <ul class="es-temas">
        {PREGUNTAS_TEMA.map((x, i) => (
          <li style={v(i)}>
            <span class="es-temas-pregunta">{x.p}</span>
            <span class="es-temas-tema">
              <Insignia tono="medio">{x.tema}</Insignia>
              {x.nota && <small>{x.nota}</small>}
            </span>
          </li>
        ))}
      </ul>
    </Escena>
  );
}
