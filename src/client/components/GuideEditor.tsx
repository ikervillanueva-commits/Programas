import React from 'react';
import { Play, Save, RotateCcw, FileText, AlertTriangle, Sparkles, Check } from 'lucide-react';
import { GUIAS_DEMOSTRACION_FICTICIAS } from '../../db/mock_demo_data';

interface GuideEditorProps {
  textoGuia: string;
  onCambiarTexto: (texto: string) => void;
  onAuditar: () => void;
  onGuardar: () => void;
  onLimpiar: () => void;
  onCargarDemo: (demoId: string) => void;
  estaAuditando: boolean;
  estaGuardando: boolean;
  solicitarIA: boolean;
  onToggleIA: (solicitar: boolean) => void;
  iaDisponible: boolean;
}

export const GuideEditor: React.FC<GuideEditorProps> = ({
  textoGuia,
  onCambiarTexto,
  onAuditar,
  onGuardar,
  onLimpiar,
  onCargarDemo,
  estaAuditando,
  estaGuardando,
  solicitarIA,
  onToggleIA,
  iaDisponible,
}) => {
  const palabras = textoGuia.trim() ? textoGuia.trim().split(/\s+/).length : 0;
  const caracteres = textoGuia.length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
      {/* Barra superior del editor con acciones de prueba rápida */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-blue-700" />
          <h3 className="font-bold text-slate-800 text-sm">
            Texto de la Guía Docente
          </h3>
          <span className="text-xs text-slate-400">
            ({caracteres} caracteres · {palabras} palabras)
          </span>
        </div>

        {/* Botones de demostración rápida */}
        <div className="flex items-center flex-wrap gap-1.5 text-xs">
          <span className="text-slate-400 font-medium mr-1 text-[11px]">Cargar ejemplo demo:</span>
          {GUIAS_DEMOSTRACION_FICTICIAS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => onCargarDemo(demo.id)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-1 px-2.5 rounded text-xs border border-slate-200 transition-colors"
              title={demo.descripcion_demo}
            >
              {demo.id === 'demo_anat_1'
                ? 'Anatomía I (Conforme)'
                : demo.id === 'demo_anat_2'
                ? 'Anatomía II (Materia 1)'
                : demo.id === 'demo_psico_con_errores'
                ? 'Psicología (Alertas)'
                : 'Afecciones I (Curso 2)'}
            </button>
          ))}
          {textoGuia.length > 0 && (
            <button
              type="button"
              onClick={onLimpiar}
              className="text-slate-400 hover:text-red-600 p-1 ml-1"
              title="Limpiar editor"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Área de texto */}
      <div className="relative">
        <textarea
          value={textoGuia}
          onChange={(e) => onCambiarTexto(e.target.value)}
          placeholder="Pegue aquí el texto completo del programa de la asignatura (Justificación, Competencias, Contenidos, Metodología, Evaluación, Bibliografía, Uso de Inteligencia Artificial)..."
          rows={14}
          className="w-full bg-slate-50/50 border border-slate-300 rounded-lg p-3.5 text-sm font-mono text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all leading-relaxed"
        />
        {textoGuia.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6">
            <div className="text-center max-w-md bg-white/90 p-4 rounded-xl border border-dashed border-slate-300 shadow-sm">
              <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-600 font-medium">
                Pegue directamente el texto del programa o seleccione uno de los ejemplos de demostración superiores para probar el análisis en tiempo real.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Barra de opciones y ejecución */}
      <div className="mt-4 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Switch de IA y aviso de privacidad */}
        <div className="flex flex-col gap-1 text-xs text-slate-500">
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={solicitarIA}
              onChange={(e) => onToggleIA(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300"
            />
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              Solicitar análisis semántico asistido por IA (OpenRouter)
            </span>
          </label>
          <p className="text-[11px] text-slate-400 pl-6">
            * Las comprobaciones formales y numéricas se ejecutan siempre de forma automática en el servidor sin coste ni dependencia de IA externa.
          </p>
        </div>

        {/* Botones de acción principales */}
        <div className="flex items-center space-x-3 shrink-0">
          <button
            type="button"
            disabled={textoGuia.trim().length === 0 || estaAuditando}
            onClick={onAuditar}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center space-x-2 shadow-sm transition-all ${
              textoGuia.trim().length === 0 || estaAuditando
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow ring-2 ring-blue-500/20 active:scale-95'
            }`}
          >
            {estaAuditando ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Auditando programa...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Auditar y Revisar Guía</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={textoGuia.trim().length === 0 || estaGuardando}
            onClick={onGuardar}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center space-x-2 border transition-all ${
              textoGuia.trim().length === 0 || estaGuardando
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 hover:border-slate-400 shadow-sm'
            }`}
            title="Almacena la guía para el análisis de coordinación con las demás asignaturas de la materia"
          >
            {estaGuardando ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-emerald-600" />
                <span>Guardar en Repositorio</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
