// Manual del panel: un capítulo por módulo, en lecciones cortas con escenas animadas (src/manual/).
// /admin/manual muestra los capítulos que la persona puede ver según sus permisos;
// /admin/manual/<capitulo> es la portada del capítulo con sus lecciones;
// /admin/manual/<capitulo>/<leccion> abre una lección, con el temario al lado y anterior y siguiente.
import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { usePuede } from '../sesion';
import { BotonEnlace, Cabecera, Cargando, Vacio } from '../ui/base';
import { Icono } from '../ui/iconos';
import { CAPITULOS, type Capitulo, type Leccion, type ModuloCapitulo } from '../manual/indice';
import '../manual/manual.css';

const v = (i: number): JSX.CSSProperties => ({ '--i': i }) as JSX.CSSProperties;

export default function Manual({ params }: { params: string[] }) {
  const puede = usePuede();
  const visibles = CAPITULOS.filter((c) => !c.permiso || puede(c.permiso));
  const [clave, leccion] = params;
  if (!clave) return <Indice capitulos={visibles} />;
  const cap = visibles.find((c) => c.clave === clave);
  if (!cap) return <NoEsta titulo="Ese capítulo no existe o no tienes acceso a ese módulo" href="/admin/manual" texto="Ver los capítulos" />;
  return <VistaCapitulo key={cap.clave} cap={cap} leccion={leccion} />;
}

function NoEsta({ titulo, href, texto }: { titulo: string; href: string; texto: string }) {
  return (
    <>
      <Cabecera titulo="Manual del panel" volver={{ href: '/admin/manual', texto: 'Manual' }} />
      <Vacio titulo={titulo} accion={<BotonEnlace href={href}>{texto}</BotonEnlace>} />
    </>
  );
}

function Indice({ capitulos }: { capitulos: Capitulo[] }) {
  return (
    <>
      <Cabecera titulo="Manual del panel" descripcion="Qué hace cada módulo, cómo se usa y qué significa cada cifra, en lecciones cortas. Ves los capítulos de los módulos a los que tienes acceso." />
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

function useModulo(cap: Capitulo): { modulo: ModuloCapitulo | null; fallo: boolean } {
  const [modulo, setModulo] = useState<ModuloCapitulo | null>(null);
  const [fallo, setFallo] = useState(false);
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
  return { modulo, fallo };
}

function VistaCapitulo({ cap, leccion }: { cap: Capitulo; leccion?: string }) {
  const { modulo, fallo } = useModulo(cap);
  if (fallo)
    return (
      <>
        <Cabecera titulo={cap.titulo} volver={{ href: '/admin/manual', texto: 'Manual' }} />
        <div class="aviso aviso-error" role="alert">
          <p>No se pudo cargar este capítulo. Puede que haya una versión nueva del panel.</p>
          <button type="button" class="btn btn-secundario btn-chico" onClick={() => location.reload()}>
            Recargar
          </button>
        </div>
      </>
    );
  if (!modulo) return <Cargando />;
  if (!leccion) return <PortadaCapitulo cap={cap} modulo={modulo} />;
  const n = modulo.lecciones.findIndex((l) => l.id === leccion);
  if (n < 0) return <NoEsta titulo="Esa lección no existe" href={`/admin/manual/${cap.clave}`} texto={`Ver ${cap.titulo}`} />;
  return <VistaLeccion cap={cap} lecciones={modulo.lecciones} n={n} />;
}

function PortadaCapitulo({ cap, modulo }: { cap: Capitulo; modulo: ModuloCapitulo }) {
  const { Portada, lecciones } = modulo;
  const base = `/admin/manual/${cap.clave}`;
  return (
    <>
      <Cabecera
        titulo={cap.titulo}
        volver={{ href: '/admin/manual', texto: 'Manual' }}
        descripcion={`${lecciones.length} lecciones cortas. Puedes seguirlas en orden o ir directo a la que necesites.`}
        acciones={
          <>
            <BotonEnlace href={cap.pantalla.href} variante="secundario">
              {cap.pantalla.texto}
            </BotonEnlace>
            <BotonEnlace href={`${base}/${lecciones[0]!.id}`} variante="primario">Empezar</BotonEnlace>
          </>
        }
      />
      <Portada />
      <h2 class="temario-titulo">Lecciones</h2>
      <ol class="temario">
        {lecciones.map((l, i) => (
          <li style={v(i)}>
            <a href={`${base}/${l.id}`} class="temario-tarjeta">
              <span class="temario-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span class="temario-icono" aria-hidden="true">
                <Icono nombre={l.icono} />
              </span>
              <span class="temario-texto">
                <strong>{l.titulo}</strong>
                <span>{l.resumen}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}

function VistaLeccion({ cap, lecciones, n }: { cap: Capitulo; lecciones: Leccion[]; n: number }) {
  const puede = usePuede();
  const l = lecciones[n]!;
  const antes = lecciones[n - 1];
  const despues = lecciones[n + 1];
  const base = `/admin/manual/${cap.clave}`;
  const pantalla = l.pantalla && (!l.pantalla.permiso || puede(l.pantalla.permiso)) ? l.pantalla : null;
  const { Contenido } = l;
  const progreso = { '--p': (n + 1) / lecciones.length } as JSX.CSSProperties;
  return (
    <>
      <Cabecera
        titulo={l.titulo}
        volver={{ href: base, texto: cap.titulo }}
        descripcion={l.resumen}
        acciones={
          pantalla && (
            <BotonEnlace href={pantalla.href} variante="secundario">
              {pantalla.texto}
            </BotonEnlace>
          )
        }
      />
      <div class="curso">
        <nav class="curso-temario" aria-label={`Lecciones de ${cap.titulo}`}>
          <p class="curso-paso">
            Lección {n + 1} de {lecciones.length}
          </p>
          <span class="curso-barra" aria-hidden="true">
            <i style={progreso} />
          </span>
          <ol>
            {lecciones.map((x, i) => (
              <li>
                <a href={`${base}/${x.id}`} aria-current={i === n ? 'page' : undefined} class={i < n ? 'vista' : undefined}>
                  <span class="curso-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{x.titulo}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article class="leccion" key={l.id}>
          <Contenido />
          <nav class="leccion-pasos" aria-label="Otras lecciones">
            {antes ? (
              <a class="leccion-paso leccion-antes" href={`${base}/${antes.id}`}>
                <small>
                  <span aria-hidden="true">← </span>Anterior
                </small>
                <strong>{antes.titulo}</strong>
              </a>
            ) : (
              <span />
            )}
            {despues ? (
              <a class="leccion-paso leccion-despues" href={`${base}/${despues.id}`}>
                <small>
                  Siguiente<span aria-hidden="true"> →</span>
                </small>
                <strong>{despues.titulo}</strong>
              </a>
            ) : (
              <a class="leccion-paso leccion-despues" href={base}>
                <small>Terminaste el capítulo</small>
                <strong>Volver a {cap.titulo}</strong>
              </a>
            )}
          </nav>
        </article>
      </div>
    </>
  );
}
