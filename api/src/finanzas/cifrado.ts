// Cifrado de los tokens OAuth de Alegra en la base (AES-256-GCM). La clave sale de FINANZAS_CLAVE con
// HKDF-SHA256: si la base se filtra sin las variables del proyecto, los tokens no sirven.
import type { Env } from '../env';

const MINIMO = 32;
const enc = new TextEncoder();
const dec = new TextDecoder();

const b64url = (b: Uint8Array): string => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string): Uint8Array<ArrayBuffer> => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
  const out = new Uint8Array(new ArrayBuffer(b.length));
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
};

export const cifradoDisponible = (env: Env): boolean => (env.FINANZAS_CLAVE?.length ?? 0) >= MINIMO;

async function clave(env: Env): ReturnType<typeof crypto.subtle.deriveKey> {
  if (!cifradoDisponible(env)) throw new Error('FINANZAS_CLAVE falta o es corta');
  const base = await crypto.subtle.importKey('raw', enc.encode(env.FINANZAS_CLAVE!), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('antidoto-finanzas'), info: enc.encode('tokens-alegra-v1') },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** "v1.<iv>.<datos cifrados>", en base64url. */
export async function cifrar(env: Env, texto: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const datos = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await clave(env), enc.encode(texto)));
  return `v1.${b64url(iv)}.${b64url(datos)}`;
}

/** null si el texto no es de este formato o no descifra con la clave actual (por ejemplo, si cambió). */
export async function descifrar(env: Env, cifrado: string): Promise<string | null> {
  const [v, iv, datos] = cifrado.split('.');
  if (v !== 'v1' || !iv || !datos) return null;
  try {
    return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64url(iv) }, await clave(env), deB64url(datos)));
  } catch {
    return null;
  }
}
