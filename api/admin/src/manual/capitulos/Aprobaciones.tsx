// Capítulo del manual: Aprobaciones, en lecciones cortas. Cada lección sigue una pantalla o una
// función real (src/aprobaciones.ts y src/rutas/aprobaciones.ts en la API, vistas/Aprobaciones.tsx
// en el panel y src/pages/form-jv.astro con src/data/aprobacion-sst.json en el sitio). Si cambia
// el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaFormulario, EscenaLista, EscenaPuntos, EscenaReenvio, EstadosPuntoInteractivo } from '../escenas-aprobaciones';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/aprobaciones';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Aprobaciones en un vistazo</h2>
        <p>Las respuestas de los clientes a los formularios de aprobación del sitio. Hoy hay uno: el checklist de IT de la plataforma de inspecciones SST.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>39</b>
              <span>Puntos en 10 secciones</span>
            </li>
            <li style={v(1)}>
              <b>3</b>
              <span>Estados: aprobado, con condiciones o rechazado</span>
            </li>
            <li style={v(2)}>
              <b>1 fila</b>
              <span>Por cada envío, también al corregir</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaFormulario />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Ya respondió el cliente el checklist?', l: 'lista' },
  { p: '¿Qué puntos rechazó y por qué?', l: 'leer' },
  { p: '¿Qué quiere decir aprobado con condiciones?', l: 'estados' },
  { p: '¿Por qué hay dos envíos de la misma persona?', l: 'reenvios' },
  { p: '¿Cómo le explico al cliente cómo responderlo?', l: 'formulario' },
];

function QueEs() {
  return (
    <>
      <Lead>Aprobaciones reúne lo que responde un cliente cuando revisa y aprueba, punto por punto, una propuesta técnica desde un formulario privado del sitio.</Lead>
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
          ['Admin y Desarrollo', 'Ver los envíos y borrar uno.'],
          ['Comercial, Producción y Solo lectura', 'Ver los envíos y sus respuestas.'],
          ['Contenido', 'No tiene esta pantalla.'],
        ]}
      />
      <p class="leccion-nota">Aprobaciones está en el menú, debajo de Organizaciones. La ve quien ve proyectos.</p>
    </>
  );
}

/* 2. Cómo lo responde el cliente ----------------------------------------------- */

