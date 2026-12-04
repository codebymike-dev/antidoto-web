// Escenas del capítulo de Sistema. Son ilustraciones con estados y conteos de ejemplo. El estado
// final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const SERVICIOS_ESCENA = [
  { nombre: 'Correo (Resend)', ok: true },
  { nombre: 'Chat con IA', ok: true },
  { nombre: 'Publicar desde el panel', ok: true },
  { nombre: 'Plataforma de misiones', ok: false },
  { nombre: 'Archivos de proyectos', ok: true },
];

export function EscenaServicios() {
  return (
    <Escena
      titulo="La tarjeta Servicios revisa uno por uno lo que la API necesita para funcionar. Cada servicio recibe una insignia: Configurado en verde o Falta en naranja. En el ejemplo, todo está configurado menos la plataforma de misiones, que se resalta."
      nota="Estado de ejemplo. Solo dice si la configuración está, nunca su valor."
    >
      <ul class="es-pantalla es-conv-lista es-sis-servicios">
        {SERVICIOS_ESCENA.map((s, i) => (
          <li style={v(i)} class={s.ok ? undefined : 'es-sis-falta'}>
            <b>{s.nombre}</b>
            <span class="es-conv-insignia">
              <Insignia tono={s.ok ? 'exito' : 'alerta'}>{s.ok ? 'Configurado' : 'Falta'}</Insignia>
            </span>
          </li>
        ))}
      </ul>
    </Escena>
  );
}

const SERVICIOS = [
  { clave: 'correo', texto: 'Correo', falta: 'No salen correos: ni los enlaces para entrar al panel, ni los avisos al equipo, ni las campañas.', quien: 'Es el más importante: sin él solo entra quien ya tiene la sesión abierta o el equipo técnico con GitHub.' },
  { clave: 'eventos', texto: 'Eventos de correo', falta: 'Los correos salen, pero el panel no se entera de entregas, aperturas, rebotes ni quejas.', quien: 'Afecta las cifras de las campañas y la limpieza de la lista.' },
  { clave: 'chat', texto: 'Chat con IA', falta: 'El chat del sitio no responde y la burbuja ofrece solo WhatsApp.', quien: 'El sitio sigue funcionando.' },
  { clave: 'blob', texto: 'Imágenes y archivos', falta: 'No se pueden subir imágenes al contenido ni archivos a los entregables.', quien: 'Lo ya subido no se pierde si vuelve la configuración.' },
  { clave: 'publicar', texto: 'Publicar desde el panel', falta: 'El botón Publicar el sitio no hace nada: los cambios de contenido no llegan al sitio.', quien: 'El contenido se puede seguir editando.' },
  { clave: 'misiones', texto: 'Misiones', falta: 'La pantalla Misiones dice que no está conectada y la ficha de cada organización no muestra sus actividades.', quien: 'Lo demás del panel funciona igual.' },
  { clave: 'github', texto: 'Acceso de desarrollo', falta: 'El equipo técnico no puede entrar con GitHub.', quien: 'El resto del equipo entra normal con su correo.' },
  { clave: 'sal', texto: 'Sal del hash de IP', falta: 'Los límites por visitante funcionan, pero la huella que se guarda de cada IP es menos privada.', quien: 'No se nota en el uso diario.' },
] as const;

/** Selector de servicios: qué deja de funcionar si falta cada uno. */
export function ServiciosInteractivo() {
  const [sel, setSel] = useState(0);
  const r = SERVICIOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un servicio">
        {SERVICIOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Si dice Falta</dt>
          <dd>{r.falta}</dd>
        </div>
        <div>
          <dt>Para tener en cuenta</dt>
          <dd>{r.quien}</dd>
        </div>
      </dl>
    </div>
  );
}

const TAREAS = ['Campañas programadas', 'Lotes de correos', 'Invitaciones', 'Avisos de sin respuesta', 'Recordatorios', 'Conversaciones vencidas', 'Copia de Alegra'];

export function EscenaPendientes() {
  return (
    <Escena
      titulo="No hay tareas que corran solas a una hora fija. Cuando alguien del equipo usa el panel, y como mucho una vez cada 5 minutos, la API revisa lo pendiente en orden: campañas programadas, lotes de correos, invitaciones, avisos de solicitudes sin respuesta, recordatorios, conversaciones vencidas y la copia de Alegra. Al final anota la revisión."
      nota="Lo pendiente corre después de responderte: no hace más lento el panel."
    >
      <div class="es-sis-pend">
        <div class="es-sis-disparo">
          <small>Alguien usa el panel</small>
          <b>Cada 5 minutos como mucho</b>
        </div>
        <ol class="es-sis-tareas">
          {TAREAS.map((t, i) => (
            <li style={v(i)}>
              <span class="es-sis-check" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ol>
        <p class="es-sis-anota">Última revisión hace 2 minutos</p>
      </div>
    </Escena>
  );
}

const ESTADOS_PUB = [
  { estado: 'pendiente', que: 'El panel recibió el pedido', marca: 'Se agrupan 2 minutos', tono: 'apagado' },
  { estado: 'disparada', que: 'GitHub empezó a construir el sitio', marca: 'Ver en GitHub', tono: 'info' },
  { estado: 'listo', que: 'El sitio sale con los cambios', marca: 'Unos minutos después', tono: 'exito' },
];

export function EscenaPublicacion() {
  return (
    <Escena
      titulo="Al publicar el sitio, el pedido entra como pendiente; si llegan varios pedidos en 2 minutos, se juntan en uno. Luego pasa a disparada, cuando GitHub empieza a construir el sitio, y unos minutos después el sitio sale con los cambios. Si GitHub no responde, el panel lo reintenta hasta 3 veces antes de marcarlo como fallida."
      nota="Disparada quiere decir que la construcción empezó, no que terminó."
    >
      <ol class="es-camino-proy es-camino-tres es-camino-uno">
        {ESTADOS_PUB.map((p, i) => (
          <li style={v(i)} class={i === 2 ? 'es-en-portal' : undefined}>
            <small>{p.estado === 'listo' ? 'Sitio' : `Estado: ${p.estado}`}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
      <p class="es-sis-reintento">
        <Insignia tono="alerta">Si GitHub no responde</Insignia>
        <span>Reintenta en la siguiente revisión, hasta 3 veces. Después queda como fallida, con el error.</span>
      </p>
    </Escena>
  );
}
