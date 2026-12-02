// Capítulo del manual: Finanzas con Alegra, en lecciones cortas. Cada lección sigue una pantalla o
// una función real del módulo (src/finanzas/ en la API, vistas/Finanzas.tsx y FinanzasConexion.tsx
// en el panel). Si cambia el módulo, cambia este texto.
import type { JSX } from 'preact';
import { Insignia } from '../../ui/base';
import { Icono } from '../../ui/iconos';
import { Bloque } from '../escena';
import {
  EscenaAlcance,
  EscenaAntiguedad,
  EscenaEstados,
  EscenaFiltros,
  EscenaFlujo,
  EscenaGastos,
  EscenaNit,
  EscenaPortal,
  EscenaPuesta,
  EscenaTablero,
  PeriodosInteractivo,
} from '../escenas-finanzas';
import type { Leccion } from '../indice';
import { Boton, Detalle, Lead, Lista, Nota, Punto, Puntos, Sub, Tabla } from '../piezas';

const BASE = '/admin/manual/finanzas';
const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/* Portada: el módulo en un vistazo ------------------------------------------- */

function Portada() {
  return (
    <section class="portada" aria-labelledby="portada-t">
      <div class="portada-texto">
        <h2 id="portada-t">Finanzas en un vistazo</h2>
        <p>La situación financiera de Antídoto con los datos de Alegra, sin entrar a Alegra ni pedirle reportes al contador.</p>
        <Bloque class="portada-datos">
          <ul>
            <li style={v(0)}>
              <b>Solo lee</b>
              <span>Nunca cambia nada en Alegra</span>
            </li>
            <li style={v(1)}>
              <b>3 vías</b>
              <span>Para mantenerse al día</span>
            </li>
            <li style={v(2)}>
              <b>Solo Admin</b>
              <span>Y el equipo técnico</span>
            </li>
          </ul>
        </Bloque>
      </div>
      <EscenaAlcance />
    </section>
  );
}

/* 1. Qué es ------------------------------------------------------------------ */

const PREGUNTAS = [
  { p: '¿Cuánto vendimos y gastamos este mes?', l: 'resumen' },
  { p: '¿Cuánta plata hay hoy en bancos y caja?', l: 'resumen' },
  { p: '¿Quién nos debe y desde hace cuánto?', l: 'cartera' },
  { p: '¿Qué tenemos que pagar y cuándo vence?', l: 'cartera' },
  { p: '¿En qué se va la plata?', l: 'gastos' },
  { p: '¿Cuánto le hemos facturado a un cliente o a un proyecto?', l: 'en-el-panel' },
];

const ROLES: [string, boolean][] = [
  ['Admin', true],
  ['Dev (equipo técnico)', true],
  ['Comercial', false],
  ['Producción', false],
  ['Contenido', false],
  ['Solo lectura', false],
];

function QueEs() {
  return (
    <>
      <Lead>
        Finanzas ordena los datos de Alegra para responder las preguntas de todos los días. Alegra sigue siendo donde se factura, se registran pagos y se lleva la contabilidad.
      </Lead>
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
        <Punto marca="Sí" tono="exito" titulo="Lee de Alegra">
          Facturas de venta, notas crédito, compras, documentos soporte, pagos, egresos, bancos y los estados financieros oficiales.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No escribe en Alegra">
          No factura, no registra pagos ni cambia la contabilidad. Lo único que deja allá son los avisos que pide, y se quitan cuando quieras.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No reemplaza al contador">
          El tablero es una lectura rápida. Las cifras oficiales están en <a href={`${BASE}/estados`}>Estados financieros</a>.
        </Punto>
        <Punto marca="No" tono="peligro" titulo="No trae todo">
          Nómina, inventario e impuestos por declarar no están.
        </Punto>
      </Puntos>
      <Sub>Quién lo ve</Sub>
      <Bloque class="roles">
        <ul>
          {ROLES.map(([r, si], i) => (
            <li style={v(i)}>
              <span>{r}</span>
              <Insignia tono={si ? 'exito' : 'apagado'}>{si ? 'Ve Finanzas' : 'No lo ve'}</Insignia>
            </li>
          ))}
        </ul>
      </Bloque>
      <p class="leccion-nota">Quien no ve Finanzas tampoco ve sus cifras en Inicio, en el buscador ni en las fichas. El valor de un proyecto frente a lo facturado solo lo ve quien puede ver los valores de los proyectos.</p>
    </>
  );
}

/* 2. Datos ------------------------------------------------------------------- */

