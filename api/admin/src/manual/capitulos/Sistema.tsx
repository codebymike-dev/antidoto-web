// Capítulo del manual: Sistema, en lecciones cortas. Cada lección sigue una pantalla o una función
// real (src/rutas/sistema.ts, src/pendientes.ts y src/publicacion.ts en la API; vistas/Sistema.tsx
// en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaPendientes, EscenaPublicacion, EscenaServicios, ServiciosInteractivo } from '../escenas-sistema';
import type { Leccion } from '../indice';
import { Lead, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/sistema';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Sistema en un vistazo</h2>
        <p>Cómo está la API ahora mismo: qué servicios están configurados, si el trabajo pendiente está corriendo y cómo terminó la última publicación del sitio.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>9</b>
              <span>Servicios que se revisan</span>
            </li>
            <li style={v(1)}>
              <b>5 min</b>
              <span>Entre una revisión de pendientes y otra, como mucho</span>
            </li>
            <li style={v(2)}>
              <b>Sin secretos</b>
              <span>Solo dice si cada clave está, nunca su valor</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaServicios />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Por qué no llegan los correos del panel?', l: 'servicios' },
  { p: '¿Salió la campaña programada?', l: 'pendientes' },
  { p: '¿Ya se publicó el sitio?', l: 'publicacion' },
  { p: '¿Cuánto ha gastado hoy el chat?', l: 'datos' },
  { p: '¿Cuántas solicitudes y contactos tenemos guardados?', l: 'datos' },
];

function QueEs() {
  return (
    <>
      <Lead>Sistema es la pantalla para revisar que todo esté funcionando. Mírala antes de avisarle al equipo técnico: muchas veces ya dice qué falta.</Lead>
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
          ['Admin, Desarrollo y Solo lectura', 'Ver la pantalla. Nada se cambia desde aquí.'],
          ['Comercial, Producción y Contenido', 'No tienen esta pantalla.'],
        ]}
      />
      <p class="leccion-nota">Sistema está en el menú, en Administración. Arriba dice el entorno: producción es el panel de verdad; local es una copia de pruebas en el equipo de un desarrollador.</p>
    </>
  );
}

/* 2. Servicios ---------------------------------------------------------------- */

function Servicios() {
  return (
    <>
      <Lead>La tarjeta Servicios dice si cada pieza que usa la API está configurada. Si una dice Falta, algo del panel o del sitio no va a funcionar.</Lead>
      <EscenaServicios />
      <Sub>Qué deja de funcionar si falta cada uno</Sub>
      <ServiciosInteractivo />
      <Nota tipo="importante" titulo="Esto lo arregla el equipo técnico">
        Las claves se configuran en Vercel, no en el panel. Si ves Falta en algo que debería funcionar, avísale al equipo técnico con el nombre del servicio.
      </Nota>
    </>
  );
}

/* 3. Trabajo pendiente --------------------------------------------------------- */

function Pendientes() {
  return (
    <>
      <Lead>El panel no tiene tareas que corran solas a una hora fija. Lo pendiente corre cuando alguien del equipo usa el panel.</Lead>
      <EscenaPendientes />
      <Puntos columnas={3}>
        <Punto marca="5" titulo="Cada 5 minutos como mucho">
          Aunque varias personas usen el panel a la vez, la revisión corre una sola vez cada 5 minutos.
        </Punto>
        <Punto marca="!" tono="alerta" titulo="Si nadie entra">
          Lo pendiente espera. Una campaña programada para el domingo sale cuando alguien abra el panel.
        </Punto>
        <Punto marca={<Icono nombre="flecha" />} titulo="No hace esperar">
          Corre después de responderte, así que no hace más lenta ninguna pantalla.
        </Punto>
      </Puntos>
      <Sub>Cómo leer la última revisión</Sub>
      <p class="leccion-nota">La tarjeta Pendientes dice cuándo fue la última revisión y cuántas cosas hizo. Solo salen las que hicieron algo; si no hubo nada, dice nada pendiente.</p>
      <Tabla
        cabeza={['Palabra en la tarjeta', 'Qué cuenta']}
        filas={[
          ['programadas', 'Campañas programadas que empezaron a salir.'],
          ['abDecididas', 'Pruebas A/B que eligieron el asunto ganador.'],
          ['enviados y fallidos', 'Correos de campañas que salieron y que fallaron.'],
          ['invitaciones', 'Invitaciones a la lista de novedades enviadas.'],
          ['publicaciones', 'Publicaciones del sitio que se reintentaron.'],
          ['leadsAvisados', 'Solicitudes sin respuesta que se le avisaron al equipo.'],
          ['recordatorios', 'Recordatorios a quienes no han confirmado su suscripción.'],
          ['conversacionesBorradas', 'Conversaciones del chat que cumplieron 90 días.'],
        ]}
      />
      <p class="leccion-nota">Un -1 quiere decir que esa parte falló en esa revisión. Se vuelve a intentar en la siguiente; si se repite, avísale al equipo técnico.</p>
    </>
  );
}

/* 4. Publicación del sitio ------------------------------------------------------- */