function Formulario() {
  return (
    <>
      <Lead>El cliente responde desde una página privada del sitio, /form-jv/. No necesita cuenta: la abre con el NIT de su empresa.</Lead>
      <EscenaFormulario />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Abrirlo">
          Con el NIT de la empresa o el de Antídoto, sin puntos ni dígito de verificación.
        </Punto>
        <Punto marca="2" titulo="Llenarlo">
          Sus datos (nombre, cargo, correo y fecha), los 39 puntos y unas observaciones generales al final.
        </Punto>
        <Punto marca="3" titulo="Enviarlo">
          <Boton>Enviar aprobación</Boton> lo manda al panel. Un aviso en pantalla confirma que llegó.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="El NIT no es una contraseña">
        Es un candado ligero para que la página no la abra cualquiera. La API vuelve a comprobar el NIT al recibir el envío. Comparte el enlace solo con las personas del cliente que deben responder.
      </Nota>
      <Detalle titulo="Lo que tiene el cliente en la página">
        <Lista>
          <>Una barra de progreso con cuántos puntos lleva y cuántos van aprobados, con condiciones y rechazados.</>
          <>Sus respuestas se guardan en su navegador mientras llena, así puede cerrar y seguir después en el mismo equipo.</>
          <>Puede imprimir o guardar un PDF, enviar un resumen por correo, descargarlo o copiarlo. Conviene que guarde el PDF para su archivo.</>
          <>Borrar respuestas de este navegador limpia lo que llenó en ese equipo. No toca lo que ya envió.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 3. Los tres estados de un punto ------------------------------------------------ */

function Estados() {
  return (
    <>
      <Lead>Cada punto se marca como aprobado, aprobado con condiciones o rechazado. Las condiciones y los rechazos siempre traen su motivo.</Lead>
      <EscenaPuntos />
      <Sub>Qué quiere decir cada estado</Sub>
      <EstadosPuntoInteractivo />
      <Puntos columnas={2}>
        <Punto marca="!" tono="alerta" titulo="Todos los puntos">
          El formulario no se envía si falta un punto, el nombre, el cargo o la fecha.
        </Punto>
        <Punto marca="?" titulo="Motivo obligatorio">
          Sin el motivo de una condición o un rechazo, el envío no pasa.
        </Punto>
      </Puntos>
    </>
  );
}

/* 4. La lista ---------------------------------------------------------------- */

function ListaAprobaciones() {
  return (
    <>
      <Lead>La lista muestra los envíos del más reciente al más antiguo, con un resultado general que sigue al peor punto.</Lead>
      <EscenaLista />
      <Puntos columnas={3}>
        <Punto marca="!" tono="peligro" titulo="Con rechazos">
          Al menos un punto rechazado.
        </Punto>
        <Punto marca="?" tono="alerta" titulo="Con condiciones">
          Ningún rechazo y al menos una condición.
        </Punto>
        <Punto marca={<Icono nombre="aprobacion" />} tono="exito" titulo="Todo aprobado">
          Los 39 puntos aprobados sin condiciones.
        </Punto>
      </Puntos>
      <Nota titulo="El equipo recibe un correo">
        Cada envío manda un correo al equipo con quién respondió, el NIT, los conteos y el botón Ver las respuestas en el panel. Si la persona dejó su correo, responder ese correo le escribe a ella.
      </Nota>
    </>
  );
}

/* 5. Leer las respuestas -------------------------------------------------------- */

function Leer() {
  return (
    <>
      <Lead>Al tocar un envío se abren sus respuestas a un lado, en el mismo orden del formulario.</Lead>
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Arriba">
          El resultado general y los conteos de aprobados, con condiciones y rechazados.
        </Punto>
        <Punto marca="2" titulo="Datos">
          Responsable, cargo, correo, NIT, la fecha que puso en el formulario y cuándo se envió.
        </Punto>
        <Punto marca="3" titulo="Las secciones">
          Cada punto con su número, su texto y su estado. Debajo, el motivo si lo hay.
        </Punto>
      </Puntos>
      <Sub>Las 10 secciones del checklist</Sub>
      <Tabla
        cabeza={['Sección', 'Puntos']}
        filas={[
          ['1. Plataforma', '3'],
          ['2. Servicios a aprobar', '9'],
          ['3. Identidad y acceso', '4'],
          ['4. Datos y privacidad', '4'],
          ['5. Inteligencia artificial', '5'],
          ['6. Red y seguridad', '4'],
          ['7. Alertas y notificaciones', '2'],
          ['8. Operación y continuidad', '4'],
          ['9. Costos', '2'],
          ['10. Legal', '2'],
        ]}
      />
      <p class="leccion-nota">Al final van las observaciones generales del cliente, si escribió alguna. Para encontrar los puntos con problemas, busca las insignias naranjas y rojas.</p>
    </>
  );
}

/* 6. Correcciones y envíos nuevos -------------------------------------------------- */

function Reenvios() {
  return (
    <>
      <Lead>Si el cliente cambia una respuesta y vuelve a enviar, entra una fila nueva. La anterior no se borra.</Lead>
      <EscenaReenvio />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="La de arriba manda">
          El envío más reciente de esa persona es su respuesta vigente.
        </Punto>
        <Punto marca="2" titulo="Las de abajo son historia">
          Sirven para ver qué cambió entre un envío y otro.
        </Punto>
        <Punto marca="3" titulo="Varias personas">
          Si responden dos personas del cliente, cada una deja sus propios envíos.
        </Punto>
      </Puntos>
      <Detalle titulo="Borrar un envío">
        <p>
          Admin y Desarrollo tienen <Boton>Borrar respuesta</Boton> al final del detalle, por ejemplo para quitar un envío de prueba o cuando alguien pide que se borren sus datos. Se borra ese envío con todas sus respuestas, no se puede deshacer y queda en la auditoría.
        </p>
      </Detalle>
    </>
  );
}

/* 7. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['No veo Aprobaciones en el menú.', 'La ve quien ve proyectos. El rol Contenido no la tiene.'],
  ['El cliente dice que lo envió, pero no aparece.', 'Pídele que mire el aviso bajo los botones. Si dice que no se pudo enviar, puede volver a intentar o mandar el PDF por correo.'],
  ['El cliente no ve el botón Enviar aprobación.', 'Ese botón solo sale cuando el sitio está conectado a la API. Mientras tanto, puede enviar el PDF o el resumen por correo.'],
  ['El cliente dice que el NIT no coincide.', 'Va sin puntos, sin espacios y sin el dígito de verificación (lo que va después del guion).'],
  ['Hay dos envíos casi iguales.', 'El cliente corrigió algo y volvió a enviar. El de arriba es el vigente.'],
  ['El cliente perdió lo que llevaba.', 'Las respuestas se guardan en el navegador donde las llenó. En otro equipo o navegador empieza de cero.'],
];

const ERRORES: [string, string][] = [
  ['No se pudo cargar', 'Pulsa Reintentar. Si sigue, revisa tu conexión o avísale al equipo técnico.'],
  ['Todavía no hay respuestas', 'El cliente no ha enviado el formulario desde el sitio.'],
  ['No se pudo comprobar el NIT (lo ve el cliente)', 'Debe recargar la página, ingresar de nuevo el NIT y volver a enviar.'],
  ['No hubo conexión con el servidor (lo ve el cliente)', 'Que intente de nuevo o envíe el PDF por correo.'],
];

const GLOSARIO: [string, string][] = [
  ['Checklist', 'La lista de 39 puntos que el cliente revisa uno por uno.'],
  ['Envío', 'Cada vez que el cliente pulsa Enviar aprobación. Cada uno es una fila.'],
  ['Con condiciones', 'Aprobado, siempre que se cumpla lo que el cliente escribió.'],
  ['Resultado general', 'El peor estado entre todos los puntos del envío.'],
  ['NIT', 'El número de la empresa, sin puntos ni dígito de verificación, que abre el formulario.'],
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

const PANTALLA = { href: '/admin/aprobaciones', texto: 'Abrir Aprobaciones' } as const;

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Para qué sirve Aprobaciones y qué puede cada rol.', icono: 'aprobacion', Contenido: QueEs },
  { id: 'formulario', titulo: 'Cómo lo responde el cliente', resumen: 'El formulario del sitio: abrirlo con el NIT, llenarlo y enviarlo.', icono: 'contenido', Contenido: Formulario },
  { id: 'estados', titulo: 'Los tres estados de un punto', resumen: 'Aprobado, con condiciones o rechazado, y el motivo.', icono: 'aprobacion', Contenido: Estados },
  { id: 'lista', titulo: 'La lista y el resultado general', resumen: 'Cómo se lee cada envío y el correo al equipo.', icono: 'bandeja', pantalla: PANTALLA, Contenido: ListaAprobaciones },
  { id: 'leer', titulo: 'Leer las respuestas', resumen: 'Los datos, las 10 secciones y los motivos.', icono: 'proyectos', pantalla: PANTALLA, Contenido: Leer },
  { id: 'reenvios', titulo: 'Correcciones y envíos nuevos', resumen: 'Por qué un cliente puede tener varios envíos y cómo borrar uno.', icono: 'flecha', pantalla: PANTALLA, Contenido: Reenvios },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
