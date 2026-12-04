// Capítulo del manual: Conversaciones del chat con IA, en lecciones cortas. Cada lección sigue
// una pantalla o una función real (src/rutas/conversaciones.ts, src/asesor/guardado.ts, ruta.ts,
// bucle.ts, guardia.ts y temas.ts en la API; vistas/Conversaciones.tsx y Ajustes.tsx en el
// panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaDerivacion, EscenaDetalle, EscenaGuardia, EscenaLista, EscenaRecorrido, EscenaTapado, EscenaTemas, ResultadosInteractivo } from '../escenas-conversaciones';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/conversaciones';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Conversaciones en un vistazo</h2>
        <p>Todo lo que la gente le pregunta al asistente con IA del sitio, cómo terminó cada conversación y cuánto cuesta el chat.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>90 días</b>
              <span>Lo que se guarda cada conversación</span>
            </li>
            <li style={v(1)}>
              <b>5</b>
              <span>Resultados: Cotizó, WhatsApp, Cotizador, Guardia y Sin cierre</span>
            </li>
            <li style={v(2)}>
              <b>Sin datos</b>
              <span>Teléfonos y correos llegan tapados</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaRecorrido />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Qué le pregunta la gente al chat?', l: 'temas' },
  { p: '¿Esta persona que cotizó habló antes con el chat?', l: 'leer' },
  { p: '¿Cuántas conversaciones terminan en WhatsApp?', l: 'metricas' },
  { p: '¿Por qué el asistente no dio un precio?', l: 'guardia' },
  { p: '¿Se guardan los teléfonos de la gente?', l: 'privacidad' },
  { p: '¿Por qué el chat solo ofrece WhatsApp?', l: 'limites' },
];

function QueEs() {
  return (
    <>
      <Lead>Conversaciones guarda lo que la gente habla con el asistente con IA del sitio. Sirve para saber qué dudas tienen antes de cotizar y qué tan bien lleva el chat a las personas hacia el equipo.</Lead>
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
      <Sub>Quién la usa</Sub>
      <Tabla
        cabeza={['Rol', 'Qué puede']}
        filas={[
          ['Admin y Desarrollo', 'Ver todo, exportar y borrar una conversación. Cambiar el tope y el encendido del chat en Ajustes.'],
          ['Comercial', 'Ver las conversaciones, sus métricas y exportar. Desde una conversación que cotizó, abrir su solicitud.'],
          ['Contenido', 'Ver las conversaciones y sus métricas, para saber qué explicar mejor en el sitio.'],
          ['Solo lectura', 'Ver las conversaciones y sus métricas.'],
          ['Producción', 'No tiene esta pantalla.'],
        ]}
      />
      <p class="leccion-nota">Conversaciones está en el menú, debajo de Solicitudes. Tiene dos pestañas: Conversaciones (la lista) y Métricas.</p>
    </>
  );
}

/* 2. De la pregunta al panel ------------------------------------------------------ */

function Recorrido() {
  return (
    <>
      <Lead>Cada pregunta al chat del sitio queda guardada con su respuesta. Así se arma una conversación, de la primera pregunta a cómo terminó.</Lead>
      <EscenaRecorrido />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Dos puertas">
          La burbuja del chat, en cualquier página, y el facilitador del mundo pixel de la home. Las dos usan el mismo asistente.
        </Punto>
        <Punto marca="2" titulo="Responde con lo publicado">
          Servicios, ofertas, soluciones y preguntas frecuentes del sitio. No da precios ni pide datos.
        </Punto>
        <Punto marca="3" titulo="Lleva al equipo">
          Cuando la persona quiere avanzar, le deja listo WhatsApp con un resumen o le muestra el cotizador.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="El equipo recibe un aviso">
        Cuando el asistente deja listo WhatsApp o muestra el cotizador, llega un correo al equipo con el servicio y lo que necesita la persona. Son máximo 2 avisos por hora por visitante, para no llenar el correo.
      </Nota>
      <Detalle titulo="Cuándo una conversación queda ligada a una solicitud">
        <p>Si la persona llena el cotizador en la misma visita, su solicitud queda ligada a la conversación. En la conversación sale el aviso de que pidió una cotización, con enlace a la solicitud; en la solicitud sale Ver la conversación previa.</p>
        <p>El enlace a la solicitud solo lo ve quien puede ver solicitudes. El rol Contenido ve que cotizó, pero no la solicitud.</p>
      </Detalle>
    </>
  );
}

