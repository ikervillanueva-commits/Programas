// Validador Formal y Numérico de ProgramIA (Sin dependencia obligatoria de IA)
// Ejecuta reglas deterministas de directrices Deusto y Memoria Verifica 2025

import {
  MATERIAS,
  ASIGNATURAS_ALCANCE,
  RATS_TITULO,
  RAES_TITULO,
  RATS_SUBCODIGOS,
  RAES_SUBCODIGOS,
  METODOLOGIAS_DOCENTES,
  MateriaReferencia,
  AsignaturaReferencia,
} from '../db/academic_reference';
import { SeccionesGuia, ItemEvaluacionDetectado, parsearGuia } from './parser';

export type NivelObservacion = 'error_formal' | 'posible_incumplimiento' | 'aspecto_a_revisar' | 'sugerencia' | 'cumplimiento';

export interface ObservacionValidacion {
  id: string;
  seccion: string;
  nivel: NivelObservacion;
  titulo: string;
  evidencia?: string;
  regla_referencia?: string;
  explicacion: string;
  propuesta_mejora?: string;
  origen: 'REGLA_AUTOMATICA' | 'ANALISIS_IA';
  confianza?: 'alta' | 'media' | 'baja';
}

export interface CoincidenciaCompetencia {
  codigo_referencia: string;
  tipo: 'RAT' | 'RAE';
  nivel_cobertura: 'literal' | 'parcial' | 'ausente';
  texto_encontrado?: string;
  texto_referencia: string;
  confianza: 'alta' | 'media' | 'baja';
  comentario: string;
}

export interface EstadoSeccionFormato {
  seccion: string;
  estado: 'presente' | 'incompleto' | 'ausente' | 'dudoso';
  caracteres: number;
  resumen: string;
}

export interface ResultadoValidacionFormal {
  asignatura: AsignaturaReferencia;
  materia: MateriaReferencia;
  estado_formato: EstadoSeccionFormato[];
  justificacion_analisis: {
    rats_titulo_coincidentes: CoincidenciaCompetencia[];
    raes_titulo_coincidentes: CoincidenciaCompetencia[];
    rats_materia_coincidentes: CoincidenciaCompetencia[];
    raes_materia_coincidentes: CoincidenciaCompetencia[];
  };
  competencias_analisis: {
    transversales: {
      declaradas: string[];
      coincidencia_literal: boolean;
      observaciones: string[];
    };
    especificas: {
      declaradas: string[];
      usa_infinitivos: boolean;
      observaciones: string[];
    };
  };
  ia_mencion_analisis: {
    presente: boolean;
    clausula_detectada?: string;
    autorizado: boolean | null; // true, false o null si no especifica
    observacion: string;
  };
  metodologias_analisis: {
    detectadas: string[];
    permitidas: string[];
    faltantes_esperadas: string[];
    no_contempladas_en_mv: string[];
  };
  evaluacion_analisis: {
    items: ItemEvaluacionDetectado[];
    suma_total: number;
    suma_correcta_100: boolean;
    ajuste_rangos_materia: {
      valido: boolean;
      alertas: string[];
    };
    especifica_convocatoria_extraordinaria: boolean;
  };
  observaciones_generales: ObservacionValidacion[];
}

/**
 * Normaliza cadenas de texto eliminando acentos, puntuación excesiva y espacios repetidos
 */
function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calcula similitud léxica basada en solapamiento de palabras clave (Jaccard / dice simplificado)
 */
function calcularSimilitudLexica(texto1: string, texto2: string): number {
  const t1 = normalizarTexto(texto1);
  const t2 = normalizarTexto(texto2);
  if (!t1 || !t2) return 0;
  if (t1.includes(t2) || t2.includes(t1)) return 0.95;

  const palabras1 = new Set(t1.split(' ').filter((w) => w.length > 3));
  const palabras2 = new Set(t2.split(' ').filter((w) => w.length > 3));
  if (palabras1.size === 0 || palabras2.size === 0) return 0;

  let interseccion = 0;
  for (const p of palabras1) {
    if (palabras2.has(p)) interseccion++;
  }

  return (2 * interseccion) / (palabras1.size + palabras2.size);
}

