// Servidor MCP de Alegra (https://mcp.alegra.com/mcp): lo único que da los estados financieros
// oficiales (estado de resultados, balance general, flujo de caja). No acepta el Basic de la API
// REST: pide OAuth 2.0 con el scope "owner". Lo que anuncia su servidor de autorización
// (https://auth-api.alegra.com/.well-known/oauth-authorization-server): registro dinámico de
// clientes, flujo de código con PKCE S256, clientes públicos (sin secreto) y refresh token.
//
// Una persona con rol Admin conecta la cuenta una vez desde Finanzas > Conexión (entra a Alegra y
// autoriza); el panel guarda los tokens cifrados con FINANZAS_CLAVE y los renueva solo. El panel solo
// llama herramientas de lectura (las de reportes dicen "Solo lectura." en la documentación).
import type { Db } from '../db/conexion';
import type { Env } from '../env';
import { ahora, token, MINUTO, DIA } from '../util';
import { cifradoDisponible, cifrar, descifrar } from './cifrado';
import { borrarKv, leerKv, leerKvJson, ponerKv, tomarKv } from './kv';

export const RECURSO_MCP = 'https://mcp.alegra.com';
const ENDPOINT_MCP = `${RECURSO_MCP}/mcp`;
const SCOPE = 'owner';
const ESPERA_MS = 30_000;
/** Versión del protocolo MCP que se ofrece al iniciar la sesión. */
const PROTOCOLO = '2025-06-18';

/** Valores que anuncia hoy el servidor de autorización; se usan si el descubrimiento falla. */
const POR_DEFECTO = {
  authorization_endpoint: 'https://auth-api.alegra.com/oauth/authorize',
  token_endpoint: 'https://auth-api.alegra.com/oauth/token',
  registration_endpoint: 'https://auth-api.alegra.com/oauth/register',
};
type Metadatos = typeof POR_DEFECTO;

export type MotivoMcp = 'sin_clave' | 'desconectado' | 'estado' | 'oauth' | 'sin_respuesta' | 'herramienta' | 'respuesta';

export class ErrorMcp extends Error {
  constructor(
    readonly motivo: MotivoMcp,
    readonly detalle: string | null = null,
  ) {
    super(`${motivo}${detalle ? `: ${detalle}` : ''}`);
  }
}

export const rutaRetorno = (appUrl: string): string => `${appUrl}/admin/api/finanzas/reportes/callback`;

const b64url = (b: Uint8Array): string => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function pedirJson(url: string, init: RequestInit = {}): Promise<{ status: number; datos: Record<string, unknown> | null; res: Response }> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(ESPERA_MS) });
  } catch {
    throw new ErrorMcp('sin_respuesta');
  }
  const texto = await res.text();
  let datos: Record<string, unknown> | null = null;
  try {
    datos = texto ? (JSON.parse(texto) as Record<string, unknown>) : null;
  } catch {
    datos = null;
  }
  return { status: res.status, datos, res };
}

/** Endpoints OAuth según el descubrimiento (RFC 9728 y RFC 8414), guardados un día. */
async function metadatos(db: Db): Promise<Metadatos> {
  const guardados = await leerKvJson<Metadatos>(db, 'mcp:metadatos');
  if (guardados) return guardados;
  try {
    const recurso = await pedirJson(`${RECURSO_MCP}/.well-known/oauth-protected-resource`);
    const servidor = Array.isArray(recurso.datos?.authorization_servers) ? String(recurso.datos!.authorization_servers[0]) : 'https://auth-api.alegra.com';
    const as = await pedirJson(`${servidor.replace(/\/$/, '')}/.well-known/oauth-authorization-server`);
    const m = {
      authorization_endpoint: String(as.datos?.authorization_endpoint ?? POR_DEFECTO.authorization_endpoint),
      token_endpoint: String(as.datos?.token_endpoint ?? POR_DEFECTO.token_endpoint),
      registration_endpoint: String(as.datos?.registration_endpoint ?? POR_DEFECTO.registration_endpoint),
    };
    // Solo se aceptan endpoints HTTPS (un descubrimiento raro no puede mandar los tokens a otro lado por HTTP).
    if (!Object.values(m).every((u) => u.startsWith('https://'))) return POR_DEFECTO;
    await ponerKv(db, 'mcp:metadatos', JSON.stringify(m), ahora() + DIA);
    return m;
  } catch {
    return POR_DEFECTO;
  }
}