function Datos() {
  return (
    <>
      <Lead>El panel guarda una copia de Alegra y todas las pantallas leen de ella: responden rápido y no dependen de que Alegra esté disponible en ese instante.</Lead>
      <EscenaFlujo />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Avisos de Alegra">
          <span class="punto-tiempo">En segundos</span>
          Una factura de venta o de proveedor creada, editada o borrada. Hay que activarlos en Conexión.
        </Punto>
        <Punto marca="2" titulo="Al usar el panel">
          <span class="punto-tiempo">Cada 10 minutos</span>
          Un tramo de todo mientras alguien del equipo tenga el panel abierto.
        </Punto>
        <Punto marca="3" titulo={<Boton>Sincronizar ahora</Boton>}>
          <span class="punto-tiempo">Al momento</span>
          Un tramo más grande de todo. Debajo del título de Finanzas dice cuándo fue la última.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Los pagos no tienen aviso">
        <p>
          Un pago registrado en Alegra llega con la siguiente sincronización: hasta 10 minutos con el panel abierto, o al momento con <Boton>Sincronizar ahora</Boton>.
        </p>
      </Nota>
      <Detalle titulo="Más detalles de la sincronización">
        <Lista>
          <span>
            <strong>Si nadie abre el panel, no se sincroniza.</strong> Al entrar se pone al día solo. El sitio corre en el plan gratis de Vercel, que no tiene tareas programadas.
          </span>
          <span>
            <strong>La primera copia tarda.</strong> Alegra entrega 30 documentos por consulta y permite 150 consultas por minuto. Mientras la copia no esté completa, Finanzas avisa que las cifras pueden quedarse cortas.
          </span>
          <span>
            <strong>Lo borrado en Alegra también se va del panel</strong>, cuando dos recorridos completos seguidos ya no lo encuentran.
          </span>
          <span>
            <strong>Los estados financieros no usan la copia:</strong> se le piden a Alegra al consultarlos.
          </span>
        </Lista>
      </Detalle>
    </>
  );
}

/* 3. Resumen ----------------------------------------------------------------- */

function Resumen() {
  return (
    <>
      <Lead>La primera pestaña: la foto del negocio en una pantalla. Eliges el periodo y todo se compara con el periodo anterior.</Lead>
      <EscenaTablero />
      <Sub>Prueba el selector de periodo</Sub>
      <PeriodosInteractivo />
      <Sub>Las cifras del periodo</Sub>
      <Puntos columnas={4}>
        <Punto titulo="Ventas">Lo facturado sin impuestos, menos notas crédito. Sin borradores ni anuladas.</Punto>
        <Punto titulo="Gastos">Compras y documentos soporte no anulados, más egresos directos a una cuenta.</Punto>
        <Punto titulo="Resultado aproximado">Ventas menos gastos. Orientativo: el oficial está en Estados financieros.</Punto>
        <Punto titulo="Recaudo">Los pagos recibidos de clientes en el periodo.</Punto>
      </Puntos>
      <Sub>La foto de hoy</Sub>
      <p class="leccion-nota leccion-nota-arriba">No dependen del periodo.</p>
      <Puntos columnas={4}>
        <Punto tono="cian" titulo="Disponible">En bancos y caja, y aparte lo que se debe en tarjetas de crédito.</Punto>
        <Punto tono="cian" titulo="Cartera por cobrar">Cuánto está vencido y qué porcentaje es. Se resalta si hay vencida.</Punto>
        <Punto tono="cian" titulo="Por pagar">El total, con cuánto está vencido.</Punto>
        <Punto tono="cian" titulo="Días de cobro">Cuánto tarda en promedio un cliente en pagar, con lo facturado en 90 días.</Punto>
      </Puntos>
      <Detalle titulo="Qué más hay en el Resumen">
        <Lista>
          <span>Ventas y gastos por mes, y entradas y salidas de caja, de los últimos 12 meses.</span>
          <span>Cartera por antigüedad.</span>
          <span>
            Ventas por línea de servicio, según cómo estén asignados los ítems en <a href={`${BASE}/conexion`}>Conexión</a>.
          </span>
          <span>Clientes con más ventas y clientes que más deben, con enlace a su ficha si existen como organización.</span>
          <span>Gastos por cuenta contable, y bancos, caja y tarjetas uno por uno.</span>
          <span>Lo que hay por cobrar y por pagar en los próximos 15 días.</span>
          <span>Un aviso si alguna factura espera respuesta de la DIAN o fue rechazada.</span>
        </Lista>
        <p>
          Cada gráfica tiene <Boton>Ver tabla</Boton> para leer las cifras exactas.
        </p>
      </Detalle>
    </>
  );
}

