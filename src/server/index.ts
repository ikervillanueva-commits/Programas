// ProgramIA - Servidor Backend Cloudflare Workers con Hono
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { MATERIAS, ASIGNATURAS_ALCANCE } from '../db/academic_reference';
import { ejecutarValidacionFormal } from '../engine/formal_validator';
import { parsearGuia } from '../engine/parser';
import { solicitarAnalisisIA } from '../engine/ai_service';
import { generarInformeCoordinacionMateria, GuiaAlmacenadaCoord } from '../engine/coordination_engine';
import {
  hashearPassword,
  hashearPasswordConSalt,
  crearTokenSesion,
  verificarTokenSesion,
  USUARIOS_PILOTO,
  UsuarioAutenticado,
} from './auth';
import {
  obtenerGuia,
  listarGuias,
  obtenerGuiasPorMateria,
  guardarGuia,
  recargarDemos,
  GuiaPersistida,
} from './repository';

export type Bindings = {
  DB?: D1Database;
  OPENROUTER_API_KEY?: string;
  OPENROUTER_MODEL?: string;
  AUTH_SECRET?: string;
  ENVIRONMENT?: string;
};

type Variables = {
  usuario: UsuarioAutenticado;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use('*', cors());

async function getUsuarioSesion(c: any): Promise<UsuarioAutenticado | null> {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.substring(7).trim();
  if (!token) return null;
  const secret = c.env?.AUTH_SECRET || 'programia_pilot_secret';
  return await verificarTokenSesion(token, secret);
}

// Middleware de control de acceso para rutas protegidas
async function requireAuth(c: any, next: any) {
  const usuario = await getUsuarioSesion(c);
  if (!usuario) {
    return c.json(
      {
        error: 'Acceso no autorizado. Inicie sesión con una cuenta docente autorizada.',
        auth_required: true,
      },
      401
    );
  }
  c.set('usuario', usuario);
  await next();
}

// 1. Health & Info (público, sin exponer secretos ni guías)
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    app: 'ProgramIA - Grado en Fisioterapia (Universidad de Deusto)',
    version: '1.0.0',
    curso_academico: '2025-2026',
    cursos_en_alcance: [1, 2, 3],
    ia_configurada: Boolean(c.env?.OPENROUTER_API_KEY && c.env.OPENROUTER_API_KEY.length > 5),
    ia_modelo: c.env?.OPENROUTER_MODEL || 'google/gemini-2.5-flash',
    d1_vinculado: Boolean(c.env?.DB),
  });
});

// 2. Login (verifica hash SHA-256 contra D1 o usuarios piloto)
app.post('/api/auth/login', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const { username, password } = body;

  if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
    return c.json({ error: 'Debe introducir correo institucional y contraseña.' }, 400);
  }

  const normalizedUser = username.trim().toLowerCase();
  let usuarioAutenticado: UsuarioAutenticado | null = null;

  // Intentar verificar contra tabla `usuarios` en Cloudflare D1 si está vinculada
  if (c.env?.DB) {
    try {
      const row = await c.env.DB.prepare(
        `SELECT id, username, password_hash, salt, nombre, rol FROM usuarios WHERE LOWER(username) = ? LIMIT 1`
      )
        .bind(normalizedUser)
        .first<any>();

      if (row) {
        const hashInput = await hashearPasswordConSalt(password, row.salt || 'programia_deusto_salt');
        if (row.password_hash === hashInput) {
          usuarioAutenticado = {
            id: row.id,
            username: row.username,
            nombre: row.nombre,
            rol: row.rol === 'coordinador' ? 'coordinador' : 'docente',
          };
        }
      }
    } catch (err) {
      console.warn('Error consultando usuarios en D1, usando catálogo piloto:', err);
    }
  }

  // Fallback a usuarios piloto en memoria si no se resolvió en D1
  if (!usuarioAutenticado) {
    const user = USUARIOS_PILOTO.find((u) => u.username.toLowerCase() === normalizedUser);
    if (user) {
      const hashInput = await hashearPassword(password);
      if (user.password_hash === hashInput) {
        usuarioAutenticado = {
          id: user.id,
          username: user.username,
          nombre: user.nombre,
          rol: user.rol,
        };
      }
    }
  }

  if (!usuarioAutenticado) {
    return c.json({ error: 'Usuario o contraseña incorrectos o acceso revocado.' }, 401);
  }

  const secret = c.env?.AUTH_SECRET || 'programia_pilot_secret';
  const token = await crearTokenSesion(usuarioAutenticado, secret);

  return c.json({
    token,
    usuario: usuarioAutenticado,
  });
});

