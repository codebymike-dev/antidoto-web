// Capítulo del manual: Solicitudes, en lecciones cortas. Cada lección sigue una pantalla o una
// función real del módulo (src/leads.ts, src/admin.ts, src/seguimiento.ts y src/rutas/leads.ts en
// la API; vistas/Solicitudes.tsx en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Insignia } from '../../ui/base';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaAviso, EscenaBandeja, EscenaEmbudo, EscenaFicha, EscenaLlegada, EscenaProyecto, EscenaSupresion, EstadosInteractivo } from '../escenas-solicitudes';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/solicitudes';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Solicitudes en un vistazo</h2>
        <p>Cada persona que pide una cotización en el sitio queda aquí, con sus datos, de dónde llegó y todo lo que el equipo ha hecho con ella.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>5 estados</b>
              <span>De Nuevo a Ganado o Perdido</span>
            </li>
            <li style={v(1)}>
              <b>24 h</b>
              <span>Y avisa si nadie respondió</span>
            </li>
            <li style={v(2)}>
              <b>1 botón</b>
              <span>De ganada a proyecto</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaLlegada />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Quién pidió cotización y qué necesita?', l: 'ficha' },
  { p: '¿Qué solicitudes nadie ha respondido?', l: 'seguimiento' },
  { p: '¿En qué va cada cliente potencial?', l: 'embudo' },
  { p: '¿De dónde llegan las solicitudes?', l: 'llegada' },
  { p: '¿Cuántas ganamos y qué tan rápido respondemos?', l: 'seguimiento' },
  { p: '¿Cómo arranco el proyecto de una solicitud ganada?', l: 'proyecto' },
];

const ROLES: [string, string, string, string, string][] = [
  ['Admin', 'Sí', 'Sí', 'Sí', 'Sí'],
  ['Dev (equipo técnico)', 'Sí', 'Sí', 'Sí', 'Sí'],
  ['Comercial', 'Sí', 'Sí', 'Sí', 'No'],
  ['Producción', 'Sí', 'No', 'No', 'No'],
  ['Solo lectura', 'Sí', 'No', 'No', 'No'],
  ['Contenido', 'No', 'No', 'No', 'No'],
];

function QueEs() {
  return (
    <>
      <Lead>Solicitudes es la bandeja comercial: todo lo que llega del cotizador del sitio, en un solo lugar, con su estado y su historia. Así nadie se queda sin respuesta y se sabe en qué va cada cliente potencial.</Lead>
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
        <Punto marca="Sí" tono="exito" titulo="Recibe el cotizador">
          Cada envío del cotizador con la autorización de datos marcada, en español, inglés o portugués.
        </Punto>
        <Punto marca="Sí" tono="exito" titulo="Lleva la gestión">
          Estado, valor estimado, notas internas e historial de cada solicitud, con quién hizo cada cambio.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No recibe WhatsApp">
          Los mensajes que llegan directo a WhatsApp o por teléfono no entran solos. Se atienden allá.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No arma cotizaciones">
          La propuesta se envía por correo o WhatsApp. Aquí se marca <Boton>Cotizado</Boton> y se anota el valor.
        </Punto>
      </Puntos>
      <Sub>Quién puede hacer qué</Sub>
      <Tabla
        cabeza={['Rol', 'Ver', 'Cambiar estado y notas', 'Exportar CSV', 'Suprimir datos']}
        filas={ROLES.map(([rol, ...si]) => [rol, ...si.map((x) => <Insignia tono={x === 'Sí' ? 'exito' : 'apagado'}>{x}</Insignia>)])}
      />
      <p class="leccion-nota">
        Crear el proyecto de una solicitud ganada lo puede hacer quien edita proyectos: Admin, Comercial, Producción y Dev. Los roles se asignan en Equipo.
      </p>
    </>
  );
}

/* 2. Cómo llega -------------------------------------------------------------- */

