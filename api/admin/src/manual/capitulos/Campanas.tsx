// Capítulo del manual: Campañas y Contactos, en lecciones cortas. Cada lección sigue una pantalla o
// una función real (src/marketing/ y src/rutas/marketing.ts en la API; vistas/Campanas.tsx,
// Campana.tsx, Automatico.tsx y Contactos.tsx en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Insignia } from '../../ui/base';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaAB, EscenaAudiencia, EscenaConfirmacion, EscenaImportar, EscenaLotes, EstadosContactoInteractivo } from '../escenas-campanas';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/campanas';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;
const si = (x: string) => <Insignia tono={x === 'Sí' ? 'exito' : 'apagado'}>{x}</Insignia>;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Campañas en un vistazo</h2>
        <p>La lista de novedades de Antídoto: quién se suscribió, los correos que se le mandan y qué pasó con cada uno.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>2 pasos</b>
              <span>Para quedar suscrito</span>
            </li>
            <li style={v(1)}>
              <b>100</b>
              <span>Correos por lote</span>
            </li>
            <li style={v(2)}>
              <b>1 clic</b>
              <span>Para darse de baja</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaConfirmacion />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Quién está en la lista y quién recibe?', l: 'contactos' },
  { p: '¿Cómo sumo a un cliente a la lista?', l: 'sumar' },
  { p: '¿Cómo escribo una campaña?', l: 'escribir' },
  { p: '¿Cómo la pruebo y la envío?', l: 'enviar' },
  { p: '¿Cómo sé si funcionó?', l: 'resultados' },
  { p: '¿Qué pasa cuando alguien se da de baja?', l: 'bajas' },
];

const ROLES: string[][] = [
  ['Admin', 'Sí', 'Sí', 'Sí', 'Sí'],
  ['Comercial', 'Sí', 'Sí', 'Sí', 'No'],
  ['Contenido', 'Sí', 'Sí', 'No', 'No'],
  ['Solo lectura', 'Sí', 'No', 'No', 'No'],
  ['Producción', 'No', 'No', 'No', 'No'],
];

function QueEs() {
  return (
    <>
      <Lead>Campañas es el correo de novedades: se escribe una vez y sale a los contactos que confirmaron. Contactos es la lista de esas personas.</Lead>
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
        <Punto marca="Sí" tono="exito" titulo="Escribe y envía">
          Campañas por idioma e intereses, con prueba en tu correo, envío programado y prueba de dos asuntos.
        </Punto>
        <Punto marca="Sí" tono="exito" titulo="Mide">
          Entregas, aperturas, clics, bajas, rebotes y quejas de cada campaña.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No suscribe a nadie">
          Ni invitar ni importar suscriben: la persona tiene que confirmar desde su correo.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No es para clientes uno a uno">
          Para escribirle a una persona sobre su cotización o su proyecto, usa Solicitudes o Proyectos.
        </Punto>
      </Puntos>
      <Sub>Quién puede hacer qué</Sub>
      <Tabla cabeza={['Rol', 'Ver', 'Preparar campañas y contactos', 'Enviar o programar', 'Suprimir datos']} filas={ROLES.map(([r, ...xs]) => [r, ...xs.map(si)])} />
      <p class="leccion-nota">Dev (el equipo técnico) puede todo. Preparar incluye escribir, probar, invitar, importar y exportar contactos.</p>
    </>
  );
}

/* 2. Contactos --------------------------------------------------------------- */

function Contactos() {
  return (
    <>
      <Lead>Cada persona de la lista tiene un estado. Solo los contactos activos reciben campañas. Toca cada estado.</Lead>
      <EstadosContactoInteractivo />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="buscar" />} titulo="Filtros y búsqueda">
          Arriba, un filtro por estado con cuántos hay, y el buscador por correo, nombre u organización.
        </Punto>
        <Punto marca={<Icono nombre="personas" />} titulo="La ficha">
          Al abrir un contacto: por dónde llegó, sus intereses, cuándo confirmó y las últimas campañas que recibió, si las abrió y si hizo clic.
        </Punto>
        <Punto marca={<Icono nombre="aprobacion" />} titulo="La autorización">
          El texto exacto que aceptó, su versión y cuándo lo confirmó o lo revocó.
        </Punto>
      </Puntos>
      <Detalle titulo="Por dónde llegan los contactos">
        <Tabla
          cabeza={['Llegó por', 'Qué es']}
          filas={[
            ['Pie del sitio', 'El formulario al final de cada página.'],
            ['Sección de la home', 'La sección de novedades de la portada, con intereses por servicio.'],
            ['Página de novedades', 'El archivo de campañas públicas del sitio.'],
            ['Cotizador', 'La segunda casilla al pedir una cotización. La ficha enlaza a su solicitud.'],
            ['Invitación del equipo', 'Alguien la invitó desde Contactos.'],
            ['Importación', 'Llegó en un CSV importado.'],
          ]}
        />
      </Detalle>
    </>
  );
}