// 3. Catálogo de Materias (referencia oficial pública del título)
app.get('/api/materias', (c) => {
  return c.json({
    materias: Object.values(MATERIAS),
  });
});

// 4. Catálogo de Asignaturas (Cursos 1, 2, 3) con determinación automática de materia
app.get('/api/asignaturas', (c) => {
  const listado = ASIGNATURAS_ALCANCE.map((asig) => {
    const materia = MATERIAS[asig.materia_id];
    return {
      ...asig,
      materia_nombre: materia ? materia.nombre : 'No asignada',
      materia_modulo: materia ? materia.modulo : '',
    };
  });

  return c.json({
    asignaturas: listado,
  });
});

// 5. Detalle de Asignatura y reglas oficiales
app.get('/api/asignaturas/:id', (c) => {
  const id = c.req.param('id');
  const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === id);
  if (!asig) {
    return c.json({ error: 'Asignatura no encontrada en el catálogo en alcance' }, 404);
  }

  const materia = MATERIAS[asig.materia_id];
  return c.json({
    asignatura: asig,
    materia,
    reglas_materia: {
      rats_requeridos: materia.rats_materia,
      raes_requeridos: materia.raes_materia,
      metodologias_permitidas: materia.metodologias_permitidas,
      evaluacion_rangos: materia.evaluacion_rangos,
    },
  });
});

// Rutas protegidas: requieren sesión docente autenticada
app.use('/api/audit', requireAuth);
app.use('/api/guias', requireAuth);
app.use('/api/guias/*', requireAuth);
app.use('/api/coordinacion/*', requireAuth);
app.use('/api/demo/*', requireAuth);

// 6. Auditoría y Revisión (Formal + IA con minimización de datos)
app.post('/api/audit', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const { asignatura_id, texto_guia, omitir_ia = false } = body;

  if (!asignatura_id || !texto_guia) {
    return c.json({ error: 'Debe seleccionar una asignatura y pegar el texto de la guía docente.' }, 400);
  }

  const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === asignatura_id);
  if (!asig) {
    return c.json({ error: 'Asignatura no encontrada en el catálogo de primero a tercer curso.' }, 404);
  }

  const materia = MATERIAS[asig.materia_id];

  // 1. Ejecutar análisis formal y numérico (determinista, no depende de IA)
  const parseo = parsearGuia(texto_guia);
  const resultadoFormal = ejecutarValidacionFormal(asignatura_id, texto_guia);

  // 2. Ejecutar análisis semántico con IA (vía OpenRouter) enviando solo las secciones pertinentes
  let resultadoIA = null;
  const apiKey = c.env?.OPENROUTER_API_KEY;
  const model = c.env?.OPENROUTER_MODEL || 'google/gemini-2.5-flash';

  if (!omitir_ia) {
    resultadoIA = await solicitarAnalisisIA({
      asignatura: asig,
      materia,
      secciones: parseo.secciones,
      apiKey,
      model,
    });
  }

  // 3. Obtener estado provisional de coordinación de la materia
  const guiasMateria = await obtenerGuiasPorMateria(c.env?.DB, asig.materia_id);
  const totalAsignaturasMateria = ASIGNATURAS_ALCANCE.filter((a) => a.materia_id === asig.materia_id).length;

  return c.json({
    asignatura: asig,
    materia,
    secciones_detectadas: parseo.secciones,
    advertencias_parseo: parseo.advertencias,
    resultado_formal: resultadoFormal,
    resultado_ia: resultadoIA,
    coordinacion_materia_contexto: {
      total_asignaturas: totalAsignaturasMateria,
      guias_almacenadas: guiasMateria.length,
      guias_pendientes: Math.max(0, totalAsignaturasMateria - guiasMateria.length),
      es_provisional: totalAsignaturasMateria > guiasMateria.length,
    },
  });
});

// 7. Consultar Guía Guardada por Asignatura
app.get('/api/guias/:asignaturaId', async (c) => {
  const asignaturaId = c.req.param('asignaturaId');
  const cursoAcademico = c.req.query('curso_academico') || '2025-2026';

  const guia = await obtenerGuia(c.env?.DB, asignaturaId, cursoAcademico);
  if (!guia) {
    return c.json({ existe: false, guia: null });
  }

  return c.json({
    existe: true,
    guia,
  });
});

