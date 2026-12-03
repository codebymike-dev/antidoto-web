// Capítulo del manual: Contenido del sitio, en lecciones cortas. Cada lección sigue una pantalla o
// una función real (src/rutas/contenido.ts, src/contenido/esquemas.ts y src/publicacion.ts en la
// API; vistas/Contenido.tsx, EditorContenido.tsx y ui/Medios.tsx en el panel). Si cambia el
// módulo, cambia este texto.
import type { JSX } from 'preact';
import { Insignia } from '../../ui/base';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaDosPasos, EscenaEditor, EscenaEstadosEntrada, EscenaPublicar, EscenaReemplazo, TiposInteractivo } from '../escenas-contenido';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/contenido';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;
const si = (x: string) => <Insignia tono={x === 'Sí' ? 'exito' : 'apagado'}>{x}</Insignia>;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Contenido en un vistazo</h2>
        <p>Lo que el sitio publica además de los servicios: blog, portafolio, vacantes, preguntas frecuentes, clientes y juegos, en español, inglés y portugués.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>6 tipos</b>
              <span>De contenido</span>
            </li>
            <li style={v(1)}>
              <b>2 pasos</b>
              <span>Para que salga en el sitio</span>
            </li>
            <li style={v(2)}>
              <b>3 idiomas</b>
              <span>Para poder publicar</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaDosPasos />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Qué puedo publicar desde el panel?', l: 'tipos' },
  { p: '¿Cómo escribo un artículo o una vacante?', l: 'editar' },
  { p: '¿Por qué publiqué y no sale en el sitio?', l: 'publicar-sitio' },
  { p: '¿Cómo quito algo del sitio?', l: 'estados' },
  { p: '¿Cómo vuelvo a una versión anterior?', l: 'estados' },
  { p: '¿Puedo mostrar el logo de un cliente?', l: 'reglas' },
];

const ROLES: string[][] = [
  ['Contenido', 'Sí', 'Sí', 'Sí', 'Sí', 'No'],
  ['Dev (equipo técnico)', 'Sí', 'Sí', 'Sí', 'Sí', 'Sí'],
  ['Comercial', 'Sí', 'No', 'No', 'No', 'No'],
  ['Producción', 'Sí', 'No', 'No', 'No', 'No'],
  ['Solo lectura', 'Sí', 'No', 'No', 'No', 'No'],
  ['Admin', 'No', 'No', 'No', 'No', 'No'],
];

function QueEs() {
  return (
    <>
      <Lead>Contenido es donde se escribe lo que cambia seguido en el sitio, sin tocar código. Cada entrada se escribe en los tres idiomas, se publica, y después se publica el sitio.</Lead>
      <Sub>Las preguntas que responde</Sub>
      <Bloque class="preguntas">
        <ul>
          {PREGUNTAS.map((x, i) => (
            <li style={v(i)}>
              <a href={`${BASE}/${x.l}`}>
                <span>{x.p}</span>
                <Icono nombre="flecha" />
              </a>
            </li>
          ))}
        </ul>
      </Bloque>
      <Sub>Qué hace y qué no</Sub>
      <Puntos columnas={4}>
        <Punto marca="Sí" tono="exito" titulo="Publica seis tipos">
          Artículos, casos, vacantes, preguntas frecuentes, clientes y juegos, con sus imágenes.
        </Punto>
        <Punto marca="Sí" tono="exito" titulo="Guarda versiones">
          Cada vez que guardas queda la versión anterior, y se puede restaurar.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No edita los servicios">
          Las líneas, sus ofertas y los textos de las páginas están en el código. Esos cambios los hace el equipo técnico.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No publica al instante">
          El sitio se vuelve a construir con lo publicado, y eso tarda unos minutos.
        </Punto>
      </Puntos>
      <Sub>Quién puede hacer qué</Sub>
      <Tabla cabeza={['Rol', 'Ver', 'Escribir', 'Publicar entradas', 'Sitio: vista previa', 'Sitio: producción']} filas={ROLES.map(([r, ...xs]) => [r, ...xs.map(si)])} />
      <Nota tipo="importante" titulo="Admin no entra a Contenido">
        Por decisión del dueño, el contenido del sitio es del rol Contenido: Admin no lo ve. Publicar el sitio en producción desde el panel pide además permiso de ajustes, y hoy solo lo tiene el equipo técnico.
      </Nota>
    </>
  );
}

/* 2. Tipos ------------------------------------------------------------------- */

