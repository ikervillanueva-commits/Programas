import React, { useState } from 'react';
import { Download, Copy, Check, X, FileText } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  tituloAsignatura: string;
  contenidoMarkdown: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  tituloAsignatura,
  contenidoMarkdown,
}) => {
  const [copiado, setCopiado] = useState(false);

  if (!isOpen) return null;

  const copiarAlPortapapeles = async () => {
    try {
      await navigator.clipboard.writeText(contenidoMarkdown);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const descargarArchivo = () => {
    const blob = new Blob([contenidoMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `informe_auditoria_${tituloAsignatura.toLowerCase().replace(/[^a-z0-9]/g, '_')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full p-6 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        <div className="flex items-start justify-between pb-3 mb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2 text-blue-700">
            <FileText className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-base text-slate-900">
              Exportar Informe de Auditoría
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 mb-3">
          Este informe contiene exclusivamente los resultados analíticos correspondientes a{' '}
          <strong className="text-slate-900">{tituloAsignatura}</strong> para garantizar la confidencialidad docente.
        </p>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 rounded-lg border border-slate-200 font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap select-all">
          {contenidoMarkdown}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">Formato: Markdown legible (.md)</span>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={copiarAlPortapapeles}
              className="px-3.5 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-300 flex items-center space-x-1.5 transition-colors"
            >
              {copiado ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiado ? 'Copiado' : 'Copiar Texto'}</span>
            </button>
            <button
              type="button"
              onClick={descargarArchivo}
              className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar .md</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