/* 3. La lista y los filtros --------------------------------------------------------- */

function ListaConversaciones() {
  return (
    <>
      <Lead>La lista muestra las conversaciones de la más reciente a la más antigua, con una insignia que dice cómo terminó cada una.</Lead>
      <EscenaLista />
      <Sub>Qué quiere decir cada insignia</Sub>
      <ResultadosInteractivo />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Resultado">
          Los chips de arriba filtran por cómo terminó: Fueron a WhatsApp, Fueron al cotizador, Sin cierre o Con rechazo de la guardia.
        </Punto>
        <Punto marca="2" titulo="Servicio">
          El servicio del que hablaron, si el asistente lo identificó.
        </Punto>
        <Punto marca="3" titulo="Buscar">
          Busca palabras dentro de los mensajes, por ejemplo una ciudad o un tipo de evento.
        </Punto>
      </Puntos>
      <Detalle titulo="Exportar a CSV">
        <p>
          <Boton>Exportar CSV</Boton> baja las conversaciones con los filtros que tengas puestos: fechas, idioma, página donde empezó, servicio, número de preguntas, si fue a WhatsApp o al cotizador, rechazos de la guardia, gasto y si cotizó.
        </p>
        <p>El archivo no trae el texto de los mensajes, y cada exportación queda en la auditoría.</p>
      </Detalle>
    </>
  );
}

/* 4. Leer una conversación ---------------------------------------------------------- */

function Leer() {
  return (
    <>
      <Lead>Al tocar una conversación se abre a un lado, como un chat: el visitante a la derecha y el asistente a la izquierda.</Lead>
      <EscenaDetalle />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="chat" />} titulo="Tema de cada pregunta">
          Junto a la hora sale el tema de la pregunta, por ejemplo Fechas y disponibilidad.
        </Punto>
        <Punto marca={<Icono nombre="flecha" />} titulo="Lo que hizo el asistente">
          Preparó WhatsApp o Mostró el cotizador. En WhatsApp se puede abrir el mensaje que armó.
        </Punto>
        <Punto marca="!" tono="alerta" titulo="Respuestas de respaldo">
          Si el asistente no dio su respuesta, una insignia naranja dice por qué.
        </Punto>
      </Puntos>
      <Detalle titulo="Los datos de abajo">
        <Tabla
          cabeza={['Dato', 'Qué dice']}
          filas={[
            ['Empezó en y Siguió en', 'La página donde abrió el chat y, si cambió, la última página donde preguntó.'],
            ['Desde', 'Burbuja del chat o Facilitador del mundo pixel.'],
            ['Idioma', 'Español, inglés o portugués, según la página.'],
            ['Tokens', 'Cuánto texto leyó y escribió la IA. De ahí sale el gasto de la conversación, que va arriba en dólares.'],
            ['Se borra el', 'La fecha en que se borra sola: 90 días después de la primera pregunta.'],
          ]}
        />
      </Detalle>
    </>
  );
}

/* 5. Datos tapados, 90 días y borrar ------------------------------------------------- */

function Privacidad() {
  return (
    <>
      <Lead>El chat no guarda datos de contacto. Los teléfonos y correos se tapan antes de guardar, y cada conversación se borra sola a los 90 días.</Lead>
      <EscenaTapado />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="cuenta" />} titulo="Tapados siempre">
          Un teléfono queda como [teléfono] y un correo como [correo]. El original no se guarda ni llega a la IA.
        </Punto>
        <Punto marca="90" titulo="Se borra sola">
          A los 90 días de la primera pregunta se borran la conversación y sus mensajes.
        </Punto>
        <Punto marca={<Icono nombre="salir" />} titulo="La persona decide">
          Empezar de nuevo, en el chat del sitio, borra su conversación también en el panel.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Borrar una conversación">
        Admin y Desarrollo tienen <Boton>Borrar conversación</Boton> al final del detalle, para cuando alguien pide que se borren sus datos. No se puede deshacer, queda en la auditoría y la solicitud ligada, si había, se conserva sin el enlace a la conversación.
      </Nota>
      <p class="leccion-nota">El aviso del chat y la política de datos del sitio le dicen a la persona que la conversación se guarda 90 días.</p>
    </>
  );
}