/* 3. Sumar contactos --------------------------------------------------------- */

function Sumar() {
  return (
    <>
      <Lead>Desde el panel se puede invitar a una persona o importar varias desde un CSV. En los dos casos, cada una recibe un correo y solo queda en la lista si confirma.</Lead>
      <EscenaImportar />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Invitar a alguien">
          Correo, nombre e idioma. Le llega la invitación al instante y aparece como Sin confirmar.
        </Punto>
        <Punto marca="2" titulo="Importar CSV">
          Revisa cuántas filas tienen correo antes de importar. Las invitaciones salen por lotes en los minutos siguientes.
        </Punto>
        <Punto marca="3" titulo="Exportar CSV">
          Descarga la lista completa con sus estados. Queda en la auditoría.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Importa solo a quien ya conoce a Antídoto">
        Clientes, asistentes a una actividad o aliados. Nunca una base comprada o ajena: además de no estar autorizada, daña la reputación del correo de Antídoto y las campañas empiezan a llegar a spam.
      </Nota>
      <Detalle titulo="El archivo CSV">
        <Tabla
          cabeza={['Columna', 'Qué lleva']}
          filas={[
            ['email (o correo)', 'Obligatoria. Sin correo válido, la fila se descarta.'],
            ['nombre', 'Opcional. Sirve para el saludo con {{nombre}}.'],
            ['empresa', 'Opcional. La organización.'],
            ['idioma', 'es, en o pt. Si falta, español. Decide qué campañas recibe.'],
            ['intereses', 'Opcional. Servicios separados por |, por ejemplo formaciones|audiovisual.'],
          ]}
        />
        <p>El separador puede ser coma o punto y coma. Quien ya está en la lista no se toca, incluido quien se dio de baja: a esa persona no se la puede volver a invitar, solo puede suscribirse otra vez por su cuenta desde el sitio.</p>
      </Detalle>
    </>
  );
}

/* 4. Escribir una campaña ---------------------------------------------------- */

function Escribir() {
  return (
    <>
      <Lead>Una campaña tiene asunto, idioma, a quién va y el mensaje. Se guarda como borrador y el lateral dice a cuántos contactos le llegará.</Lead>
      <EscenaAudiencia />
      <Puntos columnas={4}>
        <Punto marca="1" titulo="Asunto y vista previa">
          El asunto y una frase opcional que se ve a su lado en la bandeja de entrada.
        </Punto>
        <Punto marca="2" titulo="Idioma">
          La campaña sale solo a los contactos de ese idioma. Para los tres idiomas, son tres campañas.
        </Punto>
        <Punto marca="3" titulo="Intereses">
          Vacío es para todos. Si marcas servicios, solo a quien eligió alguno de ellos.
        </Punto>
        <Punto marca="4" titulo="Mensaje">
          Texto con formato sencillo. La vista previa del lateral muestra el correo como llegará.
        </Punto>
      </Puntos>
      <Detalle titulo="Cómo dar formato al mensaje">
        <Tabla
          cabeza={['Escribe', 'Para']}
          filas={[
            ['# Título y ## Subtítulo', 'Títulos.'],
            ['**negrita**, *cursiva*', 'Resaltar.'],
            ['[texto](https://enlace)', 'Un enlace.'],
            ['- elemento', 'Una lista.'],
            ['[[Texto del botón|https://enlace]]', 'Un botón.'],
            ['![Descripción](https://imagen.jpg)', 'Una imagen.'],
            ['{{nombre}}', 'El nombre de cada persona, si lo tiene.'],
          ]}
        />
        <p>Deja una línea en blanco entre bloques. El enlace de baja, el de preferencias y los datos de Antídoto van solos al final del correo.</p>
      </Detalle>
      <Nota titulo="Plantillas y duplicar">
        <Boton>Guardar como plantilla</Boton> guarda el asunto y el mensaje para empezar otra campaña desde ahí. <Boton>Duplicar</Boton> crea una copia en borrador de cualquier campaña, incluso de una ya enviada.
      </Nota>
      <p class="leccion-nota">La casilla Publicar en el archivo de novedades del sitio deja la campaña en la página pública de novedades cuando sale.</p>
    </>
  );
}

