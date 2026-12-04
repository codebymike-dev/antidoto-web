// Capítulo del manual: Misiones, en lecciones cortas. Cada lección sigue una pantalla o una función
// real (src/misiones.ts y src/rutas/misiones.ts en la API; vistas/Misiones.tsx,
// MisionesOrganizacion.tsx y misiones.ts en el panel; los estados y el avance salen de la
// plataforma de misiones, ../antidoto). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaConexion, EscenaEnlazar, EscenaEntrar, EscenaResumen, EstadosActividadInteractivo } from '../escenas-misiones';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/misiones';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Misiones en un vistazo</h2>
        <p>Las actividades que juegan los equipos de cada empresa viven en otra plataforma. El panel muestra su resumen y es la puerta para entrar a ella.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>Resumen</b>
              <span>Actividades, participantes y empresas, leídos al momento</span>
            </li>
            <li style={v(1)}>
              <b>1 minuto</b>
              <span>Lo que dura el pase para entrar sin otra contraseña</span>
            </li>
            <li style={v(2)}>
              <b>1 a 1</b>
              <span>Cada organización con su empresa de misiones</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaResumen />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Qué actividades están abiertas hoy?', l: 'resumen' },
  { p: '¿Cuánto llevan los equipos de una empresa?', l: 'resumen' },
  { p: '¿Por qué una actividad no deja jugar?', l: 'estados' },
  { p: '¿Cómo entro a la plataforma para crear un código?', l: 'entrar' },
  { p: '¿Cómo veo las misiones de un cliente en su ficha?', l: 'organizacion' },
  { p: '¿Por qué dice que la plataforma no respondió?', l: 'conexion' },
];

function QueEs() {
  return (
    <>
      <Lead>La plataforma de misiones es donde los participantes juegan con el código de su actividad. El panel no la reemplaza: muestra lo que pasa allá y te lleva a ella con un clic.</Lead>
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
      <Sub>Qué se hace en cada lado</Sub>
      <Tabla
        cabeza={['En el panel', 'En la plataforma de misiones']}
        filas={[
          ['Ver el resumen: actividades, participantes, avance y empresas.', 'Crear y asignar actividades, sus códigos y fechas.'],
          ['Ver las misiones de cada cliente en la ficha de su organización.', 'Pausar o reanudar una actividad.'],
          ['Enlazar una organización con su empresa, o crearla.', 'Los juegos en vivo, sus preguntas y reportes.'],
          ['Entrar a la plataforma sin otra contraseña.', 'Los usuarios de cada empresa y los textos legales.'],
        ]}
      />
      <Sub>Quién la usa</Sub>
      <Tabla
        cabeza={['Rol', 'Qué puede']}
        filas={[
          ['Admin y Desarrollo', 'Ver el resumen, entrar a la plataforma y enlazar organizaciones con su empresa.'],
          ['Comercial, Producción y Solo lectura', 'Ver el resumen y las misiones de cada organización.'],
          ['Contenido', 'No tiene esta pantalla.'],
        ]}
      />
      <p class="leccion-nota">Misiones está en el menú, en Actividades. El panel no guarda copia de sus datos: los pide a la plataforma cada vez.</p>
    </>
  );
}

/* 2. Entrar a la plataforma --------------------------------------------------- */

function Entrar() {
  return (
    <>
      <Lead>Admin entra a la plataforma de misiones desde el panel, sin otra contraseña. El panel le da un pase que sirve una sola vez.</Lead>
      <EscenaEntrar />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="externo" />} titulo="Abrir la plataforma">
          El botón de arriba en Misiones. Se abre en otra pestaña, en la portada de la administración.
        </Punto>
        <Punto marca="1" titulo="Un minuto, una vez">
          El pase vence en un minuto y no sirve dos veces. Si se copia el enlace, ya no abre.
        </Punto>
        <Punto marca={<Icono nombre="auditoria" />} titulo="Queda registrado">
          Cada entrada queda en la auditoría del panel con quién entró.
        </Punto>
      </Puntos>
      <Sub>Ir directo a una sección</Sub>
      <Tabla
        cabeza={['Atajo', 'Para qué']}
        filas={[
          ['Empresas', 'Asignar actividades, códigos y usuarios de cada empresa.'],
          ['Biblioteca', 'Las actividades disponibles y sus textos.'],
          ['Juegos en vivo', 'Preguntas, partidas y sus reportes.'],
          ['Ajustes', 'Textos legales y auditoría de la plataforma.'],
        ]}
      />
      <Nota titulo="También desde las listas">
        En Misiones, tocar una actividad de En marcha o <Boton>Abrir</Boton> en una empresa abre esa empresa en la plataforma.
      </Nota>
    </>
  );
}