/* 6. La guardia de precios ---------------------------------------------------------- */

function Guardia() {
  return (
    <>
      <Lead>Antídoto no publica precios, y el asistente tampoco puede darlos. Una guardia revisa cada respuesta antes de que llegue al visitante.</Lead>
      <EscenaGuardia />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Revisa">
          Si la respuesta trae una cifra de dinero, la guardia no la deja pasar.
        </Punto>
        <Punto marca="2" titulo="Una segunda oportunidad">
          El asistente reescribe la respuesta completa, sin cifras y ofreciendo WhatsApp.
        </Punto>
        <Punto marca="3" tono="alerta" titulo="Si vuelve a fallar">
          Envía una respuesta de respaldo que lleva a WhatsApp, y la conversación queda con Guardia.
        </Punto>
      </Puntos>
      <Sub>Las tres respuestas de respaldo</Sub>
      <Tabla
        cabeza={['Insignia en el detalle', 'Qué pasó']}
        filas={[
          ['La guardia quitó una cifra de dinero', 'El asistente insistió con una cifra después de la segunda oportunidad.'],
          ['El modelo se negó a responder', 'La IA no quiso contestar, por ejemplo ante una pregunta fuera de lugar.'],
          ['No llegó a una respuesta', 'La IA dio vueltas con sus herramientas sin terminar una respuesta.'],
        ]}
      />
      <p class="leccion-nota">En los tres casos el visitante lee: prefiero no darte una respuesta que no pueda respaldar, escríbele al equipo por WhatsApp. Las cifras que no son dinero, como 20 personas u 8 horas, sí pasan.</p>
    </>
  );
}

/* 7. Métricas del chat -------------------------------------------------------------- */

function Metricas() {
  return (
    <>
      <Lead>La pestaña Métricas cuenta cuánto se usa el chat, cuántas personas lleva al equipo y cuánto cuesta. El periodo puede ser 7, 30 (el que viene) o 90 días.</Lead>
      <EscenaDerivacion />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="chat" />} titulo="Conversaciones">
          Las que empezaron en el periodo.
        </Punto>
        <Punto marca="?" titulo="Preguntas por conversación">
          El promedio. Muy bajo puede querer decir que la gente no encuentra lo que busca.
        </Punto>
        <Punto marca="%" tono="exito" titulo="Derivación">
          Las que terminaron con WhatsApp listo o el cotizador, sobre el total. Debajo, cuántas cotizaron.
        </Punto>
        <Punto marca="$" titulo="Gasto">
          En dólares, estimado por tokens, y cuánto sale cada conversación.
        </Punto>
      </Puntos>
      <Detalle titulo="Las gráficas de abajo">
        <Tabla
          cabeza={['Gráfica', 'Qué muestra']}
          filas={[
            ['Gasto por día', 'Lo de hoy frente al tope diario, y el gasto de cada día con la línea del tope.'],
            ['Conversaciones por día', 'Cuántas empezaron cada día.'],
            ['Qué preguntan', 'Las preguntas repartidas por tema.'],
            ['Servicio del que hablan', 'Cada barra abre la lista filtrada por ese servicio.'],
            ['Dónde empiezan', 'Las páginas donde más se abre el chat.'],
            ['Respuestas de respaldo', 'Cuántas veces saltó la guardia, se negó la IA o no llegó a una respuesta.'],
          ]}
        />
        <p>Las métricas cuentan como máximo 90 días, porque las conversaciones se borran a los 90 días. Borrar una conversación no cambia los contadores de cada día.</p>
      </Detalle>
    </>
  );
}

/* 8. Qué preguntan ------------------------------------------------------------------ */