/* 5. Probar y enviar --------------------------------------------------------- */

function Enviar() {
  return (
    <>
      <Lead>Antes de enviar, mándate una prueba. Después, envía ahora o programa la hora. Una campaña enviada no se puede deshacer.</Lead>
      <EscenaLotes />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Enviarme una prueba">
          Llega solo a tu correo, marcada como prueba. Con dos asuntos, te llegan los dos.
        </Punto>
        <Punto marca="2" titulo="Enviar ahora">
          Pide confirmación con el número de contactos. Sale por lotes de 100 y la pantalla se actualiza sola.
        </Punto>
        <Punto marca="3" titulo="Programar">
          Elige día y hora. Para cambiarla después, primero <Boton>Quitar programación</Boton>: vuelve a borrador.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Una programada sale cuando alguien usa el panel">
        El panel no tiene un reloj propio: la campaña sale la primera vez que alguien del equipo usa el panel después de la hora elegida. Si es importante que salga a tiempo, entra al panel a esa hora.
      </Nota>
      <Detalle titulo="Los estados de una campaña">
        <Tabla
          cabeza={['Estado', 'Qué significa']}
          filas={[
            [<Insignia tono="apagado">Borrador</Insignia>, 'Se puede editar, probar y borrar.'],
            [<Insignia tono="info">Programada</Insignia>, 'Tiene hora de salida. El número de contactos se cuenta de nuevo al salir.'],
            [<Insignia tono="alerta">Enviando</Insignia>, 'Está saliendo por lotes. Detener envío frena lo que falta; lo que ya salió no se recupera.'],
            [<Insignia tono="exito">Enviada</Insignia>, 'Terminó. Quedan sus resultados y la versión web.'],
            [<Insignia tono="apagado">Cancelada</Insignia>, 'Se detuvo a mitad. Los resultados cuentan lo que alcanzó a salir.'],
          ]}
        />
        <p>Si la audiencia cambió entre que abriste la campaña y pulsaste Enviar ahora, el panel no envía y muestra el número nuevo para que lo revises. Quien se da de baja mientras sale la campaña ya no la recibe.</p>
      </Detalle>
    </>
  );
}

/* 6. Prueba A/B -------------------------------------------------------------- */

function PruebaAB() {
  return (
    <>
      <Lead>Si dudas entre dos asuntos, la campaña puede probarlos con una parte de la lista y mandar al resto el que funcionó mejor.</Lead>
      <EscenaAB />
      <Puntos columnas={3}>
        <Punto marca="%" titulo="Muestra">
          Qué parte de la audiencia participa en la prueba, mitad con cada asunto. Por defecto, el 20 %.
        </Punto>
        <Punto marca={<Icono nombre="grafica" />} titulo="Decidir a las">
          Cuántas horas espera antes de elegir. Por defecto, 4. Gana el asunto con más clics, o con más aperturas si nadie hizo clic.
        </Punto>
        <Punto marca="=" titulo="Muestra del 100 %">
          Es un reparto mitad y mitad, sin resto que esperar.
        </Punto>
      </Puntos>
      <p class="leccion-nota">Se activa con la casilla Probar dos asuntos (A/B) del editor. Los resultados muestran cada variante y cuál ganó. Igual que la programación, la decisión se toma cuando alguien usa el panel después de esas horas.</p>
    </>
  );
}

/* 7. Resultados -------------------------------------------------------------- */

