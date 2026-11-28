import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SubjectSelector } from './components/SubjectSelector';
import { GuideEditor } from './components/GuideEditor';
import { AuditReport } from './components/AuditReport';
import { CoordinationView } from './components/CoordinationView';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ExportModal } from './components/ExportModal';
import { LoginModal } from './components/LoginModal';
import {
  ASIGNATURAS_ALCANCE,
  MATERIAS,
  AsignaturaReferencia,
  MateriaReferencia,
} from '../db/academic_reference';
import { GUIAS_DEMOSTRACION_FICTICIAS } from '../db/mock_demo_data';
import { ResultadoValidacionFormal } from '../engine/formal_validator';
import { RespuestaAnalisisIA } from '../engine/ai_service';
import { InformeCoordinacionMateria } from '../engine/coordination_engine';

export const App: React.FC = () => {
  // Estado de usuario y autenticación piloto
  const [usuario, setUsuario] = useState<{ id: string; nombre: string; rol: string } | null>(() => {
    const s = localStorage.getItem('programia_usuario');
    return s ? JSON.parse(s) : { id: 'usr_demo', nombre: 'Profesorado Fisioterapia (Piloto)', rol: 'docente' };
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('programia_token'));
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Estado del sistema y configuración de IA
  const [iaConfigurada, setIaConfigurada] = useState(false);
  const [iaModelo, setIaModelo] = useState('google/gemini-2.5-flash');

  // Selección de Curso y Asignatura (Cursos 1, 2 y 3)
  const [cursoSeleccionado, setCursoSeleccionado] = useState<1 | 2 | 3>(1);
  const [asignaturas, setAsignaturas] = useState<
    (AsignaturaReferencia & { materia_nombre: string; materia_modulo: string })[]
  >([]);
  const [asignaturaSeleccionadaId, setAsignaturaSeleccionadaId] = useState<string>('anat_hum_1');

  // Estado del editor y contenido
  const [textoGuia, setTextoGuia] = useState<string>(GUIAS_DEMOSTRACION_FICTICIAS[0].texto_completo);
  const [solicitarIA, setSolicitarIA] = useState<boolean>(true);
  const [estaAuditando, setEstaAuditando] = useState<boolean>(false);
  const [estaGuardando, setEstaGuardando] = useState<boolean>(false);

  // Guía almacenada en el repositorio
  const [guiaExistente, setGuiaExistente] = useState<any | null>(null);
  const [guiasRegistradasMateria, setGuiasRegistradasMateria] = useState<number>(1);
  const [totalAsignaturasMateria, setTotalAsignaturasMateria] = useState<number>(3);

  // Resultados de auditoría
  const [resultadoAuditoria, setResultadoAuditoria] = useState<{
    formal: ResultadoValidacionFormal;
    ia: RespuestaAnalisisIA | null;
    coordinacionContexto: any;
  } | null>(null);

  // Vista de Coordinación de Materia
  const [vistaActual, setVistaActual] = useState<'auditoria' | 'coordinacion'>('auditoria');
  const [informeCoordinacion, setInformeCoordinacion] = useState<InformeCoordinacionMateria | null>(null);

  // Modales y notificaciones
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    mensaje: string;
    detalles?: any;
    pendingAction?: () => void;
  }>({ isOpen: false, mensaje: '' });

  const [exportModal, setExportModal] = useState<{
    isOpen: boolean;
    markdown: string;
    titulo: string;
  }>({ isOpen: false, markdown: '', titulo: '' });

  const [toast, setToast] = useState<{ tipo: 'exito' | 'aviso' | 'error'; mensaje: string } | null>(null);

  const mostrarToast = (mensaje: string, tipo: 'exito' | 'aviso' | 'error' = 'exito') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 4000);
  };

  // Helper para construir los headers con token de autenticación
  const authHeaders = (extra?: Record<string, string>): Record<string, string> => {
    const h: Record<string, string> = { ...extra };
    if (token) h['Authorization'] = `Bearer ${token}`;
    return h;
  };

  // Manejar respuestas 401 (sesión expirada o token inválido)
  const handleAuthError = (res: Response): boolean => {
    if (res.status === 401) {
      localStorage.removeItem('programia_token');
      setToken(null);
      setLoginModalOpen(true);
      mostrarToast('Sesión expirada o no válida. Inicie sesión de nuevo.', 'error');
      return true;
    }
    return false;
  };

  // Cargar catálogo de asignaturas y verificar salud
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json() as Promise<any>)
      .then((data) => {
        setIaConfigurada(Boolean(data.ia_configurada));
        if (data.ia_modelo) setIaModelo(data.ia_modelo);
      })
      .catch(() => {});

    fetch('/api/asignaturas')
      .then((r) => r.json() as Promise<any>)
      .then((data) => {
        if (data.asignaturas) {
          setAsignaturas(data.asignaturas);
        }
      })
      .catch(() => {
        // Fallback a catálogo local
        const lista = ASIGNATURAS_ALCANCE.map((asig) => {
          const mat = MATERIAS[asig.materia_id];
          return {
            ...asig,
            materia_nombre: mat?.nombre || '',
            materia_modulo: mat?.modulo || '',
          };
        });
        setAsignaturas(lista);
      });
  }, []);

  // Consultar guía guardada al cambiar asignatura
  useEffect(() => {
    if (!asignaturaSeleccionadaId) return;

    fetch(`/api/guias/${asignaturaSeleccionadaId}`, { headers: authHeaders() })
      .then((r) => {
        if (handleAuthError(r)) return Promise.reject('auth');
        return r.json() as Promise<any>;
      })
      .then((data) => {
        setGuiaExistente(data.existe ? data.guia : null);
      })
      .catch((e) => { if (e !== 'auth') setGuiaExistente(null); });

    // Determinar materia y conteo
    const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === asignaturaSeleccionadaId);
    if (asig) {
      const totalMat = ASIGNATURAS_ALCANCE.filter((a) => a.materia_id === asig.materia_id).length;
      setTotalAsignaturasMateria(totalMat);

      // Cargar informe de coordinación de la materia
      fetch(`/api/coordinacion/${asig.materia_id}`, { headers: authHeaders() })
        .then((r) => {
          if (handleAuthError(r)) return Promise.reject('auth');
          return r.json() as Promise<any>;
        })
        .then((data) => {
          if (data.informe) {
            setInformeCoordinacion(data.informe);
            setGuiasRegistradasMateria(data.informe.total_guias_registradas);
          }
        })
        .catch(() => {});
    }
  }, [asignaturaSeleccionadaId]);

  // Manejar cambio de curso
  const handleCambiarCurso = (curso: 1 | 2 | 3) => {
    setCursoSeleccionado(curso);
    const primera = ASIGNATURAS_ALCANCE.find((a) => a.curso === curso);
    if (primera) {
      setAsignaturaSeleccionadaId(primera.id);
    }
  };

  // Cargar texto de ejemplo demo
  const handleCargarDemo = (demoId: string) => {
    const demo = GUIAS_DEMOSTRACION_FICTICIAS.find((d) => d.id === demoId);
    if (!demo) return;

    const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === demo.asignatura_id);
    if (asig) {
      setCursoSeleccionado(asig.curso);
      setAsignaturaSeleccionadaId(asig.id);
    }
    setTextoGuia(demo.texto_completo);
    mostrarToast(`Ejemplo cargado: "${demo.titulo_demo}". Listo para auditar.`, 'aviso');
  };

  // Ejecutar auditoría
  const handleAuditar = async () => {
    if (!textoGuia.trim()) return;

    setEstaAuditando(true);
    setResultadoAuditoria(null);

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          asignatura_id: asignaturaSeleccionadaId,
          texto_guia: textoGuia,
          omitir_ia: !solicitarIA,
        }),
      });

      if (handleAuthError(res)) return;

      const data: any = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al auditar la guía');
      }

      setResultadoAuditoria({
        formal: data.resultado_formal,
        ia: data.resultado_ia,
        coordinacionContexto: data.coordinacion_materia_contexto,
      });

      mostrarToast('Auditoría completada con éxito. Revise el informe generado.', 'exito');
    } catch (err: any) {
      mostrarToast(err.message || 'Error en la conexión con el motor de revisión.', 'error');
    } finally {
      setEstaAuditando(false);
    }
  };

  // Guardar guía en el repositorio
  const handleGuardar = async (confirmOverwrite = false) => {
    if (!textoGuia.trim()) return;

    setEstaGuardando(true);

    try {
      const res = await fetch('/api/guias', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          asignatura_id: asignaturaSeleccionadaId,
          curso_academico: '2025-2026',
          texto_original: textoGuia,
          confirm_overwrite: confirmOverwrite,
        }),
      });

      if (handleAuthError(res)) return;

      const data: any = await res.json();

      if (res.status === 409 && data.conflict) {
        // Mostrar modal de confirmación antes de sobrescribir
        setConfirmModal({
          isOpen: true,
          mensaje: data.mensaje,
          detalles: data.guia_previa,
          pendingAction: () => handleGuardar(true),
        });
        setEstaGuardando(false);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Error al guardar la guía');
      }

      setGuiaExistente(data.guia);
      setConfirmModal({ isOpen: false, mensaje: '' });
      mostrarToast(data.mensaje || 'Guía almacenada y análisis de coordinación actualizado.', 'exito');

      // Actualizar vista de coordinación
      const asig = ASIGNATURAS_ALCANCE.find((a) => a.id === asignaturaSeleccionadaId);
      if (asig) {
        fetch(`/api/coordinacion/${asig.materia_id}`, { headers: authHeaders() })
          .then((r) => {
            if (handleAuthError(r)) return Promise.reject('auth');
            return r.json() as Promise<any>;
          })
          .then((d) => {
            if (d.informe) {
              setInformeCoordinacion(d.informe);
              setGuiasRegistradasMateria(d.informe.total_guias_registradas);
            }
          })
          .catch(() => {});
      }
    } catch (err: any) {
      mostrarToast(err.message || 'Error al persistir la guía.', 'error');
    } finally {
      setEstaGuardando(false);
    }
  };

  // Generar reporte en Markdown limpio para exportar
  const handlePrepararExportacion = () => {
    if (!resultadoAuditoria) return;

    const asig = resultadoAuditoria.formal.asignatura;
    const mat = resultadoAuditoria.formal.materia;
    const ev = resultadoAuditoria.formal.evaluacion_analisis;
    const met = resultadoAuditoria.formal.metodologias_analisis;
    const coord = resultadoAuditoria.coordinacionContexto;
    const ia = resultadoAuditoria.ia;

    const md = `# INFORME DE AUDITORÍA ACADÉMICA - PROGRAMIA
**Grado en Fisioterapia · Universidad de Deusto**
Fecha de emisión: ${new Date().toLocaleDateString()}

## 1. RESUMEN DE LA ASIGNATURA
- **Asignatura:** ${asig.nombre}
- **Curso:** ${asig.curso}º Curso | **Semestre:** ${asig.semestre} | **Créditos:** ${asig.creditos} ECTS (${asig.caracter})
- **Materia:** ${mat.nombre} (${mat.modulo})
- **Docente Responsable:** ${asig.docente_responsable_defecto || 'Profesor asignado'}

## 2. FORMATO INSTITUCIONAL (HOJA SÍNTESIS DEUSTO) [Comprobación Formal Automática]
${resultadoAuditoria.formal.estado_formato
  .map((ef) => `- **${ef.seccion}:** ${ef.estado.toUpperCase()} (${ef.caracteres} caracteres). ${ef.resumen}`)
  .join('\n')}

- **Mención sobre Uso de IA:** ${resultadoAuditoria.formal.ia_mencion_analisis.observacion}

## 3. COMPETENCIAS Y RESULTADOS DE APRENDIZAJE [Comprobación Formal Automática]
- **RAT de Materia Vinculados:** ${mat.rats_materia.join(', ')}
- **RAE de Materia Vinculados:** ${mat.raes_materia.join(', ')}
- **Transversales:** ${resultadoAuditoria.formal.competencias_analisis.transversales.observaciones.join(' ')}
- **Específicas:** ${resultadoAuditoria.formal.competencias_analisis.especificas.observaciones.join(' ')}

## 4. SISTEMA DE EVALUACIÓN INDIVIDUAL [Comprobación Formal Automática]
- **Suma de evaluación:** ${ev.suma_total}% (${ev.suma_correcta_100 ? 'CONFORME (100%)' : 'DESAJUSTE NUMÉRICO'})
- **Detalle de Actividades:**
${ev.items.map((it) => `  * ${it.nombre}: ${it.porcentaje}% [${it.instrumento_sugerido || 'IE2'}]`).join('\n')}
- **Ajuste a Horquillas de la Materia:** ${ev.ajuste_rangos_materia.valido ? 'Conforme con la Memoria Verifica' : ev.ajuste_rangos_materia.alertas.join('; ')}
- **Convocatoria Extraordinaria:** ${ev.especifica_convocatoria_extraordinaria ? 'Especificada' : 'No detallada explícitamente'}

## 5. METODOLOGÍAS DOCENTES [Comprobación Formal Automática]
- **Metodologías previstas en Memoria Verifica:** ${met.permitidas.join(', ')}
- **Metodologías detectadas en la guía:** ${met.detectadas.length > 0 ? met.detectadas.join(', ') : 'Ninguna identificada explícitamente'}
- **Previstas no detectadas en esta guía:** ${met.faltantes_esperadas.length > 0 ? met.faltantes_esperadas.join(', ') : 'Ninguna'}
${met.no_contempladas_en_mv.length > 0 ? `- **Adicionales no listadas en ficha oficial (no necesariamente prohibidas):** ${met.no_contempladas_en_mv.join(', ')}` : ''}

## 6. COORDINACIÓN PROGRESIVA DE LA MATERIA
- **Progreso de guías registradas:** ${coord.guias_almacenadas} de ${coord.total_asignaturas} asignaturas (${coord.es_provisional ? `ANÁLISIS PROVISIONAL — faltan ${coord.guias_pendientes} guías` : 'Catálogo de materia completo'}).
- **Principio de evaluación individual:** Los porcentajes corresponden exclusivamente a esta asignatura; no se suman ni promedian entre asignaturas.

## 7. ANÁLISIS SEMÁNTICO DE IA ${ia && ia.disponible ? `(Modelo: ${ia.modelo_usado})` : '(No ejecutado / En espera)'}
${
  ia && ia.disponible
    ? `> *Nota de transparencia: Las siguientes observaciones son interpretaciones orientativas generadas por IA (${ia.modelo_usado}), no incumplimientos normativos confirmados.*

- **Resumen ejecutivo:** ${ia.resumen_ejecutivo}
- **Alineación Competencias ↔ Contenidos:** ${ia.alineacion_competencias_contenidos.valoracion_general}
${ia.hallazgos_detallados
  .map(
    (h) =>
      `### [${h.tipo.toUpperCase()} · Confianza ${h.confianza}] ${h.seccion}\n- **Motivo:** ${h.motivo_observacion}\n${h.fragmento_evidencia ? `- **Cita:** "${h.fragmento_evidencia}"\n` : ''}- **Recomendación:** ${h.recomendacion_concreta}\n`
  )
  .join('\n')}`
    : '_El análisis semántico por IA no estaba activo o disponible en esta ejecución. Todas las comprobaciones formales y numéricas se han ejecutado localmente._'
}

## 8. OBSERVACIONES Y RECOMENDACIONES PRIORITARIAS [Comprobación Formal Automática]
${resultadoAuditoria.formal.observaciones_generales
  .map(
    (obs) =>
      `### [${obs.nivel.toUpperCase()}] ${obs.titulo}\n- **Sección:** ${obs.seccion}\n- **Explicación:** ${obs.explicacion}\n${obs.propuesta_mejora ? `- **Propuesta:** ${obs.propuesta_mejora}\n` : ''}`
  )
  .join('\n')}

