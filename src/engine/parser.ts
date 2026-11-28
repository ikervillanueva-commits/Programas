// Parser y Segmentador de Guías Docentes para ProgramIA
// Extrae secciones y componentes estructurados a partir del texto plano pegado por el docente

export interface SeccionesGuia {
  justificacion?: string;
  prerrequisitos?: string;
  competencias?: string;
  contenidos?: string;
  metodologia?: string;
  evaluacion?: string;
  bibliografia?: string;
  mencion_ia?: string;
  otras_secciones?: Record<string, string>;
}

export interface ItemEvaluacionDetectado {
  nombre: string;
  porcentaje: number;
  es_ambiguo: boolean;
  evidencia: string;
  instrumento_sugerido?: string; // IE1, IE2, etc.
}

export interface ResultadoParseo {
  secciones: SeccionesGuia;
  evaluaciones: ItemEvaluacionDetectado[];
  suma_porcentajes: number;
  metodologias_detectadas: string[];
  mencion_ia_encontrada: boolean;
  advertencias: string[];
}

// Patrones de encabezados de directrices Deusto
const PATRONES_SECCIONES: { clave: keyof SeccionesGuia; regex: RegExp }[] = [
  {
    clave: 'justificacion',
    regex: /(?:^|\n)\s*(?:1[\.\)]?\s*)?(?:justificaci[oó]n|contextualizaci[oó]n|sentido de la asignatura|introducci[oó]n)/i,
  },
  {
    clave: 'prerrequisitos',
    regex: /(?:^|\n)\s*(?:2[\.\)]?\s*)?(?:prerrequisitos?|requisitos previos?|conocimientos previos?)/i,
  },
  {
    clave: 'competencias',
    regex: /(?:^|\n)\s*(?:3[\.\)]?\s*)?(?:competencias(?:\s+de la asignatura)?|resultados de aprendizaje(?:\s+esperados)?)/i,
  },
  {
    clave: 'contenidos',
    regex: /(?:^|\n)\s*(?:4[\.\)]?\s*)?(?:contenidos?|bloques? tem[aá]ticos?|temario|unidades? did[aá]cticas?|programa anal[ií]tico)/i,
  },
  {
    clave: 'metodologia',
    regex: /(?:^|\n)\s*(?:5[\.\)]?\s*)?(?:estrategia de ense[ñn]anza[- ]aprendizaje|metodolog[ií]a(?:s)?(?:\s+docente)?|actividades formativas)/i,
  },
  {
    clave: 'evaluacion',
    regex: /(?:^|\n)\s*(?:6[\.\)]?\s*)?(?:sistema(?:s)? de evaluaci[oó]n|evaluaci[oó]n y calificaci[oó]n|criterios de evaluaci[oó]n)/i,
  },
  {
    clave: 'bibliografia',
    regex: /(?:^|\n)\s*(?:7[\.\)]?\s*)?(?:documentaci[oó]n|bibliograf[ií]a|recursos de aprendizaje|materiales)/i,
  },
  {
    clave: 'mencion_ia',
    regex: /(?:^|\n)\s*(?:8[\.\)]?\s*)?(?:uso de inteligencia artificial|inteligencia artificial(?: \(ia\))?|pol[ií]tica sobre ia)/i,
  },
];

/**
 * Segmenta el texto de una guía docente en sus secciones principales
 */
export function segmentarGuia(texto: string): SeccionesGuia {
  if (!texto || texto.trim().length === 0) {
    return {};
  }

  const secciones: SeccionesGuia = {};
  const lineas = texto.split('\n');

  // Encontrar índices de inicio de cada sección
  interface MatchSeccion {
    clave: keyof SeccionesGuia;
    indiceCaracter: number;
    longitudEncabezado: number;
  }

  const matches: MatchSeccion[] = [];

  for (const { clave, regex } of PATRONES_SECCIONES) {
    const match = regex.exec(texto);
    if (match) {
      matches.push({
        clave,
        indiceCaracter: match.index,
        longitudEncabezado: match[0].length,
      });
    }
  }

  // Si no se detectaron encabezados formales, se intenta clasificar por bloques o buscar menciones inline
  if (matches.length === 0) {
    // Si no hay secciones estructuradas, dejamos el texto en justificación o evaluacion según palabras clave
    if (/evaluaci[oó]n|examen|nota|%/i.test(texto)) {
      secciones.evaluacion = texto;
    } else {
      secciones.justificacion = texto;
    }
    return secciones;
  }

  // Ordenar por orden de aparición en el texto
  matches.sort((a, b) => a.indiceCaracter - b.indiceCaracter);

  for (let i = 0; i < matches.length; i++) {
    const actual = matches[i];
    const fin = i + 1 < matches.length ? matches[i + 1].indiceCaracter : texto.length;
    const contenido = texto.substring(actual.indiceCaracter + actual.longitudEncabezado, fin).trim();
    (secciones as Record<string, string>)[actual.clave] = contenido;
  }

  // Si no se encontró sección expresa de IA en los encabezados, buscar si hay un párrafo específico dentro del texto
  if (!secciones.mencion_ia) {
    const matchIA = /(?:inteligencia artificial|herramientas de ia|chatgpt|autoriza(?:do)? el uso de ia|prohibido el uso de ia)[^\n.]*(?:\.|\n)/i.exec(texto);
    if (matchIA) {
      secciones.mencion_ia = matchIA[0].trim();
    }
  }

  return secciones;
}

