// Capítulo del manual: Equipo, cuenta, ajustes y auditoría, en lecciones cortas. Cada lección sigue
// una pantalla o una función real (src/auth.ts, src/permisos.ts, src/configuracion.ts,
// src/auditoria.ts y src/rutas/equipo.ts en la API; vistas/Entrar.tsx, Cuenta.tsx, Equipo.tsx,
// Ajustes.tsx y Auditoria.tsx en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import { EscenaAjustes, EscenaAuditoria, EscenaEntrar, EscenaQuitarAcceso, EscenaSesiones, RolesInteractivo } from '../escenas-equipo';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/equipo';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Equipo en un vistazo</h2>
        <p>Quién entra al panel, con qué rol, qué se puede cambiar sin desplegar y el registro de todo lo que se hace.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>0</b>
              <span>Contraseñas</span>
            </li>
            <li style={v(1)}>
              <b>6 roles</b>
              <span>Con permisos distintos</span>
            </li>
            <li style={v(2)}>
              <b>15 min</b>
              <span>Dura el enlace para entrar</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaEntrar />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Cómo entro al panel?', l: 'entrar' },
  { p: '¿Cómo cierro mi sesión en otro computador?', l: 'cuenta' },
  { p: '¿Qué puede hacer cada rol?', l: 'roles' },
  { p: '¿Cómo agrego a alguien o le quito el acceso?', l: 'equipo' },
  { p: '¿Cómo apago el chat con IA?', l: 'ajustes' },
  { p: '¿Quién cambió esto y cuándo?', l: 'auditoria' },
];

function QueEs() {
  return (
    <>
      <Lead>Cuatro pantallas para administrar el panel mismo: Mi cuenta es de cada persona; Equipo, Ajustes y Auditoría las maneja Admin.</Lead>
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
      <Sub>Las cuatro pantallas</Sub>
      <Tabla
        cabeza={['Pantalla', 'Para qué', 'Quién la ve', 'Quién cambia algo']}
        filas={[
          ['Mi cuenta', 'Tus datos y tus sesiones abiertas.', 'Todos', 'Cada quien la suya'],
          ['Equipo', 'Quién entra y con qué rol.', 'Todos', 'Admin'],
          ['Ajustes', 'El chat con IA, el regalo de novedades y el video del hero.', 'Todos', 'Admin'],
          ['Auditoría', 'Quién hizo qué y cuándo.', 'Admin', 'Nadie: solo se lee'],
        ]}
      />
      <p class="leccion-nota">Mi cuenta se abre desde tu nombre, arriba a la derecha. Equipo, Ajustes y Auditoría están al final del menú, en Administración.</p>
    </>
  );
}

/* 2. Entrar ------------------------------------------------------------------ */

function Entrar() {
  return (
    <>
      <Lead>El panel no usa contraseñas. Cada vez que entras pides un enlace a tu correo del equipo.</Lead>
      <EscenaEntrar />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Pide el enlace">
          Escribe tu correo. Si es del equipo, te llega en un minuto. Por seguridad, la pantalla dice lo mismo aunque el correo no esté.
        </Punto>
        <Punto marca="2" titulo="Pulsa Entrar">
          El enlace abre el panel con un botón Entrar. Vence en 15 minutos y sirve una sola vez.
        </Punto>
        <Punto marca="3" titulo="Quedas adentro">
          La sesión dura hasta 30 días en ese navegador, y se cierra sola si pasan 7 días sin usarla.
        </Punto>
      </Puntos>
      <Nota titulo="El equipo técnico entra con GitHub">
        El rol Desarrollo no recibe enlaces por correo: entra solo con su cuenta de GitHub, y solo las cuentas autorizadas en la configuración de la API.
      </Nota>
      <Detalle titulo="Si no te llega el enlace">
        <Lista>
          <>Revisa spam o promociones, y que escribiste el correo con el que te agregaron.</>
          <>Se pueden pedir hasta 5 enlaces por hora. Si pides más, espera un rato.</>
          <>Si te quitaron el acceso, no llega ningún enlace. Pregúntale a Admin.</>
          <>Si el enlace dice que venció o ya se usó, pide uno nuevo.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 3. Mi cuenta --------------------------------------------------------------- */

function Cuenta() {
  return (
    <>
      <Lead>Mi cuenta muestra tus datos y en qué navegadores tienes el panel abierto. Si entraste desde un computador ajeno, ciérralo desde aquí.</Lead>
      <EscenaSesiones />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="cuenta" />} titulo="Tus datos">
          Nombre, correo y rol. Para cambiarlos, pídeselo a Admin.
        </Punto>
        <Punto marca={<Icono nombre="salir" />} titulo="Cerrar una sesión">
          Cada sesión dice el navegador y su último uso. <Boton>Cerrar</Boton> te saca del panel en ese navegador.
        </Punto>
        <Punto marca="!" tono="alerta" titulo="Cerrar todas">
          Cierra todas tus sesiones, también la actual. Úsalo si perdiste un teléfono o un computador.
        </Punto>
      </Puntos>
    </>
  );
}

/* 4. Roles ------------------------------------------------------------------- */

function Roles() {
  return (
    <>
      <Lead>Cada persona tiene un rol, y el rol decide qué ve en el menú y qué puede cambiar. Toca cada rol.</Lead>
      <RolesInteractivo />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="menu" />} titulo="El menú se adapta">
          Lo que tu rol no puede ver no aparece en el menú, ni en el manual.
        </Punto>
        <Punto marca={<Icono nombre="aprobacion" />} titulo="El servidor también revisa">
          Aunque alguien abra una dirección a mano, la API rechaza lo que su rol no permite.
        </Punto>
        <Punto marca="1" titulo="Un rol por persona">
          Si alguien necesita más, se le cambia el rol. No hay permisos sueltos.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Admin no ve el contenido del sitio">
        Por decisión del dueño, el blog, el portafolio, las vacantes, las preguntas, los clientes y los juegos son del rol Contenido. Admin puede darle ese rol a alguien desde Equipo.
      </Nota>
    </>
  );
}

