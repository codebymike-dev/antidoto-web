// Capítulo del manual: Proyectos, organizaciones y portal de clientes, en lecciones cortas. Cada
// lección sigue una pantalla o una función real (src/rutas/proyectos.ts, src/rutas/accesos.ts y
// src/portal/ en la API; vistas/Proyectos.tsx, Proyecto.tsx, Organizaciones.tsx, AccesosPortal.tsx
// y portal/main.tsx en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Insignia } from '../../ui/base';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import {
  EscenaAcceso,
  EscenaEntregable,
  EscenaFichaProyecto,
  EscenaListaProyectos,
  EscenaOrganizacion,
  EscenaPortalCliente,
  EscenaRecorrido,
  EstadosProyectoInteractivo,
  VisibilidadInteractiva,
} from '../escenas-proyectos';
import { EscenaProyecto } from '../escenas-solicitudes';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/proyectos';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;
const si = (x: string) => <Insignia tono={x === 'Sí' ? 'exito' : 'apagado'}>{x}</Insignia>;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Proyectos en un vistazo</h2>
        <p>El trabajo con cada cliente después de ganar la solicitud: etapas, entregables, tareas y bitácora. El cliente sigue el avance y aprueba desde su propio portal.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>1 ficha</b>
              <span>Por proyecto, con todo</span>
            </li>
            <li style={v(1)}>
              <b>Portal</b>
              <span>Para que el cliente apruebe</span>
            </li>
            <li style={v(2)}>
              <b>Sin claves</b>
              <span>Entra con un enlace</span>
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
  { p: '¿En qué va cada proyecto y qué vence primero?', l: 'lista' },
  { p: '¿Qué le falta a este proyecto para terminar?', l: 'ficha' },
  { p: '¿El cliente ya aprobó el entregable?', l: 'entregables' },
  { p: '¿Qué ve el cliente y qué no?', l: 'lo-que-ve' },
  { p: '¿Qué hemos hecho con esta empresa?', l: 'organizaciones' },
  { p: '¿Cómo le doy acceso al portal a un cliente?', l: 'acceso' },
];

const ROLES: string[][] = [
  ['Admin', 'Sí', 'Sí', 'Sí', 'Sí', 'Sí'],
  ['Dev (equipo técnico)', 'Sí', 'Sí', 'Sí', 'Sí', 'Sí'],
  ['Comercial', 'Sí', 'Sí', 'Sí', 'No', 'No'],
  ['Producción', 'Sí', 'Sí', 'No', 'Sí', 'No'],
  ['Solo lectura', 'Sí', 'No', 'No', 'No', 'No'],
  ['Contenido', 'No', 'No', 'No', 'No', 'No'],
];

function QueEs() {
  return (
    <>
      <Lead>Proyectos es donde vive el trabajo después de la venta. Organizaciones reúne todo lo que se ha hecho con cada empresa. El portal es la ventana del cliente a sus proyectos.</Lead>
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
        <Punto marca="Sí" tono="exito" titulo="Organiza el trabajo">
          Etapas, tareas con responsable y fecha, entregables con archivos y una bitácora con todo lo que pasó.
        </Punto>
        <Punto marca="Sí" tono="exito" titulo="Abre el portal al cliente">
          Ve el avance, descarga lo que se le muestra, aprueba, pide cambios y comenta.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No es la plataforma de misiones">
          Las actividades con código se manejan en Misiones. El proyecto solo guarda su enlace.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No guarda videos pesados">
          Cada archivo puede pesar hasta 50 MB. Para algo más grande, comparte un enlace en la bitácora.
        </Punto>
      </Puntos>
      <Sub>Quién puede hacer qué</Sub>
      <Tabla cabeza={['Rol', 'Ver', 'Editar', 'Ver el valor', 'Accesos al portal', 'Suprimir contactos']} filas={ROLES.map(([r, ...xs]) => [r, ...xs.map(si)])} />
      <p class="leccion-nota">Quien no puede ver el valor no lo ve en la lista, la ficha, la organización ni el archivo CSV. Los roles se asignan en Equipo.</p>
    </>
  );
}