/**
 * Extrae ítems de evaluación con sus porcentajes asociados
 * Maneja adecuadamente convocatorias ordinarias y extraordinarias,
 * e ignora subtotales ("Total: 100%", "Suma:", notas explicativas).
 */
export function extraerItemsEvaluacion(textoEvaluacion: string): ItemEvaluacionDetectado[] {
  if (!textoEvaluacion || textoEvaluacion.trim().length === 0) {
    return [];
  }

  // Si el texto incluye desglose por convocatoria extraordinaria, analizar prioritariamente la sección ordinaria
  let textoParaItems = textoEvaluacion;
  const matchExtra = /(?:convocatoria\s+extraordinaria|segunda\s+convocatoria)/i.exec(textoEvaluacion);
  if (matchExtra) {
    textoParaItems = textoEvaluacion.substring(0, matchExtra.index);
  }

  const items: ItemEvaluacionDetectado[] = [];
  const lineas = textoParaItems.split('\n');

  // Regex para identificar líneas que son meros totales o notas explicativas
  const regexEsTotalONota = /^\s*(?:[-*•\d\.\)]+\s*)?(?:total|suma|nota|la suma es|resultado|calificación final\s*:)/i;

  // Patrones tipo: "Examen final: 60%", "Resolución de casos (30%)", "Evaluación continua: 40 %", etc.
  const regexPorcentaje = /([A-Za-zÁÉÍÓÚáéíóúñÑüÜ0-9\s,\-\/\(\)]+?)(?::|\s*[-–—]\s*|\s+)\s*(\d{1,3}(?:[.,]\d+)?)\s*%/;
  const regexPorcentajeInvertido = /(\d{1,3}(?:[.,]\d+)?)\s*%\s*(?:[-–—:]|de la nota en|correspondiente a)\s*([A-Za-zÁÉÍÓÚáéíóúñÑüÜ0-9\s,\-\/\(\)]+)/;

  for (const linea of lineas) {
    const l = linea.trim();
    if (!l) continue;
    if (regexEsTotalONota.test(l)) continue; // Omitir líneas de totales ("Total: 100%")

    let match = regexPorcentaje.exec(l);
    if (match && match[1] && match[2]) {
      const nombre = match[1].replace(/^[-*•\d\.\)]+\s*/, '').trim();
      const pct = parseFloat(match[2].replace(',', '.'));
      if (pct > 0 && pct <= 100 && nombre.length > 2 && nombre.length < 120 && !regexEsTotalONota.test(nombre)) {
        items.push({
          nombre,
          porcentaje: pct,
          es_ambiguo: false,
          evidencia: l,
          instrumento_sugerido: inferirInstrumento(nombre),
        });
        continue;
      }
    }

    match = regexPorcentajeInvertido.exec(l);
    if (match && match[1] && match[2]) {
      const pct = parseFloat(match[1].replace(',', '.'));
      const nombre = match[2].trim();
      if (pct > 0 && pct <= 100 && nombre.length > 2 && nombre.length < 120 && !regexEsTotalONota.test(nombre)) {
        items.push({
          nombre,
          porcentaje: pct,
          es_ambiguo: false,
          evidencia: l,
          instrumento_sugerido: inferirInstrumento(nombre),
        });
      }
    }
  }

  // Si no se extrajeron por líneas (por ejemplo texto continuo), buscar globalmente evitando subtotales
  if (items.length === 0) {
    const regexGlobal = /([^.,;\n]+?)\s*[:(]\s*(\d{1,3}(?:[.,]\d+)?)\s*%\s*\)?/g;
    let m: RegExpExecArray | null;
    while ((m = regexGlobal.exec(textoParaItems)) !== null) {
      const nombre = m[1].replace(/^[-*•\d\.\)]+\s*/, '').trim();
      const pct = parseFloat(m[2].replace(',', '.'));
      if (pct > 0 && pct <= 100 && nombre.length > 2 && nombre.length < 100 && !regexEsTotalONota.test(nombre)) {
        // Evitar duplicados
        if (!items.some((it) => it.nombre.toLowerCase() === nombre.toLowerCase() && it.porcentaje === pct)) {
          items.push({
            nombre,
            porcentaje: pct,
            es_ambiguo: false,
            evidencia: m[0],
            instrumento_sugerido: inferirInstrumento(nombre),
          });
        }
      }
    }
  }

  return items;
}