/**
 * Evalúa las secciones formales según directrices institucionales de la Universidad de Deusto
 */
export function validarFormato(secciones: SeccionesGuia): EstadoSeccionFormato[] {
  const lista: { nombre: string; contenido?: string }[] = [
    { nombre: 'Justificación', contenido: secciones.justificacion },
    { nombre: 'Prerrequisitos', contenido: secciones.prerrequisitos },
    { nombre: 'Competencias de la asignatura', contenido: secciones.competencias },
    { nombre: 'Contenidos', contenido: secciones.contenidos },
    { nombre: 'Estrategia de Enseñanza-Aprendizaje', contenido: secciones.metodologia },
    { nombre: 'Evaluación', contenido: secciones.evaluacion },
    { nombre: 'Documentación / Bibliografía', contenido: secciones.bibliografia },
    { nombre: 'Uso de Inteligencia Artificial', contenido: secciones.mencion_ia },
  ];

  return lista.map((item) => {
    const chars = item.contenido ? item.contenido.trim().length : 0;
    let estado: 'presente' | 'incompleto' | 'ausente' | 'dudoso' = 'presente';
    let resumen = 'Sección presente con información suficiente.';

    if (chars === 0) {
      estado = 'ausente';
      resumen = 'No se ha detectado el encabezado ni contenido para esta sección obligatoria.';
    } else if (chars < 40) {
      estado = 'incompleto';
      resumen = 'La sección está presente pero contiene un texto muy breve que parece incompleto.';
    } else if (chars < 80 && item.nombre === 'Contenidos') {
      estado = 'dudoso';
      resumen = 'El temario parece demasiado esquemático o carece de descriptores.';
    }

    return {
      seccion: item.nombre,
      estado,
      caracteres: chars,
      resumen,
    };
  });
}

/**
 * Comprueba la mención institucional de IA
 */
export function validarMencionIA(textoGuiaCompleta: string, seccionIA?: string): {
  presente: boolean;
  clausula_detectada?: string;
  autorizado: boolean | null;
  observacion: string;
} {
  const textoBuscar = ((seccionIA || '') + ' ' + textoGuiaCompleta).toLowerCase();

  const tieneMencion =
    textoBuscar.includes('inteligencia artificial') ||
    textoBuscar.includes('herramientas de ia') ||
    textoBuscar.includes('chatgpt') ||
    textoBuscar.includes('generative ai') ||
    Boolean(seccionIA && seccionIA.length > 10);

  if (!tieneMencion) {
    return {
      presente: false,
      autorizado: null,
      observacion:
        'La guía docente no contiene la mención institucional obligatoria sobre el uso de herramientas de Inteligencia Artificial.',
    };
  }

  let autorizado: boolean | null = null;
  let observacion = '';

  if (
    textoBuscar.includes('no está autorizado') ||
    textoBuscar.includes('no se autoriza') ||
    textoBuscar.includes('prohibido el uso') ||
    textoBuscar.includes('no está permitido')
  ) {
    autorizado = false;
    observacion =
      'Se explicita la no autorización del uso de herramientas de Inteligencia Artificial. Nota: la comprobación literal de la frase exacta del anexo institucional no está configurada porque dicho anexo no figura en los documentos de referencia cargados.';
  } else if (
    textoBuscar.includes('autorizado') ||
    textoBuscar.includes('permitido') ||
    textoBuscar.includes('se podrá utilizar') ||
    textoBuscar.includes('como recurso')
  ) {
    autorizado = true;
    observacion =
      'Se contempla y autoriza el uso de herramientas de Inteligencia Artificial bajo las condiciones descritas. Nota: la comprobación literal de la frase exacta del anexo institucional no está configurada porque dicho anexo no figura en los documentos de referencia cargados.';
  } else {
    autorizado = null;
    observacion =
      'Se menciona la Inteligencia Artificial pero no queda claramente fijado si su uso está autorizado o restringido. (La frase literal del anexo institucional no está configurada en las fuentes de referencia).';
  }

  return {
    presente: true,
    clausula_detectada: seccionIA ? seccionIA.slice(0, 300) : 'Mencionada en el cuerpo del texto',
    autorizado,
    observacion,
  };
}