function Resultados() {
  return (
    <>
      <Lead>Al abrir una campaña enviada se ven sus cifras. Los clics son el dato más confiable; las aperturas, solo una referencia.</Lead>
      <Tabla
        cabeza={['Cifra', 'Qué cuenta']}
        filas={[
          ['Enviados', 'Cuántos correos salieron de la audiencia total, y cuántos siguen en cola o fallaron.'],
          ['Entregados', 'Los que el servidor de la persona aceptó.'],
          ['Abren', 'Personas que abrieron, sobre los entregados.'],
          ['Hacen clic', 'Personas que tocaron algún enlace, sobre los entregados.'],
          ['Bajas', 'Quienes se dieron de baja desde esta campaña.'],
          ['Rebotes', 'Direcciones que no existen. Quedan como Rebotado.'],
          ['Quejas', 'Quienes la marcaron como spam. Quedan de baja.'],
        ]}
      />
      <Nota titulo="Por qué las aperturas son una referencia">
        Muchos programas de correo bloquean la imagen que cuenta la apertura, y otros la abren solos para revisarla. Compara campañas entre sí y fíjate en los clics.
      </Nota>
      <Puntos columnas={2}>
        <Punto marca={<Icono nombre="externo" />} titulo="Versión web">
          Abre el correo como página, para compartirlo o revisarlo.
        </Punto>
        <Punto marca={<Icono nombre="personas" />} titulo="Por persona">
          En la ficha de cada contacto se ve qué campañas recibió, si las abrió y si hizo clic.
        </Punto>
      </Puntos>
      <p class="leccion-nota">Si las quejas o los rebotes suben, revisa a quién se importó: es la señal de que hay correos que no deberían estar en la lista.</p>
    </>
  );
}

/* 8. Automáticos ------------------------------------------------------------- */

