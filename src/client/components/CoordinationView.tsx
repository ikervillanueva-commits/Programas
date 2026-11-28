import React from 'react';
import {
  Layers,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Scale,
  Users,
  Lightbulb,
  ArrowLeft,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { InformeCoordinacionMateria } from '../../engine/coordination_engine';

interface CoordinationViewProps {
  informe: InformeCoordinacionMateria;
  onVolver: () => void;
}

export const CoordinationView: React.FC<CoordinationViewProps> = ({ informe, onVolver }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
      {/* Encabezado */}
      <div className="bg-gradient-to-r from-deusto-800 to-deusto-900 text-white p-5 border-b border-deusto-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase font-bold tracking-wider bg-blue-500/20 text-blue-200 px-2 py-0.5 rounded border border-blue-400/20">
                Informe de Coordinación Progresiva
              </span>
              <span className="text-xs text-slate-300">
                Actualizado: {new Date(informe.fecha_ultima_actualizacion).toLocaleString()}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Materia: {informe.materia_nombre}
            </h2>
            <p className="text-xs text-slate-300">
              {informe.modulo} · {informe.total_asignaturas_materia} asignaturas en alcance (Cursos 1-3)
            </p>
          </div>

          <button
            type="button"
            onClick={onVolver}
            className="bg-white/10 hover:bg-white/20 text-white font-medium text-xs py-1.5 px-3 rounded-lg border border-white/20 flex items-center space-x-1.5 transition-colors self-start sm:self-center"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a Revisión de Asignatura</span>
          </button>
        </div>

        {/* Barra de progreso de la materia */}
        <div className="mt-4 pt-3 border-t border-deusto-700/60">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-blue-200">
              Cobertura de Guías de la Materia: {informe.total_guias_registradas} de {informe.total_asignaturas_materia} registradas
            </span>
            <span className="text-white font-bold">{informe.porcentaje_avance}%</span>
          </div>
          <div className="w-full bg-deusto-700 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                informe.porcentaje_avance === 100 ? 'bg-emerald-400' : 'bg-blue-400'
              }`}
              style={{ width: `${informe.porcentaje_avance}%` }}
            />
          </div>
        </div>
      </div>

      {/* Banner de Provisionalidad si faltan guías */}
      <div
        className={`p-4 border-b text-xs flex items-start space-x-3 ${
          informe.es_analisis_provisional
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}
      >
        {informe.es_analisis_provisional ? (
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
        )}
        <div>
          <h4 className="font-bold text-sm">
            {informe.es_analisis_provisional
              ? 'Análisis de Coordinación Provisional'
              : 'Coordinación Completa de la Materia'}
          </h4>
          <p className="mt-0.5 leading-relaxed">{informe.mensaje_provisionalidad}</p>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* 1. Cobertura de Resultados de Aprendizaje Específicos (RAE) */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            Resultados de Aprendizaje Específicos (RAE) de la Materia
          </h3>
          <p className="text-xs text-slate-500 mb-3">
            Muestra qué asignaturas de la materia cubren cada RAE asignado en la Memoria Verifica.
          </p>

          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Código RAE</th>
                  <th className="py-2.5 px-4">Estado de Cobertura</th>
                  <th className="py-2.5 px-4">Asignaturas de la Materia que lo Trabajan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {informe.cobertura_raes.map((rae) => (
                  <tr key={rae.codigo} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-bold text-slate-900 font-mono">
                      {rae.codigo}
                    </td>
                    <td className="py-2.5 px-4">
                      {rae.estado === 'cubierta' ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Cubierta en programa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 font-semibold px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                          <HelpCircle className="w-3 h-3 text-amber-600" />
                          {rae.es_provisional ? 'Pendiente (Provisional)' : 'No cubierta'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {rae.asignaturas_que_la_cubren.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {rae.asignaturas_que_la_cubren.map((asig, idx) => (
                            <span
                              key={idx}
                              className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded text-[11px] font-medium border border-blue-200"
                            >
                              {asig}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">
                          Aún no identificada en las guías registradas hasta el momento.
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Cobertura de Resultados de Aprendizaje Transversales (RAT) */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            Resultados de Aprendizaje Transversales (RAT) de la Materia
          </h3>

          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Código RAT</th>
                  <th className="py-2.5 px-4">Estado</th>
                  <th className="py-2.5 px-4">Asignaturas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {informe.cobertura_rats.map((rat) => (
                  <tr key={rat.codigo} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-bold text-slate-900 font-mono">
                      {rat.codigo}
                    </td>
                    <td className="py-2.5 px-4">
                      {rat.estado === 'cubierta' ? (
                        <span className="bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                          Cubierta
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-800 font-semibold px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                          {rat.es_provisional ? 'Pendiente (Provisional)' : 'No cubierta'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {rat.asignaturas_que_la_cubren.length > 0 ? (
                        rat.asignaturas_que_la_cubren.join(', ')
                      ) : (
                        <span className="text-slate-400 italic">No registrada todavía.</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Comparativa de Evaluación por Asignatura (ESTRICTAMENTE INDIVIDUAL) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-blue-600" />
              Sistemas de Evaluación y Ponderaciones por Asignatura
            </h3>
            <span className="text-[10px] bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              Evaluación Individual Estricta
            </span>
          </div>

          <div className="bg-blue-50/60 p-3 rounded-lg border border-blue-200 text-xs text-blue-950 mb-3">
            <strong>Regla Fundamental de Coordinación:</strong> Cada asignatura se presenta con sus propios métodos y porcentajes independientes. <em>No se suman, promedian ni combinan porcentajes de distintas asignaturas.</em>
          </div>

          {informe.evaluacion_individual_asignaturas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {informe.evaluacion_individual_asignaturas.map((asig) => (
                <div key={asig.asignatura_id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <h4 className="font-bold text-slate-900 text-xs">{asig.asignatura_nombre}</h4>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                      Curso {asig.curso}º
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-xs">
                    {asig.items.map((it, idx) => (
                      <li key={idx} className="flex items-center justify-between py-1 border-b border-slate-50">
                        <span className="text-slate-700">{it.nombre}</span>
                        <span className="font-bold text-slate-900">{it.porcentaje}%</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold">Total Asignatura:</span>
                    <span
                      className={`font-bold ${
                        asig.suma_100 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {asig.items.reduce((acc, curr) => acc + curr.porcentaje, 0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-400 italic p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
              No hay guías registradas todavía para mostrar la comparativa de evaluación.
            </div>
          )}
        </div>

        {/* 4. Solapamientos, Progresión y Sinergias Pedagógicas */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            Análisis de Progresión y Coordinación Inter-Asignatura
          </h3>

          {informe.solapamientos_y_progresion.length > 0 ? (
            <div className="space-y-3">
              {informe.solapamientos_y_progresion.map((h, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        h.tipo === 'continuidad_progresion'
                          ? 'bg-blue-100 text-blue-800'
                          : h.tipo === 'refuerzo_intencional'
                          ? 'bg-emerald-100 text-emerald-800'
                          : h.tipo === 'oportunidad_colaboracion'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {h.tipo.replace('_', ' ')}
                    </span>
                    <span className="text-slate-500 font-medium">
                      {h.asignatura_a} ↔ {h.asignatura_b}
                    </span>
                  </div>

                  <h5 className="font-bold text-slate-900 text-sm">{h.tema_o_concepto}</h5>
                  <p className="text-slate-700 leading-relaxed mt-1">{h.explicacion}</p>

                  <div className="mt-2 text-[11px] bg-white p-2.5 rounded-lg border border-slate-200 text-slate-800">
                    <span className="font-bold text-blue-800">Recomendación de Coordinación: </span>
                    {h.recomendacion}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500 p-4 bg-slate-50 rounded-xl border border-slate-200">
              {informe.total_guias_registradas < 2
                ? 'Se requiere registrar al menos 2 guías de la materia para detectar cruces de contenidos, progresiones formativas o sinergias docentes.'
                : 'No se han detectado solapamientos no coordinados entre las guías actualmente registradas.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