/**
 * Valida la correspondencia de RATs y RAEs en la Justificación
 */
export function validarJustificacion(
  textoJustificacion: string,
  materia: MateriaReferencia
): {
  rats_titulo_coincidentes: CoincidenciaCompetencia[];
  raes_titulo_coincidentes: CoincidenciaCompetencia[];
  rats_materia_coincidentes: CoincidenciaCompetencia[];
  raes_materia_coincidentes: CoincidenciaCompetencia[];
} {
  const tNormJust = normalizarTexto(textoJustificacion || '');

  // RATs de materia
  const rats_materia_coincidentes: CoincidenciaCompetencia[] = materia.rats_materia.map((cod) => {
    const textoSubcodigo = RATS_SUBCODIGOS[cod];
    const ratPadreCod = cod.split('.')[0].trim();
    const refPadre = RATS_TITULO[ratPadreCod];
    const textoRef = textoSubcodigo || refPadre?.descripcion_oficial || `RAT de Materia ${materia.nombre} (${cod})`;

    // Buscar si aparece el código literal (ej: "RAT 2.3") o el texto oficial del subcódigo
    const codNorm = cod.toLowerCase().replace(/[\.\s]/g, '');
    const apareceCodigo = tNormJust.replace(/[\.\s]/g, '').includes(codNorm);
    const simExacta = textoSubcodigo ? calcularSimilitudLexica(textoJustificacion, textoSubcodigo) : 0;

    let nivel: 'literal' | 'parcial' | 'ausente' = 'ausente';
    let comentario = `No se detecta referencia al ${cod} en la Justificación.`;

    if (apareceCodigo || simExacta > 0.8) {
      nivel = 'literal';
      comentario = `Se cita o reproduce literalmente el ${cod} de la materia.`;
    } else if (simExacta > 0.4) {
      nivel = 'parcial';
      comentario = `Se identifican conceptos vinculados al ${cod}, aunque sin cita literal exacta.`;
    } else if (refPadre) {
      const sim = calcularSimilitudLexica(textoJustificacion, refPadre.descripcion_oficial);
      if (sim > 0.4) {
        nivel = 'parcial';
        comentario = `Se identifican conceptos vinculados al ${cod} (${refPadre.nombre_corto}), aunque sin cita literal exacta.`;
      }
    }

    return {
      codigo_referencia: cod,
      tipo: 'RAT',
      nivel_cobertura: nivel,
      texto_referencia: textoRef,
      confianza: nivel === 'literal' ? 'alta' : 'media',
      comentario,
    };
  });

  // RAEs de materia
  const raes_materia_coincidentes: CoincidenciaCompetencia[] = materia.raes_materia.map((cod) => {
    const textoSubcodigo = RAES_SUBCODIGOS[cod];
    const raePadreCod = cod.split('.')[0].trim();
    const refPadre = RAES_TITULO[raePadreCod];
    const textoRef = textoSubcodigo || refPadre?.descripcion_oficial || `RAE de Materia ${materia.nombre} (${cod})`;

    const codNorm = cod.toLowerCase().replace(/[\.\s]/g, '');
    const apareceCodigo = tNormJust.replace(/[\.\s]/g, '').includes(codNorm);
    const simExacta = textoSubcodigo ? calcularSimilitudLexica(textoJustificacion, textoSubcodigo) : 0;

    let nivel: 'literal' | 'parcial' | 'ausente' = 'ausente';
    let comentario = `No se detecta referencia al ${cod} de la materia en la Justificación.`;

    if (apareceCodigo || simExacta > 0.8) {
      nivel = 'literal';
      comentario = `Se cita o reproduce literalmente el ${cod} de la materia.`;
    } else if (simExacta > 0.35) {
      nivel = 'parcial';
      comentario = `Aparece formulación temática afín al ${cod}.`;
    } else if (refPadre) {
      const sim = calcularSimilitudLexica(textoJustificacion, refPadre.descripcion_oficial);
      if (sim > 0.35) {
        nivel = 'parcial';
        comentario = `Aparece formulación temática afín al ${cod} (${refPadre.nombre_corto}).`;
      }
    }

    return {
      codigo_referencia: cod,
      tipo: 'RAE',
      nivel_cobertura: nivel,
      texto_referencia: textoRef,
      confianza: nivel === 'literal' ? 'alta' : 'media',
      comentario,
    };
  });

  // RATs de título vinculados
  const rats_titulo_coincidentes: CoincidenciaCompetencia[] = Object.values(RATS_TITULO).map((rat) => {
    const codNorm = rat.codigo.toLowerCase().replace(/[\.\s]/g, '');
    const apareceCodigo = tNormJust.replace(/[\.\s]/g, '').includes(codNorm);
    const sim = calcularSimilitudLexica(textoJustificacion, rat.descripcion_oficial);

    let nivel: 'literal' | 'parcial' | 'ausente' = 'ausente';
    if (apareceCodigo || sim > 0.6) {
      nivel = 'literal';
    } else if (sim > 0.25) {
      nivel = 'parcial';
    }

    return {
      codigo_referencia: rat.codigo,
      tipo: 'RAT',
      nivel_cobertura: nivel,
      texto_referencia: rat.descripcion_oficial,
      confianza: 'alta',
      comentario:
        nivel === 'literal'
          ? `Coincidencia con ${rat.codigo} (${rat.nombre_corto}).`
          : nivel === 'parcial'
          ? `Mención temática afín a ${rat.codigo}.`
          : `No se menciona expresamente ${rat.codigo}.`,
    };
  });

  // RAEs de título vinculados
  const raes_titulo_coincidentes: CoincidenciaCompetencia[] = Object.values(RAES_TITULO).map((rae) => {
    const codNorm = rae.codigo.toLowerCase().replace(/[\.\s]/g, '');
    const apareceCodigo = tNormJust.replace(/[\.\s]/g, '').includes(codNorm);
    const sim = calcularSimilitudLexica(textoJustificacion, rae.descripcion_oficial);

    let nivel: 'literal' | 'parcial' | 'ausente' = 'ausente';
    if (apareceCodigo || sim > 0.6) {
      nivel = 'literal';
    } else if (sim > 0.25) {
      nivel = 'parcial';
    }

    return {
      codigo_referencia: rae.codigo,
      tipo: 'RAE',
      nivel_cobertura: nivel,
      texto_referencia: rae.descripcion_oficial,
      confianza: 'alta',
      comentario:
        nivel === 'literal'
          ? `Coincidencia con ${rae.codigo} (${rae.nombre_corto}).`
          : nivel === 'parcial'
          ? `Mención temática afín a ${rae.codigo}.`
          : `No se menciona ${rae.codigo}.`,
    };
  });

  return {
    rats_titulo_coincidentes,
    raes_titulo_coincidentes,
    rats_materia_coincidentes,
    raes_materia_coincidentes,
  };
}