function Temas() {
  return (
    <>
      <Lead>Cada pregunta del visitante recibe un tema por las palabras que usa. No lo decide la IA, así que no cuesta nada.</Lead>
      <EscenaTemas />
      <Sub>Los temas, en el orden en que se revisan</Sub>
      <Tabla
        cabeza={['Tema', 'Palabras que lo marcan, por ejemplo']}
        filas={[
          ['Precios', 'precio, cuánto cuesta, costo, valor, tarifa, presupuesto'],
          ['Cotización', 'cotizar, cotización, propuesta'],
          ['Fechas y disponibilidad', 'fecha, cuándo, disponible, agenda, mes, semana'],
          ['Ciudades y lugar', 'ciudad, dónde, Bogotá, Medellín, Cali, sede, viajan'],
          ['Tamaño del grupo', 'personas, participantes, grupo, colaboradores, empleados'],
          ['Formato y duración', 'virtual, presencial, duración, horas, días, idioma'],
          ['Hablar con el equipo', 'WhatsApp, llamar, teléfono, correo, hablar con'],
          ['Qué ofrecen', 'qué hacen, servicios, formación, video, catering, diseño'],
          ['Otros temas', 'Lo que no coincide con ninguno, como un saludo.'],
        ]}
      />
      <Nota titulo="Úsalo para el sitio">
        Si un tema crece, es una duda que el sitio no responde bien. Contenido puede sumar esa respuesta a las preguntas frecuentes: el asistente la usa a los pocos minutos de publicarla, sin esperar a que se publique el sitio.
      </Nota>
    </>
  );
}

/* 9. Tope, encendido y límites -------------------------------------------------------- */

