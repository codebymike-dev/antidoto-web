// Capítulo del manual: Inicio y Métricas, en lecciones cortas. Cada lección sigue una pantalla o
// una función real (src/rutas/inicio.ts, src/admin.ts con metricas(), src/clics.ts y
// src/marketing/admin.ts con metricasMarketing() en la API; vistas/Inicio.tsx, Metricas.tsx y
// BuscadorGlobal.tsx en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaBuscar, EscenaClics, EscenaGastoChat, EscenaInicio, EscenaNovedades, EscenaPeriodo, EscenaTasaCierre, InicioPorRolInteractivo } from '../escenas-inicio';
import type { Leccion } from '../indice';
import { Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/inicio';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Inicio y Métricas en un vistazo</h2>
        <p>Inicio dice lo que pide atención hoy. Métricas cuenta cómo van las solicitudes, los clics del sitio y la lista de novedades en el tiempo.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>Hoy</b>
              <span>Lo que mira Inicio</span>
            </li>
            <li style={v(1)}>
              <b>3</b>
              <span>Periodos: 30 días, 90 días o un año</span>
            </li>
            <li style={v(2)}>
              <b>Ctrl K</b>
              <span>Busca en todo el panel</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaInicio />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Qué tengo pendiente hoy?', l: 'cifras' },
  { p: '¿Por qué no veo lo mismo que un compañero?', l: 'tu-inicio' },
  { p: '¿Cuánto lleva gastado el chat con IA?', l: 'gasto-chat' },
  { p: '¿Cómo encuentro una solicitud o un proyecto rápido?', l: 'buscar' },
  { p: '¿Cuántas solicitudes cerramos este año?', l: 'tasa' },
  { p: '¿Cuánta gente toca el botón de WhatsApp?', l: 'clics' },
];

function QueEs() {
  return (
    <>
      <Lead>Inicio es la primera pantalla al entrar y cambia según tu rol. Métricas es para mirar hacia atrás: cómo llegan y se cierran las solicitudes.</Lead>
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
      <Sub>Las dos pantallas y el buscador</Sub>
      <Tabla
        cabeza={['Qué', 'Para qué', 'Quién la ve']}
        filas={[
          ['Inicio', 'Lo que pide atención hoy: solicitudes sin respuesta, entregables de la semana, campañas en curso, el gasto del chat.', 'Todos, cada uno con lo de su rol'],
          ['Métricas', 'Embudo, tasa de cierre, tiempo de respuesta, clics del sitio y la lista de novedades, por periodo.', 'Todos menos Contenido'],
          ['Buscador', 'Encontrar una solicitud, un contacto, un proyecto o una persona por su nombre.', 'Todos, con lo de su rol'],
        ]}
      />
      <p class="leccion-nota">Inicio está arriba del menú. Métricas está en Análisis. El buscador se abre con Ctrl K (Cmd K en Mac) o con Buscar en el panel, arriba.</p>
    </>
  );
}

/* 2. Tu Inicio según el rol --------------------------------------------------- */

function TuInicio() {
  return (
    <>
      <Lead>Cada bloque de Inicio sale solo si tu rol puede ver ese módulo. Toca cada rol para ver qué trae.</Lead>
      <InicioPorRolInteractivo />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="inicio" />} titulo="Sin bloques vacíos">
          Lo que tu rol no ve no aparece, ni como un espacio en blanco.
        </Punto>
        <Punto marca={<Icono nombre="proyectos" />} titulo="Tarjetas con contenido">
          Entregables, misiones y campañas en curso solo salen si hay algo que mostrar.
        </Punto>
        <Punto marca={<Icono nombre="misiones" />} titulo="Misiones aparte">
          Se piden a la plataforma de misiones. Si no responde, su bloque no sale y lo demás carga igual.
        </Punto>
      </Puntos>
      <p class="leccion-nota">El saludo cambia con la hora de Colombia: buenos días hasta el mediodía, buenas tardes hasta las 7 de la noche y buenas noches después.</p>
    </>
  );
}

/* 3. Cifras y tarjetas -------------------------------------------------------- */