/* 2. Crear un proyecto ------------------------------------------------------- */

const PLANTILLAS: [string, string][] = [
  ['Formaciones vivenciales', 'Diagnóstico con el cliente, Diseño de la experiencia, Logística y materiales, Sesión, Informe y cierre'],
  ['Producción audiovisual', 'Brief y guion, Preproducción, Rodaje, Edición y revisiones, Entrega final'],
  ['Catering corporativo', 'Menú y cantidades, Confirmación de detalles, Servicio del evento, Cierre'],
  ['Diseño de productos', 'Brief, Propuestas de diseño, Ajustes, Producción, Entrega'],
  ['Capacitación en IA', 'Diagnóstico de necesidades, Programa a la medida, Sesiones, Seguimiento y cierre'],
  ['SG-SST', 'Diagnóstico inicial, Plan de trabajo, Ejecución, Evidencias e informe, Cierre'],
];

function Crear() {
  return (
    <>
      <Lead>Un proyecto nace de una solicitud ganada, con un botón, o a mano desde Proyectos. En los dos casos arranca con las etapas de su línea.</Lead>
      <EscenaProyecto />
      <Puntos columnas={2}>
        <Punto marca="1" titulo="Desde una solicitud ganada">
          En la ficha de la solicitud, <Boton>Crear proyecto</Boton>. Toma la empresa, el contacto, la línea y el valor estimado. Es la forma recomendada.
        </Punto>
        <Punto marca="2" titulo="A mano">
          En Proyectos, <Boton>Nuevo proyecto</Boton>: nombre, organización (o una nueva), línea, responsable y fecha de entrega. Para trabajos que no llegaron por el cotizador.
        </Punto>
      </Puntos>
      <Nota titulo="El código del proyecto">
        Cada proyecto recibe un código con el año y un consecutivo, por ejemplo P-2026-007. Sirve para buscarlo y para nombrarlo con el cliente.
      </Nota>
      <Detalle titulo="Las etapas con que arranca cada línea">
        <Tabla cabeza={['Línea', 'Etapas']} filas={PLANTILLAS} />
        <p>Son un punto de partida: en la ficha se agregan las que falten. El proyecto empieza en Planeado, con quien lo creó como responsable si no se elige otro.</p>
      </Detalle>
    </>
  );
}

/* 3. Lista y estados --------------------------------------------------------- */

function ListaYEstados() {
  return (
    <>
      <Lead>La lista abre con los proyectos activos, los últimos que se movieron primero. La columna Próximo dice qué vence antes.</Lead>
      <EscenaListaProyectos />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="proyectos" />} titulo="Por estado">
          Activos (planeados, en curso y en pausa), Entregado, Cerrado, Cancelado o Todos.
        </Punto>
        <Punto marca={<Icono nombre="personas" />} titulo="Por responsable">
          <Boton>Mis proyectos</Boton> deja solo los tuyos. También se elige a cualquier persona del equipo.
        </Punto>
        <Punto marca={<Icono nombre="buscar" />} titulo="Buscar">
          Por nombre, código u organización.
        </Punto>
        <Punto marca="!" titulo="Próximo">
          El entregable sin aprobar que vence primero, en rojo si ya venció. Si no hay, la fecha de entrega. Debajo, las tareas abiertas.
        </Punto>
      </Puntos>
      <Sub>Toca cada estado del proyecto</Sub>
      <EstadosProyectoInteractivo />
      <p class="leccion-nota">El estado se cambia en la ficha, en Datos del proyecto. Inicio muestra los proyectos activos y los entregables que vencen esta semana. Exportar CSV descarga todos los proyectos.</p>
    </>
  );
}

/* 4. La ficha ---------------------------------------------------------------- */

