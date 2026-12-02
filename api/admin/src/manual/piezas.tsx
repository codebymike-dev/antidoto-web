// Piezas de texto de las lecciones: entrada, puntos clave en tarjetas, detalle plegable, notas,
// tablas y nombres de botones. El texto largo va plegado en Detalle para que cada lección se lea
// de un vistazo.
import { toChildArray, type ComponentChildren, type JSX } from 'preact';
import { Bloque } from './escena';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

/** La idea de la lección en una o dos frases, en letra grande. */
export const Lead = ({ children }: { children: ComponentChildren }) => <p class="leccion-lead">{children}</p>;

/** Subtítulo dentro de una lección. */
export const Sub = ({ children }: { children: ComponentChildren }) => <h2 class="leccion-sub">{children}</h2>;

/** Tarjetas de puntos clave, numeradas, que entran en escalera. */
export function Puntos({ children, columnas = 2 }: { children: ComponentChildren; columnas?: 2 | 3 | 4 }) {
  return (
    <Bloque class={`puntos puntos-${columnas}`}>
      <ul>
        {toChildArray(children).map((c, i) => (
          <li style={v(i)}>{c}</li>
        ))}
      </ul>
    </Bloque>
  );
}

/** Contenido de una tarjeta de Puntos: marca (número o palabra corta), título y texto. */
export function Punto({ marca, titulo, tono, children }: { marca?: ComponentChildren; titulo: ComponentChildren; tono?: 'cian' | 'exito' | 'alerta' | 'peligro'; children?: ComponentChildren }) {
  return (
    <div class={`punto${tono ? ` punto-${tono}` : ''}`}>
      {marca !== undefined && (
        <span class="punto-marca" aria-hidden="true">
          {marca}
        </span>
      )}
      <strong class="punto-titulo">{titulo}</strong>
      {children && <div class="punto-texto">{children}</div>}
    </div>
  );
}

/** Lo que no hace falta para empezar: plegado, se abre si se quiere el detalle. */
export function Detalle({ titulo, children }: { titulo: string; children: ComponentChildren }) {
  return (
    <details class="detalle">
      <summary>
        <span>{titulo}</span>
        <span class="detalle-signo" aria-hidden="true" />
      </summary>
      <div class="detalle-cuerpo">{children}</div>
    </details>
  );
}

/** Recuadro de aviso: "importante" para lo que evita errores, "consejo" para atajos. */
export function Nota({ tipo = 'consejo', titulo, children }: { tipo?: 'consejo' | 'importante'; titulo: string; children: ComponentChildren }) {
  return (
    <aside class={`nota-manual nota-${tipo}`}>
      <p class="nota-manual-titulo">
        <span class="nota-manual-punto" aria-hidden="true" />
        {titulo}
      </p>
      <div class="nota-manual-texto">{children}</div>
    </aside>
  );
}

export function Tabla({ cabeza, filas }: { cabeza: string[]; filas: ComponentChildren[][] }) {
  return (
    <div class="tabla-manual">
      <table class="tabla">
        <thead>
          <tr>
            {cabeza.map((c) => (
              <th scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr>
              {f.map((c, i) => (i === 0 ? <th scope="row">{c}</th> : <td data-etiqueta={cabeza[i]}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Lista corta dentro de un punto o de un detalle. */
export const Lista = ({ children }: { children: ComponentChildren }) => (
  <ul class="lista-manual">
    {toChildArray(children).map((c) => (
      <li>{c}</li>
    ))}
  </ul>
);

/** Nombre de un botón o de una opción tal como aparece en pantalla. */
export const Boton = ({ children }: { children: ComponentChildren }) => <strong class="nombre-control">{children}</strong>;