function Limites() {
  return (
    <>
      <Lead>El chat tiene un tope de gasto por día, se puede apagar y pone límites a cada visitante. En todos los casos, el sitio sigue ofreciendo WhatsApp.</Lead>
      <Puntos columnas={3}>
        <Punto marca="$" titulo="Tope diario">
          Lo máximo que el chat gasta en un día, en dólares. Al llegar, deja de responder hasta medianoche, hora de Colombia.
        </Punto>
        <Punto marca={<Icono nombre="ajustes" />} titulo="Encendido">
          En Ajustes, Admin puede apagarlo. Apagado, la burbuja ofrece solo WhatsApp.
        </Punto>
        <Punto marca="!" tono="alerta" titulo="Falla cerrado">
          Si no se puede leer el gasto de hoy, el chat no responde. Así nunca gasta de más.
        </Punto>
      </Puntos>
      <Sub>Límites por visitante</Sub>
      <Tabla
        cabeza={['Límite', 'Cuánto', 'Qué ve la persona']}
        filas={[
          ['Por conversación', '30 preguntas', 'Que llegó al máximo de esta conversación y que siga por WhatsApp.'],
          ['Por hora', '60 preguntas', 'El mismo aviso. Una conversación larga son unas 10 preguntas.'],
          ['Por día', '90 preguntas', 'El mismo aviso. Alcanza para unas tres conversaciones completas.'],
        ]}
      />
      <Detalle titulo="Dónde se ve cada cosa">
        <Lista>
          <>El gasto de hoy frente al tope está en Inicio, en la tarjeta Gasto del chat con IA, y en Métricas de Conversaciones.</>
          <>Si el chat está apagado o falta la clave de la API de Claude, Métricas lo dice arriba con un aviso naranja.</>
          <>El tope y el encendido se ven en Ajustes con cualquier rol, pero solo Admin y Desarrollo los guardan. El cambio se aplica al instante.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 10. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['No veo Conversaciones en el menú.', 'El rol Producción no la tiene. Si la necesitas, pídele a Admin que revise tu rol.'],
  ['Dice WhatsApp, pero no nos llegó ningún mensaje.', 'WhatsApp quiere decir que el asistente dejó el botón listo. La persona pudo no enviarlo.'],
  ['Quiero el teléfono de la persona.', 'El chat no los guarda. Si la persona cotizó, sus datos están en la solicitud ligada.'],
  ['No veo el botón Borrar conversación.', 'Solo lo tienen Admin y Desarrollo, porque borra datos para siempre.'],
  ['La conversación de hace cuatro meses ya no está.', 'Se borran solas a los 90 días.'],
  ['El asistente respondió algo que no es cierto.', 'Responde con lo publicado en el sitio. Si sale de una pregunta frecuente, corrígela y publícala: el asistente la usa en unos minutos. Si es otra cosa, avísale al equipo técnico con el enlace a la conversación.'],
  ['Muchas conversaciones con Guardia.', 'La gente pregunta mucho por precios. Avísale al equipo técnico para revisar cómo responde el asistente.'],
];

const ERRORES: [string, string][] = [
  ['No se pudo cargar', 'Pulsa Reintentar. Si sigue, revisa tu conexión o avísale al equipo técnico.'],
  ['Todavía no hay conversaciones', 'Nadie ha usado el chat todavía, o el chat no está activo en el sitio.'],
  ['Nada con estos filtros', 'Quita algún filtro o busca otra palabra.'],
  ['Falta la clave de la API de Claude', 'Falta la configuración técnica. El sitio ofrece solo WhatsApp.'],
  ['El chat está apagado desde Ajustes', 'Alguien lo apagó a propósito. Admin lo enciende en Ajustes.'],
];

const GLOSARIO: [string, string][] = [
  ['Asistente', 'El chat con IA del sitio, que responde con lo que publica Antídoto.'],
  ['Facilitador', 'El personaje del mundo pixel de la home, que también responde con el asistente.'],
  ['Derivación', 'Cuando el asistente deja listo WhatsApp o muestra el cotizador.'],
  ['Guardia', 'La revisión que quita las cifras de dinero de las respuestas.'],
  ['Respuesta de respaldo', 'El mensaje fijo que lleva a WhatsApp cuando el asistente no puede dar su respuesta.'],
  ['Tokens', 'Pedazos de texto con que la IA cobra lo que lee y escribe.'],
  ['Tope diario', 'Lo máximo que el chat puede gastar en un día.'],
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

const LISTA = { href: '/admin/conversaciones', texto: 'Abrir Conversaciones' } as const;
const METRICAS = { href: '/admin/conversaciones?vista=metricas', texto: 'Abrir Métricas del chat' } as const;

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Para qué sirve Conversaciones y qué puede cada rol.', icono: 'chat', Contenido: QueEs },
  { id: 'recorrido', titulo: 'De la pregunta al panel', resumen: 'Cómo se arma una conversación y cuándo avisa al equipo.', icono: 'flecha', Contenido: Recorrido },
  { id: 'lista', titulo: 'La lista y los filtros', resumen: 'Qué dice cada insignia, cómo filtrar y exportar.', icono: 'bandeja', pantalla: LISTA, Contenido: ListaConversaciones },
  { id: 'leer', titulo: 'Leer una conversación', resumen: 'El chat, los temas, lo que hizo el asistente y sus datos.', icono: 'chat', pantalla: LISTA, Contenido: Leer },
  { id: 'privacidad', titulo: 'Datos tapados, 90 días y borrar', resumen: 'Qué se guarda, cuánto tiempo y cómo se borra.', icono: 'cuenta', pantalla: LISTA, Contenido: Privacidad },
  { id: 'guardia', titulo: 'La guardia de precios', resumen: 'Por qué el asistente no da precios y qué son los respaldos.', icono: 'aprobacion', Contenido: Guardia },
  { id: 'metricas', titulo: 'Las métricas del chat', resumen: 'Conversaciones, derivación, gasto y las gráficas.', icono: 'grafica', pantalla: METRICAS, Contenido: Metricas },
  { id: 'temas', titulo: 'Qué preguntan', resumen: 'Cómo se le pone tema a cada pregunta y para qué sirve.', icono: 'buscar', pantalla: METRICAS, Contenido: Temas },
  { id: 'limites', titulo: 'Tope, encendido y límites', resumen: 'Cuándo el chat deja de responder y qué ve la persona.', icono: 'ajustes', pantalla: { href: '/admin/ajustes', texto: 'Abrir Ajustes' }, Contenido: Limites },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