function Publicacion() {
  return (
    <>
      <Lead>Cuando alguien publica el sitio desde Contenido, la tarjeta Última publicación del sitio dice a dónde, quién, cuándo y en qué va.</Lead>
      <EscenaPublicacion />
      <Tabla
        cabeza={['Estado', 'Qué quiere decir']}
        filas={[
          ['pendiente', 'El pedido llegó y está por enviarse a GitHub. Si se publica otra vez en 2 minutos, se usa el mismo pedido.'],
          ['disparada', 'GitHub empezó a construir el sitio. Ver en GitHub muestra si terminó bien.'],
          ['fallida', 'GitHub no recibió el pedido después de 3 intentos. Al lado sale el error.'],
          ['sin_configurar', 'Falta la configuración para publicar desde el panel.'],
        ]}
      />
      <Nota titulo="Disparada no es lo mismo que publicada">
        El panel sabe cuándo pidió la publicación, pero no cuándo terminó. El sitio suele salir unos minutos después; para confirmarlo, abre Ver en GitHub o mira el sitio.
      </Nota>
      <p class="leccion-nota">Vista previa es la copia de prueba del sitio y la puede publicar Contenido. Producción es el sitio de verdad y hoy solo la publica Desarrollo.</p>
    </>
  );
}

/* 5. Chat y datos guardados -------------------------------------------------------- */

function Datos() {
  return (
    <>
      <Lead>Abajo, Sistema muestra el gasto del chat de hoy y cuántas filas tiene cada tabla de la base de datos.</Lead>
      <Puntos columnas={2}>
        <Punto marca="$" titulo="Chat con IA hoy">
          Lo gastado hoy frente al tope diario. Si está apagado desde Ajustes, lo dice debajo.
        </Punto>
        <Punto marca={<Icono nombre="sistema" />} titulo="Datos guardados">
          Cuántas solicitudes, contactos, campañas, conversaciones, proyectos y demás hay hoy.
        </Punto>
      </Puntos>
      <Sub>Para qué sirven los conteos</Sub>
      <Tabla
        cabeza={['Tabla', 'Lo que conviene mirar']}
        filas={[
          ['Mensajes del chat', 'Crece rápido, pero se limpia sola a los 90 días.'],
          ['Envíos de campañas', 'Una fila por correo enviado: crece con cada campaña.'],
          ['Registros de auditoría', 'Cada cambio del panel. Crece siempre y no se borra.'],
          ['Accesos al portal', 'Cuántos contactos de clientes pueden entrar al portal.'],
        ]}
      />
      <p class="leccion-nota">Los conteos son de todo lo guardado, no de un periodo. Para ver tendencias, usa Métricas.</p>
    </>
  );
}

/* 6. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['No veo Sistema en el menú.', 'Lo ven Admin, Desarrollo y Solo lectura.'],
  ['La campaña programada no ha salido.', 'Sale en la primera revisión después de su hora, cuando alguien usa el panel. Abre cualquier pantalla y espera unos minutos.'],
  ['La última revisión fue hace horas.', 'Nadie ha usado el panel desde entonces. Es normal fuera del horario de trabajo.'],
  ['Publiqué y el sitio no cambió.', 'Mira el estado. Si dice disparada, espera unos minutos o abre Ver en GitHub. Si dice fallida, avísale al equipo técnico con el error.'],
  ['Un servicio dice Falta.', 'Avísale al equipo técnico con el nombre del servicio. Desde el panel no se arregla.'],
  ['Arriba dice Entorno: local.', 'Estás en una copia de pruebas, no en el panel de verdad.'],
];

const ERRORES: [string, string][] = [
  ['No se pudo cargar', 'Pulsa Reintentar. Si sigue, revisa tu conexión o avísale al equipo técnico.'],
  ['Todavía no se ha revisado', 'La revisión de pendientes no ha corrido nunca. Corre al usar el panel.'],
  ['Todavía no se ha publicado desde el panel', 'Nadie ha publicado el sitio desde Contenido todavía.'],
];

const GLOSARIO: [string, string][] = [
  ['API', 'La parte del sistema que guarda los datos y hace el trabajo detrás del panel y del sitio.'],
  ['Entorno', 'Dónde corre la API: producción (el de verdad) o local (pruebas).'],
  ['Pendientes', 'El trabajo que corre al usar el panel: campañas, avisos, recordatorios y limpiezas.'],
  ['Publicación', 'Volver a construir el sitio con el contenido nuevo del panel.'],
  ['GitHub', 'Donde vive el código del sitio y donde corre su construcción.'],
  ['Vercel', 'Donde están publicados el sitio y la API, y donde se guardan sus claves.'],
];

function Dudas() {
  return (
    <>
      <Lead>Respuestas rápidas, qué hacer con cada mensaje y las palabras del módulo. Si el problema sigue, escríbele al equipo técnico con una captura de Sistema y la hora en que pasó.</Lead>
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

const PANTALLA = { href: '/admin/sistema', texto: 'Abrir Sistema' } as const;

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Para qué sirve Sistema y quién la ve.', icono: 'sistema', Contenido: QueEs },
  { id: 'servicios', titulo: 'Los servicios', resumen: 'Qué dice Configurado o Falta y qué deja de funcionar.', icono: 'ajustes', pantalla: PANTALLA, Contenido: Servicios },
  { id: 'pendientes', titulo: 'El trabajo pendiente', resumen: 'Qué corre al usar el panel y cómo leer la última revisión.', icono: 'inicio', pantalla: PANTALLA, Contenido: Pendientes },
  { id: 'publicacion', titulo: 'La publicación del sitio', resumen: 'Los estados de una publicación y cómo confirmar que salió.', icono: 'publicar', pantalla: PANTALLA, Contenido: Publicacion },
  { id: 'datos', titulo: 'Chat y datos guardados', resumen: 'El gasto de hoy y cuántas filas tiene cada tabla.', icono: 'grafica', pantalla: PANTALLA, Contenido: Datos },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