/* 4. Cartera ----------------------------------------------------------------- */

function Cartera() {
  return (
    <>
      <Lead>
        <strong>Cartera</strong> es lo que los clientes le deben a Antídoto; <strong>Por pagar</strong>, lo que Antídoto les debe a sus proveedores. Las dos se leen por antigüedad: cuántos días lleva vencido cada documento.
      </Lead>
      <EscenaAntiguedad />
      <Puntos>
        <Punto marca="1" titulo="Totales">
          Lo que hay por cobrar, cuánto está vencido (y qué porcentaje) y cuánto tiene más de 90 días, lo más difícil de cobrar.
        </Punto>
        <Punto marca="2" titulo="Antigüedad">
          Monto y número de facturas de cada tramo: al día, 1 a 30, 31 a 60, 61 a 90 y más de 90 días.
        </Punto>
        <Punto marca="3" titulo="Quién debe más">
          Los 10 clientes con más saldo, con lo que tienen vencido. En Por pagar, los proveedores.
        </Punto>
        <Punto marca="4" titulo="La lista">
          Cada documento abierto con su vencimiento y días de mora, filtrable por tramo. <Boton>Descargar CSV</Boton> la baja para Excel.
        </Punto>
      </Puntos>
      <Nota titulo="Cómo usarla en la semana">
        <p>Empieza por el tramo de más de 90 días y los clientes que más deben. Para planear pagos, mira en el Resumen lo que vence en los próximos 15 días.</p>
      </Nota>
    </>
  );
}

/* 5. Facturas ---------------------------------------------------------------- */

function Facturas() {
  return (
    <>
      <Lead>Todas las facturas de venta, de la más reciente a la más antigua, con buscador y filtros. Arriba de la tabla dice cuántas cumplen el filtro, con su total y su saldo.</Lead>
      <EscenaFiltros />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Buscar">
          Por número de factura, nombre del cliente o NIT.
        </Punto>
        <Punto marca="2" titulo="Fechas">
          <Boton>Desde</Boton> y <Boton>Hasta</Boton> limitan por fecha de emisión.
        </Punto>
        <Punto marca="3" titulo="Estado">
          Todas, Por cobrar, Vencidas, Pagadas, DIAN pendiente o rechazada, y Anuladas.
        </Punto>
      </Puntos>
      <Detalle titulo="Qué dice cada columna">
        <Tabla
          cabeza={['Columna', 'Qué dice']}
          filas={[
            ['Factura', 'El número y, si está vinculada a un proyecto, su código con enlace'],
            ['Cliente', 'Nombre y NIT, con enlace a la ficha si existe como organización'],
            ['Fecha', 'La fecha de emisión'],
            ['Estado', 'Por cobrar, Vencida, Pagada, Anulada o Borrador'],
            ['DIAN', 'Aceptada, En espera o Rechazada'],
            ['Total', 'El valor en pesos; si se emitió en otra moneda, lo dice'],
            ['Saldo', 'Lo que falta por cobrar'],
          ]}
        />
        <p>
          La lista va por páginas y <Boton>Descargar CSV</Boton> baja la página que estás viendo.
        </p>
      </Detalle>
    </>
  );
}

/* 6. Gastos ------------------------------------------------------------------ */

function Gastos() {
  return (
    <>
      <Lead>En qué se va la plata, con el mismo selector de periodo del Resumen.</Lead>
      <EscenaGastos />
      <Puntos>
        <Punto marca="1" titulo="Total y comparación">
          Los gastos del periodo frente al anterior, y la cuenta contable más grande.
        </Punto>
        <Punto marca="2" titulo="Por mes">
          Cómo se mueven los gastos mes a mes.
        </Punto>
        <Punto marca="3" titulo="Proveedores">
          Los que más compras tienen, con el número de documentos.
        </Punto>
        <Punto marca="4" titulo="Por cuenta contable">
          El detalle completo, con <Boton>Descargar CSV</Boton>.
        </Punto>
      </Puntos>
      <p class="leccion-nota">Un gasto cuenta en el periodo por su fecha en Alegra. Los egresos registrados directo contra una cuenta, sin factura de proveedor, también suman en esa cuenta.</p>
    </>
  );
}

/* 7. Estados financieros ----------------------------------------------------- */

