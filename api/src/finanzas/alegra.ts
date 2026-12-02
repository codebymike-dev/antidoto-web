// Cliente de la API REST de Alegra (https://api.alegra.com/api/v1). Autenticación Basic con el
// correo y el token de un usuario de la empresa. Para datos el panel solo lee (GET); lo único que
// escribe son sus propias suscripciones a webhooks (src/finanzas/suscripciones.ts). Los términos de
// la API de Alegra no permiten replicar su funcionalidad: el tablero cruza y resume, no factura.
//
// Límites (developer.alegra.com/reference/límite-de-request): 150 peticiones por minuto por usuario;
// cada respuesta trae X-Rate-Limit-Limit, X-Rate-Limit-Remaining y X-Rate-Limit-Reset (segundos que
// faltan del periodo). Al pasarse, 429 y hay que esperar a que termine el minuto.
import type { Env } from '../env';

export const BASE_ALEGRA = 'https://api.alegra.com/api/v1';
/** Máximo de registros por página en todos los listados (más de 30 responde error 903). */
export const POR_PAGINA = 30;
const ESPERA_MS = 15_000;

export const alegraConfigurada = (env: Env): boolean => !!env.ALEGRA_EMAIL?.trim() && !!env.ALEGRA_TOKEN?.trim();

export type MotivoAlegra = 'sin_configurar' | 'credenciales' | 'plan' | 'permiso' | 'no_existe' | 'limite' | 'mantenimiento' | 'sin_respuesta' | 'respuesta';

export class ErrorAlegra extends Error {
  constructor(
    readonly motivo: MotivoAlegra,
    readonly status: number,
    /** Mensaje de Alegra, si vino (se muestra al equipo, nunca a clientes). */
    readonly detalle: string | null = null,
    /** Segundos que pidió esperar (429). */
    readonly espera: number | null = null,
  ) {
    super(`${motivo}${detalle ? `: ${detalle}` : ''}`);
  }
}

/** Qué significa cada código para quien mira el panel (documentado en "Respuestas del API"). */
export function motivoDeStatus(status: number): MotivoAlegra {
  if (status === 401) return 'credenciales';
  // 402: cuenta suspendida o el plan no incluye la integración con otras aplicaciones.
  if (status === 402) return 'plan';
  if (status === 403) return 'permiso';
  // 404 también llega con la cuenta suspendida; quien llama decide si es "no existe".
  if (status === 404) return 'no_existe';
  if (status === 429) return 'limite';
  if (status === 503) return 'mantenimiento';
  return 'respuesta';
}

export const TEXTO_MOTIVO: Record<MotivoAlegra, string> = {
  sin_configurar: 'Faltan ALEGRA_EMAIL y ALEGRA_TOKEN en el proyecto de Vercel.',
  credenciales: 'Alegra rechazó el correo o el token. Revisa que el token no se haya renovado.',
  plan: 'Alegra respondió que la cuenta está suspendida o que su plan no incluye la integración con otras aplicaciones.',
  permiso: 'El usuario de Alegra no tiene permiso para leer esta información.',
  no_existe: 'Alegra no encontró el recurso (también pasa si la cuenta está suspendida).',
  limite: 'Se alcanzó el límite de 150 consultas por minuto de Alegra. Sigue en el próximo minuto.',
  mantenimiento: 'Alegra está en mantenimiento. Intenta más tarde.',
  sin_respuesta: 'Alegra no respondió a tiempo.',
  respuesta: 'Alegra devolvió un error inesperado.',
};

export interface Cupo {
  /** Peticiones que quedan en el minuto; null si Alegra no mandó el encabezado. */
  quedan: number | null;
  /** Segundos para que se reinicie el minuto. */
  reinicio: number | null;
}

/** Último cupo visto (por instancia): la sincronización se detiene antes de agotarlo. */
export const cupo: Cupo = { quedan: null, reinicio: null };

const cabeceraNumero = (res: Response, nombre: string): number | null => {
  const v = res.headers.get(nombre);
  const n = v === null ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

/** Mensaje de error de Alegra: { message, code } o { error, code } según el endpoint. */
async function detalleError(res: Response): Promise<string | null> {
  const d = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!d) return null;
  const m = d.message ?? d.error ?? d.mesage;
  return typeof m === 'string' ? m.slice(0, 300) : null;
}

/** Authorization: Basic base64("correo:token"), con el texto en UTF-8. */
export const autorizacion = (env: Env): string => `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(`${env.ALEGRA_EMAIL!.trim()}:${env.ALEGRA_TOKEN!.trim()}`)))}`;

export type Parametros = Record<string, string | number | boolean | undefined>;

export function urlAlegra(ruta: string, params: Parametros = {}): string {
  const u = new URL(`${BASE_ALEGRA}${ruta}`);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') u.searchParams.set(k, String(v));
  return u.toString();
}

/** Llama a la API de Alegra. Lanza ErrorAlegra si no está configurada, no responde o responde mal. */
export async function pedirAlegra<T = unknown>(env: Env, ruta: string, params: Parametros = {}, opciones: { metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE'; cuerpo?: unknown } = {}): Promise<T> {
  if (!alegraConfigurada(env)) throw new ErrorAlegra('sin_configurar', 0);
  let res: Response;
  try {
    res = await fetch(urlAlegra(ruta, params), {
      method: opciones.metodo ?? 'GET',
      headers: {
        authorization: autorizacion(env),
        accept: 'application/json',
        ...(opciones.cuerpo === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
  } catch {
    throw new ErrorAlegra('sin_respuesta', 0);
  }
  cupo.quedan = cabeceraNumero(res, 'x-rate-limit-remaining');
  cupo.reinicio = cabeceraNumero(res, 'x-rate-limit-reset');
  if (!res.ok) {
    const espera = res.status === 429 ? (cabeceraNumero(res, 'retry-after') ?? cupo.reinicio ?? 60) : null;
    if (res.status === 429) cupo.quedan = 0;
    throw new ErrorAlegra(motivoDeStatus(res.status), res.status, await detalleError(res), espera);
  }
  const texto = await res.text();
  try {
    return (texto ? JSON.parse(texto) : null) as T;
  } catch {
    throw new ErrorAlegra('respuesta', res.status, 'La respuesta no es JSON');
  }
}

/** Una página de un listado con metadata=true: { metadata: { total }, data: [...] }. Tolera el arreglo plano. */
export async function pagina(env: Env, ruta: string, start: number, params: Parametros = {}): Promise<{ datos: unknown[]; total: number | null }> {
  const r = await pedirAlegra<unknown>(env, ruta, { ...params, start, limit: POR_PAGINA, metadata: true });
  if (Array.isArray(r)) return { datos: r, total: null };
  if (r && typeof r === 'object') {
    const o = r as { data?: unknown; metadata?: { total?: unknown } };
    const total = typeof o.metadata?.total === 'number' ? o.metadata.total : Number(o.metadata?.total);
    return { datos: Array.isArray(o.data) ? o.data : [], total: Number.isFinite(total) ? total : null };
  }
  return { datos: [], total: null };
}
