// ProgramIA - Servidor Backend Cloudflare Workers con Hono (acceso público abierto)
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { MATERIAS, ASIGNATURAS_ALCANCE } from '../db/academic_reference';
import { ejecutarValidacionFormal } from '../engine/formal_validator';
import { parsearGuia } from '../engine/parser';
import { solicitarAnalisisIA } from '../engine/ai_service';
import { generarInformeCoordinacionMateria, GuiaAlmacenadaCoord } from '../engine/coordination_engine';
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
  ENVIRONMENT?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors());

// 1. Health & Info
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    app: 'ProgramIA - Grado en Fisioterapia (Universidad de Deusto)',
    version: '1.0.0',
    curso_academico: '2025-2026',
    cursos_en_alcance: [1, 2, 3],
    ia_configurada: Boolean(c.env?.OPENROUTER_API_KEY && c.env.OPENROUTER_API_KEY.length > 5),
    ia_modelo: c.env?.OPENROUTER_MODEL || 'openrouter/free',
    d1_vinculado: Boolean(c.env?.DB),
  });
});

// 2. Catálogo de Materias (referencia oficial pública del título)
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

// 6. Auditoría y Revisión (Formal + IA con modelos gratuitos de OpenRouter)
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

  // 2. Ejecutar análisis semántico con IA (vía OpenRouter modelos gratuitos) enviando solo las secciones pertinentes
  let resultadoIA = null;
  const apiKey = c.env?.OPENROUTER_API_KEY;
  const model = c.env?.OPENROUTER_MODEL || 'openrouter/free';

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
    docente_usuario_id: 'acceso_publico',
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