function Estados() {
  return (
    <>
      <Lead>
        Los reportes oficiales que calcula Alegra con su contabilidad: <strong>estado de resultados</strong>, <strong>balance general</strong> y <strong>flujo de caja</strong>. Se conectan una vez y se consultan cuando quieras.
      </Lead>
      <EscenaEstados />
      <Sub>Consultar un reporte</Sub>
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Elige el reporte">
          Resultados, balance o flujo de caja.
        </Punto>
        <Punto marca="2" titulo="Pon las fechas">
          El balance pide la <Boton>Fecha de corte</Boton>; los otros, <Boton>Desde</Boton> y <Boton>Hasta</Boton>, hasta 3 años.
        </Punto>
        <Punto marca="3" titulo={<Boton>Consultar</Boton>}>
          Sale una tabla por cuentas con subtotales. Se guarda una hora; <Boton>Calcular de nuevo</Boton> la refresca.
        </Punto>
      </Puntos>
      <Nota titulo="¿Tablero o estados financieros?">
        <p>Para saber cómo va el mes, el Resumen basta. Para una cifra que vas a presentar a un banco, a un socio o a la DIAN, usa los estados financieros: incluyen ajustes, depreciaciones, nómina y causaciones que no son facturas.</p>
      </Nota>
    </>
  );
}

/* 8. En el resto del panel --------------------------------------------------- */

function EnElPanel() {
  return (
    <>
      <Lead>Con Alegra conectada, las cifras aparecen también donde ya trabajas, y el cliente puede ver sus facturas en su portal.</Lead>
      <Puntos>
        <Punto marca={<Icono nombre="inicio" />} titulo="Inicio">
          Ventas del mes, disponible en bancos y caja, y cartera vencida.
        </Punto>
        <Punto marca={<Icono nombre="buscar" />} titulo="Buscador (Ctrl + K)">
          Encuentra facturas por número, cliente o NIT y las abre en Finanzas.
        </Punto>
        <Punto marca={<Icono nombre="organizaciones" />} titulo="Ficha de la organización">
          Facturado este año y en total, saldo, vencido y las cinco facturas más recientes.
        </Punto>
        <Punto marca={<Icono nombre="proyectos" />} titulo="Ficha del proyecto">
          Valor, facturado, cobrado y lo que falta por facturar. Aquí se vinculan las facturas.
        </Punto>
      </Puntos>
      <Sub>Todo se une por el NIT</Sub>
      <EscenaNit />
      <Nota tipo="importante" titulo="Si una organización no muestra facturas">
        <p>Revisa que tenga NIT en su ficha y que sea el mismo con el que se factura en Alegra. Puntos, espacios y dígito de verificación no importan.</p>
      </Nota>
      <Detalle titulo="Vincular facturas a un proyecto">
        <p>
          Alegra no sabe de proyectos, así que se vinculan a mano. En la ficha del proyecto, la tarjeta <em>Facturación</em> ofrece las 30 facturas más recientes de su organización que no están en ningún proyecto (sin borradores ni
          anuladas). Eliges una y pulsas <Boton>Vincular</Boton>; <Boton>Quitar</Boton> la desvincula. Una factura vinculada muestra el código del proyecto en Facturas.
        </p>
      </Detalle>
      <Sub>Facturas en el portal de clientes</Sub>
      <EscenaPortal />
      <Puntos columnas={3}>
        <Punto marca="1" titulo="Apagado de entrada">
          Se enciende con la casilla en Conexión.
        </Punto>
        <Punto marca="2" titulo="Solo lo suyo">
          Cada cliente ve las facturas emitidas al NIT de su organización, sin borradores ni anuladas.
        </Punto>
        <Punto marca="3" titulo="PDF comprobado">
          Antes de entregarlo, el panel vuelve a confirmar con Alegra que la factura es de ese cliente.
        </Punto>
      </Puntos>
      <Nota tipo="importante" titulo="Antes de encenderlo">
        <p>Revisa el NIT de cada organización: uno equivocado mostraría facturas a quien no corresponde, o ninguna.</p>
      </Nota>
    </>
  );
}

/* 9. Conexión y puesta en marcha --------------------------------------------- */