---
*Generado por ProgramIA - Universidad de Deusto. Documento de uso interno docente.*
`;

    setExportModal({
      isOpen: true,
      markdown: md,
      titulo: asig.nombre,
    });
  };

  const asigActual = asignaturas.find((a) => a.id === asignaturaSeleccionadaId);
  const materiaActual = asigActual ? MATERIAS[asigActual.materia_id] || null : null;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center space-x-2 animate-in slide-in-from-bottom duration-200 ${
            toast.tipo === 'exito'
              ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
              : toast.tipo === 'error'
              ? 'bg-rose-900 text-rose-100 border-rose-700'
              : 'bg-slate-900 text-slate-100 border-slate-700'
          }`}
        >
          <span>{toast.mensaje}</span>
        </div>
      )}

      {/* Cabecera */}
      <Header
        usuario={usuario}
        onLogout={() => {
          localStorage.removeItem('programia_usuario');
          localStorage.removeItem('programia_token');
          setUsuario(null);
          setToken(null);
        }}
        onOpenLogin={() => setLoginModalOpen(true)}
        iaConfigurada={iaConfigurada}
        iaModelo={iaModelo}
      />

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Selector de Asignatura (con asignación automática de Materia) */}
        <SubjectSelector
          cursoSeleccionado={cursoSeleccionado}
          onCambiarCurso={handleCambiarCurso}
          asignaturas={asignaturas}
          asignaturaSeleccionadaId={asignaturaSeleccionadaId}
          onCambiarAsignatura={(id) => setAsignaturaSeleccionadaId(id)}
          materiaActual={materiaActual}
          guiaExistente={guiaExistente}
          guiasGuardadasMateriaCount={guiasRegistradasMateria}
          totalAsignaturasMateriaCount={totalAsignaturasMateria}
          onCargarGuiaGuardada={() => {
            if (guiaExistente?.texto_original) {
              setTextoGuia(guiaExistente.texto_original);
              mostrarToast('Texto de la guía guardada cargado en el editor.', 'exito');
            }
          }}
        />

        {/* Alternar entre vista de Asignatura y vista de Coordinación de Materia */}
        <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-2">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setVistaActual('auditoria')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                vistaActual === 'auditoria'
                  ? 'bg-deusto-800 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              Revisión de Asignatura
            </button>
            <button
              type="button"
              onClick={() => setVistaActual('coordinacion')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                vistaActual === 'coordinacion'
                  ? 'bg-deusto-800 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <span>Coordinación de la Materia</span>
              <span className="bg-blue-100 text-blue-900 px-1.5 py-0.2 rounded text-[10px]">
                {guiasRegistradasMateria}/{totalAsignaturasMateria}
              </span>
            </button>
          </div>
        </div>

        {/* VISTA 1: AUDITORÍA DE ASIGNATURA */}
        {vistaActual === 'auditoria' && (
          <>
            {/* Editor de Texto de la Guía */}
            <GuideEditor
              textoGuia={textoGuia}
              onCambiarTexto={(t) => setTextoGuia(t)}
              onAuditar={handleAuditar}
              onGuardar={() => handleGuardar(false)}
              onLimpiar={() => setTextoGuia('')}
              onCargarDemo={handleCargarDemo}
              estaAuditando={estaAuditando}
              estaGuardando={estaGuardando}
              solicitarIA={solicitarIA}
              onToggleIA={(s) => setSolicitarIA(s)}
              iaDisponible={iaConfigurada}
            />

            {/* Informe de Auditoría */}
            {resultadoAuditoria && (
              <AuditReport
                resultadoFormal={resultadoAuditoria.formal}
                resultadoIA={resultadoAuditoria.ia}
                coordinacionContexto={resultadoAuditoria.coordinacionContexto}
                onVerCoordinacionMateria={() => setVistaActual('coordinacion')}
                onExportarInforme={handlePrepararExportacion}
              />
            )}
          </>
        )}

        {/* VISTA 2: COORDINACIÓN DE MATERIA */}
        {vistaActual === 'coordinacion' && informeCoordinacion && (
          <CoordinationView
            informe={informeCoordinacion}
            onVolver={() => setVistaActual('auditoria')}
          />
        )}
      </main>

      {/* Pie de página */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 no-print">
        <p>ProgramIA · Universidad de Deusto · Facultad de Ciencias de la Salud · Grado en Fisioterapia</p>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Herramienta de apoyo docente y coordinación curricular basada en la Memoria Verifica 2025.
        </p>
      </footer>

      {/* Modales */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, mensaje: '' })}
        onConfirm={() => {
          if (confirmModal.pendingAction) confirmModal.pendingAction();
        }}
        mensaje={confirmModal.mensaje}
        detalles={confirmModal.detalles}
      />

      <ExportModal
        isOpen={exportModal.isOpen}
        onClose={() => setExportModal({ isOpen: false, markdown: '', titulo: '' })}
        tituloAsignatura={exportModal.titulo}
        contenidoMarkdown={exportModal.markdown}
      />

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(u, t) => {
          setUsuario(u);
          setToken(t);
          localStorage.setItem('programia_usuario', JSON.stringify(u));
          localStorage.setItem('programia_token', t);
          mostrarToast(`Bienvenido/a, ${u.nombre}. Sesión activa.`);
        }}
      />
    </div>
  );
};

export default App;
