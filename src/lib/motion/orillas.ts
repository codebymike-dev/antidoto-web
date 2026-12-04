// Orillas: donde cambia el color de fondo entre dos bloques seguidos de la página (secciones
// de <main> y el pie), el borde recto se vuelve una ola de dos capas, como el oleaje de la home.
// Se detectan solas en todas las páginas, así que una sección nueva no pide nada.
//
// - Sin JS el borde queda recto (es decoración: el estado final legible no cambia).
// - La forma se pone también con movimiento reducido; lo que no corre entonces es el movimiento.
// - El movimiento va ligado al scroll (no es un bucle): las capas se cruzan mientras la orilla
//   atraviesa la pantalla y se quedan quietas cuando la persona no se mueve. No pide pausa.
// - La ola entra solo en el espacio libre del bloque vecino (su relleno), nunca sobre contenido.
// - Un bloque con `data-orilla="propia"` trae su propia ola (el cierre de la home) y no recibe otra.
import { gsap, pieza, type ScrollTrigger } from './core';
import { elegirOrilla, OLA_FONDO, OLA_FRENTE, type Borde, type Orilla } from '../olas';

type Lado = 'arriba' | 'abajo';

function fondo(el: Element): string {
  const c = getComputedStyle(el).backgroundColor;
  return c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c) ? '' : c;
}

function visible(el: Element) {
  if (el.classList.contains('orilla') || /^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(el.tagName)) return false;
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.width > 0 && getComputedStyle(el).visibility !== 'hidden';
}

/**
 * Color y espacio libre en un borde de `el`. Si un hijo de ancho completo llega al borde, el
 * color es el de ese hijo (la franja cian al pie del hero). Los hijos absolutos (capas, botones
 * de pausa) no deciden el color pero sí recortan el espacio: la ola no los tapa.
 */
function borde(el: Element, lado: Lado, heredado: string): Borde {
  const cs = getComputedStyle(el);
  const color = fondo(el) || heredado;
  const r = el.getBoundingClientRect();
  const filo = lado === 'abajo' ? r.bottom - parseFloat(cs.borderBottomWidth) : r.top + parseFloat(cs.borderTopWidth);
  const hueco = (h: DOMRect) => (lado === 'abajo' ? filo - h.bottom : h.top - filo);

  const hijos = [...el.children].filter(visible);
  let huecoAbs = Infinity;
  let cerca: Element | null = null;
  let huecoCerca = Infinity;
  for (const h of hijos) {
    const g = hueco(h.getBoundingClientRect());
    if (/^(absolute|fixed)$/.test(getComputedStyle(h).position)) huecoAbs = Math.min(huecoAbs, g);
    else if (g < huecoCerca) {
      huecoCerca = g;
      cerca = h;
    }
  }

  let res: Borde;
  if (!cerca) {
    res = { color, espacio: parseFloat(lado === 'abajo' ? cs.paddingBottom : cs.paddingTop) };
  } else if (huecoCerca < 1.5 && cerca.getBoundingClientRect().width >= r.width - 1.5) {
    res = borde(cerca, lado, color);
  } else if (!fondo(cerca)) {
    const dentro = borde(cerca, lado, color);
    res = { color, espacio: huecoCerca + (dentro.color === color ? dentro.espacio : 0) };
  } else {
    res = { color, espacio: huecoCerca };
  }
  return { color: res.color, espacio: Math.max(0, Math.min(res.espacio, huecoAbs)) };
}

function crear(orilla: Orilla) {
  const el = document.createElement('div');
  el.className = `orilla ${orilla.sentido}`;
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--alto', `${orilla.alto}px`);
  el.style.setProperty('--color-ola', orilla.color);
  el.innerHTML =
    `<div class="orilla-olas">` +
    `<svg class="orilla-fondo" viewBox="0 0 2880 64" preserveAspectRatio="none"><path d="${OLA_FONDO}"></path></svg>` +
    `<svg class="orilla-frente" viewBox="0 0 2880 64" preserveAspectRatio="none"><path d="${OLA_FRENTE}"></path></svg>` +
    `</div>`;
  return el;
}

/** Las capas se cruzan en sentidos contrarios mientras la orilla atraviesa la pantalla. */
function mover(el: HTMLElement): (() => void) | void {
  const frente = el.querySelector('.orilla-frente');
  const fondoOla = el.querySelector('.orilla-fondo');
  if (!frente || !fondoOla) return;
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 0.6 } });
  tl.fromTo(frente, { xPercent: 0 }, { xPercent: -30, ease: 'none', duration: 1 }, 0);
  tl.fromTo(fondoOla, { xPercent: -30 }, { xPercent: 0, ease: 'none', duration: 1 }, 0);
  tl.to(fondoOla, { yPercent: 14, ease: 'sine.inOut', duration: 0.5 }, 0);
  tl.to(fondoOla, { yPercent: 0, ease: 'sine.inOut', duration: 0.5 }, 0.5);
  return () => {
    (tl.scrollTrigger as ScrollTrigger | undefined)?.kill();
    tl.kill();
  };
}

export function orillas() {
  const main = document.querySelector('main');
  if (!main) return;
  const pie = document.querySelector('body > footer');
  let firma = '';
  let limpiar: (() => void)[] = [];

  const montar = () => {
    const bloques = [...main.children].filter(visible);
    if (pie && visible(pie)) bloques.push(pie);
    const pagina = fondo(document.body) || fondo(document.documentElement) || 'rgb(255, 255, 255)';
    const deseado = window.innerWidth <= 700 ? 36 : 56;

    const plan: { antes: Element | null; orilla: Orilla }[] = [];
    for (let i = 1; i < bloques.length; i++) {
      const [a, b] = [bloques[i - 1], bloques[i]];
      if (b instanceof HTMLElement && b.dataset.orilla === 'propia') continue;
      const orilla = elegirOrilla(borde(a, 'abajo', pagina), borde(b, 'arriba', pagina), deseado);
      if (orilla) plan.push({ antes: b === pie ? null : b, orilla });
    }

    // Solo se vuelve a montar si algo cambió (una sección que aparece, otro ancho, otras fuentes).
    const nueva = plan.map((p, i) => `${i}:${p.orilla.sentido}:${p.orilla.color}:${Math.round(p.orilla.alto)}:${(p.antes as HTMLElement | null)?.className}`).join('|');
    if (nueva === firma) return;
    firma = nueva;

    limpiar.forEach((f) => f());
    limpiar = [];
    main.querySelectorAll(':scope > .orilla').forEach((o) => o.remove());

    for (const { antes, orilla } of plan) {
      const el = crear(orilla);
      if (antes) antes.before(el);
      else main.append(el);
      pieza(
        'orilla',
        () => {
          const quitar = mover(el);
          if (quitar) limpiar.push(quitar);
        },
        () => el.querySelectorAll('svg').forEach((s) => gsap.set(s, { clearProps: 'transform' })),
      );
    }
  };

  try {
    montar();
  } catch (err) {
    console.warn('[motion] orillas deshabilitadas tras un fallo', err);
    return;
  }

  // Las medidas cambian con las fuentes, el ancho y las secciones que se muestran después
  // (novedades solo aparece con la API): se revisa con calma y solo se rehace si hace falta.
  let espera = 0;
  const revisar = () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => {
      try {
        montar();
      } catch {
        /* las orillas son decoración: un fallo deja los bordes como estaban */
      }
    }, 200);
  };
  document.fonts?.ready.then(revisar);
  new ResizeObserver(revisar).observe(main);
  window.addEventListener('resize', revisar);
}
