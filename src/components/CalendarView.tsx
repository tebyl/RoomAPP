import React, { useState } from 'react';
import { Sala, Asignacion, Facultad } from '../types';
import { CalendarDays, FilePlus, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { Badge } from './ui/Badge';

interface CalendarViewProps {
  salas: Sala[];
  asignaciones: Asignacion[];
  facultades: Facultad[];
  onChangeView: (view: any) => void;
  density: 'compact' | 'spacious';
}

const horas = ['08:30', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const FAC_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  'FAC-ENG': { bg: 'bg-emerald-100 dark:bg-emerald-950/40', border: 'border-l-emerald-500', text: 'text-emerald-800 dark:text-emerald-300' },
  'FAC-MED': { bg: 'bg-rose-100 dark:bg-rose-950/40', border: 'border-l-rose-500', text: 'text-rose-800 dark:text-rose-300' },
  'FAC-ART': { bg: 'bg-amber-100 dark:bg-amber-950/40', border: 'border-l-amber-500', text: 'text-amber-800 dark:text-amber-300' },
  'FAC-LAW': { bg: 'bg-indigo-100 dark:bg-indigo-950/40', border: 'border-l-indigo-500', text: 'text-indigo-800 dark:text-indigo-300' },
  'FAC-BUS': { bg: 'bg-blue-100 dark:bg-blue-950/40', border: 'border-l-blue-500', text: 'text-blue-800 dark:text-blue-300' },
  'FAC-ARC': { bg: 'bg-teal-100 dark:bg-teal-950/40', border: 'border-l-teal-500', text: 'text-teal-800 dark:text-teal-300' },
  'FAC-EDU': { bg: 'bg-cyan-100 dark:bg-cyan-950/40', border: 'border-l-cyan-500', text: 'text-cyan-800 dark:text-cyan-300' },
  'FAC-SCI': { bg: 'bg-lime-100 dark:bg-lime-950/40', border: 'border-l-lime-500', text: 'text-lime-800 dark:text-lime-300' },
  'FAC-COM': { bg: 'bg-fuchsia-100 dark:bg-fuchsia-950/40', border: 'border-l-fuchsia-500', text: 'text-fuchsia-800 dark:text-fuchsia-300' },
  'FAC-PSY': { bg: 'bg-purple-100 dark:bg-purple-950/40', border: 'border-l-purple-500', text: 'text-purple-800 dark:text-purple-300' },
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  salas,
  asignaciones,
  facultades,
  onChangeView,
  density,
}) => {
  const [selectedSalaId, setSelectedSalaId] = useState<string>(salas[0]?.id || '');
  const [searchSala, setSearchSala] = useState('');
  const [hoveredAsig, setHoveredAsig] = useState<string | null>(null);

  const activeSala = salas.find((s) => s.id === selectedSalaId);
  const activeFac = activeSala ? facultades.find((f) => f.id === activeSala.facultadId) : null;

  const filteredSalas = salas.filter(
    (s) =>
      s.nombre.toLowerCase().includes(searchSala.toLowerCase()) ||
      s.edificio.toLowerCase().includes(searchSala.toLowerCase())
  );

  const getAsigForCell = (dia: string, hora: string) => {
    return asignaciones.find((a) => {
      if (a.salaId !== selectedSalaId || a.diaSemana !== dia) return false;
      const s = parseInt(a.horaInicio.replace(':', ''));
      const e = parseInt(a.horaFin.replace(':', ''));
      const t = parseInt(hora.replace(':', ''));
      return t >= s && t < e;
    }) || null;
  };

  // Weekly summary
  const weeklyStats = dias.map((d) => ({
    dia: d,
    count: asignaciones.filter((a) => a.salaId === selectedSalaId && a.diaSemana === d && a.aprobada).length,
  }));

  const totalApproved = asignaciones.filter((a) => a.salaId === selectedSalaId && a.aprobada).length;
  const totalPending = asignaciones.filter((a) => a.salaId === selectedSalaId && !a.aprobada).length;

  return (
    <div className={`space-y-5 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Calendario Semanal</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Vista completa del horario por sala · código de colores por facultad</p>
        </div>
        <button
          onClick={() => onChangeView('solicitudes')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
        >
          <FilePlus className="w-4 h-4" />
          Nueva Asignación
        </button>
      </div>

      <div className="flex flex-col xl:flex-row gap-5">
        {/* Sidebar: room selector */}
        <div className="w-full xl:w-72 shrink-0 space-y-3">
          {/* Search */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 shadow-sm">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">Seleccionar Sala</label>
            <input
              type="text"
              value={searchSala}
              onChange={(e) => setSearchSala(e.target.value)}
              placeholder="Filtrar salas..."
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none mb-3"
            />
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {filteredSalas.map((room) => {
                const fac = facultades.find((f) => f.id === room.facultadId);
                const isActive = room.id === selectedSalaId;
                return (
                  <button
                    key={room.id}
                    onClick={() => setSelectedSalaId(room.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center gap-2.5 ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className={`w-2 h-5 rounded-full shrink-0 ${fac?.color || 'bg-slate-300'}`} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold truncate">{room.nombre}</p>
                      <p className={`text-[10px] truncate ${isActive ? 'text-indigo-200' : 'text-slate-400'}`}>{room.edificio} · {room.capacidad} pers.</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Room profile card */}
          {activeSala && (
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
              <div className={`p-4 text-white ${activeFac?.color || 'bg-indigo-500'}`}>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-70">{activeSala.id}</p>
                <h4 className="text-lg font-extrabold mt-0.5">{activeSala.nombre}</h4>
                <p className="text-sm opacity-80">{activeSala.edificio} · P{activeSala.piso}</p>
              </div>
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-2.5">
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Capacidad</p>
                    <p className="text-slate-800 dark:text-white font-extrabold text-base">{activeSala.capacidad}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-2.5">
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Tipo</p>
                    <p className="text-slate-800 dark:text-white font-extrabold text-sm">{activeSala.tipo}</p>
                  </div>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Aprobadas:</span>
                  <Badge variant="success" size="xs">{totalApproved} cursos</Badge>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Pendientes:</span>
                  <Badge variant="warning" size="xs">{totalPending} cursos</Badge>
                </div>
                {/* Weekly mini-heatmap */}
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Intensidad semanal</p>
                  <div className="flex gap-1">
                    {weeklyStats.map((ws) => (
                      <div key={ws.dia} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className={`w-full rounded-md ${ws.count === 0 ? 'bg-slate-100 dark:bg-slate-700' : ws.count === 1 ? 'bg-indigo-200 dark:bg-indigo-900' : 'bg-indigo-500'}`}
                          style={{ height: `${Math.max(12, ws.count * 12)}px` }}
                          title={`${ws.dia}: ${ws.count}`}
                        />
                        <span className="text-[8px] font-bold text-slate-400">{ws.dia.substring(0, 2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Calendar Grid */}
        <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-500" />
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                {activeSala?.nombre || 'Selecciona una sala'}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"><ChevronLeft className="w-4 h-4 text-slate-400" /></button>
              <span className="font-bold text-slate-600 dark:text-slate-300">Sem. Actual</span>
              <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"><ChevronRight className="w-4 h-4 text-slate-400" /></button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="grid min-w-[640px]" style={{ gridTemplateColumns: '80px repeat(6, 1fr)' }}>
              {/* Column headers */}
              <div className="bg-slate-50 dark:bg-slate-900 p-3 border-b border-slate-100 dark:border-slate-700 sticky left-0 z-10" />
              {dias.map((d) => (
                <div key={d} className="bg-slate-50 dark:bg-slate-900 p-3 border-b border-l border-slate-100 dark:border-slate-700 text-center">
                  <p className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200">{d}</p>
                  <div className={`w-1.5 h-1.5 rounded-full mx-auto mt-1 ${weeklyStats.find(ws => ws.dia === d)?.count ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                </div>
              ))}

              {/* Rows */}
              {horas.map((h, hi) => (
                <React.Fragment key={h}>
                  {/* Hour label */}
                  <div className="bg-slate-50/80 dark:bg-slate-900/80 p-3 border-t border-slate-100 dark:border-slate-700 sticky left-0 z-10 flex items-center">
                    <span className="text-[11px] font-bold text-slate-400">{h}</span>
                  </div>

                  {dias.map((d) => {
                    const asig = getAsigForCell(d, h);
                    const colors = asig ? FAC_COLORS[asig.facultadId] || { bg: 'bg-indigo-50 dark:bg-indigo-950/20', border: 'border-l-indigo-500', text: 'text-indigo-700 dark:text-indigo-300' } : null;
                    const isHovered = asig && hoveredAsig === asig.id;

                    return (
                      <div
                        key={d}
                        onMouseEnter={() => asig && setHoveredAsig(asig.id)}
                        onMouseLeave={() => setHoveredAsig(null)}
                        className={`border-t border-l border-slate-100 dark:border-slate-700 min-h-[72px] p-2 transition-all duration-150 ${
                          asig
                            ? `${colors?.bg} border-l-4 ${colors?.border} cursor-pointer ${isHovered ? 'brightness-95' : ''}`
                            : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {asig ? (
                          <div className="h-full flex flex-col justify-between">
                            <div>
                              <p className={`text-[11px] font-extrabold leading-tight ${colors?.text}`}>{asig.nombreCurso}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5 truncate">{asig.profesor}</p>
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-[9px] font-bold text-slate-400">{asig.horaInicio}–{asig.horaFin}</span>
                              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${asig.aprobada ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'}`}>
                                {asig.aprobada ? '✓' : '⏳'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          hi === 0 && (
                            <div className="flex items-center justify-center h-full opacity-0 group-hover:opacity-100">
                              <Info className="w-3.5 h-3.5 text-slate-300" />
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex flex-wrap gap-3">
            {facultades.slice(0, 5).map((fac) => {
              const c = FAC_COLORS[fac.id];
              if (!c) return null;
              return (
                <div key={fac.id} className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                  <span className={`w-2.5 h-2.5 rounded-sm border-l-2 ${c.border} ${c.bg}`} />
                  {fac.nombre.substring(0, 20)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
