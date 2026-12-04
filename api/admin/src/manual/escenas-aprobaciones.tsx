// Escenas del capítulo de Aprobaciones. Son ilustraciones con personas de ejemplo; los puntos son
// del checklist real (src/data/aprobacion-sst.json), sin nombres de clientes ni NIT. El estado
// final de cada una es el que pinta el CSS sin animación.
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Insignia } from '../ui/base';
import { Escena } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

const CAMINO = [
  { donde: 'Sitio', que: 'El cliente abre el formulario con su NIT', marca: 'Candado ligero', tono: 'apagado' },
  { donde: 'Formulario', que: 'Marca cada uno de los 39 puntos', marca: 'Se guarda en su navegador', tono: 'info' },
  { donde: 'Envío', que: 'Pulsa Enviar aprobación', marca: 'Correo al equipo', tono: 'alerta' },
  { donde: 'Panel', que: 'Queda en Aprobaciones', marca: 'Una fila por envío', tono: 'exito' },
];

export function EscenaFormulario() {
  return (
    <Escena
      titulo="El cliente abre el formulario del sitio con el NIT de su empresa, marca cada uno de los 39 puntos mientras sus respuestas se guardan en su navegador y pulsa Enviar aprobación. El equipo recibe un correo y el envío queda como una fila nueva en Aprobaciones."
      nota="Recorrido de un envío de ejemplo."
    >
      <ol class="es-camino-proy es-camino-uno">
        {CAMINO.map((p, i) => (
          <li style={v(i)} class={i === 3 ? 'es-en-portal' : undefined}>
            <small>{p.donde}</small>
            <b>{p.que}</b>
            <Insignia tono={p.tono}>{p.marca}</Insignia>
          </li>
        ))}
      </ol>
    </Escena>
  );
}

const PUNTOS = [
  { num: '3.1', texto: 'Integración con el SSO corporativo y MFA obligatorio', estado: 'aprobado', nota: null },
  { num: '4.2', texto: 'Política de retención y borrado', estado: 'condiciones', nota: 'Aprobado si el área legal define el plazo de borrado.' },
  { num: '1.3', texto: 'Región autorizada para alojar los datos', estado: 'rechazado', nota: 'La región propuesta no está autorizada. Proponer otra.' },
] as const;

const OPCIONES = [
  { valor: 'aprobado', texto: 'Aprobado' },
  { valor: 'condiciones', texto: 'Con condiciones' },
  { valor: 'rechazado', texto: 'Rechazado' },
] as const;

export function EscenaPuntos() {
  return (
    <Escena
      titulo="En el formulario, cada punto tiene tres opciones: Aprobado, Aprobado con condiciones o Rechazado. Al marcar un punto como aprobado no pide nada más; al marcarlo con condiciones o rechazado aparece un campo para escribir el motivo, que es obligatorio."
      nota="Puntos del checklist, respuestas de ejemplo."
    >
      <ul class="es-pantalla es-ap-puntos">
        {PUNTOS.map((p, i) => (
          <li style={v(i)}>
            <b class="es-ap-texto">
              <span>{p.num}</span> {p.texto}
            </b>
            <span class="es-ap-opciones">
              {OPCIONES.map((o) => (
                <span class={`es-ap-opcion es-ap-${o.valor}${o.valor === p.estado ? ' es-ap-elegida' : ''}`}>{o.texto}</span>
              ))}
            </span>
            {p.nota && <span class="es-ap-nota">{p.nota}</span>}
          </li>
        ))}
      </ul>
    </Escena>
  );
}

const ESTADOS = [
  {
    clave: 'aprobado',
    texto: 'Aprobado',
    que: 'El cliente está de acuerdo con el punto tal como se propuso.',
    pide: 'Nada más. El campo del motivo no aparece.',
    hacer: 'Nada: el punto queda listo para avanzar.',
  },
  {
    clave: 'condiciones',
    texto: 'Con condiciones',
    que: 'El cliente lo aprueba si se cumple lo que escribe en el motivo.',
    pide: 'El motivo es obligatorio: sin él no se puede enviar.',
    hacer: 'Lee la condición y confírmale al cliente cómo se va a cumplir antes de avanzar con ese punto.',
  },
  {
    clave: 'rechazado',
    texto: 'Rechazado',
    que: 'El cliente no aprueba el punto como está.',
    pide: 'El motivo es obligatorio: sin él no se puede enviar.',
    hacer: 'Propón otra solución. Si el cliente la acepta, puede corregir el formulario y enviarlo de nuevo.',
  },
] as const;