function Cifras() {
  return (
    <>
      <Lead>Arriba van las cifras y debajo las tarjetas. Todo se toca: cada cifra y cada fila lleva a su pantalla.</Lead>
      <EscenaInicio />
      <Puntos columnas={3}>
        <Punto marca="!" tono="alerta" titulo="Sin respuesta">
          Solicitudes en Nuevo que llegaron hace más de 24 horas. Se resalta cuando hay alguna. Llévala a cero.
        </Punto>
        <Punto marca={<Icono nombre="proyectos" />} titulo="Entregables de la semana">
          Los que vencen en los próximos 7 días sin estar aprobados. Los atrasados dicen Vencido.
        </Punto>
        <Punto marca={<Icono nombre="flecha" />} titulo="Todo es un enlace">
          Sin respuesta abre Solicitudes filtradas en Nuevo; Cartera vencida abre la cartera de Finanzas.
        </Punto>
      </Puntos>
      <Detalle titulo="Qué cuenta cada cifra">
        <Tabla
          cabeza={['Cifra', 'Qué cuenta', 'Lleva a']}
          filas={[
            ['Sin respuesta', 'Solicitudes en Nuevo de más de 24 horas, sin las de datos suprimidos.', 'Solicitudes en Nuevo'],
            ['Esta semana', 'Solicitudes que llegaron en los últimos 7 días.', 'Solicitudes'],
            ['En curso', 'Solicitudes en Nuevo, Contactado o Cotizado, de cualquier fecha.', 'Métricas'],
            ['Chat con IA hoy', 'Conversaciones de hoy y cuántas pasaron al equipo.', 'Conversaciones'],
            ['Proyectos activos', 'Planeados, en curso o en pausa.', 'Proyectos'],
            ['Ventas del mes', 'Ventas del mes sin impuestos, frente al mes pasado.', 'Finanzas'],
            ['Disponible', 'Lo que hay en bancos y caja según Alegra.', 'Finanzas'],
            ['Cartera vencida', 'Facturas por cobrar con el plazo cumplido.', 'Cartera de Finanzas'],
            ['Misiones activas', 'Actividades activas, con sus participantes y empresas.', 'Misiones'],
            ['Lista de novedades', 'Contactos activos de la lista.', 'Contactos activos'],
          ]}
        />
        <p>Las tarjetas muestran las 6 solicitudes más recientes, hasta 8 entregables, hasta 6 misiones en marcha y hasta 5 campañas programadas o enviando.</p>
      </Detalle>
    </>
  );
}

/* 4. Gasto del chat ----------------------------------------------------------- */

function GastoChat() {
  return (
    <>
      <Lead>La tarjeta Gasto del chat con IA dice cuánto lleva gastado hoy el chat del sitio frente a su tope diario.</Lead>
      <EscenaGastoChat />
      <Puntos columnas={3}>
        <Punto marca="$" titulo="Lo de hoy">
          En dólares, como lo cobra la API de Claude. El conteo vuelve a cero a medianoche, hora de Colombia.
        </Punto>
        <Punto marca="!" tono="alerta" titulo="Al llegar al tope">
          El chat deja de responder y la burbuja del sitio ofrece solo WhatsApp hasta medianoche.
        </Punto>
        <Punto marca={<Icono nombre="ajustes" />} titulo="Dónde se cambia">
          El tope y el encendido están en Ajustes. Solo Admin los guarda.
        </Punto>
      </Puntos>
      <Detalle titulo="Si la tarjeta dice otra cosa">
        <Tabla
          cabeza={['Mensaje', 'Qué pasa']}
          filas={[
            ['Apagado desde Ajustes.', 'Alguien lo apagó a propósito. El sitio ofrece solo WhatsApp.'],
            ['Sin clave de la API de Claude', 'Falta la configuración técnica. El sitio ofrece solo WhatsApp.'],
            ['No se pudo leer el gasto de hoy', 'Por seguridad, el chat no responde mientras tanto (falla cerrado). Avísale al equipo técnico si sigue.'],
          ]}
        />
        <p>Las conversaciones y sus métricas (preguntas, derivaciones al equipo, gasto por día) están en Conversaciones, con Ver métricas.</p>
      </Detalle>
    </>
  );
}

/* 5. Buscar ------------------------------------------------------------------- */

