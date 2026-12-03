// Escenas del capítulo de Contenido del sitio. Son ilustraciones con entradas de ejemplo, sin
// textos reales del sitio. El estado final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const PASOS = [
  { donde: 'Entrada', que: 'Se escribe y se guarda', marca: 'Borrador', tono: 'apagado' },
  { donde: 'Paso 1', que: 'Publicar la entrada', marca: 'Publicado', tono: 'exito' },
  { donde: 'Paso 2', que: 'Publicar el sitio', marca: 'Construyendo', tono: 'info' },
  { donde: 'Sitio', que: 'El cambio ya se ve', marca: 'Al día', tono: 'exito' },
];

export function EscenaDosPasos() {
  return (
    <Escena
      titulo="Para que un cambio salga en el sitio hay dos pasos: primero se publica la entrada y después se publica el sitio, que se vuelve a construir en unos minutos con todo lo publicado."
      nota="Publicar la entrada no basta: el sitio se vuelve a construir en el paso 2."
    >
      <ol class="es-camino-proy es-dos-pasos">
        {PASOS.map((p, i) => (
          <li style={v(i)} class={i === 3 ? 'es-en-portal' : undefined}>
            <small>{p.donde}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
      <span class="es-construye" aria-hidden="true">
        <i />
      </span>
    </Escena>
  );
}

const TIPOS = [
  {
    clave: 'blog',
    texto: 'Blog',
    sale: 'En /blog/, cada artículo con su página, su categoría y su lugar en el RSS.',
    pide: 'Fecha, categoría, autor, imagen principal y, en cada idioma, título, dirección, entradilla, descripción de la imagen y el texto.',
    regla: 'Sin artículos publicados, el blog no aparece en el sitio ni en el menú.',
  },
  {
    clave: 'caso',
    texto: 'Portafolio',
    sale: 'En /portafolio/, cada caso con su página.',
    pide: 'Fecha, línea, imagen y, en cada idioma, el reto, qué se hizo y el resultado.',
    regla: 'El nombre del cliente solo con su autorización escrita. Sin ella, el campo Cliente va vacío.',
  },
  {
    clave: 'vacante',
    texto: 'Vacantes',
    sale: 'En Trabaja con nosotros.',
    pide: 'Modalidad, ciudad, tipo de vinculación y, en cada idioma, la descripción del cargo.',
    regla: 'Si tiene fecha de cierre, deja de salir en la primera publicación del sitio después de esa fecha.',
  },
  {
    clave: 'faq',
    texto: 'Preguntas',
    sale: 'En Preguntas frecuentes, en la página de cada línea y, las destacadas, en la home. El chat con IA también las usa.',
    pide: 'Tema, orden, si va destacada y, en cada idioma, la pregunta y la respuesta.',
    regla: 'Una respuesta que va entera entre corchetes no se publica: sirve para dejar pendientes.',
  },
  {
    clave: 'cliente',
    texto: 'Clientes',
    sale: 'En la franja de logos y en /clientes/.',
    pide: 'Nombre, sector, logo con fondo transparente y orden. No se traduce.',
    regla: 'Solo marcas con autorización escrita. Sin clientes publicados, no hay logos ni página de clientes.',
  },
  {
    clave: 'juego',
    texto: 'Juegos',
    sale: 'En el catálogo de /actividades/.',
    pide: 'Orden y, en cada idioma, el nombre, qué trabaja, la duración y la modalidad.',
    regla: 'Solo juegos propios o genéricos, nunca con la marca o los datos de un cliente sin su autorización.',
  },
] as const;

/** Selector de tipos de contenido: dónde sale cada uno, qué pide y su regla. */
export function TiposInteractivo() {
  const [sel, setSel] = useState(0);
  const t = TIPOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un tipo de contenido">
        {TIPOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Dónde sale</dt>
          <dd>{t.sale}</dd>
        </div>
        <div>
          <dt>Qué pide</dt>
          <dd>{t.pide}</dd>
        </div>
        <div>
          <dt>Ojo</dt>
          <dd>{t.regla}</dd>
        </div>
      </dl>
    </div>
  );
}

export function EscenaEditor() {
  return (
    <Escena
      titulo="El editor de una entrada tiene la clave, los campos comunes y una pestaña por idioma. Al intentar publicar con datos faltantes, la pestaña de ese idioma muestra cuántos campos faltan y cada campo dice qué le falta."
      nota="Editor de un artículo de ejemplo. El panel abre la pestaña donde faltan datos."
    >
      <div class="es-editor">
        <div class="es-editor-form">
          <div class="es-campo-falso">
            <small>Clave</small>
            <span>como-elegir-una-actividad</span>
          </div>
          <div class="es-campo-falso">
            <small>Categoría</small>
            <span>Formación</span>
          </div>
          <div class="es-pestanas" aria-hidden="true">
            <span>Español</span>
            <span>English</span>
            <span class="activa es-pestana-error">
              Português <b>2</b>
            </span>
          </div>
          <div class="es-campo-falso es-con-error">
            <small>Título</small>
            <span class="es-vacio" />
            <em>Falta este dato</em>
          </div>
          <div class="es-campo-falso es-con-error">
            <small>Entradilla</small>
            <span class="es-vacio" />
            <em>Falta este dato</em>
          </div>
        </div>
        <ul class="es-proy-lateral">
          <li style={v(0)}>Publicación</li>
          <li style={v(1)}>Historial</li>
        </ul>
      </div>
    </Escena>
  );
}

const CICLO = [
  { que: 'Se crea y se guarda', marca: 'Borrador', tono: 'apagado' },
  { que: 'Publicar', marca: 'Publicado', tono: 'exito' },
  { que: 'Se edita y se guarda', marca: 'Cambios sin publicar', tono: 'alerta' },
  { que: 'Publicar cambios', marca: 'Publicado', tono: 'exito' },
];

export function EscenaEstadosEntrada() {
  return (
    <Escena
      titulo="Una entrada nace como Borrador, pasa a Publicado al publicarla, a Cambios sin publicar cuando se edita, y vuelve a Publicado con Publicar cambios. Mientras tanto, el sitio sigue mostrando la última versión publicada. Archivar la saca del sitio."
      nota="Mientras haya cambios sin publicar, el sitio muestra la versión anterior."
    >
      <ol class="es-rondas es-ciclo">
        {CICLO.map((c, i) => (
          <li style={v(i)}>
            <span class="es-ronda-quien">{i + 1}</span>
            <span class="es-ronda-que">{c.que}</span>
            <Insignia tono={c.tono}>{c.marca}</Insignia>
            <span class="es-ronda-version">v{i < 2 ? 1 : 2}</span>
          </li>
        ))}
      </ol>
      <p class="es-ciclo-aparte">
        <Insignia tono="apagado">Archivado</Insignia> Sale del sitio y queda guardado con su historial.
      </p>
    </Escena>
  );
}

export function EscenaPublicar() {
  return (
    <Escena
      titulo="La tarjeta Publicar el sitio cuenta cuántos cambios publicados todavía no están en el sitio. Al pulsar Publicar en la vista previa, el pedido pasa de En cola a Construyendo y, unos minutos después, el sitio queda al día."
      nota="La tarjeta Publicar el sitio, arriba de la lista de contenido."
    >
      <div class="es-pantalla es-publicar">
        <div class="es-publicar-texto">
          <b>Publicar el sitio</b>
          <span class="es-pub-mensaje">
            <span class="es-pub-antes">3 cambios publicados todavía no están en el sitio.</span>
            <span class="es-pub-despues">Pedido en curso: el sitio se está construyendo.</span>
          </span>
        </div>
        <div class="es-ficha-botones">
          <span class="es-boton-falso primario es-pc-pulsa">Publicar en la vista previa</span>
        </div>
        <div class="es-pub-estados">
          <span class="es-pub-cola">
            <Insignia tono="info">En cola</Insignia>
          </span>
          <span class="es-pub-construye">
            <Insignia tono="exito">Construyendo</Insignia>
          </span>
          <span class="es-construye" aria-hidden="true">
            <i />
          </span>
          <span class="es-pub-progreso">Ver el progreso</span>
        </div>
      </div>
    </Escena>
  );
}

export function EscenaReemplazo() {
  return (
    <Escena
      titulo="Si una pregunta, un juego o un cliente del panel tiene la misma clave que uno que ya trae el sitio en su código, el sitio muestra el del panel. Con una clave nueva, se suma a los del código."
      nota="La clave decide si una entrada reemplaza o se suma. Claves de ejemplo."
    >
      <div class="es-reemplazo">
        <div class="es-columna-fuente">
          <small>En el código del sitio</small>
          <span class="es-fuente-item es-tachada">cuanto-dura</span>
          <span class="es-fuente-item">donde-trabajan</span>
        </div>
        <div class="es-columna-fuente es-del-panel">
          <small>Publicado en el panel</small>
          <span class="es-fuente-item">
            cuanto-dura <Insignia tono="alerta">Reemplaza</Insignia>
          </span>
          <span class="es-fuente-item">
            que-incluye <Insignia tono="exito">Se suma</Insignia>
          </span>
        </div>
        <div class="es-columna-fuente es-resultado">
          <small>Lo que muestra el sitio</small>
          <span class="es-fuente-item">cuanto-dura (del panel)</span>
          <span class="es-fuente-item">donde-trabajan</span>
          <span class="es-fuente-item">que-incluye</span>
        </div>
      </div>
    </Escena>
  );
}
