import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  mensaje: string;
  detalles?: {
    updated_at?: string;
    docente_responsable?: string;
  };
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  mensaje,
  detalles,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between pb-3 mb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2 text-amber-700">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-base text-slate-900">
              Confirmar Sobrescritura de Guía
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-700 leading-relaxed">
          {mensaje}
        </p>

        {detalles?.updated_at && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mt-3 text-xs text-slate-600 space-y-1">
            <div>
              <span className="font-medium text-slate-500">Última actualización: </span>
              <span className="font-semibold text-slate-800">
                {new Date(detalles.updated_at).toLocaleString()}
              </span>
            </div>
            {detalles.docente_responsable && (
              <div>
                <span className="font-medium text-slate-500">Docente responsable: </span>
                <span className="font-semibold text-slate-800">{detalles.docente_responsable}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm transition-colors"
          >
            Sí, Sobrescribir y Actualizar
          </button>
        </div>
      </div>
    </div>
  );
};
