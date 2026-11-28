// Módulo de Autenticación Ligera y Segura para el Piloto de ProgramIA
// Utiliza Web Crypto API nativa estándar (compatible con Cloudflare Workers y Node.js)

export interface UsuarioAutenticado {
  id: string;
  username: string;
  nombre: string;
  rol: 'docente' | 'coordinador';
}

const SALT_ESTATICA = 'programia_deusto_salt';

// Hash con SHA-256 usando Web Crypto API
export async function hashearPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(password + ':' + SALT_ESTATICA);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Cuentas piloto preconfiguradas en memoria para fallback cuando D1 no está vinculado
export const USUARIOS_PILOTO = [
  {
    id: 'usr_coord_1',
    username: 'coordinador@deusto.es',
    nombre: 'Coordinador Grado Fisioterapia',
    rol: 'coordinador' as const,
    password_hash: '5f5cfcf44334d30b8867a3ec0cf13c11f3cd3e953454a465a03365bebf4313fb', // SHA-256('DeustoFisio2025!:programia_deusto_salt')
  },
  {
    id: 'usr_docente_1',
    username: 'docente@deusto.es',
    nombre: 'Profesorado Fisioterapia Deusto',
    rol: 'docente' as const,
    password_hash: '5f5cfcf44334d30b8867a3ec0cf13c11f3cd3e953454a465a03365bebf4313fb', // SHA-256('DeustoFisio2025!:programia_deusto_salt')
  },
];

export async function hashearPasswordConSalt(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${password}:${salt}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Generador de tokens de sesión simples (HMAC/Bearer)
export async function crearTokenSesion(usuario: UsuarioAutenticado, secret: string = 'programia_pilot_secret'): Promise<string> {
  const payload = {
    ...usuario,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 días de validez
  };
  const json = JSON.stringify(payload);
  const base64 = btoa(unescape(encodeURIComponent(json)));

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(base64));
  const sigHex = Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return `${base64}.${sigHex}`;
}

export async function verificarTokenSesion(token: string, secret: string = 'programia_pilot_secret'): Promise<UsuarioAutenticado | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [base64, sigHex] = parts;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const sigBytes = new Uint8Array(sigHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []);
    const esValido = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(base64));
    if (!esValido) return null;

    const json = decodeURIComponent(escape(atob(base64)));
    const payload = JSON.parse(json);

    if (payload.exp && Date.now() > payload.exp) {
      return null; // Expirado
    }

    return {
      id: payload.id,
      username: payload.username,
      nombre: payload.nombre,
      rol: payload.rol,
    };
  } catch (e) {
    return null;
  }
}