/* 3. El resumen -------------------------------------------------------------- */

function Resumen() {
  return (
    <>
      <Lead>La pantalla Misiones dice cuántas actividades están abiertas, cuánta gente juega y cuánto llevan.</Lead>
      <EscenaResumen />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="misiones" />} titulo="Actividades activas">
          Las abiertas hoy. La nota dice cuántas están en pausa y cuántas vencidas.
        </Punto>
        <Punto marca={<Icono nombre="personas" />} titulo="Participantes">
          Los inscritos en las actividades sin archivar.
        </Punto>
        <Punto marca="%" tono="exito" titulo="Terminan">
          Cuántos de esos participantes completaron su actividad.
        </Punto>
        <Punto marca={<Icono nombre="organizaciones" />} titulo="Empresas">
          Las empresas con acceso a la plataforma.
        </Punto>
      </Puntos>
      <Detalle titulo="Las tarjetas de abajo">
        <Tabla
          cabeza={['Tarjeta', 'Qué muestra']}
          filas={[
            ['En marcha', 'Las actividades activas, con más participantes primero: empresa, código, fecha de vencimiento si tiene, participantes y avance promedio.'],
            ['Participantes nuevos por semana', 'Cuántas personas empezaron a jugar cada semana, en las últimas 12.'],
            ['Empresas en la plataforma', 'Cada empresa sin archivar con sus actividades y participantes, y la organización del panel con que está enlazada.'],
          ]}
        />
        <p>El avance es el promedio de lo que lleva cada participante de la actividad. Inicio y Métricas muestran una versión corta de este resumen.</p>
      </Detalle>
    </>
  );
}

/* 4. Estados de una actividad -------------------------------------------------- */

function Estados() {
  return (
    <>
      <Lead>Cada actividad está activa, en pausa o vencida. El estado decide si los participantes pueden seguir jugando.</Lead>
      <EstadosActividadInteractivo />
      <Puntos columnas={2}>
        <Punto marca={<Icono nombre="externo" />} titulo="Se cambia allá">
          Pausar, reanudar o cambiar la fecha de vencimiento se hace en la plataforma, en Empresas.
        </Punto>
        <Punto marca="!" tono="alerta" titulo="Se ve al jugar">
          El aviso de pausa o de vencimiento sale cuando la persona abre la siguiente pregunta, antes de responder.
        </Punto>
      </Puntos>
      <p class="leccion-nota">En la ficha de una organización, cada actividad lleva su estado: Activa en verde, En pausa en naranja y Vencida en gris.</p>
    </>
  );
}

/* 5. Misiones de una organización --------------------------------------------------- */