/** Cliente OAuth del panel, registrado una vez por URL de retorno (registro dinámico, RFC 7591). */
async function cliente(db: Db, appUrl: string): Promise<string> {
  const retorno = rutaRetorno(appUrl);
  const guardado = await leerKvJson<{ clientId: string; retorno: string }>(db, 'mcp:cliente');
  if (guardado?.clientId && guardado.retorno === retorno) return guardado.clientId;
  const m = await metadatos(db);
  const r = await pedirJson(m.registration_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      client_name: 'Panel de Antídoto',
      redirect_uris: [retorno],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: SCOPE,
    }),
  });
  const clientId = typeof r.datos?.client_id === 'string' ? r.datos.client_id : null;
  if (r.status >= 300 || !clientId) throw new ErrorMcp('oauth', `registro del cliente (${r.status})`);
  await ponerKv(db, 'mcp:cliente', JSON.stringify({ clientId, retorno }));
  return clientId;
}

/** Arranca la conexión: devuelve la URL de Alegra donde la persona autoriza. */
export async function urlAutorizacion(env: Env, db: Db, appUrl: string, usuarioId: string): Promise<string> {
  if (!cifradoDisponible(env)) throw new ErrorMcp('sin_clave');
  const [m, clientId] = await Promise.all([metadatos(db), cliente(db, appUrl)]);
  const estado = token();
  const verificador = `${token()}${token()}`.slice(0, 86);
  const reto = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador))));
  await ponerKv(db, `mcp:estado:${estado}`, await cifrar(env, JSON.stringify({ verificador, usuarioId })), ahora() + 10 * MINUTO);
  const u = new URL(m.authorization_endpoint);
  u.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: rutaRetorno(appUrl),
    scope: SCOPE,
    state: estado,
    code_challenge: reto,
    code_challenge_method: 'S256',
    resource: RECURSO_MCP,
  }).toString();
  return u.toString();
}

interface Tokens {
  acceso: string;
  renovacion: string | null;
  expira: number;
  conectadoPor: string;
  conectadoEn: number;
}

async function guardarTokens(env: Env, db: Db, t: Tokens): Promise<void> {
  await ponerKv(db, 'mcp:tokens', await cifrar(env, JSON.stringify(t)));
}

async function leerTokens(env: Env, db: Db): Promise<Tokens | null> {
  const c = await leerKv(db, 'mcp:tokens');
  if (!c) return null;
  const t = await descifrar(env, c);
  try {
    return t ? (JSON.parse(t) as Tokens) : null;
  } catch {
    return null;
  }
}

function aTokens(d: Record<string, unknown> | null, previo: Pick<Tokens, 'renovacion' | 'conectadoPor' | 'conectadoEn'>): Tokens | null {
  const acceso = typeof d?.access_token === 'string' ? d.access_token : null;
  if (!acceso) return null;
  const segundos = Number(d?.expires_in);
  return {
    acceso,
    // Si el servidor rota el refresh token manda uno nuevo; si no, sigue el anterior.
    renovacion: typeof d?.refresh_token === 'string' ? d.refresh_token : previo.renovacion,
    expira: ahora() + (Number.isFinite(segundos) && segundos > 0 ? segundos : 3600) * 1000,
    conectadoPor: previo.conectadoPor,
    conectadoEn: previo.conectadoEn,
  };
}