/**
 * Valida la sección de Competencias de la Asignatura
 * Reglas de Deusto:
 * 1. Transversales deben denominarse "Competencia Transversal" y coincidir literalmente con los RAT de materia.
 * 2. Específicas deben denominarse "Competencia específica", con verbos en infinitivo (analizar, diseñar, evaluar, identificar...).
 */
export function validarCompetenciasAsignatura(
  textoCompetencias: string,
  materia: MateriaReferencia
): {
  transversales: { declaradas: string[]; coincidencia_literal: boolean; observaciones: string[] };
  especificas: { declaradas: string[]; usa_infinitivos: boolean; observaciones: string[] };
} {
  const lineas = (textoCompetencias || '').split('\n').map((l) => l.trim()).filter((l) => l.length > 5);

  const transversalesDeclaradas: string[] = [];
  const especificasDeclaradas: string[] = [];

  let modoActual: 'transversal' | 'especifica' | null = null;

  for (const l of lineas) {
    if (/competencia(?:s)?\s+transversal(?:es)?/i.test(l)) {
      modoActual = 'transversal';
      continue;
    }
    if (/competencia(?:s)?\s+espec[ií]fica(?:s)?/i.test(l)) {
      modoActual = 'especifica';
      continue;
    }

    if (modoActual === 'transversal' || /transversal/i.test(l)) {
      transversalesDeclaradas.push(l);
    } else if (modoActual === 'especifica' || /espec[ií]fica/i.test(l)) {
      especificasDeclaradas.push(l);
    } else {
      // Si no hay etiquetas explícitas, inferir por contenido
      if (/actuar|trabajar en equipo|liderazgo|comunicar|aprendizaje aut[oó]nomo|digital/i.test(l)) {
        transversalesDeclaradas.push(l);
      } else {
        especificasDeclaradas.push(l);
      }
    }
  }

  // Observaciones sobre transversales
  const obsTransversales: string[] = [];
  let coincidenciaLiteral = false;

  if (transversalesDeclaradas.length === 0) {
    obsTransversales.push('No se han identificado competencias transversales claramente rotuladas en la sección.');
  } else {
    // Comprobar si se denominan exactamente "Competencia Transversal"
    if (!/competencia\s+transversal/i.test(textoCompetencias)) {
      obsTransversales.push('Directriz Deusto: Se deben denominar formalmente como "Competencia Transversal".');
    }

    // Comprobar coincidencia literal con los RAT de la materia (subcódigo oficial o título padre)
    let coincidencias = 0;
    for (const rCod of materia.rats_materia) {
      const textoSubcodigo = RATS_SUBCODIGOS[rCod];
      const ratPadreCod = rCod.split('.')[0].trim();
      const ratRef = RATS_TITULO[ratPadreCod];
      const textoAComparar = textoSubcodigo || ratRef?.descripcion_oficial;
      if (textoAComparar) {
        for (const dec of transversalesDeclaradas) {
          if (
            calcularSimilitudLexica(dec, textoAComparar) > 0.75 ||
            (ratRef && calcularSimilitudLexica(dec, ratRef.descripcion_oficial) > 0.8)
          ) {
            coincidencias++;
            break;
          }
        }
      }
    }
    if (coincidencias > 0) {
      coincidenciaLiteral = true;
      obsTransversales.push(`Se verifica concordancia con los Resultados de Aprendizaje Transversales de la materia (${materia.rats_materia.join(', ')}).`);
    } else {
      obsTransversales.push(`Aviso normativo: Los RAT de materia (${materia.rats_materia.join(', ')}) deben transcribirse literalmente conforme a la Memoria Verifica.`);
    }
  }

  // Observaciones sobre específicas
  const obsEspecificas: string[] = [];
  let usaInfinitivos = true;

  if (especificasDeclaradas.length === 0) {
    obsEspecificas.push('No se han identificado competencias específicas claramente rotuladas en la sección.');
    usaInfinitivos = false;
  } else {
    if (!/competencia\s+espec[ií]fica/i.test(textoCompetencias)) {
      obsEspecificas.push('Directriz Deusto: Se deben denominar formalmente como "Competencia específica".');
    }

    // Verificar si inician con verbo en infinitivo (ar, er, ir)
    const regexInfinitivo = /^(?:[-*•\d\.\)]+\s*)?(?:[a-záéíóúñ]+(?:ar|er|ir)\b)/i;
    let sinInfinitivo = 0;
    for (const esp of especificasDeclaradas) {
      if (!regexInfinitivo.test(esp.trim())) {
        sinInfinitivo++;
      }
    }

    if (sinInfinitivo > 0) {
      usaInfinitivos = false;
      obsEspecificas.push(`Se detectan formulaciones que no comienzan con verbo en infinitivo desde el punto de vista del estudiante (ej: identificar, analizar, aplicar, valorar).`);
    } else {
      obsEspecificas.push('Las competencias específicas siguen el patrón correcto con verbos en infinitivo.');
    }
  }

  return {
    transversales: {
      declaradas: transversalesDeclaradas,
      coincidencia_literal: coincidenciaLiteral,
      observaciones: obsTransversales,
    },
    especificas: {
      declaradas: especificasDeclaradas,
      usa_infinitivos: usaInfinitivos,
      observaciones: obsEspecificas,
    },
  };
}