function Llegada() {
  return (
    <>
      <Lead>Una solicitud nace en el cotizador del sitio. Al enviarlo, se guarda en el panel, salen dos correos y se abre WhatsApp con el mensaje armado.</Lead>
      <EscenaLlegada />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Lo que llena la persona">
          El servicio, su nombre y un correo o un teléfono (al menos uno). Lo demás es opcional: organización, tipo, fecha, personas, ciudad y mensaje.
        </Punto>
        <Punto marca="2" titulo="La autorización">
          Solo con la casilla de autorización de datos marcada la solicitud llega al panel. Sin ella, se abre WhatsApp y nada más.
        </Punto>
        <Punto marca="3" titulo="Los correos">
          El equipo recibe los datos con el botón <Boton>Abrir en la bandeja</Boton>. La persona recibe una confirmación en su idioma, si dejó correo.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Lo que no llega">
        Quien no marca la autorización, o escribe directo por WhatsApp, no queda en Solicitudes. Si quieres llevar esa conversación aquí, pídele que use el cotizador del sitio.
      </Nota>
      <Detalle titulo="De dónde llegó: origen, página y chat">
        <Lista>
          <>
            <strong>Origen:</strong> la campaña que la trajo, si el enlace tenía etiquetas de campaña (por ejemplo, una publicación con el enlace marcado). Si no, el sitio desde el que llegó (Google, Instagram). Si no hay ninguno, <em>Directo</em>.
          </>
          <>
            <strong>Página:</strong> la página del sitio donde cotizó, por ejemplo la de una línea de servicio.
          </>
          <>
            <strong>Chat con IA:</strong> si antes habló con el chat del sitio en la misma visita, la ficha enlaza esa conversación.
          </>
          <>
            <strong>Idioma:</strong> el del sitio cuando cotizó. Responde en ese idioma.
          </>
        </Lista>
        <p>El origen se guarda en la primera página de la visita, así que dice de dónde vino la persona aunque haya navegado por varias páginas antes de cotizar.</p>
      </Detalle>
    </>
  );
}

/* 3. La lista ---------------------------------------------------------------- */

function Bandeja() {
  return (
    <>
      <Lead>La lista muestra las solicitudes de la más nueva a la más vieja. Con los filtros llegas en un toque a lo que toca atender.</Lead>
      <EscenaBandeja />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="bandeja" />} titulo="Por estado">
          Los botones de arriba filtran por estado y dicen cuántas hay en cada uno (de los últimos dos años).
        </Punto>
        <Punto marca={<Icono nombre="contenido" />} titulo="Por servicio">
          La lista desplegable deja solo una línea: formaciones, audiovisual, catering, diseño, IA o SG-SST.
        </Punto>
        <Punto marca={<Icono nombre="buscar" />} titulo="Buscar">
          Por nombre, empresa, correo o teléfono. Se combina con los filtros.
        </Punto>
        <Punto marca={<Icono nombre="descargar" />} titulo="Exportar CSV">
          Descarga todas las solicitudes para Excel. Queda registrado en Auditoría.
        </Punto>
      </Puntos>
      <Nota titulo="Un enlace con los filtros puestos">
        La dirección de la página guarda los filtros y la solicitud abierta. Copiarla y mandarla a un compañero le abre exactamente lo mismo.
      </Nota>
      <Detalle titulo="Columnas y páginas">
        <Tabla
          cabeza={['Columna', 'Qué muestra']}
          filas={[
            ['Quién', 'Nombre y organización. Dice Datos suprimidos si se borraron sus datos personales.'],
            ['Servicio', 'La línea que eligió en el cotizador. En el celular se oculta.'],
            ['Estado', 'Su punto en el embudo, con su color.'],
            ['Llegó', 'Hace cuánto. Al pasar el cursor, la fecha y la hora exactas.'],
          ]}
        />
        <p>Se ven 50 por página; abajo están los botones para pasar de página.</p>
      </Detalle>
    </>
  );
}

/* 4. La ficha ---------------------------------------------------------------- */

