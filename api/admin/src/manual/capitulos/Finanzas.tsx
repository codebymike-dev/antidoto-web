// Capítulo del manual: Finanzas con Alegra. Cada apartado sigue una pantalla o una función real
// del módulo (src/finanzas/ en la API, vistas/Finanzas.tsx y FinanzasConexion.tsx en el panel).
// Si cambia el módulo, cambia este texto.
import { usePuede } from '../../sesion';
import { EscenaAntiguedad, EscenaEstados, EscenaFiltros, EscenaFlujo, EscenaNit, EscenaPortal, EscenaTablero } from '../escenas-finanzas';
import type { Apartado as TApartado } from '../indice';
import { Apartado, Boton, Ir, Nota, Tabla } from '../piezas';

export const apartados: TApartado[] = [
  { id: 'que-es', titulo: 'Qué es Finanzas' },
  { id: 'alcance', titulo: 'Alcance' },
  { id: 'datos', titulo: 'Cómo llega la información' },
  { id: 'resumen', titulo: 'Resumen' },
  { id: 'cartera', titulo: 'Cartera y Por pagar' },
  { id: 'facturas', titulo: 'Facturas' },
  { id: 'gastos', titulo: 'Gastos' },
  { id: 'estados', titulo: 'Estados financieros' },
  { id: 'conexion', titulo: 'Conexión' },
  { id: 'cruces', titulo: 'Finanzas en el resto del panel' },
  { id: 'portal', titulo: 'Facturas en el portal de clientes' },
  { id: 'puesta', titulo: 'Puesta en marcha' },
  { id: 'preguntas', titulo: 'Preguntas frecuentes' },
  { id: 'glosario', titulo: 'Glosario' },
  { id: 'fallas', titulo: 'Si algo falla' },
];