function Tipos() {
  return (
    <>
      <Lead>Cada tipo tiene su pestaña en Contenido, sus propios campos y una regla que conviene saber. Toca cada uno.</Lead>
      <TiposInteractivo />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="contenido" />} titulo="Una pestaña por tipo">
          Arriba de la lista, con cuántas entradas tiene cada una. Debajo, qué es y dónde sale.
        </Punto>
        <Punto marca={<Icono nombre="mas" />} titulo="Nuevo">
          El botón de arriba crea una entrada del tipo de la pestaña abierta.
        </Punto>
        <Punto marca="3" titulo="Tres idiomas">
          Todos se traducen menos los clientes, que se llaman igual en todos los idiomas.
        </Punto>
      </Puntos>
      <p class="leccion-nota">Blog, portafolio y clientes solo aparecen en el sitio cuando tienen al menos una entrada publicada. Mientras no hay nada, el sitio no muestra un bloque vacío.</p>
    </>
  );
}

/* 3. Editar ------------------------------------------------------------------ */

function Editar() {
  return (
    <>
      <Lead>Una entrada se puede guardar incompleta como borrador. Para publicarla, el panel pide todos los datos obligatorios en los tres idiomas y marca lo que falta.</Lead>
      <EscenaEditor />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="La clave">
          Identifica la entrada. Se sugiere sola desde el título en español y no cambia después de publicar.
        </Punto>
        <Punto marca="2" titulo="Pestañas por idioma">
          Español, English y Português. Si falta algo, la pestaña dice cuántos campos y el panel te lleva a ella.
        </Punto>
        <Punto marca="3" titulo="Guardar">
          <Boton>Crear borrador</Boton> la primera vez y <Boton>Guardar cambios</Boton> después. Si sales sin guardar, el navegador avisa.
        </Punto>
      </Puntos>
      <Detalle titulo="Textos largos, direcciones e imágenes">
        <Tabla
          cabeza={['Campo', 'Cómo funciona']}
          filas={[
            ['Texto del artículo', 'Formato sencillo: ## para un subtítulo, **negrita**, *cursiva*, [texto](https://...) para un enlace y listas con guion. Vista previa muestra cómo queda.'],
            ['Dirección', 'La última parte de la página en el sitio, en minúsculas y con guiones. Se sugiere desde el título de cada idioma. Dos entradas publicadas no pueden tener la misma.'],
            ['Imagen', 'Elegir imagen abre la biblioteca: elige una ya subida o sube una nueva en PNG, JPEG o WebP, de hasta 4 MB. El sitio la optimiza sola.'],
            ['Descripción de la imagen', 'Qué se ve en la foto, en cada idioma, para quien no la ve. Es obligatoria.'],
            ['Entradilla', 'Una o dos frases. Sale en las tarjetas y en los buscadores.'],
          ]}
        />
        <p>Si otra persona guarda la misma entrada mientras la editas, el panel no pisa sus cambios: te pide recargar para ver la última versión.</p>
      </Detalle>
    </>
  );
}

/* 4. Estados ----------------------------------------------------------------- */

function Estados() {
  return (
    <>
      <Lead>El estado dice si una entrada sale en el sitio. Editar algo publicado no lo cambia en el sitio hasta que publicas los cambios.</Lead>
      <EscenaEstadosEntrada />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="publicar" />} titulo="Publicar">
          Revisa que todo esté completo y deja la entrada lista para la próxima publicación del sitio.
        </Punto>
        <Punto marca={<Icono nombre="salir" />} titulo="Despublicar">
          La saca del sitio en la próxima publicación. Queda como borrador.
        </Punto>
        <Punto marca={<Icono nombre="auditoria" />} titulo="Archivar">
          También la saca del sitio y la guarda aparte, con su historial. <Boton>Sacar del archivo</Boton> la vuelve borrador.
        </Punto>
        <Punto marca={<Icono nombre="sistema" />} titulo="Restaurar">
          El Historial guarda las últimas 20 versiones. Restaurar una no cambia el sitio hasta que publiques.
        </Punto>
      </Puntos>
      <Nota titulo="Borrar solo se puede si nunca salió">
        <Boton>Borrar borrador</Boton> aparece solo en entradas que nunca se publicaron. Lo que alguna vez salió en el sitio se archiva, para no perder su historia.
      </Nota>
      <p class="leccion-nota">Las archivadas no salen en la lista. El botón Ver archivadas, debajo, las muestra.</p>
    </>
  );
}