function Ficha() {
  return (
    <>
      <Lead>Al tocar una solicitud se abre su ficha al lado de la lista, con todo lo que hace falta para responder y para dejar constancia.</Lead>
      <EscenaFicha />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Responder en un toque">
          <Boton>WhatsApp</Boton> abre el chat con su número, <Boton>Correo</Boton> abre un correo nuevo y <Boton>Llamar</Boton> marca desde el celular.
        </Punto>
        <Punto marca="2" titulo="Gestión">
          Estado, valor estimado en pesos y notas internas. Se guarda con <Boton>Guardar cambios</Boton>.
        </Punto>
        <Punto marca="3" titulo="Historial">
          Cuándo llegó y cada cambio de estado, de notas o de valor, con la fecha y quién lo hizo.
        </Punto>
      </Puntos>
      <Detalle titulo="Las demás secciones">
        <Tabla
          cabeza={['Sección', 'Para qué sirve']}
          filas={[
            ['Datos', 'Organización, tipo, correo, teléfono, fecha del evento, personas, ciudad, origen, página e idioma. Si ya tiene organización, enlaza su ficha.'],
            ['Mensaje', 'Lo que escribió en el cotizador, tal cual.'],
            ['Novedades', 'Si está suscrita a las novedades: si confirmó, cuántas campañas abrió y qué le interesa. Ayuda a saber si es buen momento para escribirle.'],
            ['Proyecto', 'Solo en las ganadas: el botón Crear proyecto o el enlace al proyecto que ya existe.'],
            ['Autorización de datos', 'La versión y el texto exacto que aceptó, con la fecha. Si se revocó, también.'],
          ]}
        />
        <p>Las notas internas nunca las ve el cliente. Escribe lo que el siguiente compañero necesita saber: qué se habló, qué se prometió y qué sigue.</p>
      </Detalle>
    </>
  );
}

/* 5. Estados ----------------------------------------------------------------- */

function Embudo() {
  return (
    <>
      <Lead>El estado dice en qué va cada solicitud. Mantenerlo al día es lo que hace que Inicio, el aviso y Métricas digan la verdad.</Lead>
      <EscenaEmbudo />
      <Sub>Toca cada estado</Sub>
      <EstadosInteractivo />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Valor estimado">
          Lo que vale en pesos, solo números. Métricas suma el de las ganadas y pasa al proyecto al crearlo.
        </Punto>
        <Punto marca="2" titulo="Motivo de pérdida">
          Aparece al elegir Perdido. Una frase basta: precio, fecha, no respondió. Sirve para aprender.
        </Punto>
        <Punto marca="3" titulo="Volver atrás">
          Se puede cambiar a cualquier estado. El historial guarda cada cambio, así que nada se pierde.
        </Punto>
      </Puntos>
      <Nota titulo="No se borran">
        Una solicitud no se elimina: se marca Perdido. Solo se borran sus datos personales, si la persona lo pide (ver <a href={`${BASE}/datos-personales`}>Datos personales</a>).
      </Nota>
    </>
  );
}

/* 6. Seguimiento y cifras ---------------------------------------------------- */

function Seguimiento() {
  return (
    <>
      <Lead>Si una solicitud se queda en Nuevo, el panel avisa. Y con los estados al día, Métricas dice cuánto se gana y qué tan rápido se responde.</Lead>
      <EscenaAviso />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="correo" />} titulo="El aviso">
          <span class="punto-tiempo">A las 24 horas</span>
          Un correo al equipo con las solicitudes que siguen en Nuevo. Sale una sola vez por solicitud.
        </Punto>
        <Punto marca={<Icono nombre="inicio" />} titulo="En Inicio">
          <span class="punto-tiempo">Siempre a la vista</span>
          Sin respuesta, solicitudes de esta semana, las que están en curso y las últimas que llegaron.
        </Punto>
        <Punto marca={<Icono nombre="grafica" />} titulo="En Métricas">
          <span class="punto-tiempo">Por periodo</span>
          Embudo, tasa de cierre, tiempo de primera respuesta, valor ganado, servicios y de dónde llegan.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="El aviso sale cuando alguien usa el panel">
        El panel no corre tareas solo: revisa lo pendiente cada vez que alguien lo usa, como mucho cada 5 minutos. Si nadie lo abre en un fin de semana, el aviso sale con la primera persona que entre.
      </Nota>
      <Detalle titulo="Cómo se calcula cada cifra de Métricas">
        <Tabla
          cabeza={['Cifra', 'Cómo se calcula']}
          filas={[
            ['Solicitudes', 'Las que llegaron en el periodo elegido.'],
            ['Tasa de cierre', 'Ganadas sobre ganadas más perdidas. Las que siguen abiertas no cuentan.'],
            ['Primera respuesta', 'La mediana del tiempo entre que llega y el primer cambio desde Nuevo.'],
            ['Valor ganado', 'La suma del valor estimado de las ganadas. Sin valor anotado, no suma.'],
            ['De dónde llegan', 'Campaña, sitio de origen o Directo, de más a menos.'],
          ]}
        />
        <p>El plazo de 24 horas lo puede cambiar el equipo técnico si el equipo comercial prefiere otro.</p>
      </Detalle>
    </>
  );
}

