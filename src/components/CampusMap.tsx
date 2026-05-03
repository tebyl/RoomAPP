import React, { useState } from 'react';
import { Sala, Facultad, Asignacion } from '../types';
import { initialFacultades } from '../data/mockData';
import { MapPin, Search, Layers, X, Clock, Users, Wifi, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from './ui/Badge';

interface MapProps {
  salas: Sala[];
  facultades: Facultad[];
  asignaciones: Asignacion[];
  onSelectSala: (sala: Sala) => void;
  density: 'compact' | 'spacious';
}

const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const horas = ['08:30', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];

const EDIFICIO_EMOJIS: Record<string, string> = {
  'Edificio Central': '🏛️',
  'Torre de Innovación': '🏗️',
  'Campus Sur': '🌿',
  'Pabellón A': '🏫',
  'Edificio de Laboratorios': '🔬',
};

export const CampusMap: React.FC<MapProps> = ({
  salas,
  facultades,
  asignaciones,
  onSelectSala,
  density,
}) => {
  const [selectedDia, setSelectedDia] = useState<string>('Lunes');
  const [selectedHora, setSelectedHora] = useState<string>('10:00');
  const [selectedEdificio, setSelectedEdificio] = useState<string>('Todos');
  const [selectedFacultad, setSelectedFacultad] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [drawerSala, setDrawerSala] = useState<Sala | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'building'>('grid');

  const edificios = ['Todos', ...Array.from(new Set(salas.map((s) => s.edificio)))];

  const filteredSalas = salas.filter((s) => {
    const matchesSearch =
      s.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.edificio.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesEdificio = selectedEdificio === 'Todos' || s.edificio === selectedEdificio;
    const matchesFacultad = selectedFacultad === 'Todas' || s.facultadId === selectedFacultad;
    return matchesSearch && matchesEdificio && matchesFacultad;
  });

  const getRoomStatus = (salaId: string) => {
    const matchingAsig = asignaciones.find((a) => {
      if (a.salaId !== salaId || a.diaSemana !== selectedDia || !a.aprobada) return false;
      const s = parseInt(a.horaInicio.replace(':', ''));
      const e = parseInt(a.horaFin.replace(':', ''));
      const t = parseInt(selectedHora.replace(':', ''));
      return t >= s && t < e;
    });
    return matchingAsig
      ? { occupied: true, asig: matchingAsig }
      : { occupied: false, asig: null };
  };

  const getDrawerHistory = (salaId: string) => {
    return asignaciones.filter((a) => a.salaId === salaId && a.aprobada);
  };

  // Stats for header
  const totalShown = filteredSalas.length;
  const freeCount = filteredSalas.filter((s) => !getRoomStatus(s.id).occupied).length;
  const occupiedCount = totalShown - freeCount;

  // Group by building for building view
  const byBuilding = edificios.filter(e => e !== 'Todos').map((ed) => ({
    name: ed,
    salas: filteredSalas.filter((s) => s.edificio === ed),
  })).filter((g) => g.salas.length > 0);

  return (
    <div className={`space-y-5 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Plano del Campus</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Estado en tiempo real · {selectedDia} · {selectedHora} hrs</p>
        </div>
        {/* Stats chips */}
        <div className="flex items-center gap-2">
          <Badge variant="success" dot>{freeCount} libres</Badge>
          <Badge variant="danger" dot>{occupiedCount} ocupadas</Badge>
          <Badge variant="neutral">{totalShown} total</Badge>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap gap-3 items-end">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar sala..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
            />
          </div>

          {/* Day */}
          <div className="space-y-1 min-w-[120px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase block">Día</label>
            <select
              value={selectedDia}
              onChange={(e) => setSelectedDia(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
            >
              {diasSemana.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Hour */}
          <div className="space-y-1 min-w-[110px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase block">Hora</label>
            <select
              value={selectedHora}
              onChange={(e) => setSelectedHora(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
            >
              {horas.map((h) => <option key={h} value={h}>{h} hrs</option>)}
            </select>
          </div>

          {/* Edificio */}
          <div className="space-y-1 min-w-[160px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase block flex items-center gap-1"><Layers className="w-3 h-3" />Edificio</label>
            <select
              value={selectedEdificio}
              onChange={(e) => setSelectedEdificio(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
            >
              {edificios.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>

          {/* Facultad */}
          <div className="space-y-1 min-w-[180px]">
            <label className="text-[10px] font-bold text-slate-400 uppercase block">Facultad</label>
            <select
              value={selectedFacultad}
              onChange={(e) => setSelectedFacultad(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
            >
              <option value="Todas">Todas las facultades</option>
              {initialFacultades.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
            </select>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-xl p-1 ml-auto">
            {(['grid', 'building'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition ${viewMode === v ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-slate-500'}`}
              >
                {v === 'grid' ? '⊞ Cuadrícula' : '🏛 Edificios'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs font-semibold">
        <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-emerald-500" />Libre</div>
        <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-rose-500" />Ocupada</div>
        <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-amber-400" />Pendiente aprobación</div>
        <div className="flex items-center gap-2 text-slate-400">Haz clic en cualquier sala para ver detalle</div>
      </div>

      {/* Map Content */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        {filteredSalas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <MapPin className="w-14 h-14 text-slate-200 dark:text-slate-700 mb-3" />
            <p className="text-slate-500 font-semibold text-sm">Sin resultados para los filtros aplicados</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {filteredSalas.map((sala) => {
              const status = getRoomStatus(sala.id);
              const fac = facultades.find((f) => f.id === sala.facultadId);
              const pendingHere = asignaciones.some((a) => a.salaId === sala.id && !a.aprobada);

              return (
                <button
                  key={sala.id}
                  onClick={() => setDrawerSala(sala)}
                  className={`group relative text-left p-3.5 rounded-2xl border-2 transition-all duration-200 hover:scale-105 hover:shadow-lg focus:outline-none ${
                    status.occupied
                      ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900'
                      : pendingHere
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'
                      : 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900'
                  }`}
                >
                  {/* Status dot */}
                  <div className={`absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full ${
                    status.occupied ? 'bg-rose-500' : pendingHere ? 'bg-amber-400' : 'bg-emerald-500'
                  }`} />

                  {/* Faculty color bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl ${fac?.color || 'bg-slate-300'}`} />

                  <div className="pt-1 space-y-1.5">
                    <p className="text-xs font-extrabold text-slate-800 dark:text-white leading-tight pr-3">{sala.nombre}</p>
                    <p className="text-[10px] text-slate-400 font-medium leading-tight">P{sala.piso}</p>
                    <p className="text-[10px] text-slate-500 font-semibold">👥 {sala.capacidad}</p>
                  </div>

                  {status.occupied && (
                    <div className="mt-2 pt-2 border-t border-rose-100 dark:border-rose-900/40">
                      <p className="text-[9px] text-rose-700 dark:text-rose-400 font-bold truncate leading-tight">
                        {status.asig?.nombreCurso}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-5 space-y-6">
            {byBuilding.map((group) => (
              <div key={group.name}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{EDIFICIO_EMOJIS[group.name] || '🏢'}</span>
                  <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-200">{group.name}</h3>
                  <span className="text-[10px] text-slate-400 font-semibold">{group.salas.length} salas</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2">
                  {group.salas.map((sala) => {
                    const status = getRoomStatus(sala.id);
                    const fac = facultades.find((f) => f.id === sala.facultadId);
                    return (
                      <button
                        key={sala.id}
                        onClick={() => setDrawerSala(sala)}
                        className={`relative text-left p-3 rounded-xl border transition-all hover:scale-105 focus:outline-none ${
                          status.occupied
                            ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200'
                            : 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200'
                        }`}
                      >
                        <div className={`absolute top-0 left-0 right-0 h-0.5 rounded-t-xl ${fac?.color || 'bg-slate-300'}`} />
                        <p className="text-[11px] font-bold text-slate-800 dark:text-white">{sala.nombre}</p>
                        <p className="text-[10px] text-slate-400">Cap: {sala.capacidad}</p>
                        <div className={`mt-1.5 w-2 h-2 rounded-full ${status.occupied ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Drawer */}
      {drawerSala && (
        <div className="fixed inset-0 z-50 flex" onClick={() => setDrawerSala(null)}>
          <div className="flex-1 bg-slate-900/30 backdrop-blur-sm" />
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 h-full overflow-y-auto border-l border-slate-200 dark:border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer header */}
            <div className={`p-6 text-white relative ${facultades.find((f) => f.id === drawerSala.facultadId)?.color || 'bg-indigo-500'}`}>
              <button
                onClick={() => setDrawerSala(null)}
                className="absolute top-4 right-4 p-1.5 bg-white/20 hover:bg-white/30 rounded-xl transition"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">{drawerSala.id}</div>
              <h3 className="text-2xl font-extrabold">{drawerSala.nombre}</h3>
              <p className="text-sm opacity-80 mt-1">{drawerSala.edificio} · Piso {drawerSala.piso}</p>
            </div>

            <div className="p-6 space-y-5">
              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Capacidad', value: `${drawerSala.capacidad} pers.`, icon: Users },
                  { label: 'Tipo', value: drawerSala.tipo, icon: Layers },
                  { label: 'Accesibilidad', value: drawerSala.accesible ? 'Accesible' : 'Requiere ascensor', icon: drawerSala.accesible ? CheckCircle : XCircle },
                  { label: 'Estado hoy', value: getRoomStatus(drawerSala.id).occupied ? 'Ocupada' : 'Libre', icon: Clock },
                ].map((item, i) => (
                  <div key={i} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 space-y-1">
                    <item.icon className="w-4 h-4 text-slate-400" />
                    <p className="text-[10px] font-semibold text-slate-400 uppercase">{item.label}</p>
                    <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Equipment */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1"><Wifi className="w-3 h-3" /> Equipamiento</p>
                <div className="flex flex-wrap gap-1.5">
                  {drawerSala.equipamiento.map((eq, i) => (
                    <span key={i} className="text-[11px] font-semibold px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 rounded-lg border border-indigo-100 dark:border-indigo-900">
                      {eq}
                    </span>
                  ))}
                </div>
              </div>

              {/* Horario this room today */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Horario del día ({selectedDia})</p>
                <div className="space-y-2">
                  {horas.map((h) => {
                    const asig = asignaciones.find((a) => {
                      if (a.salaId !== drawerSala.id || a.diaSemana !== selectedDia) return false;
                      const s = parseInt(a.horaInicio.replace(':', ''));
                      const e = parseInt(a.horaFin.replace(':', ''));
                      const t = parseInt(h.replace(':', ''));
                      return t >= s && t < e;
                    });
                    return (
                      <div key={h} className={`flex items-center gap-3 p-2.5 rounded-xl ${asig ? 'bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900' : 'bg-slate-50 dark:bg-slate-800'}`}>
                        <span className="text-[11px] font-bold text-slate-400 w-12 shrink-0">{h}</span>
                        {asig ? (
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">{asig.nombreCurso}</p>
                            <p className="text-[10px] text-slate-400 truncate">{asig.profesor}</p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-300 dark:text-slate-600 italic">Disponible</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* History count */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[11px] text-slate-500">
                  Esta sala tiene <strong>{getDrawerHistory(drawerSala.id).length}</strong> asignaciones aprobadas en total.
                </p>
                <button
                  onClick={() => { onSelectSala(drawerSala); setDrawerSala(null); }}
                  className="mt-3 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
                >
                  Ver en Listado de Salas →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