// 8. Guardar o Actualizar Guía (con control de sobrescritura y persistencia D1)
app.post('/api/guias', async (c) => {
  const usuario = c.get('usuario');
  const body = await c.req.json().catch(() => ({}));
  const {
    asignatura_id,
    curso_academico = '2025-2026',
    texto_original,
    confirm_overwrite = false,
    analisis_ia = null,
  } = body;

  if (!asignatura_id || !texto_original) {
    return c.json({ error: 'Faltan parámetros obligatorios (asignatura_id, texto_original)' }, 400);
  }

  const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === asignatura_id);
  if (!asig) {
    return c.json({ error: 'Asignatura no válida' }, 404);
  }

  const clave = `${asignatura_id}_${curso_academico}`;
  const guiaExistente = await obtenerGuia(c.env?.DB, asignatura_id, curso_academico);

  if (guiaExistente && !confirm_overwrite) {
    return c.json(
      {
        conflict: true,
        mensaje: `Ya existe una guía registrada para la asignatura "${asig.nombre}" en el curso ${curso_academico} (actualizada el ${new Date(guiaExistente.updated_at).toLocaleDateString()}). ¿Desea sobrescribirla?`,
        guia_previa: {
          updated_at: guiaExistente.updated_at,
          docente_responsable: guiaExistente.docente_responsable,
          version: guiaExistente.version,
        },
      },
      409
    );
  }

  const validacionFormal = ejecutarValidacionFormal(asignatura_id, texto_original);
  const ahora = new Date().toISOString();

  const nuevaGuia: GuiaPersistida = {
    id: clave,
    asignatura_id,
    materia_id: asig.materia_id,
    asignatura_nombre: asig.nombre,
    curso: asig.curso,
    semestre: asig.semestre,
    curso_academico,
    docente_responsable: asig.docente_responsable_defecto || 'Docente Asignado',
    docente_usuario_id: usuario.id,
    texto_original,
    validacion_formal: validacionFormal,
    analisis_ia: analisis_ia || null,
    created_at: guiaExistente ? guiaExistente.created_at : ahora,
    updated_at: ahora,
    version: guiaExistente ? (guiaExistente.version || 1) + 1 : 1,
  };

  await guardarGuia(c.env?.DB, nuevaGuia);

  return c.json({
    success: true,
    mensaje: `Guía docente de "${asig.nombre}" guardada correctamente. Se ha actualizado el análisis de coordinación de la materia.`,
    guia: nuevaGuia,
  });
});

// 9. Informe de Coordinación de Materia
app.get('/api/coordinacion/:materiaId', async (c) => {
  const materiaId = c.req.param('materiaId');
  const materia = MATERIAS[materiaId];
  if (!materia) {
    return c.json({ error: 'Materia no encontrada' }, 404);
  }

  const guiasPersistidas = await obtenerGuiasPorMateria(c.env?.DB, materiaId);
  const guiasDeMateria: GuiaAlmacenadaCoord[] = guiasPersistidas.map((g) => ({
    id: g.id,
    asignatura_id: g.asignatura_id,
    asignatura_nombre: g.asignatura_nombre,
    curso: g.curso,
    semestre: g.semestre,
    docente_responsable: g.docente_responsable,
    updated_at: g.updated_at,
    validacion_formal: g.validacion_formal,
    contenidos_texto: g.texto_original,
    competencias_texto: g.texto_original,
  }));

  const informe = generarInformeCoordinacionMateria(materiaId, guiasDeMateria);
  return c.json({ informe });
});

// 10. Listar todas las guías registradas
app.get('/api/guias', async (c) => {
  const todas = await listarGuias(c.env?.DB);
  const guias = todas.map((g) => ({
    id: g.id,
    asignatura_id: g.asignatura_id,
    asignatura_nombre: g.asignatura_nombre,
    materia_id: g.materia_id,
    curso: g.curso,
    semestre: g.semestre,
    curso_academico: g.curso_academico,
    docente_responsable: g.docente_responsable,
    version: g.version,
    created_at: g.created_at,
    updated_at: g.updated_at,
  }));
  return c.json({ guias });
});

// 11. Cargar Demos Ficticios
app.post('/api/demo/recargar', async (c) => {
  const total = await recargarDemos(c.env?.DB);
  return c.json({
    success: true,
    total_demos_cargados: total,
    mensaje: 'Datos de demostración ficticios restablecidos con éxito.',
  });
});

export default app;
