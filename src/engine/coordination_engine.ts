// Motor de Coordinación Progresiva de Materias para ProgramIA
// Compara las guías almacenadas de una misma materia para analizar cobertura, solapamientos y progresión pedagógica

import {
  MATERIAS,
  ASIGNATURAS_ALCANCE,
  METODOLOGIAS_DOCENTES,
  MateriaReferencia,
  AsignaturaReferencia,
} from '../db/academic_reference';
import { ResultadoValidacionFormal } from './formal_validator';

export interface GuiaAlmacenadaCoord {
  id: string;
  asignatura_id: string;
  asignatura_nombre: string;
  curso: number;
  semestre: number;
  docente_responsable?: string;
  updated_at: string;
  validacion_formal: ResultadoValidacionFormal;
  contenidos_texto: string;
  competencias_texto: string;
}

export type TipoRelacionContenido =
  | 'repeticion_innecesaria'
  | 'refuerzo_intencional'
  | 'continuidad_progresion'
  | 'oportunidad_colaboracion';

export interface HallazgoSolapamiento {
  asignatura_a: string;
  asignatura_b: string;
  tema_o_concepto: string;
  tipo: TipoRelacionContenido;
  explicacion: string;
  recomendacion: string;
  fragmento_a?: string;
  fragmento_b?: string;
}

export interface CoberturaCompetenciaMateria {
  codigo: string;
  tipo: 'RAT' | 'RAE';
  descripcion_materia: string;
  asignaturas_que_la_cubren: string[];
  estado: 'cubierta' | 'parcial' | 'no_cubierta';
  es_provisional: boolean; // True si faltan guías en la materia
}

export interface CoberturaMetodologiaMateria {
  codigo: string;
  nombre: string;
  asignaturas_que_la_utilizan: string[];
  esta_representada: boolean;
  es_provisional: boolean;
}

export interface ResumenEvaluacionAsignaturaMateria {
  asignatura_id: string;
  asignatura_nombre: string;
  curso: number;
  items: {
    nombre: string;
    porcentaje: number;
    instrumento: string;
  }[];
  suma_100: boolean;
  observaciones: string;
}

export interface InformeCoordinacionMateria {
  materia_id: string;
  materia_nombre: string;
  modulo: string;
  total_asignaturas_materia: number;
  asignaturas_en_alcance: AsignaturaReferencia[];
  total_guias_registradas: number;
  total_guias_pendientes: number;
  porcentaje_avance: number;
  fecha_ultima_actualizacion: string;
  es_analisis_provisional: boolean;
  mensaje_provisionalidad: string;

  cobertura_rats: CoberturaCompetenciaMateria[];
  cobertura_raes: CoberturaCompetenciaMateria[];
  cobertura_metodologias: CoberturaMetodologiaMateria[];

  evaluacion_individual_asignaturas: ResumenEvaluacionAsignaturaMateria[];
  nota_normativa_evaluacion: string;

  solapamientos_y_progresion: HallazgoSolapamiento[];
  oportunidades_docentes: string[];
}

/**
 * Normaliza términos para comparación de solapamiento temático
 */
function extraerTerminosRelevantes(texto: string): string[] {
  const palabrasExcluidas = new Set([
    'para', 'como', 'entre', 'sobre', 'desde', 'hacia', 'hasta', 'durante', 'mediante',
    'fisioterapia', 'asignatura', 'estudiante', 'general', 'especifica', 'estudio', 'analisis',
    'introduccion', 'desarrollo', 'evaluacion', 'bloque', 'tema', 'unidad', 'curso'
  ]);

  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 4 && !palabrasExcluidas.has(w));
}

/**
 * Analiza solapamientos y relaciones pedagógicas entre dos guías de una misma materia
 */