/** Selector de estados de un punto: qué quiere decir, qué pide el formulario y qué hacer. */
export function EstadosPuntoInteractivo() {
  const [sel, setSel] = useState(0);
  const r = ESTADOS[sel]!;
  return (
    <div class="periodos estados-int">
      <div class="periodos-botones" role="group" aria-label="Elige un estado">
        {ESTADOS.map((x, i) => (
          <button type="button" class={`es-chip${i === sel ? ' activo' : ''}`} aria-pressed={i === sel} onClick={() => setSel(i)}>
            {x.texto}
          </button>
        ))}
      </div>
      <dl class="estados-int-texto" aria-live="polite">
        <div>
          <dt>Qué quiere decir</dt>
          <dd>{r.que}</dd>
        </div>
        <div>
          <dt>Qué pide el formulario</dt>
          <dd>{r.pide}</dd>
        </div>
        <div>
          <dt>Qué hacer</dt>
          <dd>{r.hacer}</dd>
        </div>
      </dl>
    </div>
  );
}

const ENVIOS = [
  { quien: 'Carlos Rojas, Gerente de TI', conteo: '39 aprobados', general: 'Todo aprobado', tono: 'exito', cuando: 'hace 2 h' },
  { quien: 'Paula Díaz, Seguridad informática', conteo: '37 aprobados, 2 con condiciones', general: 'Con condiciones', tono: 'alerta', cuando: 'ayer' },
  { quien: 'Carlos Rojas, Gerente de TI', conteo: '37 aprobados, 1 con condiciones, 1 rechazado', general: 'Con rechazos', tono: 'peligro', cuando: 'hace 3 días' },
];

export function EscenaLista() {
  return (
    <Escena
      titulo="La lista de Aprobaciones muestra cada envío con quién respondió y su cargo, cuántos puntos aprobó, con condiciones y rechazados, y un resultado general: Todo aprobado, Con condiciones o Con rechazos. Un solo punto rechazado basta para Con rechazos. El envío más reciente va arriba."
      nota="Envíos de ejemplo. El resultado general sigue al peor punto."
    >
      <ul class="es-pantalla es-conv-lista es-ap-lista">
        {ENVIOS.map((f, i) => (
          <li style={v(i)}>
            <span class="es-sesion-donde">
              <b>{f.quien}</b>
              <small>NIT de la empresa · {f.conteo}</small>
            </span>
            <span class="es-conv-insignia">
              <Insignia tono={f.tono}>{f.general}</Insignia>
            </span>
            <span class="es-conv-cuando">{f.cuando}</span>
          </li>
        ))}
      </ul>
    </Escena>
  );
}

export function EscenaReenvio() {
  return (
    <Escena
      titulo="Carlos envió el formulario con un punto rechazado. Después de hablar con el equipo, cambia ese punto a aprobado y vuelve a enviar. En Aprobaciones entra una fila nueva arriba con Todo aprobado, y la anterior, con rechazos, se queda debajo: el panel guarda los dos envíos."
      nota="Persona de ejemplo. Corregir no borra el envío anterior."
    >
      <div class="es-ap-reenvio">
        <div class="es-ap-cambio">
          <small>Punto 1.3 · Región autorizada para alojar los datos</small>
          <span class="es-ap-par">
            <span class="es-acceso-antes">
              <Insignia tono="peligro">Rechazado</Insignia>
            </span>
            <span class="es-acceso-despues">
              <Insignia tono="exito">Aprobado</Insignia>
            </span>
          </span>
        </div>
        <ul class="es-pantalla es-ap-filas">
          <li class="es-ap-nueva">
            <span class="es-sesion-donde">
              <b>Carlos Rojas, Gerente de TI</b>
              <small>Envío nuevo · hace 1 min</small>
            </span>
            <Insignia tono="exito">Todo aprobado</Insignia>
          </li>
          <li class="es-ap-vieja">
            <span class="es-sesion-donde">
              <b>Carlos Rojas, Gerente de TI</b>
              <small>Envío anterior · hace 3 días</small>
            </span>
            <Insignia tono="peligro">Con rechazos</Insignia>
          </li>
        </ul>
      </div>
    </Escena>
  );
}
