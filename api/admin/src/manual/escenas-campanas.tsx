// Escenas del capítulo de Campañas y Contactos. Son ilustraciones con personas y cifras de
// ejemplo. El estado final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const CONFIRMACION = [
  { donde: 'Sitio', que: 'Deja su correo', marca: 'Sin confirmar', tono: 'info' },
  { donde: 'Su correo', que: 'Toca Confirmar', marca: 'Correo enviado', tono: 'apagado' },
  { donde: 'Lista', que: 'Queda suscrita', marca: 'Activo', tono: 'exito' },
  { donde: 'Bienvenida', que: 'Le llega sola', marca: 'Automático', tono: 'exito' },
];

export function EscenaConfirmacion() {
  return (
    <Escena
      titulo="Doble confirmación: la persona deja su correo en el sitio y queda Sin confirmar; le llega un correo con el botón Confirmar; al tocarlo queda Activo en la lista y le llega la bienvenida. Solo los contactos activos reciben campañas."
      nota="Solo quien confirma desde su correo recibe campañas."
    >
      <ol class="es-camino-proy">
        {CONFIRMACION.map((p, i) => (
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

const ESTADOS = [
  {
    clave: 'activo',
    texto: 'Activo',
    tono: 'exito',
    que: 'Confirmó desde su correo y está en la lista.',
    recibe: 'Sí, las campañas de su idioma (y de sus intereses, si la campaña filtra). Si pausó las novedades, no hasta que termine la pausa.',
    llega: 'Confirmando el correo de invitación o de suscripción.',
  },
  {
    clave: 'pendiente',
    texto: 'Sin confirmar',
    tono: 'info',
    que: 'Dejó su correo o lo invitó el equipo, pero todavía no confirma.',
    recibe: 'No. Si se suscribió en el sitio, recibe un solo recordatorio a las 48 horas.',
    llega: 'Desde el sitio, el cotizador, una invitación o una importación.',
  },
  {
    clave: 'baja',
    texto: 'De baja',
    tono: 'apagado',
    que: 'Ya no quiere recibir novedades. La ficha dice el motivo: enlace de baja, lo marcó como spam, el equipo o supresión de datos.',
    recibe: 'No. Lo que tuviera pendiente de una campaña en curso tampoco sale.',
    llega: 'Con el enlace de baja del correo, al marcarlo como spam o con Dar de baja en su ficha.',
  },
  {
    clave: 'rebotado',
    texto: 'Rebotado',
    tono: 'peligro',
    que: 'El correo no existe: un envío rebotó de forma permanente.',
    recibe: 'No. No se le vuelve a escribir, ni por invitación.',
    llega: 'Solo por un rebote permanente. Un buzón lleno no cuenta.',
  },
] as const;

/** Selector de estados de un contacto: qué significa, si recibe campañas y cómo se llega ahí. */
export function EstadosContactoInteractivo() {
  const [sel, setSel] = useState(0);
  const e = ESTADOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un estado del contacto">
        {ESTADOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Qué significa</dt>
          <dd>{e.que}</dd>
        </div>
        <div>
          <dt>Recibe campañas</dt>
          <dd>{e.recibe}</dd>
        </div>
        <div>
          <dt>Cómo llega ahí</dt>
          <dd>{e.llega}</dd>
        </div>
      </dl>
    </div>
  );
}

const IMPORTAR = [
  { correo: 'ana@ejemplo.co', que: 'Nueva', marca: 'Invitación en cola', tono: 'info' },
  { correo: 'luis@ejemplo.co', que: 'Nueva', marca: 'Invitación en cola', tono: 'info' },
  { correo: 'sara@ejemplo.co', que: 'Ya estaba', marca: 'No se toca', tono: 'apagado' },
  { correo: 'sin correo', que: 'Fila vacía', marca: 'Se descarta', tono: 'peligro' },
];

export function EscenaImportar() {
  return (
    <Escena
      titulo="Al importar un CSV, cada fila se revisa: a las personas nuevas les llega una invitación para confirmar, quien ya estaba en la lista no se toca (tampoco quien se dio de baja) y las filas sin correo válido se descartan."
      nota="Importar no suscribe a nadie: invita. Correos de ejemplo."
    >
      <div class="es-importar">
        <div class="es-csv" aria-hidden="true">
          <small>contactos.csv</small>
          {IMPORTAR.map((f) => (
            <span>{f.correo}</span>
          ))}
        </div>
        <span class="es-flecha-larga" aria-hidden="true" />
        <ul class="es-importar-filas">
          {IMPORTAR.map((f, i) => (
            <li style={v(i)}>
              <span class="es-imp-correo">{f.correo}</span>
              <span class="es-imp-que">{f.que}</span>
              <Insignia tono={f.tono}>{f.marca}</Insignia>
            </li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

const AUDIENCIA = [
  { quien: 'Ana', detalle: 'Español · Formaciones', estado: 'Activo', tono: 'exito', sigue: true },
  { quien: 'Luis', detalle: 'English · Formaciones', estado: 'Activo', tono: 'exito', sigue: false },
  { quien: 'Sara', detalle: 'Español · Audiovisual', estado: 'Activo', tono: 'exito', sigue: true },
  { quien: 'Pedro', detalle: 'Español · Catering', estado: 'Sin confirmar', tono: 'info', sigue: false },
  { quien: 'Marta', detalle: 'Español · Formaciones', estado: 'De baja', tono: 'apagado', sigue: false },
];

export function EscenaAudiencia() {
  return (
    <Escena
      titulo="Al elegir el idioma Español, la campaña queda solo para los contactos activos en español: quien está en otro idioma, sin confirmar o de baja queda fuera, y el conteo pasa de 5 contactos a 2."
      nota="Le llega a los activos del idioma de la campaña. Personas de ejemplo."
    >
      <div class="es-pantalla es-lista">
        <div class="es-chips">
          <span class="es-chip es-todas">Todos</span>
          <span class="es-chip es-elegido">Español</span>
          <span class="es-chip">English</span>
          <span class="es-chip">Português</span>
        </div>
        <p class="es-conteo">
          <span class="es-antes">5 contactos en la lista</span>
          <span class="es-despues">Le llegará a 2 contactos activos</span>
        </p>
        <ul class="es-filas es-filas-anchas">
          {AUDIENCIA.map((f, i) => (
            <li class={f.sigue ? 'es-sigue' : 'es-sale'} style={v(i)}>
              <strong>{f.quien}</strong>
              <span>{f.detalle}</span>
              <Insignia tono={f.tono}>{f.estado}</Insignia>
            </li>
          ))}
        </ul>
      </div>
    </Escena>
  );
}

export function EscenaLotes() {
  return (
    <Escena
      titulo="Al pulsar Enviar ahora, la campaña pasa a Enviando y sale por lotes de hasta 100 correos. El conteo de enviados sube con cada lote hasta completar la audiencia y la campaña queda como Enviada."
      nota="Una campaña de ejemplo para 250 contactos, en tres lotes."
    >
      <div class="es-pantalla es-lotes">
        <div class="es-lotes-cabeza">
          <b>Novedades de marzo</b>
          <span class="es-lotes-estado">
            <span class="es-lote-enviando">
              <Insignia tono="alerta">Enviando</Insignia>
            </span>
            <span class="es-lote-enviada">
              <Insignia tono="exito">Enviada</Insignia>
            </span>
          </span>
        </div>
        <ol class="es-lotes-lista">
          {[100, 100, 50].map((n, i) => (
            <li style={v(i)}>
              <small>Lote {i + 1}</small>
              <b>{n} correos</b>
            </li>
          ))}
        </ol>
        <span class="es-construye" aria-hidden="true">
          <i />
        </span>
        <p class="es-conteo">
          <span class="es-antes">Enviados: 0 de 250</span>
          <span class="es-despues">Enviados: 250 de 250</span>
        </p>
      </div>
    </Escena>
  );
}

export function EscenaAB() {
  return (
    <Escena
      titulo="Prueba A/B de asunto: una muestra de la audiencia se parte en dos mitades, una recibe el asunto A y otra el B, mientras el resto espera. Pasadas las horas elegidas, gana el asunto con más clics y el resto de la audiencia lo recibe."
      nota="Muestra del 20 % y decisión a las 4 horas, como viene por defecto."
    >
      <div class="es-ab">
        <div class="es-ab-muestra">
          <div class="es-ab-variante">
            <small>10 % · Asunto A</small>
            <b>Ideas para la semana de la seguridad</b>
            <span class="es-ab-dato">3 clics</span>
          </div>
          <div class="es-ab-variante es-ab-gana">
            <small>10 % · Asunto B</small>
            <b>Tu equipo puede jugar primero</b>
            <span class="es-ab-dato">7 clics</span>
            <span class="es-ab-sello">
              <Insignia tono="exito">Ganadora</Insignia>
            </span>
          </div>
        </div>
        <span class="es-flecha-larga" aria-hidden="true" />
        <div class="es-ab-resto">
          <small>80 % · El resto</small>
          <span class="es-ab-texto">
            <span class="es-ab-espera">En espera de la prueba</span>
            <span class="es-ab-recibe">Recibe el asunto B</span>
          </span>
        </div>
      </div>
    </Escena>
  );
}