function Ficha() {
  return (
    <>
      <Lead>La ficha tiene todo el proyecto en una sola pantalla: lo que hay que hacer a la izquierda y los datos a la derecha.</Lead>
      <EscenaFichaProyecto />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Etapas">
          Cada una pasa de Pendiente a En curso y a Hecha. Arriba dice cuántas van. Cuando una se marca Hecha, la bitácora lo anuncia y el cliente lo ve.
        </Punto>
        <Punto marca="2" titulo="Tareas">
          Lo que hay que hacer, con responsable y fecha. Se marcan con la casilla. Son internas: el cliente no las ve.
        </Punto>
        <Punto marca="3" titulo="Datos del proyecto">
          Nombre, estado, línea, responsable, fechas, valor, enlace a misiones y notas internas. Se guardan con <Boton>Guardar</Boton>.
        </Punto>
      </Puntos>
      <Detalle titulo="La columna de la derecha">
        <Tabla
          cabeza={['Bloque', 'Qué muestra']}
          filas={[
            ['Datos del proyecto', 'Lo que se edita del proyecto. El valor solo aparece a quien puede verlo.'],
            ['Facturación', 'Las facturas de Alegra ligadas al proyecto, para quien ve Finanzas.'],
            ['Organización', 'Nombre, NIT, sector y contactos, con el enlace a su ficha.'],
            ['Portal de proyectos', 'Quién de la organización tiene acceso al portal, para quien gestiona los accesos.'],
          ]}
        />
        <p>Arriba, junto al nombre, están el estado, el código, la organización, la línea y el enlace a la solicitud de la que salió, si salió de una.</p>
      </Detalle>
    </>
  );
}

/* 5. Entregables ------------------------------------------------------------- */

function Entregables() {
  return (
    <>
      <Lead>Un entregable es lo que el cliente recibe y aprueba: un video, un informe, un diseño. Va por rondas hasta que el cliente lo aprueba.</Lead>
      <EscenaEntregable />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Crear y subir">
          <Boton>Agregar entregable</Boton> con su nombre y después <Boton>Subir archivo</Boton>. Cada archivo queda con su versión, tamaño y fecha.
        </Punto>
        <Punto marca="2" titulo="Mostrarlo al cliente">
          Marca <Boton>Visible en el portal</Boton> y pasa el estado a En revisión del cliente. Las personas con acceso reciben un correo.
        </Punto>
        <Punto marca="3" titulo="La respuesta">
          El cliente aprueba o pide cambios con un comentario. El responsable del proyecto recibe un correo y la bitácora lo guarda.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="El aviso al cliente sale una sola vez por ronda">
        El correo sale cuando un entregable visible entra a revisión. Si lo pones en revisión sin marcarlo visible, el cliente no lo ve ni recibe nada.
      </Nota>
      <Detalle titulo="Estados, versiones y archivos">
        <Tabla
          cabeza={['Estado', 'Qué significa']}
          filas={[
            [<Insignia tono="apagado">En preparación</Insignia>, 'El equipo lo está haciendo. Es el estado con que nace.'],
            [<Insignia tono="info">En revisión del cliente</Insignia>, 'Listo para que el cliente lo vea, lo apruebe o pida cambios.'],
            [<Insignia tono="alerta">Con cambios pedidos</Insignia>, 'El cliente pidió ajustes. Su comentario está en la bitácora.'],
            [<Insignia tono="exito">Aprobado</Insignia>, 'El cliente lo aprobó, o el equipo lo marcó así. Dice quién y cuándo.'],
          ]}
        />
        <Lista>
          <>Al volver a revisión después de cambios, el entregable sube de versión (v2, v3...). Los archivos nuevos quedan con esa versión.</>
          <>Si el cliente aprobó por otro medio, el equipo puede marcarlo Aprobado; queda con el correo de quien lo marcó.</>
          <>Cada archivo puede pesar hasta 50 MB. Borrar un entregable borra también sus archivos, y no se puede deshacer.</>
        </Lista>
      </Detalle>
    </>
  );
}

/* 6. Lo que ve el cliente ---------------------------------------------------- */