/**
 * Valida la evaluación individual de la asignatura:
 * - Suma exacta de 100%
 * - Cumplimiento de rangos [min, max] de la materia en Memoria Verifica
 * - Mención a convocatoria ordinaria y extraordinaria
 */
export function validarEvaluacion(
  items: ItemEvaluacionDetectado[],
  textoEvaluacion: string,
  materia: MateriaReferencia
): {
  items: ItemEvaluacionDetectado[];
  suma_total: number;
  suma_correcta_100: boolean;
  ajuste_rangos_materia: { valido: boolean; alertas: string[] };
  especifica_convocatoria_extraordinaria: boolean;
} {
  const suma_total = items.reduce((sum, item) => sum + item.porcentaje, 0);
  const suma_correcta_100 = Math.abs(suma_total - 100) < 0.01;

  const alertasRangos: string[] = [];

  // Ponderación de exámenes (IE1)
  const examenItems = items.filter((it) => it.instrumento_sugerido === 'IE1');
  const pctExamen = examenItems.reduce((acc, it) => acc + it.porcentaje, 0);

  // Ponderación de trabajos/casos (IE2/IE3/IE5)
  const trabajosItems = items.filter((it) => it.instrumento_sugerido === 'IE2' || it.instrumento_sugerido === 'IE3' || it.instrumento_sugerido === 'IE5');
  const pctTrabajos = trabajosItems.reduce((acc, it) => acc + it.porcentaje, 0);

  // Ponderación de autoevaluación (IE10)
  const autoEvalItems = items.filter((it) => it.instrumento_sugerido === 'IE10');
  const pctAutoEval = autoEvalItems.reduce((acc, it) => acc + it.porcentaje, 0);

  // Comprobar rangos de la Memoria Verifica si están definidos para la materia
  if (materia.evaluacion_rangos.examen && examenItems.length > 0) {
    const { min, max } = materia.evaluacion_rangos.examen;
    if (pctExamen < min || pctExamen > max) {
      alertasRangos.push(
        `Alerta de No Conformidad en Memoria Verifica: El peso asignado a Examen/Prueba Objetiva (${pctExamen}%) se encuentra fuera del rango oficial establecido para la materia "${materia.nombre}" [${min}% - ${max}%].`
      );
    }
  }

  if (materia.evaluacion_rangos.trabajos_casos && trabajosItems.length > 0) {
    const { min, max } = materia.evaluacion_rangos.trabajos_casos;
    if (pctTrabajos < min || pctTrabajos > max) {
      alertasRangos.push(
        `Alerta de No Conformidad en Memoria Verifica: El peso asignado a Trabajos o Casos Prácticos (${pctTrabajos}%) queda fuera del rango oficial para la materia "${materia.nombre}" [${min}% - ${max}%].`
      );
    }
  }

  if (materia.evaluacion_rangos.autoevaluacion && autoEvalItems.length > 0) {
    const { min, max } = materia.evaluacion_rangos.autoevaluacion;
    if (pctAutoEval < min || pctAutoEval > max) {
      alertasRangos.push(
        `Alerta en Autoevaluación / Coevaluación: El peso asignado (${pctAutoEval}%) queda fuera del rango permitido en la materia [${min}% - ${max}%].`
      );
    }
  }

  const tEv = (textoEvaluacion || '').toLowerCase();
  const especifica_convocatoria_extraordinaria =
    tEv.includes('extraordinaria') || tEv.includes('segunda convocatoria');

  return {
    items,
    suma_total,
    suma_correcta_100,
    ajuste_rangos_materia: {
      valido: alertasRangos.length === 0,
      alertas: alertasRangos,
    },
    especifica_convocatoria_extraordinaria,
  };
}

