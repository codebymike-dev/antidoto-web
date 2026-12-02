// Piezas de texto del manual: apartados con su ancla, notas, tablas y enlaces a la pantalla.
import type { ComponentChildren } from 'preact';

export function Apartado({ id, titulo, children }: { id: string; titulo: string; children: ComponentChildren }) {
  return (
    <section class="apartado" id={id} data-apartado aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} tabIndex={-1}>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

/** Recuadro de aviso dentro del texto: "importante" para lo que evita errores, "consejo" para atajos. */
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

/** Enlace a la pantalla que se está explicando. */
export function Ir({ href, children }: { href: string; children: ComponentChildren }) {
  return (
    <p class="ir-pantalla">
      <a class="btn btn-secundario btn-chico" href={href}>
        {children}
        <span aria-hidden="true"> →</span>
      </a>
    </p>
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

/** Nombre de un botón o de una opción tal como aparece en pantalla. */
export const Boton = ({ children }: { children: ComponentChildren }) => <strong class="nombre-control">{children}</strong>;