function LoQueVe() {
  return (
    <>
      <Lead>El cliente solo ve lo que el equipo marca como visible. Lo demás se queda en el panel. Toca las casillas y mira cómo cambia su portal.</Lead>
      <VisibilidadInteractiva />
      <Puntos columnas={3}>
        <Punto marca="Sí" tono="exito" titulo="Siempre ve">
          El nombre, el estado, las fechas, el responsable y el avance por etapas de sus proyectos.
        </Punto>
        <Punto marca="Sí" tono="exito" titulo="Si lo marcas">
          Los entregables con <Boton>Visible en el portal</Boton>, con sus archivos, y las notas con <Boton>Visible para el cliente</Boton>.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="Nunca ve">
          Tareas, valor, notas internas, otros proyectos ni los de otras empresas. Los proyectos cancelados desaparecen de su portal.
        </Punto>
      </Puntos>
      <Sub>La bitácora</Sub>
      <p class="leccion-nota">
        La bitácora es la historia del proyecto. El equipo escribe notas, acuerdos o enlaces, y el sistema anota solo los cambios. En el portal, las notas del equipo salen firmadas como <em>Equipo de Antídoto</em>, sin el correo de quien escribe.
      </p>
      <Detalle titulo="Lo que la bitácora anota sola">
        <Tabla
          cabeza={['Qué pasa', '¿Lo ve el cliente?']}
          filas={[
            ['Se crea el proyecto', 'No'],
            ['Cambia el estado del proyecto', 'Sí'],
            ['Una etapa se marca Hecha', 'Sí'],
            ['Un entregable cambia de estado o recibe un archivo', 'Sí, si el entregable es visible'],
            ['El cliente aprueba, pide cambios o comenta', 'Sí'],
            ['Una nota del equipo', 'Solo si se marca Visible para el cliente'],
          ]}
        />
      </Detalle>
    </>
  );
}

/* 7. Organizaciones ---------------------------------------------------------- */

function Organizaciones() {
  return (
    <>
      <Lead>Cada empresa cliente es una organización. Su ficha junta los proyectos, las solicitudes, las conversaciones del chat, los contactos y las facturas.</Lead>
      <EscenaOrganizacion />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Se crean solas">
          Al crear el proyecto de una solicitud ganada, con el nombre de la empresa. Si ya hay una con el mismo nombre, se usa esa. También se crean a mano.
        </Punto>
        <Punto marca="2" titulo="El NIT importa">
          Con el NIT, sin puntos ni dígito de verificación, Finanzas cruza las facturas de Alegra con la organización.
        </Punto>
        <Punto marca="3" titulo="Contactos">
          Nombre, cargo, correo y teléfono de las personas de la empresa. Solo los que tienen correo pueden entrar al portal.
        </Punto>
      </Puntos>
      <Nota titulo="Evita duplicados">
        La organización se reconoce por el nombre exacto. Si una solicitud llega como "Empresa SAS" y ya existe "Empresa S.A.S.", queda otra. Revisa la lista antes de crear el proyecto y corrige el nombre si hace falta.
      </Nota>
      <Detalle titulo="Los demás bloques de la ficha">
        <Tabla
          cabeza={['Bloque', 'Qué muestra']}
          filas={[
            ['Cifras', 'Proyectos (y cuántos activos), valor total de los proyectos, solicitudes y conversaciones con el chat, según los permisos de cada quien.'],
            ['Datos', 'Nombre, NIT, sector, sitio web y notas internas.'],
            ['Facturación', 'Las facturas de Alegra con su NIT, para quien ve Finanzas.'],
            ['Misiones', 'Su empresa en la plataforma de misiones, con las actividades y su avance. Admin la enlaza con una empresa que ya existe allá o la crea con el mismo nombre.'],
            ['Portal de proyectos', 'Quién entra al portal (ver la siguiente lección).'],
          ]}
        />
        <p>Suprimir un contacto borra su nombre, cargo, correo y teléfono, para cumplir un pedido de la persona. Lo pueden hacer Admin y el equipo técnico, y no se puede deshacer.</p>
      </Detalle>
    </>
  );
}