function analizarSolapamientosEntreGuias(
  guiaA: GuiaAlmacenadaCoord,
  guiaB: GuiaAlmacenadaCoord
): HallazgoSolapamiento[] {
  const hallazgos: HallazgoSolapamiento[] = [];
  const terminosA = new Set(extraerTerminosRelevantes(guiaA.contenidos_texto));
  const terminosB = new Set(extraerTerminosRelevantes(guiaB.contenidos_texto));

  const coincidencias: string[] = [];
  for (const t of terminosA) {
    if (terminosB.has(t)) {
      coincidencias.push(t);
    }
  }

  // Agrupar coincidencias por temas clínicos comunes
  const temasClinicos: { claves: string[]; nombre: string }[] = [
    { claves: ['musculo', 'esquelet', 'osteoarticular', 'miologia', 'miembro', 'artrol'], nombre: 'Sistema Músculo-Esquelético' },
    { claves: ['nervioso', 'neuro', 'sensoriomotor', 'medula', 'encefalo'], nombre: 'Sistema Nervioso y Neuroanatomía' },
    { claves: ['cardio', 'respirat', 'vascular'], nombre: 'Sistema Cardiorrespiratorio' },
    { claves: ['fisiolog', 'homeostasis', 'funcional'], nombre: 'Bases Fisiológicas y Funcionales' },
    { claves: ['biomecanica', 'marcha', 'postur'], nombre: 'Biomecánica y Marcha' },
    { claves: ['farmaco', 'medicamento'], nombre: 'Farmacología Clínica' },
    { claves: ['dolor', 'inflamac'], nombre: 'Evaluación y Manejo del Dolor' },
    { claves: ['simulacion', 'destreza', 'palpac'], nombre: 'Simulación y Destrezas Prácticas' },
    { claves: ['etica', 'deontolog', 'bioetica'], nombre: 'Aspectos Éticos y Deontológicos' },
  ];

  const textoA = (guiaA.contenidos_texto + ' ' + guiaA.competencias_texto).toLowerCase();
  const textoB = (guiaB.contenidos_texto + ' ' + guiaB.competencias_texto).toLowerCase();

  for (const tc of temasClinicos) {
    const enA = tc.claves.some((c) => textoA.includes(c));
    const enB = tc.claves.some((c) => textoB.includes(c));

    if (enA && enB) {
      // Determinar si es continuidad por cursos diferentes o posible redundancia en el mismo curso
      if (guiaA.curso !== guiaB.curso) {
        hallazgos.push({
          asignatura_a: guiaA.asignatura_nombre,
          asignatura_b: guiaB.asignatura_nombre,
          tema_o_concepto: tc.nombre,
          tipo: 'continuidad_progresion',
          explicacion: `Se observa tratamiento del tema "${tc.nombre}" en Curso ${guiaA.curso} y Curso ${guiaB.curso}. Se interpreta como una progresión formativa vertical (desde fundamentos hacia aplicación clínica).`,
          recomendacion: `Coordinar los prerrequisitos y niveles de profundidad para que la asignatura de Curso ${Math.max(guiaA.curso, guiaB.curso)} asuma los conceptos previos adquiridos en Curso ${Math.min(guiaA.curso, guiaB.curso)}.`,
        });
      } else if (guiaA.semestre !== guiaB.semestre) {
        hallazgos.push({
          asignatura_a: guiaA.asignatura_nombre,
          asignatura_b: guiaB.asignatura_nombre,
          tema_o_concepto: tc.nombre,
          tipo: 'refuerzo_intencional',
          explicacion: `El tema "${tc.nombre}" aparece en semestres consecutivos (Semestre ${guiaA.semestre} y Semestre ${guiaB.semestre}). Constituye un refuerzo pedagógico dentro del mismo curso académico.`,
          recomendacion: 'Alinear los casos clínicos y evitar duplicar explicaciones teóricas introductorias.',
        });
      } else {
        hallazgos.push({
          asignatura_a: guiaA.asignatura_nombre,
          asignatura_b: guiaB.asignatura_nombre,
          tema_o_concepto: tc.nombre,
          tipo: 'oportunidad_colaboracion',
          explicacion: `Ambas asignaturas se cursan en el mismo semestre (Semestre ${guiaA.semestre}) y abordan aspectos complementarios de "${tc.nombre}".`,
          recomendacion: 'Excelente oportunidad para compartir casos prácticos integrados o un taller conjunto de simulación clínica.',
        });
      }
    }
  }

  return hallazgos;
}

