import { describe, it, expect } from 'vitest';
import { hashearPassword, crearTokenSesion, verificarTokenSesion, USUARIOS_PILOTO } from '../src/server/auth';

describe('Módulo de Autenticación de ProgramIA', () => {
  it('genera el mismo hash SHA-256 para la misma contraseña', async () => {
    const hash1 = await hashearPassword('DeustoFisio2025!');
    const hash2 = await hashearPassword('DeustoFisio2025!');
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64); // SHA-256 hex = 64 caracteres
  });

  it('genera hashes distintos para contraseñas distintas', async () => {
    const hash1 = await hashearPassword('DeustoFisio2025!');
    const hash2 = await hashearPassword('otraContraseña');
    expect(hash1).not.toBe(hash2);
  });

  it('el hash de DeustoFisio2025! coincide con los usuarios piloto', async () => {
    const hash = await hashearPassword('DeustoFisio2025!');
    const userCoord = USUARIOS_PILOTO.find((u) => u.username === 'coordinador@deusto.es');
    expect(userCoord).toBeDefined();
    expect(userCoord?.password_hash).toBe(hash);
  });

  it('crea y verifica tokens de sesión con HMAC válido', async () => {
    const secret = 'clave_de_test_programia_32caracteres';
    const usuario = {
      id: 'usr_test_1',
      username: 'docente@deusto.es',
      nombre: 'Docente Test',
      rol: 'docente' as const,
    };

    const token = await crearTokenSesion(usuario, secret);
    expect(token).toBeTruthy();
    expect(token.split('.').length).toBe(2); // base64.sigHex

    const payload = await verificarTokenSesion(token, secret);
    expect(payload).not.toBeNull();
    expect(payload?.id).toBe('usr_test_1');
    expect(payload?.rol).toBe('docente');
    expect(payload?.username).toBe('docente@deusto.es');
  });

  it('rechaza un token manipulado', async () => {
    const secret = 'clave_de_test_programia_32caracteres';
    const usuario = {
      id: 'usr_test_2',
      username: 'test@deusto.es',
      nombre: 'Test',
      rol: 'docente' as const,
    };

    const token = await crearTokenSesion(usuario, secret);
    // Manipular el payload
    const partes = token.split('.');
    const payloadFalso = btoa(JSON.stringify({ id: 'admin', rol: 'coordinador', exp: Date.now() + 99999 }));
    const tokenManipulado = `${payloadFalso}.${partes[1]}`;

    const resultado = await verificarTokenSesion(tokenManipulado, secret);
    expect(resultado).toBeNull();
  });

  it('rechaza un token con secreto incorrecto', async () => {
    const usuario = {
      id: 'usr_test_3',
      username: 'x@deusto.es',
      nombre: 'X',
      rol: 'docente' as const,
    };
    const token = await crearTokenSesion(usuario, 'secreto_correcto');
    const resultado = await verificarTokenSesion(token, 'secreto_incorrecto');
    expect(resultado).toBeNull();
  });
});