/* 7. Proyecto ---------------------------------------------------------------- */

function Proyecto() {
  return (
    <>
      <Lead>Cuando una solicitud se gana, un botón la convierte en proyecto. No hay que volver a escribir la empresa, el contacto ni el valor.</Lead>
      <EscenaProyecto />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Marca Ganado y guarda">
          El bloque Proyecto aparece en la ficha cuando la solicitud ya está guardada como Ganado.
        </Punto>
        <Punto marca="2" titulo="Crear proyecto">
          Arma la organización (o usa la que tenga el mismo nombre), el contacto y el proyecto con las etapas de su línea.
        </Punto>
        <Punto marca="3" titulo="Sigue en Proyectos">
          El panel te lleva al proyecto. Desde entonces la ficha muestra <Boton>Abrir el proyecto</Boton>.
        </Punto>
      </Puntos>
      <Detalle titulo="Qué queda en el proyecto nuevo">
        <Lista>
          <>
            <strong>Nombre:</strong> la línea y la empresa, por ejemplo <em>Formaciones vivenciales para Empresa de ejemplo</em>. Se puede cambiar después.
          </>
          <>
            <strong>Estado:</strong> Planeado, con quien lo creó como responsable.
          </>
          <>
            <strong>Valor:</strong> el valor estimado de la solicitud, si quien lo crea puede ver los valores de los proyectos.
          </>
          <>
            <strong>Etapas:</strong> las de su línea. Formaciones: diagnóstico, diseño de la experiencia, logística, sesión, informe y cierre.
          </>
          <>
            <strong>Vínculo:</strong> la solicitud queda ligada a la organización y al proyecto, y la ficha los enlaza.
          </>
        </Lista>
        <p>Una solicitud tiene un solo proyecto. Si la organización ya existía con otro nombre, revísalo en Organizaciones para no duplicarla.</p>
      </Detalle>
    </>
  );
}

/* 8. Datos personales -------------------------------------------------------- */

function DatosPersonales() {
  return (
    <>
      <Lead>Cada solicitud guarda la autorización que aceptó la persona. Si pide que borren sus datos, se suprimen desde la ficha, de una vez y en todo el panel.</Lead>
      <EscenaSupresion />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="La autorización">
          La ficha muestra la versión y el texto exacto que aceptó, con la fecha. Es la prueba de que dio permiso.
        </Punto>
        <Punto marca="2" titulo="Suprimir">
          <Boton>Suprimir datos personales</Boton>, al final de la ficha. Pide confirmación y no se puede deshacer.
        </Punto>
        <Punto marca="3" titulo="Quién puede">
          Admin y el equipo técnico. Queda registrado en Auditoría, con quién lo hizo.
        </Punto>
      </Puntos>
      <Detalle titulo="Qué se borra y qué no">
        <Tabla
          cabeza={['Dónde', 'Qué pasa']}
          filas={[
            ['La solicitud', 'Se borran nombre, organización, correo, teléfono, ciudad, mensaje y notas. La autorización queda revocada.'],
            ['Novedades', 'Si la persona está suscrita con ese correo, su suscripción también se suprime.'],
            ['Chat con IA', 'La conversación ligada a la solicitud se borra.'],
            ['Organizaciones', 'Si quedó como contacto de una organización, se borran sus datos ahí también.'],
            ['Lo que se conserva', 'Servicio, estado y fechas, sin nada que identifique a nadie, para que las métricas no cambien.'],
          ]}
        />
        <p>La supresión es de la persona, no de un formulario: por eso alcanza todo lo que tenga su correo. Responde a quien lo pidió confirmando que se hizo.</p>
      </Detalle>
    </>
  );
}