function inferirInstrumento(nombre: string): string {
  const n = nombre.toLowerCase();
  if (n.includes('examen') || n.includes('prueba objetiva') || n.includes('test') || n.includes('parcial') || n.includes('final')) {
    return 'IE1';
  }
  if (n.includes('caso') || n.includes('trabajo') || n.includes('problema') || n.includes('práctica') || n.includes('taller')) {
    return 'IE2';
  }
  if (n.includes('entregable') || n.includes('ejercicio') || n.includes('tarea')) {
    return 'IE3';
  }
  if (n.includes('debate') || n.includes('exposici') || n.includes('oral') || n.includes('presentaci')) {
    return 'IE4';
  }
  if (n.includes('proyecto')) {
    return 'IE5';
  }
  if (n.includes('auto') || n.includes('coevaluac') || n.includes('participaci')) {
    return 'IE10';
  }
  return 'IE2';
}

/**
 * Detecta menciones de metodologías docentes (MD1..MD11) en la guía
 */
export function detectarMetodologias(textoMetodologia: string): string[] {
  if (!textoMetodologia) return [];
  const mdEncontradas = new Set<string>();
  const t = textoMetodologia.toLowerCase();

  if (t.includes('problemas') || t.includes('abp') || t.includes('problem based')) mdEncontradas.add('MD1');
  if (t.includes('expositiva') || t.includes('clase magistral') || t.includes('exposici') || t.includes('lecci')) mdEncontradas.add('MD2');
  if (t.includes('práctica de aula') || t.includes('prácticas de aula') || t.includes('aula') || t.includes('seminario')) mdEncontradas.add('MD3');
  if (t.includes('simulaci') || t.includes('paciente estandarizado') || t.includes('simulada')) mdEncontradas.add('MD4');
  if (t.includes('laboratorio') || t.includes('prácticas de laboratorio') || t.includes('sala de disección') || t.includes('fisioterapia manual')) mdEncontradas.add('MD5');
  if (t.includes('clínica') || t.includes('hospital') || t.includes('asistencial') || t.includes('rotatorio')) mdEncontradas.add('MD6');
  if (t.includes('individual') || t.includes('autónomo') || t.includes('estudio personal') || t.includes('autoaprendizaje')) mdEncontradas.add('MD7');
  if (t.includes('grupo') || t.includes('cooperativo') || t.includes('trabajo en equipo') || t.includes('seminarios')) mdEncontradas.add('MD8');
  if (t.includes('tutoría individual') || t.includes('tutorías individuales')) mdEncontradas.add('MD9');
  if (t.includes('tutoría grupal') || t.includes('tutorías colectivas') || t.includes('tutoría colectiva')) mdEncontradas.add('MD10');
  if (t.includes('servicio') || t.includes('aprendizaje y servicio') || t.includes('aps')) mdEncontradas.add('MD11');

  return Array.from(mdEncontradas);
}

/**
 * Ejecuta el análisis de parseo inicial completo sobre el texto de la guía
 */
export function parsearGuia(textoCompleto: string): ResultadoParseo {
  const secciones = segmentarGuia(textoCompleto);
  const textoEval = secciones.evaluacion || '';
  const evaluaciones = extraerItemsEvaluacion(textoEval);
  const suma_porcentajes = evaluaciones.reduce((acc, curr) => acc + curr.porcentaje, 0);

  const textoMetod = (secciones.metodologia || '') + ' ' + (secciones.contenidos || '');
  const metodologias_detectadas = detectarMetodologias(textoMetod);

  const textoCompletoMinus = textoCompleto.toLowerCase();
  const mencion_ia_encontrada =
    Boolean(secciones.mencion_ia) ||
    textoCompletoMinus.includes('inteligencia artificial') ||
    textoCompletoMinus.includes('herramientas de ia') ||
    textoCompletoMinus.includes('chatgpt');

  const advertencias: string[] = [];

  // Comprobar secciones críticas
  if (!secciones.justificacion || secciones.justificacion.length < 30) {
    advertencias.push('La sección de Justificación no fue detectada o parece incompleta.');
  }
  if (!secciones.competencias || secciones.competencias.length < 30) {
    advertencias.push('La sección de Competencias no fue detectada o parece incompleta.');
  }
  if (!secciones.contenidos || secciones.contenidos.length < 30) {
    advertencias.push('La sección de Contenidos no fue detectada o parece incompleta.');
  }
  if (!secciones.evaluacion || secciones.evaluacion.length < 20) {
    advertencias.push('La sección de Evaluación no fue detectada o no especifica porcentajes.');
  }
  if (evaluaciones.length > 0 && Math.abs(suma_porcentajes - 100) > 0.01) {
    advertencias.push(`La suma de porcentajes de evaluación detectados es ${suma_porcentajes}% (se requiere exactamente 100%).`);
  }

  return {
    secciones,
    evaluaciones,
    suma_porcentajes,
    metodologias_detectadas,
    mencion_ia_encontrada,
    advertencias,
  };
}
