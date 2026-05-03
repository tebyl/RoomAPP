import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Sala, Facultad, Asignacion } from '../../types';
import { Search, MapPin, Building2, Calendar, ArrowRight, Command } from 'lucide-react';

interface GlobalSearchProps {
  salas: Sala[];
  facultades: Facultad[];
  asignaciones: Asignacion[];
  onSelectSala: (sala: Sala) => void;
  onSelectFacultad: (facultad: Facultad) => void;
  onSelectView: (view: string) => void;
}

interface SearchResult {
  id: string;
  type: 'sala' | 'facultad' | 'curso' | 'vista';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  action: () => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({
  salas,
  facultades,
  asignaciones,
  onSelectSala,
  onSelectFacultad,
  onSelectView,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
    }
  }, [isOpen]);

  const quickViews = [
    { id: 'dashboard', label: 'Dashboard', icon: <span className="text-base">📊</span> },
    { id: 'salas', label: 'Listado de Salas', icon: <span className="text-base">🏫</span> },
    { id: 'mapa', label: 'Mapa del Campus', icon: <span className="text-base">🗺️</span> },
    { id: 'calendario', label: 'Calendario', icon: <span className="text-base">📅</span> },
    { id: 'solicitudes', label: 'Nueva Asignación', icon: <span className="text-base">➕</span> },
    { id: 'conflictos', label: 'Conflictos', icon: <span className="text-base">⚠️</span> },
    { id: 'facultades', label: 'Facultades', icon: <span className="text-base">🏛️</span> },
    { id: 'reportes', label: 'Reportes', icon: <span className="text-base">📈</span> },
  ];

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const found: SearchResult[] = [];

    // Search rooms
    salas.filter((s) =>
      s.nombre.toLowerCase().includes(q) ||
      s.edificio.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q)
    ).slice(0, 5).forEach((s) => {
      const fac = facultades.find((f) => f.id === s.facultadId);
      found.push({
        id: `sala-${s.id}`,
        type: 'sala',
        title: `${s.nombre} — ${s.edificio}`,
        subtitle: `Piso ${s.piso} · Cap: ${s.capacidad} · ${s.tipo} ${fac ? `· ${fac.nombre}` : ''}`,
        icon: <MapPin className="w-4 h-4" />,
        color: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600',
        action: () => { onSelectSala(s); setIsOpen(false); },
      });
    });

    // Search faculties
    facultades.filter((f) =>
      f.nombre.toLowerCase().includes(q) ||
      f.id.toLowerCase().includes(q) ||
      f.departamentos.some((d) => d.toLowerCase().includes(q))
    ).slice(0, 3).forEach((f) => {
      found.push({
        id: `fac-${f.id}`,
        type: 'facultad',
        title: f.nombre,
        subtitle: `${f.departamentos.length} departamentos · ${f.id}`,
        icon: <Building2 className="w-4 h-4" />,
        color: 'bg-violet-50 dark:bg-violet-950/30 text-violet-600',
        action: () => { onSelectFacultad(f); setIsOpen(false); },
      });
    });

    // Search courses
    asignaciones.filter((a) =>
      a.nombreCurso.toLowerCase().includes(q) ||
      a.profesor.toLowerCase().includes(q)
    ).slice(0, 5).forEach((a) => {
      const sala = salas.find((s) => s.id === a.salaId);
      found.push({
        id: `asig-${a.id}`,
        type: 'curso',
        title: a.nombreCurso,
        subtitle: `${a.profesor} · ${sala?.nombre || 'S/N'} · ${a.diaSemana} ${a.horaInicio}–${a.horaFin} · ${a.aprobada ? '✓ Aprobado' : '⏳ Pendiente'}`,
        icon: <Calendar className="w-4 h-4" />,
        color: a.aprobada ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-600',
        action: () => { onSelectView('calendario'); setIsOpen(false); },
      });
    });

    // Search views
    quickViews.filter((v) => v.label.toLowerCase().includes(q)).forEach((v) => {
      found.push({
        id: `view-${v.id}`,
        type: 'vista',
        title: v.label,
        subtitle: 'Ir a esta vista',
        icon: typeof v.icon === 'string' ? <span>{v.icon}</span> : v.icon,
        color: 'bg-slate-50 dark:bg-slate-800 text-slate-600',
        action: () => { onSelectView(v.id); setIsOpen(false); },
      });
    });

    return found;
  }, [query, salas, facultades, asignaciones, onSelectSala, onSelectFacultad, onSelectView]);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-700 transition cursor-pointer"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Buscar...</span>
        <kbd className="hidden sm:flex items-center gap-0.5 ml-1 px-1.5 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-[10px] font-mono">
          <Command className="w-2.5 h-2.5" /> K
        </kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]" onClick={() => setIsOpen(false)}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" />
      <div
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Buscar salas, facultades, cursos o vistas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm font-semibold text-slate-800 dark:text-white placeholder:text-slate-400 outline-none"
          />
          <kbd
            onClick={() => setIsOpen(false)}
            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-mono text-slate-500 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[350px] overflow-y-auto">
          {query.trim() ? (
            results.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-slate-400 text-sm font-semibold">Sin resultados para "{query}"</p>
                <p className="text-slate-300 dark:text-slate-600 text-xs mt-1">Intenta con otro término de búsqueda</p>
              </div>
            ) : (
              <div className="py-2">
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={r.action}
                    className="w-full flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition text-left"
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${r.color}`}>
                      {r.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{r.title}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{r.subtitle}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                  </button>
                ))}
              </div>
            )
          ) : (
            <div className="py-4 px-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Accesos rápidos</p>
              <div className="grid grid-cols-2 gap-1">
                {quickViews.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => { onSelectView(v.id); setIsOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition text-left"
                  >
                    <span>{v.icon}</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{v.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-5 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-[10px] text-slate-400">
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[9px]">↵</kbd> seleccionar</span>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[9px]">ESC</kbd> cerrar</span>
        </div>
      </div>
    </div>
  );
};