/* 9. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['Alguien dice que cotizó y no aparece.', 'Búscala por correo o teléfono. Si no está, lo más probable es que no marcó la autorización de datos y solo se abrió WhatsApp. También pasa si envió más de 5 veces en una hora desde la misma conexión.'],
  ['No me llegó el correo de una solicitud nueva.', 'Revisa la carpeta de spam. La solicitud queda guardada aunque el correo falle: siempre está en la lista.'],
  ['No llegó el aviso de sin respuesta.', 'Sale una sola vez por solicitud y solo cuando alguien usa el panel. Si ya se cambió de Nuevo antes del plazo, no sale.'],
  ['Me equivoqué de estado.', 'Cámbialo y guarda de nuevo. El historial guarda los dos cambios.'],
  ['No veo el botón Crear proyecto.', 'Aparece solo cuando la solicitud está guardada como Ganado y tu rol puede editar proyectos.'],
  ['¿Puedo borrar una solicitud repetida o de prueba?', 'No se borran. Márcala Perdido con el motivo, por ejemplo "repetida". Si tiene datos de una persona real que pide borrarlos, suprímelos.'],
  ['¿Para qué anoto el valor estimado?', 'Métricas suma el valor de las ganadas y el proyecto lo hereda al crearlo.'],
];

const ERRORES: [string, string][] = [
  ['Nada con estos filtros', 'No hay solicitudes con ese estado, servicio o búsqueda. Toca Todas o borra la búsqueda.'],
  ['Todavía no hay solicitudes', 'Aún no ha llegado ninguna con la autorización marcada.'],
  ['No se pudo guardar. Revisa los datos.', 'El valor estimado lleva solo números, sin puntos ni signo de pesos.'],
  ['Datos suprimidos', 'Se borraron los datos personales de esa solicitud. Ya no se puede editar.'],
];

const GLOSARIO: [string, string][] = [
  ['Solicitud', 'Un envío del cotizador del sitio. En los correos se llama lead.'],
  ['Embudo', 'El camino de Nuevo a Ganado o Perdido.'],
  ['Primera respuesta', 'El primer cambio de estado desde Nuevo. Mide qué tan rápido se responde.'],
  ['Tasa de cierre', 'Ganadas sobre ganadas más perdidas.'],
  ['Valor estimado', 'Lo que vale la solicitud en pesos, según el equipo.'],
  ['Origen', 'La campaña o el sitio desde el que llegó la persona.'],
  ['Autorización de datos', 'El permiso que da la persona para que Antídoto use sus datos y la contacte.'],
  ['Suprimir', 'Borrar los datos personales de alguien, por su pedido.'],
  ['Novedades', 'Los correos de Antídoto a quienes se suscriben.'],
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

const LISTA = { href: '/admin/solicitudes', texto: 'Abrir Solicitudes' };

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién la usa', resumen: 'Qué preguntas responde, qué hace y qué no, y qué puede hacer cada rol.', icono: 'bandeja', Contenido: QueEs },
  { id: 'llegada', titulo: 'Cómo llega una solicitud', resumen: 'Del cotizador del sitio al panel, los correos y el origen.', icono: 'correo', Contenido: Llegada },
  { id: 'lista', titulo: 'La lista y los filtros', resumen: 'Filtrar por estado y servicio, buscar y exportar.', icono: 'buscar', pantalla: LISTA, Contenido: Bandeja },
  { id: 'ficha', titulo: 'La ficha', resumen: 'Responder, gestionar y ver la historia de una solicitud.', icono: 'cuenta', pantalla: LISTA, Contenido: Ficha },
  { id: 'embudo', titulo: 'Estados y gestión', resumen: 'Qué significa cada estado y cuándo usarlo.', icono: 'aprobacion', pantalla: { href: '/admin/solicitudes?estado=nuevo', texto: 'Ver las nuevas' }, Contenido: Embudo },
  { id: 'seguimiento', titulo: 'Seguimiento y cifras', resumen: 'El aviso de sin respuesta, Inicio y Métricas.', icono: 'grafica', pantalla: { href: '/admin/metricas', texto: 'Abrir Métricas' }, Contenido: Seguimiento },
  { id: 'proyecto', titulo: 'De ganada a proyecto', resumen: 'Crear el proyecto de una solicitud ganada con un botón.', icono: 'proyectos', pantalla: { href: '/admin/proyectos', texto: 'Abrir Proyectos', permiso: 'proyectos.ver' }, Contenido: Proyecto },
  { id: 'datos-personales', titulo: 'Datos personales', resumen: 'La autorización y cómo suprimir los datos de alguien.', icono: 'auditoria', Contenido: DatosPersonales },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