/** Vuelta de Alegra con ?code=&state=: cambia el código por los tokens. Lanza ErrorMcp si algo no cuadra. */
export async function completarConexion(env: Env, db: Db, appUrl: string, codigo: string, estado: string, usuario: { id: string; email: string }): Promise<void> {
  if (!cifradoDisponible(env)) throw new ErrorMcp('sin_clave');
  const guardado = await tomarKv(db, `mcp:estado:${estado}`);
  const datos = guardado ? await descifrar(env, guardado) : null;
  const e = datos ? (JSON.parse(datos) as { verificador: string; usuarioId: string }) : null;
  // El estado es de un solo uso, vence en 10 minutos y es de quien empezó la conexión.
  if (!e || e.usuarioId !== usuario.id) throw new ErrorMcp('estado');
  const [m, clientId] = await Promise.all([metadatos(db), cliente(db, appUrl)]);
  const r = await pedirJson(m.token_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: codigo, redirect_uri: rutaRetorno(appUrl), client_id: clientId, code_verifier: e.verificador, resource: RECURSO_MCP }),
  });
  const t = r.status < 300 ? aTokens(r.datos, { renovacion: null, conectadoPor: usuario.email, conectadoEn: ahora() }) : null;
  if (!t) throw new ErrorMcp('oauth', `cambio del código (${r.status}${typeof r.datos?.error === 'string' ? `, ${r.datos.error}` : ''})`);
  await guardarTokens(env, db, t);
}

export async function desconectar(db: Db): Promise<void> {
  await borrarKv(db, 'mcp:tokens');
}

export async function estadoConexion(env: Env, db: Db): Promise<{ disponible: boolean; conectada: boolean; conectadoPor: string | null; conectadoEn: number | null }> {
  if (!cifradoDisponible(env)) return { disponible: false, conectada: false, conectadoPor: null, conectadoEn: null };
  const t = await leerTokens(env, db);
  return { disponible: true, conectada: !!t, conectadoPor: t?.conectadoPor ?? null, conectadoEn: t?.conectadoEn ?? null };
}

/** Token de acceso vigente; lo renueva si vence en menos de un minuto. */
async function acceso(env: Env, db: Db, forzarRenovacion = false): Promise<string> {
  if (!cifradoDisponible(env)) throw new ErrorMcp('sin_clave');
  const t = await leerTokens(env, db);
  if (!t) throw new ErrorMcp('desconectado');
  if (!forzarRenovacion && t.expira - MINUTO > ahora()) return t.acceso;
  if (!t.renovacion) {
    await desconectar(db);
    throw new ErrorMcp('desconectado', 'el acceso venció y Alegra no dio cómo renovarlo');
  }
  const [m, clientId] = await Promise.all([metadatos(db), leerKvJson<{ clientId: string }>(db, 'mcp:cliente')]);
  if (!clientId?.clientId) throw new ErrorMcp('desconectado');
  const r = await pedirJson(m.token_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: t.renovacion, client_id: clientId.clientId, resource: RECURSO_MCP }),
  });
  const nuevo = r.status < 300 ? aTokens(r.datos, t) : null;
  if (!nuevo) {
    // Un refresh token rechazado no se arregla solo: hay que volver a conectar.
    if (r.status === 400 || r.status === 401) await desconectar(db);
    throw new ErrorMcp('desconectado', `renovación (${r.status})`);
  }
  await guardarTokens(env, db, nuevo);
  return nuevo.acceso;
}

/** Lee la respuesta JSON-RPC, que puede venir como JSON o como flujo SSE (text/event-stream). */
export function mensajeRpc(texto: string, tipo: string, id: number): Record<string, unknown> | null {
  const candidatos: unknown[] = [];
  if (tipo.includes('text/event-stream')) {
    for (const bloque of texto.split(/\r?\n\r?\n/)) {
      const datos = bloque
        .split(/\r?\n/)
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trimStart())
        .join('\n');
      if (datos) {
        try {
          candidatos.push(JSON.parse(datos));
        } catch {
          /* bloque que no es JSON (ping) */
        }
      }
    }
  } else {
    try {
      const j = JSON.parse(texto) as unknown;
      candidatos.push(...(Array.isArray(j) ? j : [j]));
    } catch {
      return null;
    }
  }
  const m = candidatos.find((c) => !!c && typeof c === 'object' && (c as { id?: unknown }).id === id);
  return (m as Record<string, unknown>) ?? null;
}

