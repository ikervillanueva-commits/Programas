// Capa de Persistencia para ProgramIA (Cloudflare D1 con fallback en memoria para desarrollo/tests)
import { ASIGNATURAS_ALCANCE } from '../db/academic_reference';
import { GUIAS_DEMOSTRACION_FICTICIAS } from '../db/mock_demo_data';
import { ejecutarValidacionFormal, ResultadoValidacionFormal } from '../engine/formal_validator';
import { RespuestaAnalisisIA } from '../engine/ai_service';

export interface GuiaPersistida {
  id: string;
  asignatura_id: string;
  materia_id: string;
  asignatura_nombre: string;
  curso: number;
  semestre: number;
  curso_academico: string;
  docente_responsable: string;
  docente_usuario_id?: string | null;
  texto_original: string;
  validacion_formal: ResultadoValidacionFormal;
  analisis_ia: RespuestaAnalisisIA | null;
  version: number;
  created_at: string;
  updated_at: string;
}

const memoriaGuias = new Map<string, GuiaPersistida>();
let demosInicializados = false;

export function inicializarDemosEnMemoria(): void {
  if (demosInicializados && memoriaGuias.size > 0) return;
  for (const d of GUIAS_DEMOSTRACION_FICTICIAS) {
    const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === d.asignatura_id);
    if (!asig) continue;
    const clave = `${d.asignatura_id}_${d.curso_academico}`;
    const vf = ejecutarValidacionFormal(d.asignatura_id, d.texto_completo);
    memoriaGuias.set(clave, {
      id: clave,
      asignatura_id: d.asignatura_id,
      materia_id: asig.materia_id,
      asignatura_nombre: asig.nombre,
      curso: asig.curso,
      semestre: asig.semestre,
      curso_academico: d.curso_academico,
      docente_responsable: d.docente_nombre,
      docente_usuario_id: 'usr_demo',
      texto_original: d.texto_completo,
      validacion_formal: vf,
      analisis_ia: null,
      version: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }
  demosInicializados = true;
}

function mapearFilaD1(row: any): GuiaPersistida | null {
  const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === row.asignatura_id);
  if (!asig) return null;

  let validacionFormal: ResultadoValidacionFormal;
  try {
    validacionFormal = row.resultado_formal
      ? JSON.parse(row.resultado_formal)
      : ejecutarValidacionFormal(row.asignatura_id, row.texto_original);
  } catch {
    validacionFormal = ejecutarValidacionFormal(row.asignatura_id, row.texto_original);
  }

  let analisisIA: RespuestaAnalisisIA | null = null;
  try {
    if (row.resultado_ia) {
      analisisIA = JSON.parse(row.resultado_ia);
    }
  } catch {
    analisisIA = null;
  }

  return {
    id: row.id,
    asignatura_id: row.asignatura_id,
    materia_id: asig.materia_id,
    asignatura_nombre: asig.nombre,
    curso: asig.curso,
    semestre: asig.semestre,
    curso_academico: row.curso_academico,
    docente_responsable: asig.docente_responsable_defecto || 'Docente Asignado',
    docente_usuario_id: row.docente_usuario_id || null,
    texto_original: row.texto_original,
    validacion_formal: validacionFormal,
    analisis_ia: analisisIA,
    version: row.version || 1,
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at || new Date().toISOString(),
  };
}

export async function obtenerGuia(
  db: D1Database | undefined,
  asignaturaId: string,
  cursoAcademico: string
): Promise<GuiaPersistida | null> {
  const clave = `${asignaturaId}_${cursoAcademico}`;

  if (db) {
    try {
      const row = await db
        .prepare(
          `SELECT g.*, a.resultado_formal, a.resultado_ia
           FROM guias_docentes g
           LEFT JOIN analisis_guias a ON a.guia_id = g.id
           WHERE g.asignatura_id = ? AND g.curso_academico = ?
           ORDER BY a.created_at DESC
           LIMIT 1`
        )
        .bind(asignaturaId, cursoAcademico)
        .first();
      if (row) {
        return mapearFilaD1(row);
      }
      return null;
    } catch (err) {
      console.warn('Fallo al consultar D1, usando fallback en memoria:', err);
    }
  }

  inicializarDemosEnMemoria();
  return memoriaGuias.get(clave) || null;
}

export async function listarGuias(db: D1Database | undefined): Promise<GuiaPersistida[]> {
  if (db) {
    try {
      const { results } = await db
        .prepare(
          `SELECT g.*, a.resultado_formal, a.resultado_ia
           FROM guias_docentes g
           LEFT JOIN analisis_guias a ON a.id = (
             SELECT a2.id FROM analisis_guias a2 WHERE a2.guia_id = g.id ORDER BY a2.created_at DESC LIMIT 1
           )
           ORDER BY g.updated_at DESC`
        )
        .all();
      return (results || []).map(mapearFilaD1).filter((g): g is GuiaPersistida => g !== null);
    } catch (err) {
      console.warn('Fallo al listar guías en D1, usando fallback en memoria:', err);
    }
  }

  inicializarDemosEnMemoria();
  return Array.from(memoriaGuias.values());
}

export async function obtenerGuiasPorMateria(
  db: D1Database | undefined,
  materiaId: string
): Promise<GuiaPersistida[]> {
  const todas = await listarGuias(db);
  return todas.filter((g) => g.materia_id === materiaId);
}

export async function guardarGuia(
  db: D1Database | undefined,
  guia: GuiaPersistida
): Promise<void> {
  if (db) {
    try {
      await db
        .prepare(
          `INSERT INTO guias_docentes (
             id, asignatura_id, curso_academico, docente_usuario_id,
             texto_original, secciones_detectadas, estado, version, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, 'guardada', ?, ?, ?)
           ON CONFLICT(asignatura_id, curso_academico) DO UPDATE SET
             docente_usuario_id = excluded.docente_usuario_id,
             texto_original = excluded.texto_original,
             secciones_detectadas = excluded.secciones_detectadas,
             estado = 'guardada',
             version = excluded.version,
             updated_at = excluded.updated_at`
        )
        .bind(
          guia.id,
          guia.asignatura_id,
          guia.curso_academico,
          guia.docente_usuario_id || null,
          guia.texto_original,
          JSON.stringify(guia.validacion_formal.estado_formato),
          guia.version,
          guia.created_at,
          guia.updated_at
        )
        .run();

      const analisisId = `an_${guia.id}_v${guia.version}_${Date.now()}`;
      await db
        .prepare(
          `INSERT INTO analisis_guias (id, guia_id, resultado_formal, resultado_ia, ia_disponible, modelo_ia_usado)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(
          analisisId,
          guia.id,
          JSON.stringify(guia.validacion_formal),
          guia.analisis_ia ? JSON.stringify(guia.analisis_ia) : null,
          guia.analisis_ia?.disponible ? 1 : 0,
          guia.analisis_ia?.modelo_usado || null
        )
        .run();
      return;
    } catch (err) {
      console.warn('Error persistiendo en D1, guardando en memoria:', err);
    }
  }

  memoriaGuias.set(guia.id, guia);
}

export async function recargarDemos(db: D1Database | undefined): Promise<number> {
  memoriaGuias.clear();
  demosInicializados = false;
  inicializarDemosEnMemoria();

  if (db) {
    for (const g of memoriaGuias.values()) {
      await guardarGuia(db, g);
    }
  }

  return memoriaGuias.size;
}