/* 5. Equipo ------------------------------------------------------------------ */

function Equipo() {
  return (
    <>
      <Lead>En Equipo están todas las personas con acceso. Admin agrega personas, les cambia el rol y les quita o devuelve el acceso.</Lead>
      <EscenaQuitarAcceso />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="mas" />} titulo="Agregar persona">
          Nombre, correo y rol, en la tarjeta Agregar persona. Desde ese momento puede pedir su enlace para entrar.
        </Punto>
        <Punto marca={<Icono nombre="equipo" />} titulo="Cambiar el rol">
          Con el selector de su fila. El cambio vale desde su siguiente pantalla.
        </Punto>
        <Punto marca={<Icono nombre="salir" />} titulo="Quitar acceso">
          Cierra todas sus sesiones al instante. La persona sigue en la lista y su historial se conserva.
        </Punto>
      </Puntos>
      <Detalle titulo="Lo que no se puede hacer desde Equipo">
        <Lista>
          <>Cambiar tu propio rol o quitarte el acceso: así nunca queda el panel sin Admin por un error.</>
          <>Cambiar o quitar a una persona con rol Desarrollo: ese acceso lo maneja el equipo técnico.</>
          <>Borrar a alguien: se le quita el acceso para no perder quién hizo qué en la auditoría.</>
        </Lista>
      </Detalle>
      <Nota titulo="Cuando alguien sale de Antídoto">
        Quítale el acceso el mismo día. Si tenía proyectos o solicitudes a su cargo, revisa la auditoría para ver qué quedó a medias.
      </Nota>
    </>
  );
}

/* 6. Ajustes ----------------------------------------------------------------- */

function Ajustes() {
  return (
    <>
      <Lead>Ajustes cambia algunas cosas sin tocar código ni desplegar. Todos los ven; solo Admin guarda.</Lead>
      <EscenaAjustes />
      <Sub>Chat con IA del sitio</Sub>
      <Puntos columnas={2}>
        <Punto marca={<Icono nombre="chat" />} titulo="Encendido">
          Apagado, la burbuja del sitio ofrece solo WhatsApp. Sirve para cortarlo ya si algo sale mal.
        </Punto>
        <Punto marca="$" titulo="Tope de gasto diario">
          En dólares, entre 0 y 20. Al llegar al tope, el chat se apaga hasta medianoche, hora de Colombia. Vacío usa el valor de la configuración técnica.
        </Punto>
      </Puntos>
      <Sub>Sitio</Sub>
      <Puntos columnas={2}>
        <Punto marca={<Icono nombre="correo" />} titulo="Regalo por suscribirse">
          El nombre de lo que promete la sección de novedades, por ejemplo una guía, en los tres idiomas. El enlace va en la bienvenida de Campañas.
        </Punto>
        <Punto marca={<Icono nombre="publicar" />} titulo="Video del hero">
          La dirección del video MP4 de la portada (y un WebM opcional): 720p, horizontal, alrededor de 1 MB.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Los ajustes del sitio esperan a la publicación">
        El regalo y el video se guardan al instante, pero el sitio solo los muestra cuando se vuelve a publicar. Vacíos, el sitio usa lo que tiene en el código.
      </Nota>
    </>
  );
}

/* 7. Auditoría --------------------------------------------------------------- */