/* 5. Publicar el sitio ------------------------------------------------------- */

function PublicarSitio() {
  return (
    <>
      <Lead>El sitio es un conjunto de páginas ya armadas. Publicar el sitio las vuelve a armar con todo lo publicado en el panel, y tarda unos minutos.</Lead>
      <EscenaPublicar />
      <Puntos columnas={2}>
        <Punto marca="1" titulo="Vista previa">
          <span class="punto-tiempo">Primero</span>
          Una copia del sitio para revisar antes de que lo vea el público. La puede publicar el rol Contenido.
        </Punto>
        <Punto marca="2" titulo="Producción">
          <span class="punto-tiempo">Después</span>
          El sitio público, antidotocolombia.com. Pide confirmación y, desde el panel, hoy solo lo publica el equipo técnico.
        </Punto>
      </Puntos>
      <Nota titulo="Varios cambios, una sola publicación">
        Publica todas las entradas que quieras y después publica el sitio una vez. Si alguien pide publicar dos veces en menos de 2 minutos, el panel junta los pedidos en uno.
      </Nota>
      <Detalle titulo="Lo que dice la tarjeta Publicar el sitio">
        <Tabla
          cabeza={['Mensaje', 'Qué significa']}
          filas={[
            ['3 cambios publicados todavía no están en el sitio', 'Hay entradas publicadas después de la última publicación del sitio.'],
            ['El sitio está al día con lo publicado', 'No hay nada pendiente.'],
            [<Insignia tono="info">En cola</Insignia>, 'El pedido está esperando. Si GitHub no respondió, el panel reintenta solo hasta tres veces.'],
            [<Insignia tono="exito">Construyendo</Insignia>, 'El sitio se está armando. Ver el progreso abre el detalle en GitHub.'],
            [<Insignia tono="peligro">Falló</Insignia>, 'No se pudo lanzar la publicación. El motivo sale debajo; pásaselo al equipo técnico.'],
            [<Insignia tono="alerta">Sin configurar</Insignia>, 'Falta conectar la publicación desde el panel. Lo hace el equipo técnico.'],
          ]}
        />
      </Detalle>
    </>
  );
}

/* 6. Reglas ------------------------------------------------------------------ */