function Conexion() {
  return (
    <>
      <Lead>La sala de máquinas de Finanzas. Solo la gestionan Admin y el equipo técnico. Hoy Finanzas está construido y apagado: se enciende una vez con estos pasos.</Lead>
      <EscenaPuesta />
      <Nota tipo="importante" titulo="El token es una llave">
        <p>Da acceso a la información de Alegra. No lo pegues en chats grupales ni en correos con copia. Si se filtra, genera uno nuevo en Alegra y el anterior deja de servir.</p>
      </Nota>
      <Sub>Lo que hay en Conexión</Sub>
      <Puntos>
        <Punto marca="1" titulo="Cuenta de Alegra">
          Empresa, NIT y moneda, la última sincronización y <Boton>Probar conexión</Boton>.
        </Punto>
        <Punto marca="2" titulo="Copia local">
          Cuántos documentos hay de cada tipo y si el recorrido está completo o en curso.
        </Punto>
        <Punto marca="3" titulo="Avisos de Alegra">
          <Boton>Activar avisos</Boton> o <Boton>Quitar avisos</Boton>.
        </Punto>
        <Punto marca="4" titulo="Estados financieros">
          <Boton>Conectar con Alegra</Boton> o <Boton>Desconectar</Boton>, y quién la conectó.
        </Punto>
        <Punto marca="5" titulo="Facturas en el portal">
          La casilla que las muestra u oculta.
        </Punto>
        <Punto marca="6" titulo="Ítems y líneas de servicio">
          A cada ítem vendido le eliges su línea; lo que no tenga sale como <em>Sin asignar</em>. Vale también para las facturas viejas.
        </Punto>
      </Puntos>
      <Detalle titulo="Los pasos con detalle">
        <ol class="lista-manual">
          <li>Confirmar que el plan de Alegra incluye la integración con otras aplicaciones (API). Sin eso, Alegra rechaza la conexión.</li>
          <li>Con un usuario de Alegra que vea ventas, compras, pagos y bancos, sacar el token en la configuración de Alegra, sección de integraciones, y entregarlo con el correo del usuario al equipo técnico por un canal privado.</li>
          <li>El equipo técnico guarda el correo, el token y una clave de cifrado en Vercel y vuelve a publicar.</li>
          <li>
            <Boton>Probar conexión</Boton>: debe aparecer el nombre y el NIT de Antídoto.
          </li>
          <li>
            <Boton>Sincronizar ahora</Boton> hasta que la Copia local diga <em>Completa</em> en todos los tipos.
          </li>
          <li>
            <Boton>Activar avisos</Boton>.
          </li>
          <li>
            <Boton>Conectar con Alegra</Boton>: Alegra abre su página, inicias sesión y autorizas, y vuelves solo al panel. Pide permiso de propietario de la cuenta, aunque el panel solo lee.
          </li>
          <li>Asignar cada ítem a su línea, revisar el NIT de las organizaciones y, si se quiere, encender las facturas en el portal.</li>
        </ol>
      </Detalle>
    </>
  );
}

/* 10. Dudas y errores -------------------------------------------------------- */

const DUDAS: [string, string][] = [
  ['¿Por qué el resultado aproximado no coincide con el estado de resultados?', 'El tablero resta gastos de ventas con los documentos copiados. La contabilidad incluye además ajustes, depreciaciones, nómina y causaciones. Para decisiones contables, usa Estados financieros.'],
  ['Registré un pago en Alegra y no aparece.', 'Los pagos no tienen aviso. Pulsa Sincronizar ahora o espera la sincronización de cada 10 minutos con el panel abierto.'],
  ['Una organización no muestra facturas.', 'Revisa que tenga NIT en su ficha y que sea el mismo de Alegra.'],
  ['¿Puedo cambiar algo de Alegra desde el panel?', 'No. Todo cambio se hace en Alegra y llega al panel con la siguiente sincronización.'],
  ['El día 1 la comparación dice un porcentaje enorme.', '"Este mes" se compara con los mismos días del mes anterior: el día 1 es un día contra un día. La comparación se vuelve útil a medida que avanza el mes.'],
  ['Dice que la copia no está completa.', 'Pasa la primera vez o tras mucho tiempo sin abrir el panel. Pulsa Sincronizar ahora un par de veces, con un minuto entre una y otra.'],
];