/**
 * Valida las Metodologías Docentes frente a la Memoria Verifica
 */
export function validarMetodologias(
  metodologiasDetectadas: string[],
  materia: MateriaReferencia
): {
  detectadas: string[];
  permitidas: string[];
  faltantes_esperadas: string[];
  no_contempladas_en_mv: string[];
} {
  const permitidas = materia.metodologias_permitidas;
  const faltantes = permitidas.filter((md) => !metodologiasDetectadas.includes(md));
  const noContempladas = metodologiasDetectadas.filter((md) => !permitidas.includes(md));

  return {
    detectadas: metodologiasDetectadas,
    permitidas,
    faltantes_esperadas: faltantes,
    no_contempladas_en_mv: noContempladas,
  };
}

/**
 * Ejecuta la auditoría formal completa y genera observaciones categorizadas
 */
export function ejecutarValidacionFormal(
  asignaturaId: string,
  textoGuia: string
): ResultadoValidacionFormal {
  const asignatura = ASIGNATURAS_ALCANCE.find((a) => a.id === asignaturaId);
  if (!asignatura) {
    throw new Error(`Asignatura con ID ${asignaturaId} no encontrada en el catálogo.`);
  }

  const materia = MATERIAS[asignatura.materia_id];
  if (!materia) {
    throw new Error(`Materia con ID ${asignatura.materia_id} no encontrada.`);
  }

  const parseo = parsearGuia(textoGuia);
  const estado_formato = validarFormato(parseo.secciones);
  const justificacion_analisis = validarJustificacion(parseo.secciones.justificacion || '', materia);
  const competencias_analisis = validarCompetenciasAsignatura(parseo.secciones.competencias || '', materia);
  const ia_mencion_analisis = validarMencionIA(textoGuia, parseo.secciones.mencion_ia);
  const metodologias_analisis = validarMetodologias(parseo.metodologias_detectadas, materia);
  const evaluacion_analisis = validarEvaluacion(parseo.evaluaciones, parseo.secciones.evaluacion || '', materia);

  // Recopilación de observaciones formales con evidencia y regla
  const observaciones_generales: ObservacionValidacion[] = [];

  // 1. Formato
  for (const ef of estado_formato) {
    if (ef.estado === 'ausente') {
      observaciones_generales.push({
        id: `fmt_ausente_${ef.seccion}`,
        seccion: ef.seccion,
        nivel: 'error_formal',
        titulo: `Sección obligatoria ausente: ${ef.seccion}`,
        regla_referencia: 'Directrices Institucionales UD (Hoja Síntesis de Apoyo al Profesorado)',
        explicacion: `La guía no incluye la sección obligatoria "${ef.seccion}".`,
        propuesta_mejora: `Incorporar el apartado "${ef.seccion}" con la estructura y descriptores definidos por la Universidad de Deusto.`,
        origen: 'REGLA_AUTOMATICA',
        confianza: 'alta',
      });
    } else if (ef.estado === 'incompleto') {
      observaciones_generales.push({
        id: `fmt_incompleto_${ef.seccion}`,
        seccion: ef.seccion,
        nivel: 'aspecto_a_revisar',
        titulo: `Sección aparentemente incompleta: ${ef.seccion}`,
        regla_referencia: 'Directrices Institucionales UD',
        explicacion: `La sección "${ef.seccion}" contiene solo ${ef.caracteres} caracteres, lo cual suele indicar información insuficiente.`,
        propuesta_mejora: `Ampliar la descripción de "${ef.seccion}" para proporcionar a los estudiantes la información detallada que exige la titulación.`,
        origen: 'REGLA_AUTOMATICA',
        confianza: 'media',
      });
    }
  }

  // 2. Mención IA
  if (!ia_mencion_analisis.presente) {
    observaciones_generales.push({
      id: 'ia_no_mencion',
      seccion: 'Uso de Inteligencia Artificial',
      nivel: 'error_formal',
      titulo: 'Ausencia de cláusula sobre herramientas de IA',
      regla_referencia: 'Directriz Institucional de Evaluación UD - Apartado 6/8',
      explicacion:
        'Es obligatorio precisar de manera expresa la autorización o no del uso de herramientas de inteligencia artificial en la asignatura.',
      propuesta_mejora:
        'Añadir una mención explícita indicando si el uso de herramientas de IA está autorizado (y bajo qué condiciones éticas/académicas) o no autorizado.',
      origen: 'REGLA_AUTOMATICA',
      confianza: 'alta',
    });
  }

  // 3. Evaluación: Suma 100%
  if (evaluacion_analisis.items.length === 0) {
    observaciones_generales.push({
      id: 'eval_sin_porcentajes',
      seccion: 'Evaluación',
      nivel: 'error_formal',
      titulo: 'No se detectaron porcentajes numéricos de evaluación',
      regla_referencia: 'Normativa Académica de Grados UD',
      explicacion: 'La sección de evaluación no contiene ponderaciones porcentuales explícitas (ej: Examen 60%, Casos 40%).',
      propuesta_mejora: 'Desglosar los sistemas de evaluación con porcentajes numéricos exactos que sumen 100%.',
      origen: 'REGLA_AUTOMATICA',
      confianza: 'alta',
    });
  } else if (!evaluacion_analisis.suma_correcta_100) {
    observaciones_generales.push({
      id: 'eval_suma_invalida',
      seccion: 'Evaluación',
      nivel: 'error_formal',
      titulo: `La suma de evaluación es ${evaluacion_analisis.suma_total}% (debe ser 100%)`,
      evidencia: evaluacion_analisis.items.map((i) => `${i.nombre}: ${i.porcentaje}%`).join(' + '),
      regla_referencia: 'Regla matemática de ponderación obligatoria',
      explicacion: `Los porcentajes declarados en la asignatura suman un total de ${evaluacion_analisis.suma_total}%, produciéndose un desajuste del ${Math.abs(100 - evaluacion_analisis.suma_total)}%.`,
      propuesta_mejora: 'Reajustar las ponderaciones de las actividades evaluables para que la suma final sea exactamente 100%.',
      origen: 'REGLA_AUTOMATICA',
      confianza: 'alta',
    });
  }

  // 4. Evaluación: Rangos Memoria Verifica
  for (const alerta of evaluacion_analisis.ajuste_rangos_materia.alertas) {
    observaciones_generales.push({
      id: `eval_rango_mv_${Math.random().toString(36).substring(7)}`,
      seccion: 'Evaluación',
      nivel: 'posible_incumplimiento',
      titulo: 'Desajuste de rango de evaluación respecto a la Memoria Verifica',
      regla_referencia: `Matriz de Evaluación de la Materia ${materia.nombre} (Memoria Verifica 2025)`,
      explicacion: alerta,
      propuesta_mejora:
        'Consultar con la Coordinación de Titulación o ajustar el peso del instrumento dentro de la horquilla validada en la Memoria Verifica.',
      origen: 'REGLA_AUTOMATICA',
      confianza: 'alta',
    });
  }

  // 5. Evaluación: Convocatoria extraordinaria
  if (!evaluacion_analisis.especifica_convocatoria_extraordinaria) {
    observaciones_generales.push({
      id: 'eval_sin_extraordinaria',
      seccion: 'Evaluación',
      nivel: 'aspecto_a_revisar',
      titulo: 'No se detalla el sistema para la convocatoria extraordinaria',
      regla_referencia: 'Directriz Institucional UD de Programas',
      explicacion:
        'Debe hacerse mención expresa a la evaluación en convocatoria extraordinaria. Si aplican las mismas condiciones que en la ordinaria, debe indicarse por escrito.',
      propuesta_mejora: 'Añadir un párrafo aclarando los criterios aplicables a la convocatoria extraordinaria.',
      origen: 'REGLA_AUTOMATICA',
      confianza: 'alta',
    });
  }

  // 6. Metodologías
  if (metodologias_analisis.no_contempladas_en_mv.length > 0) {
    const nombres = metodologias_analisis.no_contempladas_en_mv
      .map((cod) => METODOLOGIAS_DOCENTES[cod]?.nombre || cod)
      .join(', ');
    observaciones_generales.push({
      id: 'metod_no_contemplada',
      seccion: 'Metodologías docentes',
      nivel: 'sugerencia',
      titulo: 'Metodología docente adicional no explicitada en la Memoria Verifica',
      evidencia: nombres,
      regla_referencia: `Catálogo de Metodologías de la Materia ${materia.nombre}`,
      explicacion: `La guía menciona metodologías (${nombres}) que no están explícitamente listadas para esta materia en la Memoria Verifica. No implica que estén prohibidas, pero conviene asegurar su coherencia pedagógica con el resto de la materia.`,
      propuesta_mejora: 'Verificar la complementariedad de estas metodologías con las previstas oficialmente.',
      origen: 'REGLA_AUTOMATICA',
      confianza: 'media',
    });
  }

  return {
    asignatura,
    materia,
    estado_formato,
    justificacion_analisis,
    competencias_analisis,
    ia_mencion_analisis,
    metodologias_analisis,
    evaluacion_analisis,
    observaciones_generales,
  };
}
