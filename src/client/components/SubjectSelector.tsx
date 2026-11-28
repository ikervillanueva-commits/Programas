import React from 'react';
import { Layers, Calendar, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { AsignaturaReferencia, MateriaReferencia } from '../../db/academic_reference';

interface SubjectSelectorProps {
  cursoSeleccionado: 1 | 2 | 3;
  onCambiarCurso: (curso: 1 | 2 | 3) => void;
  asignaturas: (AsignaturaReferencia & { materia_nombre: string; materia_modulo: string })[];
  asignaturaSeleccionadaId: string;
  onCambiarAsignatura: (id: string) => void;
  materiaActual: MateriaReferencia | null;
  guiaExistente: any | null;
  guiasGuardadasMateriaCount: number;
  totalAsignaturasMateriaCount: number;
  onCargarGuiaGuardada: () => void;
}

export const SubjectSelector: React.FC<SubjectSelectorProps> = ({
  cursoSeleccionado,
  onCambiarCurso,
  asignaturas,
  asignaturaSeleccionadaId,
  onCambiarAsignatura,
  materiaActual,
  guiaExistente,
  guiasGuardadasMateriaCount,
  totalAsignaturasMateriaCount,
  onCargarGuiaGuardada,
}) => {
  const asignaturasDelCurso = asignaturas.filter((a) => a.curso === cursoSeleccionado);
  const asignaturaActual = asignaturas.find((a) => a.id === asignaturaSeleccionadaId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Selector de Curso */}
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            1. Seleccionar Curso Académico
          </label>
          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 3] as const).map((curso) => (
              <button
                key={curso}
                type="button"
                onClick={() => onCambiarCurso(curso)}
                className={`py-2 px-3 text-center rounded-lg font-medium text-sm transition-all border ${
                  cursoSeleccionado === curso
                    ? 'bg-deusto-800 text-white border-deusto-800 shadow-sm ring-2 ring-blue-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                {curso}º Curso
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5">
            * 4º curso queda fuera del alcance inicial del piloto.
          </p>
        </div>

        {/* Selector de Asignatura */}
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            2. Seleccionar Asignatura ({asignaturasDelCurso.length} asignaturas disponibles)
          </label>
          <select
            value={asignaturaSeleccionadaId}
            onChange={(e) => onCambiarAsignatura(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-slate-800 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
          >
            {asignaturasDelCurso.map((asig) => (
              <option key={asig.id} value={asig.id}>
                {asig.nombre} (Sem. {asig.semestre} · {asig.creditos} ECTS · {asig.caracter})
              </option>
            ))}
          </select>

          {/* Información del docente responsable */}
          {asignaturaActual && (
            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
              <span className="font-medium text-slate-700">Docente responsable:</span>
              <span>{asignaturaActual.docente_responsable_defecto || 'Profesor asignado'}</span>
            </p>
          )}
        </div>

        {/* Determinación automática de Materia (Sin selector manual) */}
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Materia Oficial</span>
            <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200">
              Automática
            </span>
          </label>
          {materiaActual ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <Layers className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 leading-tight">
                    {materiaActual.nombre}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {materiaActual.modulo} · {materiaActual.creditos_totales} ECTS
                  </p>
                  <div className="mt-2 text-[11px] text-slate-600 flex items-center gap-1">
                    <span className="font-semibold text-blue-800">Progreso Materia:</span>
                    <span className="bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">
                      {guiasGuardadasMateriaCount} de {totalAsignaturasMateriaCount} guías
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
              Seleccione una asignatura para determinar su materia.
            </div>
          )}
        </div>
      </div>

      {/* Barra de estado de la guía seleccionada */}
      {asignaturaActual && (
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            {guiaExistente ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Guía registrada previamente (v{guiaExistente.version || 1} · {new Date(guiaExistente.updated_at).toLocaleDateString()})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                Esta asignatura aún no tiene una guía docente almacenada en el repositorio
              </span>
            )}
          </div>

          {guiaExistente && (
            <button
              type="button"
              onClick={onCargarGuiaGuardada}
              className="text-blue-700 hover:text-blue-900 underline font-medium cursor-pointer"
            >
              Cargar texto de la guía guardada en el editor
            </button>
          )}
        </div>
      )}
    </div>
  );
};