function Auditoria() {
  return (
    <>
      <Lead>La auditoría guarda cada cambio hecho desde el panel: quién, qué y cuándo. Nadie la puede editar ni borrar.</Lead>
      <EscenaAuditoria />
      <Puntos columnas={3}>
        <Punto marca={<Icono nombre="buscar" />} titulo="Filtros">
          Por persona del equipo y por tipo de cambio: solicitudes, campañas, proyectos, sesiones, ajustes y los demás.
        </Punto>
        <Punto marca={<Icono nombre="flecha" />} titulo="Enlaces">
          Cuando el cambio es sobre algo que existe, por ejemplo un proyecto, la acción lleva a él.
        </Punto>
        <Punto marca={<Icono nombre="aprobacion" />} titulo="Sin datos personales">
          El detalle dice qué cambió (un estado, un rol), nunca el correo o el teléfono de un cliente.
        </Punto>
      </Puntos>
      <Detalle titulo="Qué queda registrado">
        <Tabla
          cabeza={['Grupo', 'Ejemplos']}
          filas={[
            ['Sesiones', 'Entradas al panel, cierres de sesión e intentos con enlaces vencidos, que aparecen como Sin sesión.'],
            ['Equipo y ajustes', 'Personas agregadas, cambios de rol o de acceso, cambios en Ajustes.'],
            ['Operación', 'Cambios en solicitudes, proyectos, organizaciones, entregables y portal, incluidas las entradas de clientes al portal.'],
            ['Novedades', 'Campañas creadas, enviadas, programadas o detenidas; contactos invitados, importados o dados de baja.'],
            ['Datos', 'Exportaciones a CSV y supresiones de datos personales.'],
          ]}
        />
        <p>Varios intentos de entrada fallidos seguidos pueden ser alguien probando enlaces viejos. Si los ves, avísale al equipo técnico.</p>
      </Detalle>
    </>
  );
}

/* 8. Dudas y errores --------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['No me llega el enlace para entrar.', 'Revisa spam y el correo que escribiste. Si pediste muchos, espera una hora. Si sigue sin llegar, Admin puede revisar que tengas acceso.'],
  ['El enlace dice que venció.', 'Dura 15 minutos y sirve una vez. Pide uno nuevo.'],
  ['No veo una pantalla que sí ve un compañero.', 'Tu rol no la incluye. Si la necesitas, pídele a Admin que revise tu rol.'],
  ['Agregué a alguien y no puede entrar.', 'Revisa que su correo esté bien escrito en Equipo y que tenga acceso Activo.'],
  ['Apagué el chat y sigue saliendo en el sitio.', 'Al apagarlo, la burbuja ofrece solo WhatsApp: la burbuja sigue, el chat con IA no.'],
  ['Cambié el video del hero y no se ve.', 'Los ajustes del sitio salen al publicar el sitio de nuevo.'],
];

const ERRORES: [string, string][] = [
  ['El enlace venció o ya se usó', 'Pide uno nuevo desde la pantalla de entrada.'],
  ['Ese correo ya está en el equipo', 'La persona ya existe. Si no puede entrar, devuélvele el acceso.'],
  ['Revisa los valores', 'Algún ajuste no es válido: el tope va de 0 a 20 y el video debe terminar en .mp4.'],
  ['Solo una persona con rol Admin puede cambiar estos ajustes', 'Tu rol solo puede verlos.'],
];

const GLOSARIO: [string, string][] = [
  ['Enlace de acceso', 'El enlace que llega al correo para entrar. Vence en 15 minutos.'],
  ['Sesión', 'El panel abierto en un navegador. Dura hasta 30 días.'],
  ['Rol', 'El conjunto de cosas que una persona puede ver y hacer.'],
  ['Permiso', 'Cada cosa concreta que un rol permite, por ejemplo enviar campañas.'],
  ['Quitar acceso', 'Cerrar las sesiones de alguien e impedir que vuelva a entrar.'],
  ['Auditoría', 'El registro de cada cambio hecho en el panel.'],
  ['Tope de gasto', 'Lo máximo que el chat con IA puede gastar en un día.'],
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

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Las cuatro pantallas, quién las ve y quién cambia algo.', icono: 'equipo', Contenido: QueEs },
  { id: 'entrar', titulo: 'Entrar al panel', resumen: 'El enlace al correo, cuánto dura y qué hacer si no llega.', icono: 'correo', Contenido: Entrar },
  { id: 'cuenta', titulo: 'Mi cuenta y mis sesiones', resumen: 'Tus datos y cómo cerrar el panel en otro navegador.', icono: 'cuenta', pantalla: { href: '/admin/cuenta', texto: 'Abrir Mi cuenta' }, Contenido: Cuenta },
  { id: 'roles', titulo: 'Los roles', resumen: 'Qué puede y qué no puede cada rol.', icono: 'aprobacion', Contenido: Roles },
  { id: 'equipo', titulo: 'Agregar y quitar personas', resumen: 'Agregar, cambiar el rol y quitar o devolver el acceso.', icono: 'personas', pantalla: { href: '/admin/equipo', texto: 'Abrir Equipo' }, Contenido: Equipo },
  { id: 'ajustes', titulo: 'Ajustes', resumen: 'El chat con IA, el regalo de novedades y el video del hero.', icono: 'ajustes', pantalla: { href: '/admin/ajustes', texto: 'Abrir Ajustes' }, Contenido: Ajustes },
  { id: 'auditoria', titulo: 'Auditoría', resumen: 'El registro de cada cambio, sus filtros y qué guarda.', icono: 'auditoria', pantalla: { href: '/admin/auditoria', texto: 'Abrir Auditoría', permiso: 'auditoria.ver' }, Contenido: Auditoria },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