/* 8. Acceso al portal -------------------------------------------------------- */

function Acceso() {
  return (
    <>
      <Lead>El cliente entra al portal sin contraseña: con su correo pide un enlace y entra con él. Solo entran los contactos a los que el equipo les dio acceso.</Lead>
      <EscenaAcceso />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Dar acceso">
          En la ficha de la organización o del proyecto, bloque Portal de proyectos: elige un contacto con correo y pulsa <Boton>Dar acceso</Boton>.
        </Punto>
        <Punto marca="2" titulo="Quitar o devolver">
          <Boton>Quitar</Boton> le cierra las sesiones abiertas al instante. <Boton>Devolver</Boton> le abre la puerta otra vez.
        </Punto>
        <Punto marca="3" titulo="Quién entró">
          Junto a cada persona dice cuándo entró por última vez, o que no ha entrado.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Un correo, una organización">
        Un correo solo puede tener acceso con una organización. Si la persona cambió de empresa, quítale el acceso en la anterior antes de dárselo en la nueva.
      </Nota>
      <Detalle titulo="Si el cliente no puede entrar">
        <Lista>
          <>Que escriba el mismo correo con el que tiene acceso. Por seguridad, el portal no dice si un correo tiene acceso o no.</>
          <>El enlace vence en 15 minutos y sirve una sola vez. Si venció, que pida otro.</>
          <>Que revise la carpeta de spam.</>
          <>Una vez dentro, la sesión dura 14 días en ese navegador.</>
        </Lista>
        <p>Dar y quitar accesos lo pueden hacer Admin, Producción y el equipo técnico, y queda en Auditoría.</p>
      </Detalle>
    </>
  );
}

/* 9. El portal del cliente --------------------------------------------------- */

function PortalCliente() {
  return (
    <>
      <Lead>En el portal, el cliente ve sus proyectos, revisa los entregables y responde sin escribir correos. Cada respuesta le llega al responsable del proyecto.</Lead>
      <EscenaPortalCliente />
      <Puntos columnas={4}>
        <Punto marca={<Icono nombre="proyectos" />} titulo="Sus proyectos">
          La lista con el avance de cada uno y cuántos entregables esperan su revisión.
        </Punto>
        <Punto marca={<Icono nombre="aprobacion" />} titulo="Aprobar">
          Con un toque y una confirmación. El entregable queda Aprobado con su nombre y la fecha.
        </Punto>
        <Punto marca={<Icono nombre="contenido" />} titulo="Pedir cambios">
          Con un comentario obligatorio que explica qué cambiar.
        </Punto>
        <Punto marca={<Icono nombre="chat" />} titulo="Comentar">
          En la conversación del proyecto, que es la bitácora visible.
        </Punto>
      </Puntos>
      <Nota titulo="A quién le llega el aviso">
        Al responsable del proyecto. Si el proyecto no tiene responsable, o esa persona ya no está activa, al correo general del equipo. Por eso conviene que cada proyecto tenga responsable.
      </Nota>
      <p class="leccion-nota">Si en Finanzas está encendido el ajuste de facturas en el portal, el cliente también ve sus facturas con el saldo y el PDF.</p>
    </>
  );
}