/** Contenido útil del resultado de una herramienta: structuredContent, o el JSON del primer texto. */
export function contenidoHerramienta(resultado: unknown): unknown {
  const r = (resultado ?? {}) as { isError?: boolean; structuredContent?: unknown; content?: { type?: string; text?: string }[] };
  const textos = (Array.isArray(r.content) ? r.content : []).filter((c) => c?.type === 'text' && typeof c.text === 'string').map((c) => c.text!);
  if (r.isError) throw new ErrorMcp('herramienta', textos.join(' ').slice(0, 300) || null);
  if (r.structuredContent && typeof r.structuredContent === 'object') return r.structuredContent;
  for (const t of textos) {
    try {
      return JSON.parse(t);
    } catch {
      /* texto libre: se devuelve abajo */
    }
  }
  return textos.join('\n') || null;
}

let siguienteId = 1;

async function rpc(tokenAcceso: string, metodo: string, params: unknown, sesion: string | null): Promise<{ status: number; mensaje: Record<string, unknown> | null; sesion: string | null }> {
  const id = siguienteId++;
  let res: Response;
  try {
    res = await fetch(ENDPOINT_MCP, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${tokenAcceso}`,
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'mcp-protocol-version': PROTOCOLO,
        ...(sesion ? { 'mcp-session-id': sesion } : {}),
      },
      body: JSON.stringify({ jsonrpc: '2.0', id, method: metodo, params }),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
  } catch {
    throw new ErrorMcp('sin_respuesta');
  }
  const texto = await res.text();
  return { status: res.status, mensaje: mensajeRpc(texto, res.headers.get('content-type') ?? '', id), sesion: res.headers.get('mcp-session-id') ?? sesion };
}

async function notificar(tokenAcceso: string, metodo: string, sesion: string | null): Promise<void> {
  await fetch(ENDPOINT_MCP, {
    method: 'POST',
    headers: { authorization: `Bearer ${tokenAcceso}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': PROTOCOLO, ...(sesion ? { 'mcp-session-id': sesion } : {}) },
    body: JSON.stringify({ jsonrpc: '2.0', method: metodo }),
    signal: AbortSignal.timeout(ESPERA_MS),
  }).catch(() => undefined);
}

/**
 * Llama una herramienta de lectura del servidor MCP: inicia la sesión del protocolo (initialize y
 * notifications/initialized, con el Mcp-Session-Id si el servidor lo da) y hace tools/call. Con un
 * 401 renueva el token una vez y repite.
 */
export async function llamarHerramienta(env: Env, db: Db, nombre: string, argumentos: Record<string, unknown>): Promise<unknown> {
  for (let intento = 0; intento < 2; intento++) {
    const t = await acceso(env, db, intento > 0);
    const ini = await rpc(t, 'initialize', { protocolVersion: PROTOCOLO, capabilities: {}, clientInfo: { name: 'antidoto-panel', version: '1.0.0' } }, null);
    if (ini.status === 401) continue;
    if (ini.status >= 300 || !ini.mensaje || ini.mensaje.error) throw new ErrorMcp('respuesta', `initialize (${ini.status})`);
    await notificar(t, 'notifications/initialized', ini.sesion);
    const r = await rpc(t, 'tools/call', { name: nombre, arguments: argumentos }, ini.sesion);
    if (r.status === 401) continue;
    if (r.status >= 300 || !r.mensaje) throw new ErrorMcp('respuesta', `tools/call (${r.status})`);
    if (r.mensaje.error) {
      const e = r.mensaje.error as { message?: unknown };
      throw new ErrorMcp('herramienta', typeof e.message === 'string' ? e.message.slice(0, 300) : null);
    }
    return contenidoHerramienta(r.mensaje.result);
  }
  await desconectar(db);
  throw new ErrorMcp('desconectado', 'Alegra rechazó el acceso');
}