function Buscar() {
  return (
    <>
      <Lead>El buscador encuentra cualquier cosa del panel por su nombre, sin saber en qué pantalla está.</Lead>
      <EscenaBuscar />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Ábrelo">
          Ctrl K (Cmd K en Mac) desde cualquier pantalla, o Buscar en el panel, arriba.
        </Punto>
        <Punto marca="2" titulo="Escribe dos letras o más">
          Nombre, empresa, correo, teléfono, asunto de una campaña, código de proyecto o NIT.
        </Punto>
        <Punto marca="3" titulo="Elige">
          Con las flechas y Enter, o con un clic. Esc lo cierra.
        </Punto>
      </Puntos>
      <Detalle titulo="Qué busca y dónde">
        <Tabla
          cabeza={['Grupo', 'Busca por', 'Lo ve quien']}
          filas={[
            ['Solicitudes', 'Nombre, empresa, correo o teléfono.', 'Ve solicitudes'],
            ['Contactos y Campañas', 'Correo, nombre o empresa; asunto de la campaña.', 'Ve campañas'],
            ['Conversaciones', 'Lo que escribió la persona en el chat.', 'Ve conversaciones'],
            ['Proyectos y Organizaciones', 'Nombre, código, empresa o NIT.', 'Ve proyectos'],
            ['Facturas de Alegra', 'Número de factura o cliente.', 'Ve Finanzas'],
            ['Equipo', 'Nombre o correo de alguien del equipo.', 'Todos'],
          ]}
        />
        <p>Trae hasta 5 resultados por grupo, los más recientes primero. Si no aparece lo que buscas, escribe una palabra más precisa o usa los filtros de su pantalla.</p>
      </Detalle>
    </>
  );
}

/* 6. Métricas y el periodo ---------------------------------------------------- */

function Metricas() {
  return (
    <>
      <Lead>Métricas mira hacia atrás. El periodo de arriba decide cuánto tiempo cuenta: 30 días, 90 días (el que viene) o el último año.</Lead>
      <EscenaPeriodo />
      <Sub>Los bloques de la pantalla</Sub>
      <Puntos columnas={2}>
        <Punto marca={<Icono nombre="bandeja" />} titulo="Solicitudes">
          Cuántas llegaron, tasa de cierre, primera respuesta y valor ganado. Debajo, el embudo, por servicio, de dónde llegan y por mes.
        </Punto>
        <Punto marca={<Icono nombre="grafica" />} titulo="Clics del sitio">
          WhatsApp, cotizaciones por WhatsApp y por correo, llamadas, y las páginas con más clics.
        </Punto>
        <Punto marca={<Icono nombre="correo" />} titulo="Lista de novedades">
          Solo con permiso de campañas. Siempre las últimas 12 semanas.
        </Punto>
        <Punto marca={<Icono nombre="misiones" />} titulo="Misiones">
          Solo si la plataforma de misiones está conectada. Muestra lo que hay hoy.
        </Punto>
      </Puntos>
      <Nota titulo="Las barras del embudo se tocan">
        Cada estado del embudo lleva a Solicitudes filtradas por ese estado. Así se pasa de la cifra a las solicitudes que la forman.
      </Nota>
    </>
  );
}

/* 7. Leer las cifras de solicitudes -------------------------------------------- */

