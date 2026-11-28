// Servicio de Integración con OpenRouter para ProgramIA
// Ejecuta análisis semántico de competencias, resultados de aprendizaje y contenidos
// La clave OPENROUTER_API_KEY reside estrictamente en el entorno del servidor y nunca se expone al cliente.

import { MateriaReferencia, AsignaturaReferencia } from '../db/academic_reference';
import { SeccionesGuia } from './parser';

export interface HallazgoSemanticoIA {
  seccion: string;
  fragmento_evidencia: string;
  motivo_observacion: string;
  recomendacion_concreta: string;
  tipo: 'mejora_pedagogica' | 'posible_desalineacion' | 'fortaleza';
  confianza: 'alta' | 'media' | 'baja';
}

export interface RespuestaAnalisisIA {
  disponible: boolean;
  modelo_usado?: string;
  resumen_ejecutivo: string;
  alineacion_competencias_contenidos: {
    valoracion_general: string;
    competencias_sin_contenido_claro: string[];
    contenidos_sin_competencia_clara: string[];
  };
  especificidad_y_evaluabilidad: {
    redaccion_adecuada: boolean;
    observaciones: string[];
  };
  adaptacion_resultados_materia: {
    coherente: boolean;
    explicacion: string;
  };
  hallazgos_detallados: HallazgoSemanticoIA[];
  advertencia_proveedor_externo: string;
  error_mensaje?: string;
}

export interface ContextoAnalisisIA {
  asignatura: AsignaturaReferencia;
  materia: MateriaReferencia;
  secciones: SeccionesGuia;
  apiKey?: string;
  model?: string;
}

const PROMPT_SISTEMA = `Eres un auditor académico y pedagógico especializado en educación superior universitaria y en el Espacio Europeo de Educación Superior (EEES), trabajando para la Universidad de Deusto en el Grado en Fisioterapia.
Tu misión es analizar la coherencia pedagógica interna de una guía docente entre:
1. Las competencias y resultados de aprendizaje declarados.
2. Los contenidos temáticos.
3. La estrategia metodológica y la evaluabilidad de dichos resultados.

DIRECTRICES CRÍTICAS:
- Distingue rigurosamente entre un incumplimiento normativo estricto y una sugerencia de mejora pedagógica.
- No inventes normativas ni afirmes que un contenido o metodología está prohibida si no se indica en la referencia.
- Cita literalmente fragmentos de la guía para fundamentar cada observación.
- Proporciona recomendaciones concretas, constructivas y accionables para el profesorado.
- RESPONDE ÚNICAMENTE EN FORMATO JSON VÁLIDO conforme al esquema indicado. No agregues bloques de markdown antes o después si es posible, o asegúrate de que el contenido sea directamente parseable.`;

function construirPromptUsuario(
  asignatura: AsignaturaReferencia,
  materia: MateriaReferencia,
  secciones: SeccionesGuia
): string {
  return `Por favor analiza la siguiente guía docente de la Universidad de Deusto:

DATOS INSTITUCIONALES DE REFERENCIA:
- Título: Grado en Fisioterapia (Universidad de Deusto)
- Asignatura: "${asignatura.nombre}" (Curso ${asignatura.curso}, Semestre ${asignatura.semestre}, ${asignatura.creditos} ECTS, Carácter: ${asignatura.caracter})
- Materia a la que pertenece: "${materia.nombre}" (Módulo: ${materia.modulo})
- RATs asignados a la Materia en Memoria Verifica: ${materia.rats_materia.join(', ')}
- RAEs asignados a la Materia en Memoria Verifica: ${materia.raes_materia.join(', ')}
- Contenidos oficiales de referencia de la materia en Memoria Verifica:
${materia.contenidos_referencia.map((c) => '  * ' + c).join('\n')}

TEXTO DE LA GUÍA DOCENTE APORTADA POR EL DOCENTE:
=== JUSTIFICACIÓN ===
${secciones.justificacion || '(No proporcionada)'}

=== COMPETENCIAS DE LA ASIGNATURA ===
${secciones.competencias || '(No proporcionada)'}

=== CONTENIDOS ===
${secciones.contenidos || '(No proporcionada)'}

=== ESTRATEGIA DE ENSEÑANZA-APRENDIZAJE ===
${secciones.metodologia || '(No proporcionada)'}

=== EVALUACIÓN ===
${secciones.evaluacion || '(No proporcionada)'}

DEBES GENERAR UN OBJETO JSON CON LA SIGUIENTE ESTRUCTURA EXACTA:
{
  "resumen_ejecutivo": "Texto breve de síntesis pedagógica (3-4 líneas)",
  "alineacion_competencias_contenidos": {
    "valoracion_general": "Explicación de cómo tributan los contenidos a los resultados de aprendizaje",
    "competencias_sin_contenido_claro": ["lista de competencias declaradas que parecen no tener respaldo temático explícito"],
    "contenidos_sin_competencia_clara": ["temas o bloques que parecen desalineados de las competencias declaradas"]
  },
  "especificidad_y_evaluabilidad": {
    "redaccion_adecuada": true o false,
    "observaciones": ["lista de observaciones sobre la formulación con verbos operativos y evaluabilidad"]
  },
  "adaptacion_resultados_materia": {
    "coherente": true o false,
    "explicacion": "Valoración de cómo se han contextualizado los resultados de la materia a la asignatura"
  },
  "hallazgos_detallados": [
    {
      "seccion": "Nombre de la sección afectada",
      "fragmento_evidencia": "Cita textual breve de la guía",
      "motivo_observacion": "Por qué es relevante o qué riesgo pedagógico presenta",
      "recomendacion_concreta": "Propuesta exacta de redacción o ajuste",
      "tipo": "mejora_pedagogica" o "posible_desalineacion" o "fortaleza",
      "confianza": "alta" o "media" o "baja"
    }
  ]
}`;
}