/**
 * Genera el informe de coordinación para una materia específica
 */
export function generarInformeCoordinacionMateria(
  materiaId: string,
  guiasRegistradasDeMateria: GuiaAlmacenadaCoord[]
): InformeCoordinacionMateria {
  const materia = MATERIAS[materiaId];
  if (!materia) {
    throw new Error(`Materia con ID ${materiaId} no existe en la base de datos.`);
  }

  // Asignaturas de esta materia pertenecientes a Cursos 1, 2 y 3 (en alcance)
  const asignaturasEnAlcance = ASIGNATURAS_ALCANCE.filter((a) => a.materia_id === materiaId);
  const totalAsignaturas = asignaturasEnAlcance.length;
  const totalRegistradas = guiasRegistradasDeMateria.length;
  const totalPendientes = Math.max(0, totalAsignaturas - totalRegistradas);
  const avance = totalAsignaturas > 0 ? Math.round((totalRegistradas / totalAsignaturas) * 100) : 0;

  const esProvisional = totalPendientes > 0;
  const mensajeProvisionalidad = esProvisional
    ? `Análisis de coordinación PROVISIONAL: Se han registrado ${totalRegistradas} de ${totalAsignaturas} guías de la materia. Las conclusiones de cobertura de competencias y metodologías se actualizarán a medida que se incorporen las ${totalPendientes} guías restantes.`
    : `Análisis de coordinación COMPLETO: Todas las guías de la materia en los cursos en alcance (${totalRegistradas} de ${totalAsignaturas}) han sido incorporadas.`;

  // 1. Cobertura de RATs de materia
  const cobertura_rats: CoberturaCompetenciaMateria[] = materia.rats_materia.map((ratCod) => {
    const queLaCubren: string[] = [];

    for (const g of guiasRegistradasDeMateria) {
      const match = g.validacion_formal.justificacion_analisis.rats_materia_coincidentes.find(
        (c) => c.codigo_referencia === ratCod && c.nivel_cobertura !== 'ausente'
      );
      if (match) {
        queLaCubren.push(g.asignatura_nombre);
      }
    }

    const estado: 'cubierta' | 'parcial' | 'no_cubierta' =
      queLaCubren.length > 0 ? 'cubierta' : 'no_cubierta';

    return {
      codigo: ratCod,
      tipo: 'RAT',
      descripcion_materia: `Resultado de Aprendizaje Transversal asignado a ${materia.nombre}`,
      asignaturas_que_la_cubren: queLaCubren,
      estado,
      es_provisional: esProvisional && estado === 'no_cubierta',
    };
  });

  // 2. Cobertura de RAEs de materia
  const cobertura_raes: CoberturaCompetenciaMateria[] = materia.raes_materia.map((raeCod) => {
    const queLaCubren: string[] = [];

    for (const g of guiasRegistradasDeMateria) {
      const match = g.validacion_formal.justificacion_analisis.raes_materia_coincidentes.find(
        (c) => c.codigo_referencia === raeCod && c.nivel_cobertura !== 'ausente'
      );
      if (match) {
        queLaCubren.push(g.asignatura_nombre);
      }
    }

    const estado: 'cubierta' | 'parcial' | 'no_cubierta' =
      queLaCubren.length > 0 ? 'cubierta' : 'no_cubierta';

    return {
      codigo: raeCod,
      tipo: 'RAE',
      descripcion_materia: `Resultado de Aprendizaje Específico de ${materia.nombre}`,
      asignaturas_que_la_cubren: queLaCubren,
      estado,
      es_provisional: esProvisional && estado === 'no_cubierta',
    };
  });

  // 3. Cobertura de Metodologías Docentes
  const cobertura_metodologias: CoberturaMetodologiaMateria[] = materia.metodologias_permitidas.map((mdCod) => {
    const queLaUsan: string[] = [];

    for (const g of guiasRegistradasDeMateria) {
      if (g.validacion_formal.metodologias_analisis.detectadas.includes(mdCod)) {
        queLaUsan.push(g.asignatura_nombre);
      }
    }

    return {
      codigo: mdCod,
      nombre: METODOLOGIAS_DOCENTES[mdCod]?.nombre || mdCod,
      asignaturas_que_la_utilizan: queLaUsan,
      esta_representada: queLaUsan.length > 0,
      es_provisional: esProvisional && queLaUsan.length === 0,
    };
  });

  // 4. Resumen de evaluación por asignatura (ESTRICATAMENTE INDIVIDUAL)
  const evaluacion_individual_asignaturas: ResumenEvaluacionAsignaturaMateria[] = guiasRegistradasDeMateria.map((g) => {
    const vf = g.validacion_formal.evaluacion_analisis;
    return {
      asignatura_id: g.asignatura_id,
      asignatura_nombre: g.asignatura_nombre,
      curso: g.curso,
      items: vf.items.map((it) => ({
        nombre: it.nombre,
        porcentaje: it.porcentaje,
        instrumento: it.instrumento_sugerido || 'IE2',
      })),
      suma_100: vf.suma_correcta_100,
      observaciones: vf.ajuste_rangos_materia.valido
        ? 'Ponderaciones ajustadas al rango de la Memoria Verifica.'
        : vf.ajuste_rangos_materia.alertas.join('; '),
    };
  });

  // 5. Análisis de solapamientos entre pares de guías
  const solapamientos: HallazgoSolapamiento[] = [];
  for (let i = 0; i < guiasRegistradasDeMateria.length; i++) {
    for (let j = i + 1; j < guiasRegistradasDeMateria.length; j++) {
      const hallazgosPar = analizarSolapamientosEntreGuias(
        guiasRegistradasDeMateria[i],
        guiasRegistradasDeMateria[j]
      );
      solapamientos.push(...hallazgosPar);
    }
  }

  // 6. Oportunidades docentes
  const oportunidades: string[] = [];
  if (guiasRegistradasDeMateria.length > 1) {
    oportunidades.push(
      'Coordinación de cronograma de entregables: verificar que las fechas clave de trabajos prácticos no coincidan en la misma semana del semestre.'
    );
    oportunidades.push(
      'Banco compartido de casos clínicos de simulación: se recomienda unificar criterios en las rúbricas de evaluación de destrezas manuales.'
    );
  } else {
    oportunidades.push(
      'A la espera de registrar más guías de esta materia para identificar sinergias inter-asignatura.'
    );
  }

  return {
    materia_id: materia.id,
    materia_nombre: materia.nombre,
    modulo: materia.modulo,
    total_asignaturas_materia: totalAsignaturas,
    asignaturas_en_alcance: asignaturasEnAlcance,
    total_guias_registradas: totalRegistradas,
    total_guias_pendientes: totalPendientes,
    porcentaje_avance: avance,
    fecha_ultima_actualizacion: new Date().toISOString(),
    es_analisis_provisional: esProvisional,
    mensaje_provisionalidad: mensajeProvisionalidad,
    cobertura_rats,
    cobertura_raes,
    cobertura_metodologias,
    evaluacion_individual_asignaturas,
    nota_normativa_evaluacion:
      'Regla Académica: Los porcentajes de evaluación corresponden exclusivamente a cada asignatura individual. No se suman ni promedian porcentajes entre distintas asignaturas.',
    solapamientos_y_progresion: solapamientos,
    oportunidades_docentes: oportunidades,
  };
}