function Reglas() {
  return (
    <>
      <Lead>Algunas reglas protegen a Antídoto y a sus clientes. El panel no puede revisarlas por ti, así que conviene tenerlas presentes.</Lead>
      <EscenaReemplazo />
      <Puntos columnas={2}>
        <Punto marca="!" tono="peligro" titulo="Clientes, solo con autorización escrita">
          Ningún logo, nombre de cliente en un caso ni juego con su marca sin una autorización escrita del cliente.
        </Punto>
        <Punto marca="[ ]" titulo="Respuestas pendientes">
          Una respuesta de pregunta frecuente que va entera entre corchetes, [ASÍ], no se publica. Sirve para dejarla lista mientras llega el dato.
        </Punto>
        <Punto marca="=" titulo="La clave reemplaza o suma">
          Si una pregunta, un juego o un cliente usa la misma clave que uno del código del sitio, lo reemplaza. Con otra clave, se suma.
        </Punto>
        <Punto marca={<Icono nombre="chat" />} titulo="El chat lee las preguntas">
          El chat con IA del sitio responde con las preguntas frecuentes publicadas. Una respuesta clara ahí mejora sus respuestas.
        </Punto>
      </Puntos>
      <Detalle titulo="Otras reglas del sitio">
        <Lista>
          <>Sin precios ni cifras que el cliente no haya confirmado. Tampoco testimonios sin validar.</>
          <>Textos sin guiones largos y sin emojis, como el resto del sitio.</>
          <>Las vacantes con fecha de cierre dejan de salir en la primera publicación del sitio después de esa fecha.</>
          <>La licencia de SST se nombra solo para sus campos de acción, y Antídoto no certifica nada.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 7. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['Publiqué la entrada y no sale en el sitio.', 'Falta el paso 2: Publicar el sitio. Después espera unos minutos y recarga la página del sitio.'],
  ['Publiqué el sitio y sigo viendo lo anterior.', 'Espera a que termine (Ver el progreso) y recarga. Si publicaste en la vista previa, el sitio público no cambia.'],
  ['No me deja cambiar la clave.', 'Después de publicar, la clave queda fija porque une los idiomas. Si de verdad hace falta otra, archiva la entrada y crea una nueva.'],
  ['No me deja borrar una imagen.', 'Alguna entrada la usa, en su borrador o en lo publicado. Cámbiala ahí primero.'],
  ['No me deja publicar: dice que revise los campos.', 'Mira las pestañas de idioma: la que tiene un número es la que tiene campos por llenar.'],
  ['Quiero quitar un artículo ya.', 'Despublícalo o archívalo y después publica el sitio.'],
];

const ERRORES: [string, string][] = [
  ['Falta este dato', 'Es un campo obligatorio para publicar. Llénalo en el idioma de la pestaña marcada.'],
  ['Otra entrada publicada ya usa esta dirección', 'Cambia la dirección (slug) en ese idioma.'],
  ['Ya hay otra entrada de este tipo con esa clave', 'Usa otra clave, o edita la entrada que ya la tiene.'],
  ['Alguien guardó cambios mientras editabas', 'Recarga para ver la última versión y vuelve a hacer tu cambio.'],
  ['Una imagen ya no existe. Elige otra.', 'Elige la imagen otra vez en la biblioteca.'],
  ['La imagen pasa de 4 MB / Solo PNG, JPEG o WebP', 'Reduce la imagen o expórtala en uno de esos formatos.'],
  ['Falta configurar la publicación', 'El equipo técnico debe conectar la publicación del sitio desde el panel.'],
];

const GLOSARIO: [string, string][] = [
  ['Entrada', 'Un artículo, caso, vacante, pregunta, cliente o juego.'],
  ['Clave', 'El nombre interno de la entrada. Une los idiomas y no cambia después de publicar.'],
  ['Dirección (slug)', 'La última parte de la página de la entrada en el sitio.'],
  ['Borrador', 'Entrada guardada que no sale en el sitio.'],
  ['Publicar la entrada', 'Dejarla lista para la próxima publicación del sitio.'],
  ['Publicar el sitio', 'Volver a armar el sitio con todo lo publicado.'],
  ['Vista previa', 'Copia del sitio para revisar antes de producción.'],
  ['Producción', 'El sitio público.'],
  ['Entradilla', 'El resumen corto que sale en tarjetas y buscadores.'],
];

function Dudas() {
  return (
    <>
      <Lead>Respuestas rápidas, qué hacer con cada mensaje y las palabras del módulo. Si el problema sigue, escríbele al equipo técnico con una captura y la hora en que pasó.</Lead>
      <Sub>Preguntas frecuentes</Sub>
      <div class="preguntas-manual">
        {DUDAS.map(([p, r]) => (
          <details>
            <summary>{p}</summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
      <Sub>Si aparece un mensaje</Sub>
      <Bloque class="errores">
        <ul>
          {ERRORES.map(([m, q], i) => (
            <li style={v(i)}>
              <strong>{m}</strong>
              <span>{q}</span>
            </li>
          ))}
        </ul>
      </Bloque>
      <Sub>Glosario</Sub>
      <dl class="glosario">
        {GLOSARIO.map(([t, d]) => (
          <div>
            <dt>{t}</dt>
            <dd>{d}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/* Lecciones ------------------------------------------------------------------ */

const LISTA = { href: '/admin/contenido', texto: 'Abrir Contenido' };

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Qué preguntas responde, qué hace y qué no, y qué puede hacer cada rol.', icono: 'contenido', Contenido: QueEs },
  { id: 'tipos', titulo: 'Los seis tipos', resumen: 'Dónde sale cada tipo en el sitio, qué pide y su regla.', icono: 'menu', pantalla: LISTA, Contenido: Tipos },
  { id: 'editar', titulo: 'Escribir una entrada', resumen: 'La clave, los idiomas, los textos largos y las imágenes.', icono: 'mas', pantalla: LISTA, Contenido: Editar },
  { id: 'estados', titulo: 'Estados e historial', resumen: 'Publicar, despublicar, archivar y restaurar versiones.', icono: 'aprobacion', pantalla: LISTA, Contenido: Estados },
  { id: 'publicar-sitio', titulo: 'Publicar el sitio', resumen: 'El paso que hace que los cambios salgan, en vista previa y producción.', icono: 'publicar', pantalla: LISTA, Contenido: PublicarSitio },
  { id: 'reglas', titulo: 'Reglas del contenido', resumen: 'Autorización de clientes, respuestas pendientes y claves que reemplazan.', icono: 'auditoria', Contenido: Reglas },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