export default function CapituloFinanzas() {
  const puede = usePuede();
  const gestiona = puede('finanzas.gestionar');
  return (
    <>
      <Apartado id="que-es" titulo="Qué es Finanzas">
        <p>
          Finanzas es la sección del panel que muestra la situación financiera de Antídoto con los datos de Alegra, sin entrar a Alegra ni pedirle reportes al contador. Alegra es el programa de facturación electrónica y contabilidad donde
          Antídoto emite sus facturas ante la DIAN, registra compras y pagos y lleva sus bancos.
        </p>
        <p>El panel lee esa información y la ordena para responder las preguntas de todos los días:</p>
        <ul>
          <li>¿Cuánto vendimos y cuánto gastamos este mes, y cómo vamos frente al mes pasado?</li>
          <li>¿Cuánta plata hay hoy en bancos y caja?</li>
          <li>¿Quién nos debe, cuánto y desde hace cuánto?</li>
          <li>¿Qué tenemos que pagar y cuándo vence?</li>
          <li>¿Qué línea de servicio vende más?</li>
          <li>¿Cuánto le hemos facturado a un cliente o a un proyecto, y cuánto falta por cobrar?</li>
        </ul>
        <Nota tipo="importante" titulo="Alegra sigue siendo la fuente oficial">
          <p>Facturar, registrar pagos y llevar la contabilidad se hace en Alegra, como siempre. Lo que cambie allá aparece en el panel con la siguiente sincronización.</p>
        </Nota>
      </Apartado>

      <Apartado id="alcance" titulo="Alcance">
        <p>
          El panel <strong>solo lee</strong> de Alegra: nunca crea, cambia ni borra facturas, pagos, contactos ni asientos contables. Lo único que escribe allá son los avisos (webhooks) con los que le pide a Alegra que le avise cuando cambia
          una factura, y se pueden quitar en cualquier momento.
        </p>
        <h3>Qué datos se traen</h3>
        <Tabla
          cabeza={['Dato de Alegra', 'Para qué se usa en el panel']}
          filas={[
            ['Facturas de venta', 'Ventas, cartera, clientes, ventas por línea de servicio y estado ante la DIAN'],
            ['Notas crédito', 'Se restan de las ventas'],
            ['Facturas de proveedor y documentos soporte', 'Gastos, cuentas por pagar y proveedores'],
            ['Pagos recibidos', 'Recaudo'],
            ['Egresos (pagos que hace Antídoto)', 'Salidas de caja y gastos pagados directo a una cuenta contable'],
            ['Bancos, caja y tarjetas, con su saldo', 'Disponible hoy'],
            ['Estado de resultados, balance general y flujo de caja', 'Estados financieros oficiales, calculados por Alegra al momento'],
          ]}
        />
        <h3>Qué no hace</h3>
        <ul>
          <li>No factura ni registra pagos.</li>
          <li>
            No reemplaza la contabilidad. Las cifras del tablero son una lectura rápida para gerencia; las cifras contables oficiales están en <a href="#estados">Estados financieros</a>, que calcula Alegra.
          </li>
          <li>No trae nómina, inventario ni impuestos por declarar.</li>
        </ul>
        <h3>Quién entra</h3>
        <Tabla
          cabeza={['Rol', 'Qué puede hacer en Finanzas']}
          filas={[
            ['Admin', 'Todo: ver, sincronizar, conectar, activar los avisos, encender las facturas en el portal y asignar ítems a las líneas de servicio'],
            ['Dev (equipo técnico)', 'Lo mismo que Admin'],
            ['Comercial, Producción, Contenido y Solo lectura', 'No ven Finanzas ni sus cifras en Inicio, en el buscador o en las fichas'],
          ]}
        />
        <p class="suave">El valor de un proyecto frente a lo facturado solo lo ve quien tenga permiso para ver los valores de los proyectos.</p>
      </Apartado>

      <Apartado id="datos" titulo="Cómo llega la información">
        <p>
          El panel guarda una <strong>copia</strong> de los datos de Alegra y todas las pantallas leen de ella. Así responden rápido y no dependen de que Alegra esté disponible en ese instante. La copia se refresca por tres vías:
        </p>
        <EscenaFlujo />
        <Tabla
          cabeza={['Qué la dispara', 'Qué trae', 'Qué tan rápido']}
          filas={[
            ['Avisos de Alegra (si están activos)', 'La factura de venta o de proveedor que se creó, editó o borró', 'Segundos después del cambio'],
            ['Usar el panel', 'Un tramo de todo: facturas, compras, pagos, notas crédito y bancos', 'Como mucho cada 10 minutos, mientras alguien del equipo tenga el panel abierto'],
            [<Boton>Sincronizar ahora</Boton>, 'Un tramo más grande de todo', 'Al momento'],
          ]}
        />
        <p>Debajo del título de Finanzas siempre dice cuándo fue la última sincronización.</p>
        <Nota titulo="Para tener en cuenta">
          <ul>
            <li>
              <strong>Los pagos no tienen aviso.</strong> Un pago registrado en Alegra aparece en la siguiente sincronización: hasta 10 minutos con el panel abierto, o al momento con <Boton>Sincronizar ahora</Boton>.
            </li>
            <li>
              <strong>Si nadie abre el panel, no se sincroniza.</strong> Al entrar se pone al día solo. Funciona así porque el sitio corre en el plan gratis de Vercel, que no tiene tareas programadas.
            </li>
            <li>
              <strong>La primera copia tarda.</strong> Alegra entrega 30 documentos por consulta y permite 150 consultas por minuto. Con mucho historial, la primera copia completa puede pedir varias sincronizaciones; mientras tanto,
              Finanzas muestra un aviso de que las cifras pueden quedarse cortas.
            </li>
            <li>
              <strong>Lo borrado en Alegra también se va del panel</strong>, cuando dos recorridos completos seguidos ya no lo encuentran.
            </li>
            <li>
              <strong>Los estados financieros no usan la copia:</strong> se le piden a Alegra al consultarlos.
            </li>
          </ul>
        </Nota>
      </Apartado>

      <Apartado id="resumen" titulo="Resumen">
        <p>Es la primera pestaña: la foto general del negocio en una sola pantalla. Lo primero es elegir el periodo.</p>
        <EscenaTablero />
        <h3>El periodo</h3>
        <Tabla
          cabeza={['Periodo', 'Qué abarca', 'Con qué se compara']}
          filas={[
            ['Este mes', 'Del 1 del mes a hoy', 'Los mismos días del mes anterior'],
            ['Mes anterior', 'El mes pasado completo', 'El mes antes de ese'],
            ['Trimestre', 'Del inicio del trimestre a hoy', 'Los mismos días del trimestre anterior'],
            ['Este año', 'Del 1 de enero a hoy', 'Los mismos días del año pasado'],
            ['Últimos 12 meses', 'Los 12 meses que terminan hoy', 'Los 12 meses anteriores'],
          ]}
        />
        <h3>Resultado del periodo</h3>
        <ul>
          <li>
            <strong>Ventas:</strong> lo facturado sin impuestos, menos las notas crédito. No cuenta borradores ni facturas anuladas.
          </li>
          <li>
            <strong>Gastos:</strong> facturas de proveedor y documentos soporte no anulados, más los egresos pagados directo a una cuenta contable.
          </li>
          <li>
            <strong>Resultado aproximado:</strong> ventas menos gastos. Es orientativo; el resultado oficial está en Estados financieros.
          </li>
          <li>
            <strong>Recaudo:</strong> los pagos recibidos de clientes en el periodo.
          </li>
        </ul>
        <p>Cada cifra dice cuánto más o cuánto menos es frente al periodo con el que se compara.</p>
        <h3>Situación hoy</h3>
        <p>Estas cifras no dependen del periodo: son la foto de hoy.</p>
        <ul>
          <li>
            <strong>Disponible en bancos y caja</strong>, y aparte lo que se debe en tarjetas de crédito.
          </li>
          <li>
            <strong>Cartera por cobrar</strong>, con cuánto está vencido y qué porcentaje es. Se resalta cuando hay cartera vencida.
          </li>
          <li>
            <strong>Cuentas por pagar</strong>, con cuánto está vencido.
          </li>
          <li>
            <strong>Días promedio de cobro:</strong> cuánto tarda en promedio un cliente en pagar, calculado con la cartera frente a lo facturado en los últimos 90 días.
          </li>
        </ul>
        <h3>Gráficas y listas</h3>
        <ul>
          <li>Ventas y gastos por mes, y entradas y salidas de caja por mes, de los últimos 12 meses.</li>
          <li>Cartera por antigüedad.</li>
          <li>
            Ventas por línea de servicio, según cómo estén asignados los ítems en <a href="#conexion">Conexión</a>.
          </li>
          <li>Clientes con más ventas y clientes que más deben.</li>
          <li>Gastos por cuenta contable.</li>
          <li>Bancos, caja y tarjetas, uno por uno, con su saldo.</li>
          <li>Lo que hay por cobrar y por pagar en los próximos 15 días.</li>
        </ul>
        <p>
          Si alguna factura sigue esperando respuesta de la DIAN o fue rechazada, aparece un aviso con el enlace para verlas. Cada gráfica tiene <Boton>Ver tabla</Boton> para leer las cifras exactas, y un cliente que ya existe como
          organización en el panel aparece con enlace a su ficha.
        </p>
        <Ir href="/admin/finanzas">Abrir el Resumen</Ir>
      </Apartado>

      <Apartado id="cartera" titulo="Cartera y Por pagar">
        <p>
          <strong>Cartera</strong> es todo lo que los clientes le deben a Antídoto por facturas abiertas. <strong>Por pagar</strong> es lo mismo del lado de los proveedores. Las dos pantallas se leen igual: por antigüedad, es decir,
          por cuántos días lleva vencido cada documento.
        </p>
        <EscenaAntiguedad />
        <h3>Qué muestra Cartera</h3>
        <ul>
          <li>El total por cobrar, cuánto está vencido (y qué porcentaje del total) y cuánto tiene más de 90 días, que es lo más difícil de cobrar.</li>
          <li>La cartera por antigüedad, con el monto y el número de facturas de cada tramo.</li>
          <li>Los 10 clientes que más deben, con lo que tienen vencido.</li>
          <li>La lista de facturas abiertas con su vencimiento y los días de mora. Arriba de la lista puedes filtrar por tramo.</li>
        </ul>
        <h3>Qué muestra Por pagar</h3>
        <p>Lo mismo con los proveedores: total, vencido, antigüedad, los proveedores con más saldo y la lista de documentos abiertos.</p>
        <p>
          Las dos tienen <Boton>Descargar CSV</Boton>, que baja la lista en un archivo que se abre directo en Excel, por ejemplo para mandársela al contador o para hacer la ronda de cobro.
        </p>
        <Nota titulo="Cómo usarla en la semana">
          <p>Revisa primero el tramo de más de 90 días y los clientes que más deben: son los cobros que más conviene mover. En Por pagar, la lista de los próximos 15 días del Resumen ayuda a planear los pagos.</p>
        </Nota>
        <Ir href="/admin/finanzas/cartera">Abrir Cartera</Ir>
      </Apartado>

      <Apartado id="facturas" titulo="Facturas">
        <p>Todas las facturas de venta, de la más reciente a la más antigua, con buscador y filtros.</p>
        <EscenaFiltros />
        <ul>
          <li>
            <strong>Buscar</strong> por número de factura, nombre del cliente o NIT.
          </li>
          <li>
            <strong>Fechas:</strong> <Boton>Desde</Boton> y <Boton>Hasta</Boton> limitan por fecha de emisión.
          </li>
          <li>
            <strong>Estado:</strong> Todas, Por cobrar, Vencidas, Pagadas, DIAN pendiente o rechazada, y Anuladas.
          </li>
        </ul>
        <p>Arriba de la tabla ves cuántas facturas cumplen el filtro, con su total y su saldo. Cada fila muestra:</p>
        <Tabla
          cabeza={['Columna', 'Qué dice']}
          filas={[
            ['Factura', 'El número y, si está vinculada a un proyecto, el código del proyecto con enlace'],
            ['Cliente', 'El nombre y el NIT; con enlace a la ficha si el cliente existe como organización'],
            ['Fecha', 'La fecha de emisión'],
            ['Estado', 'Por cobrar, Vencida, Pagada, Anulada o Borrador'],
            ['DIAN', 'Aceptada, En espera o Rechazada'],
            ['Total', 'El valor de la factura en pesos; si se emitió en otra moneda, lo dice'],
            ['Saldo', 'Lo que falta por cobrar'],
          ]}
        />
        <p>
          La lista va por páginas. <Boton>Descargar CSV</Boton> baja la página que estás viendo.
        </p>
        <Ir href="/admin/finanzas/facturas">Abrir Facturas</Ir>
      </Apartado>

      <Apartado id="gastos" titulo="Gastos">
        <p>En qué se va la plata, con el mismo selector de periodo del Resumen.</p>
        <ul>
          <li>Los gastos del periodo frente al periodo anterior, y la cuenta contable más grande.</li>
          <li>Los gastos por mes.</li>
          <li>Los proveedores con más compras, con el número de documentos.</li>
          <li>El detalle por cuenta contable, con descarga en CSV.</li>
        </ul>
        <p>
          Un gasto cuenta en el periodo por su fecha en Alegra. Los egresos que se registran directo contra una cuenta contable (sin factura de proveedor) también suman, y se ven en esa cuenta.
        </p>
        <Ir href="/admin/finanzas/gastos">Abrir Gastos</Ir>
      </Apartado>

      <Apartado id="estados" titulo="Estados financieros">
        <p>
          Son los reportes oficiales que calcula Alegra con su contabilidad: <strong>estado de resultados</strong>, <strong>balance general</strong> y <strong>flujo de caja</strong>. Para usarlos hay que conectarlos una sola vez desde{' '}
          <a href="#conexion">Conexión</a>; después se consultan cuando quieras.
        </p>
        <EscenaEstados />
        <h3>Cómo consultar un reporte</h3>
        <ol>
          <li>Elige el reporte.</li>
          <li>
            Pon las fechas. El balance general pide solo la <Boton>Fecha de corte</Boton>; los otros dos, <Boton>Desde</Boton> y <Boton>Hasta</Boton>, con un máximo de 3 años.
          </li>
          <li>
            Pulsa <Boton>Consultar</Boton>.
          </li>
        </ol>
        <p>
          El resultado sale como tabla por cuentas, con sus subtotales. Una consulta se guarda una hora para no repetirle la pregunta a Alegra; si registraste algo hace poco y quieres verlo, usa <Boton>Calcular de nuevo</Boton>.
        </p>
        <Nota titulo="Tablero o estados financieros">
          <p>
            Para saber cómo va el mes, el Resumen basta. Para una cifra que vas a presentar a un banco, a un socio o a la DIAN, usa los estados financieros: incluyen ajustes, depreciaciones, nómina y causaciones que no son facturas.
          </p>
        </Nota>
        <Ir href="/admin/finanzas/estados">Abrir Estados financieros</Ir>
      </Apartado>

      <Apartado id="conexion" titulo="Conexión">
        <p>La sala de máquinas de Finanzas. Solo la gestiona una persona con rol Admin (o el equipo técnico).</p>
        <Tabla
          cabeza={['Tarjeta', 'Para qué sirve']}
          filas={[
            ['Cómo conectar Alegra', 'Los pasos, mientras falte algo por configurar'],
            [
              'Cuenta de Alegra',
              <>
                Empresa, NIT y moneda que reporta Alegra, la última sincronización y <Boton>Probar conexión</Boton>
              </>,
            ],
            ['Copia local', 'Cuántos documentos de cada tipo hay copiados y si el último recorrido está completo o en curso'],
            [
              'Avisos de Alegra (webhooks)',
              <>
                <Boton>Activar avisos</Boton> o <Boton>Quitar avisos</Boton>. Con ellos, una factura nueva o editada llega al panel en segundos
              </>,
            ],
            [
              'Estados financieros oficiales',
              <>
                <Boton>Conectar con Alegra</Boton> o <Boton>Desconectar</Boton>, y quién la conectó
              </>,
            ],
            ['Facturas en el portal de clientes', 'La casilla que muestra u oculta las facturas en el portal'],
            ['Ítems y líneas de servicio', 'A cada producto o servicio de Alegra le asignas su línea de servicio'],
          ]}
        />
        <h3>Ítems y líneas de servicio</h3>
        <p>
          Alegra no sabe qué línea de servicio de Antídoto es cada ítem que se factura. En esta tarjeta aparecen los ítems vendidos, con el monto y el número de líneas facturadas, y a cada uno le eliges su línea. Con eso funciona la
          gráfica de ventas por línea del Resumen; lo que no tenga línea sale como <em>Sin asignar</em>. El cambio se aplica al momento y vale también para las facturas viejas.
        </p>
        {gestiona && <Ir href="/admin/finanzas/conexion">Abrir Conexión</Ir>}
      </Apartado>

      <Apartado id="cruces" titulo="Finanzas en el resto del panel">
        <p>Con Alegra conectada, la información financiera aparece también donde ya trabajas:</p>
        <Tabla
          cabeza={['Dónde', 'Qué muestra', 'Qué puedes hacer']}
          filas={[
            ['Inicio', 'Ventas del mes, disponible en bancos y caja, y cartera vencida', 'Ir a Finanzas con un clic'],
            ['Buscador (Ctrl + K)', 'Facturas de Alegra por número, cliente o NIT', 'Abrir la factura en Finanzas'],
            ['Ficha de la organización', 'Facturado este año y en total, saldo por cobrar, vencido, última factura y las cinco más recientes', 'Ver en Finanzas todas sus facturas'],
            ['Ficha del proyecto', 'Valor del proyecto, facturado, cobrado, por cobrar y lo que falta por facturar', 'Vincular facturas de la organización al proyecto, o quitarlas'],
          ]}
        />
        <h3>El cruce por NIT</h3>
        <p>
          Una organización del panel se une con sus facturas de Alegra por el <strong>NIT</strong>. El panel lo compara sin puntos, espacios ni dígito de verificación, así que "900.123.456-7" y "900123456" son el mismo.
        </p>
        <EscenaNit />
        <Nota tipo="importante" titulo="Si una organización no muestra facturas">
          <p>Revisa que tenga NIT en su ficha y que sea el mismo con el que se factura en Alegra. Sin NIT, la tarjeta de Facturación pide agregarlo.</p>
        </Nota>
        <h3>Facturas de un proyecto</h3>
        <p>
          Alegra no sabe de proyectos, así que las facturas se vinculan a mano: en la ficha del proyecto, la tarjeta <em>Facturación</em> ofrece las 30 facturas más recientes de su organización que todavía no están en ningún proyecto (sin borradores ni anuladas). Eliges una y
          pulsas <Boton>Vincular</Boton>; con <Boton>Quitar</Boton> se desvincula. La tarjeta suma lo facturado (con y sin impuestos), lo cobrado y lo que falta por facturar frente al valor del proyecto. Una factura vinculada muestra el
          código del proyecto en la lista de Facturas.
        </p>
      </Apartado>

      <Apartado id="portal" titulo="Facturas en el portal de clientes">
        <p>
          El portal de clientes es donde cada empresa ve sus proyectos y entregables. Si lo enciendes, también ve sus facturas: número, fecha, total, saldo, estado (pagada, pendiente o vencida) y el botón para descargar el PDF, que se
          le pide a Alegra en ese momento.
        </p>
        <EscenaPortal />
        <ul>
          <li>
            Está <strong>apagado</strong> hasta que marques la casilla en Conexión.
          </li>
          <li>Cada cliente ve solo las facturas emitidas al NIT de su organización. No ve borradores ni facturas anuladas.</li>
          <li>Antes de entregar el PDF, el panel vuelve a comprobar con Alegra que la factura sea de ese cliente.</li>
        </ul>
        <Nota tipo="importante" titulo="Antes de encenderlo">
          <p>Revisa que cada organización tenga el NIT correcto: un NIT equivocado mostraría facturas a quien no corresponde, o ninguna.</p>
        </Nota>
      </Apartado>

      <Apartado id="puesta" titulo="Puesta en marcha">
        <p>Finanzas ya está construido y apagado. Se enciende con el token de Alegra y unos pasos en el panel. Mientras tanto, la sección muestra cómo conectarla y no le consulta nada a Alegra.</p>
        <h3>Lo que hace la gerencia</h3>
        <ol>
          <li>Confirmar que el plan de Alegra de Antídoto incluye la integración con otras aplicaciones (API). Sin eso, Alegra rechaza la conexión.</li>
          <li>Con un usuario de Alegra que vea ventas, compras, pagos y bancos, sacar el token de la API en la configuración de Alegra, en la sección de integraciones.</li>
          <li>Entregar el correo de ese usuario y el token al equipo técnico por un canal privado.</li>
        </ol>
        <Nota tipo="importante" titulo="El token es una llave">
          <p>Da acceso a la información de Alegra. No lo pegues en chats grupales ni en correos con copia. Si se filtra, genera uno nuevo en Alegra y el anterior deja de servir.</p>
        </Nota>
        <h3>Lo que hace el equipo técnico</h3>
        <ol start={4}>
          <li>Guarda el correo, el token y una clave de cifrado en Vercel y vuelve a publicar el sitio.</li>
        </ol>
        <h3>En el panel, en Finanzas, Conexión</h3>
        <ol start={5}>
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
            <Boton>Conectar con Alegra</Boton> en Estados financieros oficiales. Alegra abre su página para que inicies sesión y autorices; al aceptar vuelves solo al panel. Alegra pide permiso de propietario de la cuenta, aunque el panel
            solo lee.
          </li>
          <li>En Ítems y líneas de servicio, asignar cada ítem a su línea.</li>
          <li>Revisar el NIT de las organizaciones y, si se quiere, encender las facturas en el portal de clientes.</li>
        </ol>
      </Apartado>

      <Apartado id="preguntas" titulo="Preguntas frecuentes">
        <div class="preguntas-manual">
          <details>
            <summary>¿Por qué el resultado aproximado no coincide con el estado de resultados?</summary>
            <p>El tablero resta los gastos de las ventas con los documentos copiados. La contabilidad incluye además ajustes, depreciaciones, nómina y causaciones que no son facturas. Para decisiones contables, usa Estados financieros.</p>
          </details>
          <details>
            <summary>Registré un pago en Alegra y no aparece.</summary>
            <p>Los pagos no tienen aviso. Pulsa Sincronizar ahora, o espera a la sincronización de cada 10 minutos con el panel abierto.</p>
          </details>
          <details>
            <summary>Una organización no muestra facturas.</summary>
            <p>Revisa que tenga NIT en su ficha y que sea el mismo de Alegra. El panel lo compara sin puntos ni dígito de verificación.</p>
          </details>
          <details>
            <summary>¿Puedo cambiar algo de Alegra desde el panel?</summary>
            <p>No. Todo cambio se hace en Alegra y llega al panel con la siguiente sincronización.</p>
          </details>
          <details>
            <summary>El día 1 la comparación dice un porcentaje enorme.</summary>
            <p>"Este mes" se compara con los mismos días del mes anterior. El día 1 es un solo día contra un solo día, y cualquier diferencia se ve enorme. La comparación se vuelve útil a medida que avanza el mes.</p>
          </details>
          <details>
            <summary>Dice que la copia no está completa.</summary>
            <p>Pasa la primera vez o después de mucho tiempo sin abrir el panel. Pulsa Sincronizar ahora un par de veces, con un minuto entre una y otra, hasta que el aviso desaparezca.</p>
          </details>
          <details>
            <summary>¿Quién más del equipo puede ver estas cifras?</summary>
            <p>Solo las personas con rol Admin y el equipo técnico. Los demás roles no ven Finanzas en ninguna parte del panel.</p>
          </details>
        </div>
      </Apartado>

      <Apartado id="glosario" titulo="Glosario">
        <dl class="glosario">
          <dt>Cartera</dt>
          <dd>Lo que los clientes deben por facturas abiertas.</dd>
          <dt>Vencida</dt>
          <dd>Factura o documento cuya fecha de pago ya pasó y sigue con saldo.</dd>
          <dt>Antigüedad</dt>
          <dd>Días que lleva vencido un documento, agrupados en tramos de 30.</dd>
          <dt>Recaudo</dt>
          <dd>Pagos recibidos de clientes en el periodo.</dd>
          <dt>Egreso</dt>
          <dd>Pago que hace Antídoto a un proveedor o a una cuenta de gasto.</dd>
          <dt>Documento soporte</dt>
          <dd>Compra a quien no factura electrónicamente, registrada en Alegra.</dd>
          <dt>Nota crédito</dt>
          <dd>Documento que anula o rebaja una factura. Se resta de las ventas.</dd>
          <dt>Estado DIAN</dt>
          <dd>Aceptada, En espera o Rechazada, según la respuesta de la DIAN a la factura electrónica.</dd>
          <dt>Sincronización</dt>
          <dd>Traer al panel lo último de Alegra.</dd>
          <dt>Avisos (webhooks)</dt>
          <dd>Mensajes que Alegra le manda al panel cuando cambia una factura.</dd>
          <dt>Token</dt>
          <dd>La llave que Alegra le da a un usuario para que otra aplicación lea su información.</dd>
        </dl>
      </Apartado>

      <Apartado id="fallas" titulo="Si algo falla">
        <p>Cuando algo sale mal, el panel lo dice con un mensaje. Estos son los posibles y qué hacer con cada uno:</p>
        <Tabla
          cabeza={['Mensaje', 'Qué hacer']}
          filas={[
            ['Alegra todavía no está conectada', 'Faltan el correo y el token en Vercel. Ver Puesta en marcha.'],
            ['Alegra rechazó el correo o el token', 'El token se renovó o el usuario cambió. Saca un token nuevo y pásaselo al equipo técnico.'],
            ['La cuenta está suspendida o el plan no incluye la integración', 'Revisa el plan y los pagos de la cuenta de Alegra.'],
            ['El usuario de Alegra no tiene permiso', 'Dale a ese usuario permiso para ver ventas, compras, pagos y bancos.'],
            ['Se alcanzó el límite de 150 consultas por minuto', 'Nada: sigue sola en el próximo minuto.'],
            ['Alegra está en mantenimiento o no respondió a tiempo', 'Intenta más tarde. Lo ya copiado se sigue viendo.'],
            ['Ya hay una sincronización en curso', 'Espera un momento y recarga la página.'],
            ['Los estados financieros piden conectar de nuevo', 'La autorización venció o se revocó en Alegra. Pulsa Conectar con Alegra en Conexión.'],
          ]}
        />
        <p>Si el problema sigue, escríbele al equipo técnico con una captura de la pantalla y la hora en que pasó.</p>
      </Apartado>
    </>
  );
}
