// Escenas animadas del manual. Cada escena es HTML y CSS (manual.css): sin JS, sin animaciones
// permitidas o con movimiento reducido se ve el estado final, que ya explica todo. Con JS, la
// escena se prepara (queda en su primer cuadro, en pausa) un poco antes de entrar en pantalla y
// corre una sola vez cuando llega a la zona de lectura. Ninguna dura más de 5 s, así que no hay
// bucles que pausar; "Ver de nuevo" la repite. Bloque usa la misma entrada para grupos con
// enlaces o botones (una escena es una imagen para los lectores de pantalla; un bloque, no).
import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

const quieto = (): boolean => typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;

function correr(el: HTMLElement): void {
  el.classList.remove('anima', 'corre');
  void el.offsetWidth; // reinicia las animaciones
  el.classList.add('anima', 'corre');
}

/** Prepara la entrada del elemento y la suelta en la zona de lectura. Devuelve si va a animar. */
export function useEntrada(ref: RefObject<HTMLElement>): boolean {
  const [animable, setAnimable] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || quieto() || typeof IntersectionObserver !== 'function') return;
    let respaldo: ReturnType<typeof setTimeout> | undefined;
    const soltar = () => el.classList.add('corre');
    try {
      setAnimable(true);
      const preparar = new IntersectionObserver(
        ([e]) => {
          if (!e?.isIntersecting) return;
          preparar.disconnect();
          el.classList.add('anima');
          // Si por la forma de la página nunca llega a la zona de lectura, corre igual.
          respaldo = setTimeout(soltar, 3500);
        },
        { rootMargin: '0px 0px 15% 0px' },
      );
      const lectura = new IntersectionObserver(
        ([e]) => {
          if (!e?.isIntersecting) return;
          lectura.disconnect();
          preparar.disconnect();
          clearTimeout(respaldo);
          el.classList.add('anima', 'corre');
        },
        { rootMargin: '0px 0px -20% 0px' },
      );
      preparar.observe(el);
      lectura.observe(el);
      return () => {
        preparar.disconnect();
        lectura.disconnect();
        clearTimeout(respaldo);
      };
    } catch {
      // Fail-open: sin animación, el estado final queda a la vista.
      el.classList.remove('anima', 'corre');
      return undefined;
    }
  }, []);
  return animable;
}

export function Escena({ titulo, nota, children, class: clase }: { titulo: string; nota?: ComponentChildren; children: ComponentChildren; class?: string }) {
  const ref = useRef<HTMLElement>(null);
  const animable = useEntrada(ref);
  return (
    <figure class={`escena${clase ? ` ${clase}` : ''}`} ref={ref}>
      <div class="escena-lienzo" role="img" aria-label={titulo}>
        {children}
      </div>
      {(nota || animable) && (
        <figcaption class="escena-pie">
          <span>{nota}</span>
          {animable && (
            <button type="button" class="btn btn-fantasma btn-chico" onClick={() => ref.current && correr(ref.current)}>
              Ver de nuevo
            </button>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** Grupo con entrada escalonada (los hijos usan --i). Sin animación, se ve tal cual. */
export function Bloque({ children, class: clase }: { children: ComponentChildren; class?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEntrada(ref);
  return (
    <div class={`bloque-entra${clase ? ` ${clase}` : ''}`} ref={ref}>
      {children}
    </div>
  );
}
