// Manual del panel: un capítulo por módulo, con explicaciones y escenas animadas (src/manual/).
// /admin/manual muestra los capítulos que la persona puede ver según sus permisos;
// /admin/manual/<capitulo> abre uno, con su índice lateral.
import { useEffect, useState } from 'preact/hooks';
import { usePuede } from '../sesion';
import { BotonEnlace, Cabecera, Cargando, Vacio } from '../ui/base';
import { Icono } from '../ui/iconos';
import { CAPITULOS, type Capitulo, type ModuloCapitulo } from '../manual/indice';
import '../manual/manual.css';

export default function Manual({ params }: { params: string[] }) {
  const puede = usePuede();
  const visibles = CAPITULOS.filter((c) => !c.permiso || puede(c.permiso));
  const clave = params[0];
  if (!clave) return <Indice capitulos={visibles} />;
  const cap = visibles.find((c) => c.clave === clave);
  if (!cap)
    return (
      <>
        <Cabecera titulo="Manual del panel" volver={{ href: '/admin/manual', texto: 'Manual' }} />
        <Vacio titulo="Ese capítulo no existe o no tienes acceso a ese módulo" accion={<BotonEnlace href="/admin/manual">Ver los capítulos</BotonEnlace>} />
      </>
    );
  return <VistaCapitulo key={cap.clave} cap={cap} />;
}

function Indice({ capitulos }: { capitulos: Capitulo[] }) {
  return (
    <>
      <Cabecera titulo="Manual del panel" descripcion="Qué hace cada módulo, cómo se usa y qué significa cada cifra. Ves los capítulos de los módulos a los que tienes acceso." />
      {capitulos.length ? (
        <ul class="capitulos">
          {capitulos.map((c) => (
            <li>
              <a class="capitulo" href={`/admin/manual/${c.clave}`}>
                <span class="capitulo-icono" aria-hidden="true">
                  <Icono nombre={c.icono} />
                </span>
                <span class="capitulo-texto">
                  <strong>{c.titulo}</strong>
                  <span>{c.resumen}</span>
                </span>
                <span class="capitulo-ir" aria-hidden="true">
                  <Icono nombre="flecha" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <Vacio titulo="Todavía no hay capítulos para tus módulos">Los capítulos se van sumando a medida que se documenta cada módulo.</Vacio>
      )}
    </>
  );
}

const suave = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

function irA(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: suave(), block: 'start' });
  document.getElementById(`${id}-t`)?.focus({ preventScroll: true });
  history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
}

function VistaCapitulo({ cap }: { cap: Capitulo }) {
  const [modulo, setModulo] = useState<ModuloCapitulo | null>(null);
  const [fallo, setFallo] = useState(false);
  const [activo, setActivo] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    cap
      .cargar()
      .then((m) => vivo && setModulo(m))
      .catch(() => vivo && setFallo(true));
    return () => {
      vivo = false;
    };
  }, [cap]);

  // Ancla de la URL al abrir, e índice que sigue al apartado que se está leyendo.
  useEffect(() => {
    if (!modulo) return;
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && modulo.apartados.some((a) => a.id === id)) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    if (typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActivo(visible.target.id);
      },
      { rootMargin: '-80px 0px -65% 0px' },
    );
    document.querySelectorAll('[data-apartado]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [modulo]);

  const Contenido = modulo?.default;
  return (
    <>
      <Cabecera
        titulo={cap.titulo}
        volver={{ href: '/admin/manual', texto: 'Manual' }}
        descripcion={cap.resumen}
        acciones={
          <BotonEnlace href={cap.pantalla.href}>
            {cap.pantalla.texto}
          </BotonEnlace>
        }
      />
      {fallo ? (
        <div class="aviso aviso-error" role="alert">
          <p>No se pudo cargar este capítulo. Puede que haya una versión nueva del panel.</p>
          <button type="button" class="btn btn-secundario btn-chico" onClick={() => location.reload()}>
            Recargar
          </button>
        </div>
      ) : !modulo || !Contenido ? (
        <Cargando />
      ) : (
        <div class="manual">
          <nav class="manual-indice" aria-label={`Apartados de ${cap.titulo}`}>
            <p class="manual-indice-titulo">En este capítulo</p>
            <ol>
              {modulo.apartados.map((a) => (
                <li>
                  <a
                    href={`#${a.id}`}
                    aria-current={activo === a.id ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      irA(a.id);
                    }}
                  >
                    {a.titulo}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <article
            class="manual-texto"
            onClick={(e) => {
              // Los enlaces a otro apartado (#id) se desplazan aquí: el ruteo global no maneja anclas.
              const a = (e.target as Element | null)?.closest?.('a');
              const h = a?.getAttribute('href');
              if (h?.startsWith('#') && h.length > 1) {
                e.preventDefault();
                irA(h.slice(1));
              }
            }}
          >
            <Contenido />
          </article>
        </div>
      )}
    </>
  );
}
