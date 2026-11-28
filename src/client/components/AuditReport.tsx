import React, { useState } from 'react';
import {
  FileCheck2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Sparkles,
  Printer,
  Download,
  Info,
  CheckCircle2,
  BookOpen,
  Scale,
  GraduationCap,
  ListChecks,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { ResultadoValidacionFormal, ObservacionValidacion } from '../../engine/formal_validator';
import { RespuestaAnalisisIA } from '../../engine/ai_service';

interface AuditReportProps {
  resultadoFormal: ResultadoValidacionFormal;
  resultadoIA: RespuestaAnalisisIA | null;
  coordinacionContexto: {
    total_asignaturas: number;
    guias_almacenadas: number;
    guias_pendientes: number;
    es_provisional: boolean;
  };
  onVerCoordinacionMateria: () => void;
  onExportarInforme: () => void;
}

export const AuditReport: React.FC<AuditReportProps> = ({
  resultadoFormal,
  resultadoIA,
  coordinacionContexto,
  onVerCoordinacionMateria,
  onExportarInforme,
}) => {
  const [tabActiva, setTabActiva] = useState<
    | 'resumen'
    | 'formato'
    | 'competencias'
    | 'contenidos'
    | 'metodologia'
    | 'evaluacion'
    | 'coordinacion'
    | 'recomendaciones'
  >('resumen');

  const { asignatura, materia, evaluacion_analisis, ia_mencion_analisis, observaciones_generales } =
    resultadoFormal;

  const erroresFormaleCount = observaciones_generales.filter((o) => o.nivel === 'error_formal').length;
  const avisosCount = observaciones_generales.filter((o) => o.nivel === 'posible_incumplimiento' || o.nivel === 'aspecto_a_revisar').length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
      {/* Encabezado del Informe */}
      <div className="bg-gradient-to-r from-deusto-800 to-deusto-900 text-white p-5 border-b border-deusto-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase font-bold tracking-wider bg-blue-500/20 text-blue-200 px-2 py-0.5 rounded border border-blue-400/20">
                Informe de Auditoría Académica
              </span>
              <span className="text-xs text-slate-300">
                {asignatura.curso}º Curso · Semestre {asignatura.semestre} · {asignatura.creditos} ECTS ({asignatura.caracter})
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              {asignatura.nombre}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Materia Oficial: <span className="text-blue-200 font-semibold">{materia.nombre}</span> ({materia.modulo})
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2 text-xs no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-deusto-700 hover:bg-deusto-600 text-white font-medium py-1.5 px-3 rounded-lg border border-deusto-600 flex items-center space-x-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              onClick={onExportarInforme}
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium py-1.5 px-3 rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Informe</span>
            </button>
          </div>
        </div>

        {/* Resumen de estados superiores */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-deusto-700/60 text-xs">
          <div className="bg-deusto-700/50 p-2.5 rounded-lg border border-deusto-600/60">
            <span className="text-slate-400 block text-[11px]">Suma de Evaluación</span>
            <span
              className={`font-bold text-sm flex items-center gap-1 ${
                evaluacion_analisis.suma_correcta_100 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {evaluacion_analisis.suma_total}%
              {evaluacion_analisis.suma_correcta_100 ? ' (Correcto 100%)' : ' (Desajuste matemático)'}
            </span>
          </div>

          <div className="bg-deusto-700/50 p-2.5 rounded-lg border border-deusto-600/60">
            <span className="text-slate-400 block text-[11px]">Rangos Memoria Verifica</span>
            <span
              className={`font-bold text-sm flex items-center gap-1 ${
                evaluacion_analisis.ajuste_rangos_materia.valido ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {evaluacion_analisis.ajuste_rangos_materia.valido ? 'Conforme' : 'Revisar Horquillas'}
            </span>
          </div>

          <div className="bg-deusto-700/50 p-2.5 rounded-lg border border-deusto-600/60">
            <span className="text-slate-400 block text-[11px]">Mención Institucional IA</span>
            <span
              className={`font-bold text-sm flex items-center gap-1 ${
                ia_mencion_analisis.presente ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {ia_mencion_analisis.presente ? 'Incluida en guía' : 'Falta mención obligatoria'}
            </span>
          </div>

          <div className="bg-deusto-700/50 p-2.5 rounded-lg border border-deusto-600/60">
            <span className="text-slate-400 block text-[11px]">Progreso Materia</span>
            <span className="font-bold text-sm text-blue-300">
              {coordinacionContexto.guias_almacenadas} de {coordinacionContexto.total_asignaturas} guías
              {coordinacionContexto.es_provisional ? ' (Provisional)' : ' (Completo)'}
            </span>
          </div>
        </div>
      </div>

      {/* Navegación por Pestañas del Informe */}
      <div className="bg-slate-50 border-b border-slate-200 flex overflow-x-auto text-xs font-semibold no-print scrollbar-none">
        {[
          { id: 'resumen', label: '1. Resumen' },
          { id: 'formato', label: '2. Formato' },
          { id: 'competencias', label: '3. Competencias y RA' },
          { id: 'contenidos', label: '4. Contenidos' },
          { id: 'metodologia', label: '5. Metodologías' },
          { id: 'evaluacion', label: '6. Evaluación (100%)' },
          { id: 'coordinacion', label: '7. Coordinación Materia' },
          { id: 'recomendaciones', label: '8. Recomendaciones' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTabActiva(tab.id as any)}
            className={`py-3 px-4 shrink-0 transition-colors border-b-2 flex items-center space-x-1.5 ${
              tabActiva === tab.id
                ? 'border-blue-600 text-blue-800 bg-white font-bold'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Contenido de las Pestañas */}
      <div className="p-6">
        {/* PESTAÑA 1: RESUMEN */}
        {tabActiva === 'resumen' && (
          <div className="space-y-6">
            <div className="bg-blue-50/50 rounded-xl border border-blue-200/60 p-4">
              <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-blue-700" />
                Finalidad Pedagógica del Informe
              </h3>
              <p className="text-xs text-blue-950 leading-relaxed">
                ProgramIA no emite una calificación simplista de "aprobado/suspenso". Su propósito es proporcionar al profesorado una revisión transparente, trazable y contrastada frente a la Memoria Verifica del Grado en Fisioterapia y las directrices de la Universidad de Deusto. A continuación se desglosan los hallazgos formales normativos y las sugerencias pedagógicas.
              </p>
            </div>

            {/* Tarjetas de síntesis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bloque Comprobaciones Formales Automáticas */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
                  <h4 className="text-xs uppercase font-bold tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Comprobaciones Formales Automáticas
                  </h4>
                  <span className="text-[11px] font-semibold bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-200">
                    Reglas Deterministas
                  </span>
                </div>

                <ul className="space-y-2 text-xs">
                  <li className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-600">Estructura institucional de 8 secciones:</span>
                    <span className="font-semibold text-slate-800">
                      {resultadoFormal.estado_formato.filter((s) => s.estado === 'presente').length} de 8 presentes
                    </span>
                  </li>
                  <li className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-600">Suma matemática de evaluación:</span>
                    <span
                      className={`font-semibold ${
                        evaluacion_analisis.suma_correcta_100 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {evaluacion_analisis.suma_total}% {evaluacion_analisis.suma_correcta_100 ? '✓' : '⚠️'}
                    </span>
                  </li>
                  <li className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-600">Ajuste a rangos de Memoria Verifica:</span>
                    <span
                      className={`font-semibold ${
                        evaluacion_analisis.ajuste_rangos_materia.valido ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {evaluacion_analisis.ajuste_rangos_materia.valido ? 'Conforme' : 'Desajuste detectado'}
                    </span>
                  </li>
                  <li className="flex items-center justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-600">Mención obligatoria sobre IA:</span>
                    <span
                      className={`font-semibold ${
                        ia_mencion_analisis.presente ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {ia_mencion_analisis.presente ? 'Presente' : 'Ausente'}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Bloque Análisis Semántico de IA */}
              <div className="bg-white rounded-xl border border-purple-200/80 p-4 shadow-2xs">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-purple-100">
                  <h4 className="text-xs uppercase font-bold tracking-wider text-purple-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    Interpretación Semántica de IA
                  </h4>
                  <span className="text-[11px] font-semibold bg-purple-50 text-purple-800 px-2 py-0.5 rounded border border-purple-200">
                    {resultadoIA?.disponible ? resultadoIA.modelo_usado : 'En espera'}
                  </span>
                </div>

                {resultadoIA && resultadoIA.disponible ? (
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-700 italic bg-purple-50/50 p-2.5 rounded-lg border border-purple-100">
                      "{resultadoIA.resumen_ejecutivo}"
                    </p>
                    <div className="text-[11px] text-slate-500 pt-1">
                      Hallazgos pedagógicos detectados: {resultadoIA.hallazgos_detallados.length}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 space-y-2">
                    <p>
                      El análisis semántico de IA se encuentra actualmente en espera de configuración de la clave en el servidor.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Todas las comprobaciones normativas y cuantitativas anteriores se han validado al 100%.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Aviso de Coordinación Provisional */}
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <h4 className="font-bold text-amber-900 text-sm">
                    Estado de Coordinación de la Materia "{materia.nombre}"
                  </h4>
                  <p className="text-amber-800 mt-1 leading-relaxed">
                    Se han registrado <span className="font-bold">{coordinacionContexto.guias_almacenadas} de {coordinacionContexto.total_asignaturas}</span> asignaturas de esta materia en los cursos en alcance.
                    {coordinacionContexto.es_provisional ? (
                      <span> Cualquier conclusión sobre competencias o metodologías que aún no aparezcan cubiertas tiene carácter <strong>estrictamente provisional</strong> hasta que se completen las {coordinacionContexto.guias_pendientes} guías restantes.</span>
                    ) : (
                      <span> Se ha completado el catálogo de guías de esta materia.</span>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={onVerCoordinacionMateria}
                    className="mt-2 text-xs font-semibold text-blue-700 hover:text-blue-900 underline flex items-center gap-1"
                  >
                    <span>Abrir panel de coordinación progresiva de la materia</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 2: FORMATO */}
        {tabActiva === 'formato' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-blue-600" />
              Revisión de Estructura Institucional (Hoja Síntesis de Deusto)
            </h3>
            <p className="text-xs text-slate-500">
              Comprueba la presencia y consistencia informativa de las secciones requeridas para las guías docentes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {resultadoFormal.estado_formato.map((ef) => (
                <div
                  key={ef.seccion}
                  className={`p-3.5 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                    ef.estado === 'presente'
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : ef.estado === 'incompleto'
                      ? 'bg-amber-50/50 border-amber-200'
                      : ef.estado === 'dudoso'
                      ? 'bg-blue-50/50 border-blue-200'
                      : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <div>
                    <h5 className="font-bold text-slate-900">{ef.seccion}</h5>
                    <p className="text-slate-600 mt-1 text-[11px]">{ef.resumen}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Extensión: {ef.caracteres} caracteres
                    </span>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      ef.estado === 'presente'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ef.estado === 'incompleto'
                        ? 'bg-amber-100 text-amber-800'
                        : ef.estado === 'dudoso'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {ef.estado}
                  </span>
                </div>
              ))}
            </div>

            {/* Detalle especial de Mención de IA */}
            <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-4 h-4 text-purple-600" />
                Mención Institucional sobre el Uso de Inteligencia Artificial
              </h4>
              <p className="text-slate-600 leading-relaxed mb-2">
                {ia_mencion_analisis.observacion}
              </p>
              {ia_mencion_analisis.clausula_detectada && (
                <div className="bg-white p-2.5 rounded border border-slate-200 font-mono text-[11px] text-slate-700">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold mb-1">
                    Fragmento identificado en la guía:
                  </span>
                  "{ia_mencion_analisis.clausula_detectada}"
                </div>
              )}
            </div>
          </div>
        )}

        {/* PESTAÑA 3: COMPETENCIAS Y RESULTADOS DE APRENDIZAJE */}
        {tabActiva === 'competencias' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-600" />
                Alineación con RAT y RAE de la Materia "{materia.nombre}"
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Reglas Deusto: Los RAT de materia deben reproducirse literalmente como "Competencia Transversal". Las competencias específicas deben redactarse en infinitivo.
              </p>
            </div>

            {/* Transversales */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                <span>Resultados de Aprendizaje Transversales (RAT) Asignados en Memoria Verifica</span>
                <span className="text-blue-700 font-semibold">{materia.rats_materia.join(', ')}</span>
              </h4>
              <div className="space-y-2 text-xs">
                {resultadoFormal.justificacion_analisis.rats_materia_coincidentes.map((c) => (
                  <div
                    key={c.codigo_referencia}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800">{c.codigo_referencia}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                            c.nivel_cobertura === 'literal'
                              ? 'bg-emerald-100 text-emerald-800'
                              : c.nivel_cobertura === 'parcial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {c.nivel_cobertura}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 text-[11px]">{c.comentario}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Específicos */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center justify-between">
                <span>Resultados de Aprendizaje Específicos (RAE) Asignados en Memoria Verifica</span>
                <span className="text-blue-700 font-semibold">{materia.raes_materia.join(', ')}</span>
              </h4>
              <div className="space-y-2 text-xs">
                {resultadoFormal.justificacion_analisis.raes_materia_coincidentes.map((c) => (
                  <div
                    key={c.codigo_referencia}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800">{c.codigo_referencia}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                            c.nivel_cobertura === 'literal'
                              ? 'bg-emerald-100 text-emerald-800'
                              : c.nivel_cobertura === 'parcial'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {c.nivel_cobertura}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 text-[11px]">{c.comentario}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Observaciones sobre la redacción de competencias */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
              <h4 className="font-bold text-slate-800">Criterios de Redacción Detectados</h4>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                {resultadoFormal.competencias_analisis.transversales.observaciones.map((obs, idx) => (
                  <li key={idx}>{obs}</li>
                ))}
                {resultadoFormal.competencias_analisis.especificas.observaciones.map((obs, idx) => (
                  <li key={idx}>{obs}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* PESTAÑA 4: CONTENIDOS */}
        {tabActiva === 'contenidos' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              Análisis de Contenidos Temáticos
            </h3>

            {/* Referencia oficial de la materia */}
            <div className="bg-blue-50/40 rounded-xl border border-blue-200/80 p-4 text-xs">
              <h4 className="font-bold text-blue-900 mb-1.5">
                Descriptores Oficiales de la Materia "{materia.nombre}" en la Memoria Verifica
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11px]">
                {materia.contenidos_referencia.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            {/* Análisis Semántico IA de Contenidos si está disponible */}
            {resultadoIA && resultadoIA.disponible ? (
              <div className="bg-white rounded-xl border border-purple-200 p-4 text-xs space-y-3">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h4 className="font-bold text-purple-900">
                    Alineación Pedagógica Contenidos ↔ Competencias (Análisis Asistido por IA)
                  </h4>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {resultadoIA.alineacion_competencias_contenidos.valoracion_general}
                </p>

                {resultadoIA.alineacion_competencias_contenidos.competencias_sin_contenido_claro.length > 0 && (
                  <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                    <span className="font-bold text-amber-900 block mb-1">
                      Competencias declaradas sin contenidos explícitos que las desarrollen claramente:
                    </span>
                    <ul className="list-disc list-inside text-amber-800 text-[11px]">
                      {resultadoIA.alineacion_competencias_contenidos.competencias_sin_contenido_claro.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600">
                La comprobación formal no detecta incoherencias sintácticas en los contenidos. Para una valoración semántica de correspondencia tema a tema, active la clave de OpenRouter.
              </div>
            )}
          </div>
        )}

        {/* PESTAÑA 5: METODOLOGÍAS DOCENTES */}
        {tabActiva === 'metodologia' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Metodologías Docentes frente a la Memoria Verifica
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 mb-2">
                  Metodologías Oficiales Previstas para la Materia:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {resultadoFormal.metodologias_analisis.permitidas.map((cod) => (
                    <span
                      key={cod}
                      className="bg-blue-50 text-blue-800 font-medium px-2 py-1 rounded border border-blue-200"
                    >
                      {cod}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 mb-2">
                  Metodologías Identificadas en el Texto de la Guía:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {resultadoFormal.metodologias_analisis.detectadas.length > 0 ? (
                    resultadoFormal.metodologias_analisis.detectadas.map((cod) => (
                      <span
                        key={cod}
                        className="bg-emerald-50 text-emerald-800 font-medium px-2 py-1 rounded border border-emerald-200"
                      >
                        {cod}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 italic">No se identificaron códigos explícitos de metodologías.</span>
                  )}
                </div>
              </div>
            </div>

            {resultadoFormal.metodologias_analisis.no_contempladas_en_mv.length > 0 && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-600">
                <strong>Nota:</strong> Se mencionan actividades que no figuran en la ficha oficial ({resultadoFormal.metodologias_analisis.no_contempladas_en_mv.join(', ')}). No se consideran prohibidas, pero se aconseja verificar que se alinean con la estrategia de la materia.
              </div>
            )}
          </div>
        )}

        {/* PESTAÑA 6: EVALUACIÓN Y PORCENTAJES (100%) */}
        {tabActiva === 'evaluacion' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-blue-600" />
                Desglose y Ponderaciones Numéricas de Evaluación (Suma 100%)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comprueba individualmente que las actividades evaluables de la asignatura sumen exactamente el 100% y se mantengan dentro de los rangos de la Memoria Verifica.
              </p>
            </div>

            {/* Banner de suma */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                evaluacion_analisis.suma_correcta_100
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center space-x-2">
                {evaluacion_analisis.suma_correcta_100 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
                <span>
                  Suma total detectada de la asignatura: <strong>{evaluacion_analisis.suma_total}%</strong>
                  {!evaluacion_analisis.suma_correcta_100 && ' — Desajuste numérico respecto al 100% obligatorio.'}
                </span>
              </div>
              <span className="text-[11px] uppercase tracking-wider font-bold">
                {evaluacion_analisis.suma_correcta_100 ? 'Suma Conforme' : 'Error Formal'}
              </span>
            </div>

            {/* Tabla de actividades extraídas */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">Actividad o Prueba Evaluativa</th>
                    <th className="py-2.5 px-4">Instrumento Ingerido</th>
                    <th className="py-2.5 px-4 text-right">Porcentaje Declarado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {evaluacion_analisis.items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-4 font-medium text-slate-800">
                        {it.nombre}
                        <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                          "{it.evidencia}"
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 font-mono text-[11px]">
                        {it.instrumento_sugerido || 'IE2'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900 text-sm">
                        {it.porcentaje}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50/80 font-bold border-t border-slate-200">
                  <tr>
                    <td colSpan={2} className="py-3 px-4 text-slate-700">
                      SUMA TOTAL (Convocatoria Ordinaria)
                    </td>
                    <td
                      className={`py-3 px-4 text-right text-base ${
                        evaluacion_analisis.suma_correcta_100 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {evaluacion_analisis.suma_total}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Rangos oficiales de la materia en Memoria Verifica */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <h4 className="font-bold text-slate-800 mb-2">
                Horquillas Oficiales de Ponderación para la Materia "{materia.nombre}" (Memoria Verifica 2025):
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {materia.evaluacion_rangos.examen && (
                  <div className="bg-white p-2.5 rounded border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Examen / Prueba Objetiva (IE1):</span>
                    <span className="font-semibold text-slate-800">
                      {materia.evaluacion_rangos.examen.min}% - {materia.evaluacion_rangos.examen.max}%
                    </span>
                  </div>
                )}
                {materia.evaluacion_rangos.trabajos_casos && (
                  <div className="bg-white p-2.5 rounded border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Trabajos o Casos Prácticos (IE2):</span>
                    <span className="font-semibold text-slate-800">
                      {materia.evaluacion_rangos.trabajos_casos.min}% - {materia.evaluacion_rangos.trabajos_casos.max}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 7: COORDINACIÓN CON LA MATERIA */}
        {tabActiva === 'coordinacion' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Coordinación de la Materia "{materia.nombre}"
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Progreso: {coordinacionContexto.guias_almacenadas} de {coordinacionContexto.total_asignaturas} asignaturas registradas.
                </p>
              </div>

              <button
                type="button"
                onClick={onVerCoordinacionMateria}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-3 py-1.5 rounded-lg shadow-xs transition-colors"
              >
                Abrir Informe Global de Materia
              </button>
            </div>

            <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs text-amber-900">
              <h4 className="font-bold mb-1">Principio de Evaluación Individual</h4>
              <p>
                Los porcentajes de evaluación corresponden exclusivamente a esta asignatura. En ningún caso se combinan ni promedian porcentajes entre asignaturas diferentes de la materia.
              </p>
            </div>
          </div>
        )}

        {/* PESTAÑA 8: RECOMENDACIONES PRIORITARIAS */}
        {tabActiva === 'recomendaciones' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-blue-600" />
              Recomendaciones Prioritarias Ordenadas por Severidad
            </h3>

            {observaciones_generales.length === 0 && (!resultadoIA || resultadoIA.hallazgos_detallados.length === 0) ? (
              <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200 text-center text-xs text-emerald-800">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-bold text-sm">¡Excelente trabajo!</p>
                <p className="mt-1">
                  La guía cumple con todas las comprobaciones formales, la suma del 100%, los rangos de la materia y la mención de Inteligencia Artificial.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* 1. Observaciones Formals Automáticas */}
                {observaciones_generales.map((obs) => (
                  <div
                    key={obs.id}
                    className={`p-4 rounded-xl border text-xs ${
                      obs.nivel === 'error_formal'
                        ? 'bg-rose-50/70 border-rose-200'
                        : obs.nivel === 'posible_incumplimiento'
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-blue-50/60 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            obs.nivel === 'error_formal'
                              ? 'bg-rose-200 text-rose-900'
                              : obs.nivel === 'posible_incumplimiento'
                              ? 'bg-amber-200 text-amber-900'
                              : 'bg-blue-200 text-blue-900'
                          }`}
                        >
                          {obs.nivel.replace('_', ' ')}
                        </span>
                        <h4 className="font-bold text-slate-900">{obs.titulo}</h4>
                      </div>
                      <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-medium">
                        Regla Automática
                      </span>
                    </div>

                    <p className="text-slate-700 leading-relaxed mt-1">{obs.explicacion}</p>

                    {obs.evidencia && (
                      <p className="text-[11px] font-mono bg-white/80 p-2 rounded border border-slate-200 mt-2 text-slate-700">
                        <strong>Evidencia:</strong> {obs.evidencia}
                      </p>
                    )}

                    {obs.propuesta_mejora && (
                      <div className="mt-2 text-[11px] text-slate-800 bg-white/90 p-2.5 rounded-lg border border-slate-200">
                        <span className="font-bold text-blue-800">Propuesta concreta de mejora: </span>
                        {obs.propuesta_mejora}
                      </div>
                    )}
                  </div>
                ))}

                {/* 2. Observaciones Semánticas Asistidas por IA */}
                {resultadoIA?.hallazgos_detallados?.map((h, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-purple-200 bg-purple-50/40 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-200 text-purple-900">
                          {h.tipo.replace('_', ' ')}
                        </span>
                        <h4 className="font-bold text-slate-900">
                          {h.seccion}: Sugerencia Pedagógica
                        </h4>
                      </div>
                      <span className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Confianza {h.confianza}
                      </span>
                    </div>

                    <p className="text-slate-700 leading-relaxed mt-1">{h.motivo_observacion}</p>

                    {h.fragmento_evidencia && (
                      <p className="text-[11px] font-mono bg-white p-2 rounded border border-purple-100 mt-2 text-slate-700">
                        <strong>Cita textual:</strong> "{h.fragmento_evidencia}"
                      </p>
                    )}

                    {h.recomendacion_concreta && (
                      <div className="mt-2 text-[11px] text-slate-800 bg-white p-2.5 rounded-lg border border-purple-100">
                        <span className="font-bold text-purple-800">Recomendación pedagógica de IA: </span>
                        {h.recomendacion_concreta}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