function Tasa() {
  return (
    <>
      <Lead>Las cifras de solicitudes solo dicen la verdad si los estados están al día. Así se calcula cada una.</Lead>
      <EscenaTasaCierre />
      <Puntos columnas={2}>
        <Punto marca="%" tono="exito" titulo="Tasa de cierre">
          Ganadas sobre ganadas más perdidas. Las abiertas no cuentan: marcar las perdidas como Perdido es lo que la hace real.
        </Punto>
        <Punto marca="h" titulo="Primera respuesta">
          La mediana de horas entre que llega una solicitud y su primer cambio desde Nuevo. Una solicitud muy lenta no la dispara.
        </Punto>
        <Punto marca="$" titulo="Valor ganado">
          La suma del valor estimado de las ganadas. Una ganada sin valor anotado no suma.
        </Punto>
        <Punto marca={<Icono nombre="flecha" />} titulo="De dónde llegan">
          La campaña con que llegó (utm_source), si no, el sitio de origen; si no hay ninguno, directo.
        </Punto>
      </Puntos>
      <Detalle titulo="Para leerlas bien">
        <Lista>
          <>Todas cuentan las solicitudes que llegaron en el periodo, aunque se hayan cerrado después.</>
          <>Con pocas solicitudes, una sola cambia mucho la tasa. Mira el último año antes de sacar conclusiones.</>
          <>Solicitudes por mes usa la hora de Colombia, así una solicitud de las 11 de la noche no salta al mes siguiente.</>
          <>Por servicio dice, además del total, cuántas de cada servicio se ganaron.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 8. Clics del sitio ---------------------------------------------------------- */

function Clics() {
  return (
    <>
      <Lead>El sitio cuenta cuántas veces se toca WhatsApp, se envía el cotizador o se toca un teléfono. Cuenta los clics, no a las personas.</Lead>
      <EscenaClics />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="chat" />} titulo="WhatsApp">
          Cada enlace a WhatsApp del sitio, incluida la burbuja.
        </Punto>
        <Punto marca="1" titulo="Cotizaciones por WhatsApp">
          El cotizador enviado por WhatsApp.
        </Punto>
        <Punto marca="2" titulo="Cotizaciones por correo">
          El cotizador enviado por correo.
        </Punto>
        <Punto marca="3" titulo="Llamadas">
          Cada enlace de llamada a los teléfonos.
        </Punto>
      </Puntos>
      <Nota titulo="Por qué no coincide con las solicitudes">
        Un clic en WhatsApp abre la conversación, pero la persona puede no escribir. Y una cotización por WhatsApp no deja una solicitud en el panel: la conversación sigue en el teléfono.
      </Nota>
      <Detalle titulo="Cómo se cuenta">
        <Lista>
          <>Se guarda solo el día, el tipo de clic, la página y el número. Nada de cookies, nombres, teléfonos ni direcciones IP.</>
          <>Hay un límite de clics por hora para cada visitante: una persona real nunca llega, un robot sí.</>
          <>Las páginas con más clics dicen qué páginas mueven más contactos. Úsalo para saber qué contenido funciona.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 9. Lista de novedades y misiones ------------------------------------------------ */

function Novedades() {
  return (
    <>
      <Lead>Si ves Campañas, Métricas suma cómo crece la lista de novedades. Si las misiones están conectadas, también su resumen.</Lead>
      <EscenaNovedades />
      <Sub>Lista de novedades</Sub>
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="personas" />} titulo="Activos">
          Los que reciben campañas hoy, y cuántos pausaron las novedades.
        </Punto>
        <Punto marca="?" titulo="Sin confirmar">
          Dejaron su correo y todavía no confirman.
        </Punto>
        <Punto marca="%" tono="exito" titulo="Confirman">
          De los que llegaron en el último año, cuántos confirmaron.
        </Punto>
        <Punto marca={<Icono nombre="correo" />} titulo="Abren">
          Aperturas sobre correos enviados en estas 12 semanas. Es aproximada: muchos lectores bloquean el aviso de apertura.
        </Punto>
      </Puntos>
      <p class="leccion-nota">Abajo, Confirmación por origen dice qué entrada trae contactos que sí confirman: la sección de la home, el pie, la página de novedades, el cotizador, una invitación o una importación.</p>
      <Sub>Misiones</Sub>
      <Tabla
        cabeza={['Cifra', 'Qué cuenta']}
        filas={[
          ['Actividades activas', 'Las activas hoy, y cuántas están en pausa o vencidas.'],
          ['Participantes', 'Los inscritos en las actividades sin archivar.'],
          ['Terminan', 'Cuántos de esos participantes completaron su actividad.'],
          ['Empresas', 'Las empresas en la plataforma de misiones.'],
        ]}
      />
    </>
  );
}

/* 10. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['Mi Inicio tiene menos cosas que el de un compañero.', 'Cada bloque depende del rol. Si te falta algo que necesitas, pídele a Admin que revise tu rol.'],
  ['Sin respuesta dice 2, pero ya las contesté.', 'Cambia su estado a Contactado. La cifra mira el estado, no los correos.'],
  ['No veo Métricas en el menú.', 'El rol Contenido no ve solicitudes, y Métricas parte de ellas.'],
  ['No me salen las cifras de Finanzas en Inicio.', 'Solo las ven Admin y Desarrollo, y solo con Alegra conectado y sincronizado.'],
  ['La tasa de cierre parece muy alta.', 'Revisa que las solicitudes perdidas estén en Perdido. Las abiertas no bajan la tasa.'],
  ['Hay clics en WhatsApp pero ninguna solicitud.', 'Es normal: WhatsApp sigue en el teléfono y no crea solicitudes en el panel.'],
  ['El bloque de Misiones no sale.', 'La plataforma de misiones no está conectada o no respondió. La pantalla Misiones dice cuál de las dos.'],
];

const ERRORES: [string, string][] = [
  ['No se pudo cargar', 'Pulsa Reintentar. Si sigue, revisa tu conexión o avísale al equipo técnico.'],
  ['Sin cierres', 'Todavía no hay ganadas ni perdidas en el periodo. Elige un periodo más largo.'],
  ['Sin datos', 'Ninguna solicitud del periodo salió de Nuevo todavía, o la lista no tiene altas.'],
  ['Escribe al menos dos letras', 'El buscador empieza con dos letras.'],
];

const GLOSARIO: [string, string][] = [
  ['Periodo', 'Cuántos días cuenta Métricas: 30, 90 o 365.'],
  ['Embudo', 'Las solicitudes repartidas por estado: Nuevo, Contactado, Cotizado, Ganado y Perdido.'],
  ['Tasa de cierre', 'Ganadas sobre ganadas más perdidas.'],
  ['Mediana', 'El valor del medio: la mitad tarda menos y la mitad más.'],
  ['Clic', 'Un toque en WhatsApp, un teléfono o el envío del cotizador.'],
  ['utm_source', 'La etiqueta del enlace con que llegó alguien, por ejemplo de una campaña.'],
  ['Tope diario', 'Lo máximo que el chat con IA puede gastar en un día.'],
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

const METRICAS = { href: '/admin/metricas', texto: 'Abrir Métricas', permiso: 'leads.ver' } as const;

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Inicio, Métricas y el buscador, y quién ve cada uno.', icono: 'inicio', Contenido: QueEs },
  { id: 'tu-inicio', titulo: 'Tu Inicio según el rol', resumen: 'Qué cifras y tarjetas trae Inicio para cada rol.', icono: 'equipo', pantalla: { href: '/admin/', texto: 'Abrir Inicio' }, Contenido: TuInicio },
  { id: 'cifras', titulo: 'Las cifras y tarjetas', resumen: 'Qué cuenta cada cifra de Inicio y a dónde lleva.', icono: 'inicio', pantalla: { href: '/admin/', texto: 'Abrir Inicio' }, Contenido: Cifras },
  { id: 'gasto-chat', titulo: 'El gasto del chat con IA', resumen: 'Cuánto lleva hoy el chat frente a su tope y qué pasa al llegar.', icono: 'chat', pantalla: { href: '/admin/', texto: 'Abrir Inicio' }, Contenido: GastoChat },
  { id: 'buscar', titulo: 'Buscar en el panel', resumen: 'Ctrl K: encontrar cualquier cosa por su nombre.', icono: 'buscar', Contenido: Buscar },
  { id: 'metricas', titulo: 'Métricas y el periodo', resumen: 'Los bloques de Métricas y qué cambia con el periodo.', icono: 'grafica', pantalla: METRICAS, Contenido: Metricas },
  { id: 'tasa', titulo: 'Las cifras de solicitudes', resumen: 'Tasa de cierre, primera respuesta, valor ganado y origen.', icono: 'bandeja', pantalla: METRICAS, Contenido: Tasa },
  { id: 'clics', titulo: 'Clics del sitio', resumen: 'WhatsApp, cotizaciones y llamadas, contados sin cookies.', icono: 'grafica', pantalla: METRICAS, Contenido: Clics },
  { id: 'novedades', titulo: 'Lista de novedades y misiones', resumen: 'Cómo crece la lista y el resumen de misiones.', icono: 'correo', pantalla: METRICAS, Contenido: Novedades },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