/* 10. Dudas y errores -------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['El cliente dice que no ve un entregable.', 'Revisa que tenga marcada la casilla Visible en el portal y que el proyecto no esté cancelado.'],
  ['El cliente no recibió el correo de revisión.', 'El correo sale solo a quienes tienen acceso activo, y solo cuando el entregable visible entra a revisión. Que revise el spam, o avísale por WhatsApp con el enlace del portal.'],
  ['No llegó el aviso de que el cliente aprobó.', 'Llega al responsable del proyecto. Revisa quién es en Datos del proyecto.'],
  ['Se creó una organización repetida.', 'Pasa cuando el nombre no es idéntico. Desde el panel no se puede mover un proyecto de organización: ponle a la repetida un nombre que la distinga y pídele al equipo técnico que la una con la buena.'],
  ['¿Puedo borrar un proyecto?', 'No. Márcalo Cancelado: sale de la lista de activos y desaparece del portal del cliente.'],
  ['El video pesa más de 50 MB.', 'Súbelo a un servicio de archivos y pega el enlace en una nota visible para el cliente.'],
  ['¿El cliente ve el valor del proyecto?', 'Nunca. Tampoco las tareas ni las notas internas.'],
];

const ERRORES: [string, string][] = [
  ['El archivo pasa de 50 MB', 'Comparte un enlace en la bitácora en lugar de subirlo.'],
  ['Falta configurar el almacenamiento de archivos', 'El equipo técnico debe conectar el almacén de archivos. Avísale.'],
  ['Ese correo ya tiene acceso al portal con otra organización', 'Quítale el acceso en la otra organización primero.'],
  ['Para dar acceso, agrega primero un contacto con correo', 'Agrega el contacto en la ficha de la organización.'],
  ['Revisa el nombre, la organización y la línea', 'Al crear un proyecto a mano faltó alguno de esos tres datos.'],
];

const GLOSARIO: [string, string][] = [
  ['Proyecto', 'El trabajo con un cliente, de la venta a la entrega.'],
  ['Etapa', 'Una fase del proyecto. Las primeras salen de la plantilla de su línea.'],
  ['Entregable', 'Lo que el cliente recibe y aprueba, con sus archivos.'],
  ['Versión', 'Cada ronda de revisión después de cambios pedidos.'],
  ['Bitácora', 'La historia del proyecto: notas y cambios, con fecha y autor.'],
  ['Organización', 'La empresa cliente.'],
  ['Contacto', 'Una persona de la organización.'],
  ['Portal', 'La página donde el cliente ve sus proyectos.'],
  ['Responsable', 'La persona del equipo que lleva el proyecto y recibe los avisos.'],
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

const LISTA = { href: '/admin/proyectos', texto: 'Abrir Proyectos' };

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y quién lo usa', resumen: 'Qué preguntas responde, qué hace y qué no, y qué puede hacer cada rol.', icono: 'proyectos', Contenido: QueEs },
  { id: 'crear', titulo: 'Crear un proyecto', resumen: 'Desde una solicitud ganada o a mano, y las etapas de cada línea.', icono: 'mas', pantalla: LISTA, Contenido: Crear },
  { id: 'lista', titulo: 'La lista y los estados', resumen: 'Filtrar, ver qué vence primero y qué significa cada estado.', icono: 'buscar', pantalla: LISTA, Contenido: ListaYEstados },
  { id: 'ficha', titulo: 'La ficha del proyecto', resumen: 'Etapas, tareas y datos en una sola pantalla.', icono: 'contenido', pantalla: LISTA, Contenido: Ficha },
  { id: 'entregables', titulo: 'Entregables y versiones', resumen: 'Subir, mostrar al cliente y llevar las rondas de revisión.', icono: 'aprobacion', pantalla: LISTA, Contenido: Entregables },
  { id: 'lo-que-ve', titulo: 'Lo que ve el cliente', resumen: 'Qué sale en el portal, qué no y la bitácora.', icono: 'externo', Contenido: LoQueVe },
  { id: 'organizaciones', titulo: 'Organizaciones y contactos', resumen: 'La ficha de cada empresa, el NIT y sus contactos.', icono: 'organizaciones', pantalla: { href: '/admin/organizaciones', texto: 'Abrir Organizaciones' }, Contenido: Organizaciones },
  { id: 'acceso', titulo: 'Dar acceso al portal', resumen: 'Invitar, quitar y devolver el acceso de un contacto.', icono: 'cuenta', Contenido: Acceso },
  { id: 'portal', titulo: 'El portal del cliente', resumen: 'Lo que hace el cliente: aprobar, pedir cambios y comentar.', icono: 'chat', Contenido: PortalCliente },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