function Automaticos() {
  return (
    <>
      <Lead>Algunos correos salen solos, sin que nadie pulse nada. Se ven y se editan en Campañas, en la tarjeta Correos automáticos.</Lead>
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Confirmación">
          Llega al suscribirse o al ser invitado, con el botón para confirmar.
        </Punto>
        <Punto marca="2" titulo="Recordatorio">
          <span class="punto-tiempo">48 horas</span>
          Uno solo, a quien se suscribió en el sitio y no confirmó. A los invitados por el equipo no, porque ellos no pidieron nada.
        </Punto>
        <Punto marca="3" titulo="Bienvenida">
          Llega al confirmar. Hay una por idioma y se puede editar, apagar o volver al texto por defecto.
        </Punto>
      </Puntos>
      <Detalle titulo="Editar la bienvenida">
        <Lista>
          <>Abre la bienvenida del idioma en la tarjeta Correos automáticos.</>
          <>Cambia el asunto o el mensaje con el mismo formato de las campañas. Si hay un regalo, por ejemplo una guía, su enlace va en el mensaje.</>
          <>Envíate una prueba y guarda. La lista dice si cada una está Editada o con el Texto por defecto, y si está Activa o Apagada.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 9. Bajas y datos ----------------------------------------------------------- */

function Bajas() {
  return (
    <>
      <Lead>Cada correo trae un enlace de baja de un clic y otro para cambiar las preferencias. La lista se cuida sola, y el equipo también puede dar de baja o suprimir datos.</Lead>
      <Puntos columnas={4}>
        <Punto marca="1" titulo="Baja de un clic">
          Desde el enlace del correo o el botón de baja de Gmail y otros. No pide motivo ni contraseña.
        </Punto>
        <Punto marca="2" titulo="Preferencias">
          La persona elige sus temas, su idioma o una pausa de 30, 90 o 180 días.
        </Punto>
        <Punto marca="3" titulo="Rebotes y quejas">
          Un correo que no existe queda Rebotado; quien marca spam queda de baja. A ninguno se le vuelve a escribir.
        </Punto>
        <Punto marca="4" titulo="Desde la ficha">
          <Boton>Dar de baja</Boton> deja de enviarle campañas. Queda registrado que fue el equipo.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Suprimir datos personales">
        Si alguien pide que borren sus datos, <Boton>Suprimir datos personales</Boton> en su ficha borra el correo, el nombre y la organización y revoca la autorización. No se puede deshacer. Solo lo puede hacer Admin.
      </Nota>
      <p class="leccion-nota">Quien se dio de baja solo vuelve si se suscribe otra vez desde el sitio y confirma: el equipo no puede reactivarlo.</p>
    </>
  );
}

/* 10. Dudas y errores -------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['Invité a alguien y no aparece como Activo.', 'Aparece como Sin confirmar hasta que toque Confirmar en su correo. Pídele que revise spam o promociones.'],
  ['La campaña dice que le llega a 0 contactos.', 'Nadie activo cumple el idioma y los intereses elegidos. Quita intereses o revisa el idioma.'],
  ['Programé una campaña y no salió a la hora.', 'Sale cuando alguien usa el panel después de esa hora. Entra al panel y saldrá en ese momento.'],
  ['Me equivoqué en una campaña que ya está saliendo.', 'Detener envío frena lo que falta. Duplica la campaña, corrígela y envíala solo si hace falta; lo que salió no se recupera.'],
  ['No puedo invitar a una persona que se dio de baja.', 'Es a propósito: solo ella puede volver, suscribiéndose desde el sitio.'],
  ['No veo los botones de enviar ni programar.', 'Tu rol prepara campañas. Enviarlas lo hace alguien de Admin o Comercial.'],
];

const ERRORES: [string, string][] = [
  ['No se pudo enviar la prueba. ¿Está configurado Resend?', 'Falta conectar el servicio de correo. Avísale al equipo técnico.'],
  ['Falta configurar Resend para enviar', 'Lo mismo: el equipo técnico debe conectar el correo.'],
  ['La audiencia cambió: ahora son...', 'Alguien se suscribió o se dio de baja. Revisa el número y vuelve a enviar.'],
  ['Elige una fecha al menos 5 minutos en el futuro', 'La hora programada ya pasó o está muy cerca.'],
  ['Ese correo rebotó: la dirección no existe', 'Revisa que esté bien escrito. Si lo está, ese correo no sirve.'],
  ['Esta persona se dio de baja', 'No se la puede invitar. Solo puede volver por su cuenta desde el sitio.'],
];

const GLOSARIO: [string, string][] = [
  ['Contacto', 'Una persona en la lista de novedades.'],
  ['Doble confirmación', 'Dejar el correo y después confirmarlo desde el correo que llega.'],
  ['Audiencia', 'Los contactos activos a los que les llega una campaña.'],
  ['Lote', 'Grupo de hasta 100 correos que salen juntos.'],
  ['Prueba A/B', 'Probar dos asuntos con una muestra y mandar el ganador al resto.'],
  ['Rebote', 'Un correo que no se pudo entregar porque la dirección no existe.'],
  ['Queja', 'Cuando alguien marca el correo como spam.'],
  ['Pausa', 'Tiempo en que la persona pidió no recibir novedades sin darse de baja.'],
  ['Plantilla', 'Asunto y mensaje guardados para empezar otra campaña.'],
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

const CAMPANAS = { href: '/admin/campanas', texto: 'Abrir Campañas' };
const CONTACTOS = { href: '/admin/contactos', texto: 'Abrir Contactos' };

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Qué preguntas responde, qué hace y qué no, y qué puede hacer cada rol.', icono: 'correo', Contenido: QueEs },
  { id: 'contactos', titulo: 'La lista de contactos', resumen: 'Los cuatro estados, quién recibe campañas y la ficha de cada persona.', icono: 'personas', pantalla: CONTACTOS, Contenido: Contactos },
  { id: 'sumar', titulo: 'Invitar e importar', resumen: 'Sumar personas a la lista sin saltarse la confirmación.', icono: 'mas', pantalla: CONTACTOS, Contenido: Sumar },
  { id: 'escribir', titulo: 'Escribir una campaña', resumen: 'Asunto, idioma, intereses, mensaje y a cuántos les llega.', icono: 'contenido', pantalla: CAMPANAS, Contenido: Escribir },
  { id: 'enviar', titulo: 'Probar, enviar y programar', resumen: 'La prueba en tu correo, el envío por lotes y los estados de una campaña.', icono: 'publicar', pantalla: CAMPANAS, Contenido: Enviar },
  { id: 'prueba-ab', titulo: 'Prueba de dos asuntos', resumen: 'Probar dos asuntos con una muestra y mandar el ganador.', icono: 'grafica', pantalla: CAMPANAS, Contenido: PruebaAB },
  { id: 'resultados', titulo: 'Resultados', resumen: 'Qué cuenta cada cifra y por qué las aperturas son una referencia.', icono: 'grafica', pantalla: CAMPANAS, Contenido: Resultados },
  { id: 'automaticos', titulo: 'Correos automáticos', resumen: 'Confirmación, recordatorio y bienvenida.', icono: 'ajustes', pantalla: CAMPANAS, Contenido: Automaticos },
  { id: 'bajas', titulo: 'Bajas y datos personales', resumen: 'Baja de un clic, pausas, rebotes, quejas y supresión de datos.', icono: 'salir', pantalla: CONTACTOS, Contenido: Bajas },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