function Organizacion() {
  return (
    <>
      <Lead>Cada organización del panel puede enlazarse con su empresa en la plataforma. Así su ficha muestra sus actividades sin escribir la empresa dos veces.</Lead>
      <EscenaEnlazar />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Enlazar">
          Si la empresa ya existe, se elige de la lista. Si hay una con el mismo nombre, viene elegida.
        </Punto>
        <Punto marca="2" titulo="Crear">
          Si no existe, <Boton>Crear la empresa</Boton> la crea en la plataforma con el nombre de la organización.
        </Punto>
        <Punto marca="3" titulo="Quitar el enlace">
          La empresa y sus resultados siguen en la plataforma. Solo dejan de verse en la ficha.
        </Punto>
      </Puntos>
      <Detalle titulo="Reglas del enlace">
        <Lista>
          <>Una empresa de misiones va con una sola organización. Si ya está enlazada con otra, el panel dice con cuál.</>
          <>Enlazar, crear y quitar el enlace lo hacen Admin y Desarrollo. Los demás roles con proyectos ven la tarjeta.</>
          <>Para crear la empresa, el nombre de la organización debe tener entre 2 y 80 caracteres.</>
          <>Si alguien borra la empresa en la plataforma, la ficha avisa que ya no existe y se puede enlazar otra.</>
          <>Enlazar y quitar el enlace quedan en la auditoría.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 6. Conexión ---------------------------------------------------------------- */

function Conexion() {
  return (
    <>
      <Lead>La plataforma de misiones es otro sistema. Si no responde, solo falla lo de misiones: el resto del panel sigue igual.</Lead>
      <EscenaConexion />
      <Tabla
        cabeza={['Qué ves', 'Qué pasa', 'Qué hacer']}
        filas={[
          ['La plataforma de misiones no está conectada', 'Falta la configuración técnica que une el panel con la plataforma.', 'Avísale al equipo técnico.'],
          ['La plataforma de misiones no respondió', 'La plataforma está caída o lenta en este momento.', 'Intentar de nuevo en un momento. Si sigue, avísale al equipo técnico.'],
          ['En Inicio no sale el bloque de misiones', 'La plataforma no respondió. Inicio no lo avisa para no estorbar.', 'Entra a Misiones: ahí sí sale el aviso.'],
        ]}
      />
      <Nota tipo="importante" titulo="Los participantes no dependen del panel">
        Si el panel falla, la plataforma de misiones sigue funcionando para quienes juegan. Y al revés: si misiones falla, el panel sigue funcionando.
      </Nota>
    </>
  );
}

/* 7. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['No veo el botón Abrir la plataforma.', 'Solo lo tienen Admin y Desarrollo. Los demás ven el resumen.'],
  ['El enlace a la plataforma ya no abre.', 'El pase dura un minuto y sirve una vez. Vuelve a pulsar Abrir la plataforma.'],
  ['El navegador bloqueó la pestaña.', 'Permite las ventanas de este sitio. Si no se abre, el panel te lleva en la misma pestaña.'],
  ['Una actividad no sale en En marcha.', 'Está en pausa o vencida. Su estado se ve en la ficha de la organización.'],
  ['Un participante dice que no puede seguir.', 'Revisa si la actividad está en pausa o vencida, o si ya la terminó.'],
  ['La organización dice Sin organización en Empresas.', 'Esa empresa no está enlazada con ninguna organización del panel. Enlázala desde la ficha de la organización.'],
];

const ERRORES: [string, string][] = [
  ['La plataforma de misiones no respondió', 'Intenta de nuevo en un momento. Si sigue, avísale al equipo técnico.'],
  ['La plataforma de misiones no está conectada', 'Falta configuración técnica. Avísale al equipo técnico.'],
  ['Esa empresa ya está enlazada con otra organización', 'Una empresa va con una sola organización. Quita el enlace en la otra o elige otra empresa.'],
  ['Esa empresa ya no existe', 'La borraron en la plataforma. Elige otra o créala de nuevo.'],
];

const GLOSARIO: [string, string][] = [
  ['Plataforma de misiones', 'El sistema aparte donde los participantes juegan y donde se administran las actividades.'],
  ['Actividad', 'Un juego asignado a una empresa, con su código y su fecha de vencimiento.'],
  ['Código', 'Lo que escribe el participante para entrar a su actividad.'],
  ['Avance', 'El promedio de lo que lleva cada participante de una actividad.'],
  ['Pase', 'El enlace de un minuto y de un solo uso para entrar a la plataforma desde el panel.'],
  ['Enlace', 'La unión entre una organización del panel y su empresa en la plataforma.'],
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

const PANTALLA = { href: '/admin/misiones', texto: 'Abrir Misiones' } as const;

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Qué se hace en el panel, qué en la plataforma y qué puede cada rol.', icono: 'misiones', Contenido: QueEs },
  { id: 'entrar', titulo: 'Entrar a la plataforma', resumen: 'El pase de un minuto, los atajos y la auditoría.', icono: 'externo', pantalla: { ...PANTALLA, permiso: 'misiones.gestionar' }, Contenido: Entrar },
  { id: 'resumen', titulo: 'El resumen', resumen: 'Qué cuenta cada cifra y cada tarjeta.', icono: 'grafica', pantalla: PANTALLA, Contenido: Resumen },
  { id: 'estados', titulo: 'Estados de una actividad', resumen: 'Activa, en pausa o vencida, y qué ven los participantes.', icono: 'misiones', pantalla: PANTALLA, Contenido: Estados },
  { id: 'organizacion', titulo: 'Misiones de una organización', resumen: 'Enlazar o crear su empresa y qué muestra su ficha.', icono: 'organizaciones', pantalla: { href: '/admin/organizaciones', texto: 'Abrir Organizaciones', permiso: 'proyectos.ver' }, Contenido: Organizacion },
  { id: 'conexion', titulo: 'Si la plataforma no responde', resumen: 'Qué falla, qué sigue funcionando y qué hacer.', icono: 'sistema', pantalla: PANTALLA, Contenido: Conexion },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