export const MODELOS_GRATUITOS_OPENROUTER = [
  'openrouter/free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemma-3-27b-it:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
];

function extraerJsonDeRespuesta(content: string): any {
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('JSON_PARSE_ERROR');
  }
}

/**
 * Llama a OpenRouter usando modelos gratuitos con rotación automática ante límites o indisponibilidad
 */
export async function solicitarAnalisisIA(contexto: ContextoAnalisisIA): Promise<RespuestaAnalisisIA> {
  const { apiKey, model = 'openrouter/free', asignatura, materia, secciones } = contexto;

  // Si no hay API key configurada en el servidor, degradación elegante (offline mode)
  if (!apiKey || apiKey.trim().length === 0) {
    return {
      disponible: false,
      resumen_ejecutivo:
        'El análisis formal y numérico se ha ejecutado con éxito. El análisis semántico avanzado de IA está temporalmente en espera porque no se ha configurado la variable OPENROUTER_API_KEY en el servidor.',
      alineacion_competencias_contenidos: {
        valoracion_general: 'Pendiente de configuración de proveedor de IA.',
        competencias_sin_contenido_claro: [],
        contenidos_sin_competencia_clara: [],
      },
      especificidad_y_evaluabilidad: {
        redaccion_adecuada: true,
        observaciones: [
          'Para activar la interpretación semántica asistida por IA, configure la clave de API en las variables secretas de Cloudflare Workers.',
        ],
      },
      adaptacion_resultados_materia: {
        coherente: true,
        explicacion: 'Verificación formal ejecutada mediante reglas automáticas.',
      },
      hallazgos_detallados: [],
      advertencia_proveedor_externo:
        'Aviso de Privacidad: ProgramIA utiliza OpenRouter como pasarela para el procesamiento semántico mediante modelos gratuitos de IA. Solo se envían los textos estrictamente necesarios de la guía docente.',
      error_mensaje: 'OPENROUTER_API_KEY_NOT_CONFIGURED',
    };
  }

  const promptUsuario = construirPromptUsuario(asignatura, materia, secciones);
  // Lista de modelos gratuitos a intentar: el configurado primero, seguido de alternativas :free
  const candidatos = Array.from(new Set([model, ...MODELOS_GRATUITOS_OPENROUTER]));
  let ultimoError = 'Error desconocido al procesar respuesta de IA';
  let ultimoStatus = 0;

  for (const modeloActual of candidatos) {
    // Algunos modelos :free no admiten response_format: json_object; probamos con él y si da 400 reintentamos sin él
    const modosJson = [true, false];
    for (const usarJsonFormat of modosJson) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 35000); // 35s timeout

        const bodyPayload: Record<string, any> = {
          model: modeloActual,
          messages: [
            { role: 'system', content: PROMPT_SISTEMA },
            { role: 'user', content: promptUsuario },
          ],
          temperature: 0.2,
        };
        if (usarJsonFormat) {
          bodyPayload.response_format = { type: 'json_object' };
        }

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey.trim()}`,
            'HTTP-Referer': 'https://programia.deusto.es',
            'X-Title': 'ProgramIA - Deusto Fisioterapia',
          },
          body: JSON.stringify(bodyPayload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          ultimoStatus = response.status;
          ultimoError = `OPENROUTER_HTTP_ERROR_${response.status}`;
          // Si da 400 con json_format, probar sin response_format con el mismo modelo
          if (response.status === 400 && usarJsonFormat) {
            continue;
          }
          // Si es 401 (clave inválida), no tiene sentido probar más modelos
          if (response.status === 401) {
            return {
              disponible: false,
              modelo_usado: modeloActual,
              resumen_ejecutivo:
                'La clave de OpenRouter configurada no es válida o ha sido revocada. Las comprobaciones formales y numéricas continúan plenamente operativas.',
              alineacion_competencias_contenidos: {
                valoracion_general: 'Error de autenticación con OpenRouter (HTTP 401).',
                competencias_sin_contenido_claro: [],
                contenidos_sin_competencia_clara: [],
              },
              especificidad_y_evaluabilidad: {
                redaccion_adecuada: true,
                observaciones: ['Revise la variable OPENROUTER_API_KEY en Cloudflare.'],
              },
              adaptacion_resultados_materia: {
                coherente: true,
                explicacion: 'No evaluable por error de clave API.',
              },
              hallazgos_detallados: [],
              advertencia_proveedor_externo: 'OpenRouter rechazó la clave API (401).',
              error_mensaje: ultimoError,
            };
          }
          // Para 429 (límite alcanzado), 404, 502, 503, etc., pasar al siguiente modelo gratuito
          break;
        }

        const data = (await response.json()) as any;
        const content = data?.choices?.[0]?.message?.content;
        const modeloRealUsado = data?.model || modeloActual;

        if (!content || typeof content !== 'string') {
          ultimoError = 'Respuesta vacía recibida de OpenRouter';
          break;
        }

        let parsed: any;
        try {
          parsed = extraerJsonDeRespuesta(content);
        } catch {
          ultimoError = 'La respuesta del modelo de IA no cumplió el esquema JSON esperado.';
          continue;
        }

        if (!parsed || typeof parsed !== 'object' || typeof parsed.resumen_ejecutivo !== 'string') {
          ultimoError = 'El objeto JSON devuelto por el modelo carece de los campos mínimos requeridos.';
          continue;
        }

        // Validar y normalizar esquema esperado
        return {
          disponible: true,
          modelo_usado: modeloRealUsado,
          resumen_ejecutivo: parsed.resumen_ejecutivo || 'Análisis pedagógico completado por IA.',
          alineacion_competencias_contenidos: {
            valoracion_general: parsed.alineacion_competencias_contenidos?.valoracion_general || 'Alineación analizada.',
            competencias_sin_contenido_claro: Array.isArray(parsed.alineacion_competencias_contenidos?.competencias_sin_contenido_claro)
              ? parsed.alineacion_competencias_contenidos.competencias_sin_contenido_claro
              : [],
            contenidos_sin_competencia_clara: Array.isArray(parsed.alineacion_competencias_contenidos?.contenidos_sin_competencia_clara)
              ? parsed.alineacion_competencias_contenidos.contenidos_sin_competencia_clara
              : [],
          },
          especificidad_y_evaluabilidad: {
            redaccion_adecuada: Boolean(parsed.especificidad_y_evaluabilidad?.redaccion_adecuada ?? true),
            observaciones: Array.isArray(parsed.especificidad_y_evaluabilidad?.observaciones)
              ? parsed.especificidad_y_evaluabilidad.observaciones
              : [],
          },
          adaptacion_resultados_materia: {
            coherente: Boolean(parsed.adaptacion_resultados_materia?.coherente ?? true),
            explicacion: parsed.adaptacion_resultados_materia?.explicacion || 'Adaptación analizada.',
          },
          hallazgos_detallados: Array.isArray(parsed.hallazgos_detallados)
            ? parsed.hallazgos_detallados.map((h: any) => ({
                seccion: h.seccion || 'General',
                fragmento_evidencia: h.fragmento_evidencia || '',
                motivo_observacion: h.motivo_observacion || '',
                recomendacion_concreta: h.recomendacion_concreta || '',
                tipo: h.tipo || 'mejora_pedagogica',
                confianza: h.confianza || 'media',
              }))
            : [],
          advertencia_proveedor_externo:
            'Aviso de Transparencia: Este análisis semántico ha sido generado mediante el modelo gratuito ' +
            modeloRealUsado +
            ' a través de OpenRouter. Los modelos gratuitos tienen límites diarios/por minuto según la clave API. Los resultados constituyen recomendaciones de apoyo pedagógico.',
        };
      } catch (err: any) {
        ultimoError = err?.message || 'Error de conexión con OpenRouter';
        break;
      }
    }
  }

  return {
    disponible: false,
    modelo_usado: model,
    resumen_ejecutivo:
      ultimoStatus === 429
        ? 'Se ha alcanzado temporalmente el límite de uso gratuito de la clave API de OpenRouter. La auditoría formal y matemática continúa plenamente disponible.'
        : 'No se pudo completar el análisis semántico con los modelos gratuitos de OpenRouter en este momento. La auditoría formal y matemática continúa disponible.',
    alineacion_competencias_contenidos: {
      valoracion_general: 'Servicio temporalmente limitado o no disponible.',
      competencias_sin_contenido_claro: [],
      contenidos_sin_competencia_clara: [],
    },
    especificidad_y_evaluabilidad: {
      redaccion_adecuada: true,
      observaciones: [
        ultimoStatus === 429
          ? 'Límite de peticiones gratuitas de OpenRouter alcanzado (HTTP 429). Inténtelo de nuevo más tarde.'
          : 'No se pudo obtener una respuesta JSON válida de los modelos gratuitos.',
      ],
    },
    adaptacion_resultados_materia: {
      coherente: true,
      explicacion: 'No evaluada.',
    },
    hallazgos_detallados: [],
    advertencia_proveedor_externo:
      'Los modelos gratuitos de OpenRouter tienen límites de peticiones por minuto y por día según la clave API.',
    error_mensaje: ultimoError,
  };
}
