import React from 'react';
import { BookOpen, ShieldCheck, Sparkles, User, LogOut, Info } from 'lucide-react';

interface HeaderProps {
  usuario: { nombre: string; rol: string } | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  iaConfigurada: boolean;
  iaModelo: string;
}

export const Header: React.FC<HeaderProps> = ({
  usuario,
  onLogout,
  onOpenLogin,
  iaConfigurada,
  iaModelo,
}) => {
  return (
    <header className="bg-deusto-800 text-white shadow-md border-b border-deusto-900 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600/30 p-2 rounded-lg border border-blue-400/30">
            <BookOpen className="w-6 h-6 text-blue-300" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-white">ProgramIA</span>
              <span className="text-xs font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-200 px-2 py-0.5 rounded border border-blue-400/20">
                Piloto 2025-2026
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Revisión y Coordinación Curricular · Grado en Fisioterapia · Universidad de Deusto
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Indicador de proveedor IA */}
          <div
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full border ${
              iaConfigurada
                ? 'bg-purple-950/60 border-purple-400/40 text-purple-200'
                : 'bg-amber-950/50 border-amber-400/30 text-amber-200'
            }`}
            title={
              iaConfigurada
                ? `Análisis semántico activo con ${iaModelo}`
                : 'Modo formal local activo. Configure OPENROUTER_API_KEY para activar IA semántica.'
            }
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{iaConfigurada ? `IA activa (${iaModelo.split('/')[1] || iaModelo})` : 'IA en espera (Reglas formales activas)'}</span>
          </div>

          {/* Estado de usuario / Login */}
          {usuario ? (
            <div className="flex items-center space-x-2 bg-deusto-700/80 px-3 py-1 rounded-lg border border-deusto-600">
              <User className="w-3.5 h-3.5 text-blue-300" />
              <span className="font-medium text-slate-100">{usuario.nombre}</span>
              <span className="text-blue-200 text-[10px] uppercase font-bold bg-blue-900/60 px-1.5 py-0.5 rounded">
                {usuario.rol}
              </span>
              <button
                onClick={onLogout}
                className="text-slate-300 hover:text-white ml-1 p-0.5"
                title="Cerrar sesión"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-3 py-1 rounded-lg transition-colors flex items-center space-x-1"
            >
              <User className="w-3.5 h-3.5" />
              <span>Acceso Docente</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