const ERRORES: [string, string][] = [
  ['Alegra todavía no está conectada', 'Faltan el correo y el token en Vercel. Ver Conexión y puesta en marcha.'],
  ['Alegra rechazó el correo o el token', 'El token se renovó o el usuario cambió. Saca uno nuevo y pásaselo al equipo técnico.'],
  ['La cuenta está suspendida o el plan no incluye la integración', 'Revisa el plan y los pagos de la cuenta de Alegra.'],
  ['El usuario de Alegra no tiene permiso', 'Dale permiso para ver ventas, compras, pagos y bancos.'],
  ['Se alcanzó el límite de 150 consultas por minuto', 'Nada: sigue sola en el próximo minuto.'],
  ['Alegra está en mantenimiento o no respondió a tiempo', 'Intenta más tarde. Lo ya copiado se sigue viendo.'],
  ['Ya hay una sincronización en curso', 'Espera un momento y recarga la página.'],
  ['Los estados financieros piden conectar de nuevo', 'La autorización venció o se revocó. Pulsa Conectar con Alegra en Conexión.'],
];

const GLOSARIO: [string, string][] = [
  ['Cartera', 'Lo que los clientes deben por facturas abiertas.'],
  ['Vencida', 'Documento cuya fecha de pago ya pasó y sigue con saldo.'],
  ['Antigüedad', 'Días que lleva vencido un documento, en tramos de 30.'],
  ['Recaudo', 'Pagos recibidos de clientes en el periodo.'],
  ['Egreso', 'Pago que hace Antídoto a un proveedor o a una cuenta de gasto.'],
  ['Documento soporte', 'Compra a quien no factura electrónicamente.'],
  ['Nota crédito', 'Documento que anula o rebaja una factura. Se resta de las ventas.'],
  ['Estado DIAN', 'Aceptada, En espera o Rechazada, según la respuesta de la DIAN.'],
  ['Sincronización', 'Traer al panel lo último de Alegra.'],
  ['Avisos (webhooks)', 'Mensajes que Alegra le manda al panel cuando cambia una factura.'],
  ['Token', 'La llave que Alegra le da a un usuario para que otra aplicación lea su información.'],
];

function Dudas() {
  return (
    <>
      <Lead>Respuestas rápidas, qué hacer con cada mensaje de error y las palabras del módulo. Si el problema sigue, escríbele al equipo técnico con una captura y la hora en que pasó.</Lead>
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

const gestion = { permiso: 'finanzas.gestionar' } as const;

export const lecciones: Leccion[] = [
  { id: 'que-es', titulo: 'Qué es y qué alcance tiene', resumen: 'Qué preguntas responde, qué hace y qué no, y quién lo ve.', icono: 'finanzas', Contenido: QueEs },
  { id: 'datos', titulo: 'Cómo llegan los datos', resumen: 'La copia del panel y las tres vías que la mantienen al día.', icono: 'sistema', Contenido: Datos },
  { id: 'resumen', titulo: 'Resumen', resumen: 'El periodo, las cifras del periodo y la foto de hoy.', icono: 'grafica', pantalla: { href: '/admin/finanzas', texto: 'Abrir el Resumen' }, Contenido: Resumen },
  { id: 'cartera', titulo: 'Cartera y Por pagar', resumen: 'Quién debe, a quién se le debe y desde hace cuánto.', icono: 'personas', pantalla: { href: '/admin/finanzas/cartera', texto: 'Abrir Cartera' }, Contenido: Cartera },
  { id: 'facturas', titulo: 'Facturas', resumen: 'Buscar y filtrar todas las facturas de venta.', icono: 'buscar', pantalla: { href: '/admin/finanzas/facturas', texto: 'Abrir Facturas' }, Contenido: Facturas },
  { id: 'gastos', titulo: 'Gastos', resumen: 'En qué se va la plata, por cuenta y por proveedor.', icono: 'descargar', pantalla: { href: '/admin/finanzas/gastos', texto: 'Abrir Gastos' }, Contenido: Gastos },
  { id: 'estados', titulo: 'Estados financieros', resumen: 'Los reportes oficiales que calcula Alegra.', icono: 'aprobacion', pantalla: { href: '/admin/finanzas/estados', texto: 'Abrir Estados financieros' }, Contenido: Estados },
  { id: 'en-el-panel', titulo: 'En el resto del panel y el portal', resumen: 'Inicio, buscador, fichas, el cruce por NIT y el portal de clientes.', icono: 'organizaciones', Contenido: EnElPanel },
  { id: 'conexion', titulo: 'Conexión y puesta en marcha', resumen: 'Encender Finanzas y lo que se ajusta en Conexión.', icono: 'ajustes', pantalla: { href: '/admin/finanzas/conexion', texto: 'Abrir Conexión', ...gestion }, Contenido: Conexion },
  { id: 'dudas', titulo: 'Dudas, errores y glosario', resumen: 'Respuestas rápidas y qué hacer con cada mensaje.', icono: 'mas', Contenido: Dudas },
];

export { Portada };
