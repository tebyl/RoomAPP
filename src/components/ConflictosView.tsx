import React, { useState } from 'react';
import { Asignacion } from '../types';
import { AlertCircle, Trash2, CheckCircle2, ShieldAlert, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from './ui/Badge';

interface ConflictoItem {
  id: string;
  msg: string;
  type: string;
  a1: Asignacion;
  a2: Asignacion;
}

interface ConflictosViewProps {
  conflicts: ConflictoItem[];
  onDeleteAsignacion: (id: string) => void;
  density: 'compact' | 'spacious';
}

export const ConflictosView: React.FC<ConflictosViewProps> = ({
  conflicts,
  onDeleteAsignacion,
  density,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const superposiciones = conflicts.filter((c) => c.type === 'superposicion');
  const capacidades = conflicts.filter((c) => c.type === 'capacidad');

  return (
    <div className={`space-y-6 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Resolución de Conflictos</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Detectados y clasificados automáticamente por el sistema en tiempo real.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={conflicts.length > 0 ? 'danger' : 'success'} dot>
            {conflicts.length > 0 ? `${conflicts.length} conflictos activos` : 'Sin conflictos'}
          </Badge>
        </div>
      </div>

      {conflicts.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-16 shadow-sm text-center">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-800 dark:text-white">¡Todo en orden!</h3>
          <p className="text-slate-400 text-sm mt-2 max-w-xs mx-auto">No hay conflictos de asignación detectados. El sistema verificó {`superposiciones`} horarias y capacidad automáticamente.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 border border-rose-100 dark:border-rose-900/40 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-50 dark:bg-rose-950/30 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-800 dark:text-white">{superposiciones.length}</p>
                <p className="text-[11px] text-slate-500 font-semibold">Superposiciones Horarias</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 border border-amber-100 dark:border-amber-900/40 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/30 rounded-xl flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-800 dark:text-white">{capacidades.length}</p>
                <p className="text-[11px] text-slate-500 font-semibold">Problemas de Capacidad</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/30 rounded-xl flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-indigo-500" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-800 dark:text-white">{conflicts.length}</p>
                <p className="text-[11px] text-slate-500 font-semibold">Total por Resolver</p>
              </div>
            </div>
          </div>

          {/* Superposición conflicts */}
          {superposiciones.length > 0 && (
            <div>
              <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Superposiciones Horarias
              </h3>
              <div className="space-y-3">
                {superposiciones.map((conf) => {
                  const isExpanded = expandedId === conf.id;
                  return (
                    <div
                      key={conf.id}
                      className="bg-white dark:bg-slate-800 border-l-4 border-l-rose-500 border border-rose-100 dark:border-rose-900/40 rounded-2xl shadow-sm overflow-hidden"
                    >
                      <div
                        className="p-4 cursor-pointer flex items-center justify-between gap-3"
                        onClick={() => setExpandedId(isExpanded ? null : conf.id)}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-xl shrink-0">
                            <AlertCircle className="w-4 h-4 text-rose-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-rose-700 dark:text-rose-400 uppercase tracking-wider">Superposición Horaria</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5 leading-tight truncate">{conf.msg}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="danger" size="xs">Crítico</Badge>
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-4 border-t border-rose-50 dark:border-rose-900/30 space-y-4 animate-fade-slide-up">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                            {[conf.a1, conf.a2].filter((a, i, arr) => arr.findIndex(x => x.id === a.id) === i).map((asig, j) => (
                              <div key={asig.id} className="bg-rose-50 dark:bg-rose-950/20 rounded-xl p-3 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <Badge variant="danger" size="xs">Curso {j + 1}</Badge>
                                  <button
                                    onClick={() => onDeleteAsignacion(asig.id)}
                                    className="flex items-center gap-1 text-[10px] font-bold text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-200 bg-white dark:bg-slate-800 px-2 py-1 rounded-lg border border-rose-200 dark:border-rose-800 transition"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Eliminar
                                  </button>
                                </div>
                                <p className="text-xs font-extrabold text-slate-800 dark:text-white">{asig.nombreCurso}</p>
                                <div className="text-[10px] text-slate-500 space-y-0.5">
                                  <p>👤 {asig.profesor}</p>
                                  <p>📅 {asig.diaSemana} · {asig.horaInicio} – {asig.horaFin}</p>
                                  <p>👥 {asig.estudiantes} alumnos</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3 text-xs text-amber-800 dark:text-amber-300">
                            <strong>💡 Sugerencia:</strong> Elimina uno de los cursos y usa el módulo "Nueva Asignación" para reubicarlos en otra sala disponible en el mismo horario.
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Capacity conflicts */}
          {capacidades.length > 0 && (
            <div>
              <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Problemas de Capacidad
              </h3>
              <div className="space-y-3">
                {capacidades.map((conf) => {
                  const isExpanded = expandedId === conf.id;
                  return (
                    <div
                      key={conf.id}
                      className="bg-white dark:bg-slate-800 border-l-4 border-l-amber-400 border border-amber-100 dark:border-amber-900/40 rounded-2xl shadow-sm overflow-hidden"
                    >
                      <div
                        className="p-4 cursor-pointer flex items-center justify-between gap-3"
                        onClick={() => setExpandedId(isExpanded ? null : conf.id)}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="p-2 bg-amber-50 dark:bg-amber-950/30 rounded-xl shrink-0">
                            <ShieldAlert className="w-4 h-4 text-amber-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Capacidad Insuficiente</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5 leading-tight">{conf.msg}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="warning" size="xs">Revisar</Badge>
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="px-4 pb-4 border-t border-amber-50 dark:border-amber-900/30 mt-0 animate-fade-slide-up">
                          <div className="mt-4 flex items-center justify-between">
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              <strong>{conf.a1.nombreCurso}</strong> tiene {conf.a1.estudiantes} alumnos inscritos.
                            </p>
                            <button
                              onClick={() => onDeleteAsignacion(conf.a1.id)}
                              className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Quitar asignación
                            </button>
                          </div>
                          <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-2.5">
                            💡 Reasigna este curso a una sala de mayor capacidad usando el formulario de asignación.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
