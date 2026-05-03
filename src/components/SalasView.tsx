import React, { useState } from 'react';
import { Sala, Facultad } from '../types';
import { initialFacultades, equipamientoOpciones } from '../data/mockData';
import { Search, Plus, Edit, Trash2, CheckCircle2, ShieldAlert, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { Badge } from './ui/Badge';

interface SalasViewProps {
  salas: Sala[];
  facultades: Facultad[];
  onAddSala: (sala: Sala) => void;
  onUpdateSala: (sala: Sala) => void;
  onDeleteSala: (id: string) => void;
  density: 'compact' | 'spacious';
  role: string;
}

type ViewMode = 'cards' | 'table';

export const SalasView: React.FC<SalasViewProps> = ({
  salas,
  facultades,
  onAddSala,
  onUpdateSala,
  onDeleteSala,
  density,
  role,
}) => {
  const [search, setSearch] = useState('');
  const [selectedFacultad, setSelectedFacultad] = useState('Todas');
  const [selectedTipo, setSelectedTipo] = useState('Todos');
  const [selectedAccesible, setSelectedAccesible] = useState('Todos');
  const [minCapacidad, setMinCapacidad] = useState<number>(0);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'nombre' | 'capacidad' | 'edificio'>('nombre');
  const [detailSala, setDetailSala] = useState<Sala | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formId, setFormId] = useState('');
  const [formNombre, setFormNombre] = useState('');
  const [formFacultadId, setFormFacultadId] = useState('');
  const [formEdificio, setFormEdificio] = useState('');
  const [formPiso, setFormPiso] = useState(1);
  const [formCapacidad, setFormCapacidad] = useState(30);
  const [formAccesible, setFormAccesible] = useState(true);
  const [formTipo, setFormTipo] = useState<'Teórica' | 'Práctica' | 'Taller'>('Teórica');
  const [formEquipamiento, setFormEquipamiento] = useState<string[]>([]);

  const filteredSalas = salas
    .filter((s) => {
      const matchesSearch =
        s.nombre.toLowerCase().includes(search.toLowerCase()) ||
        s.edificio.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase());
      const matchesFac = selectedFacultad === 'Todas' || s.facultadId === selectedFacultad;
      const matchesTipo = selectedTipo === 'Todos' || s.tipo === selectedTipo;
      const matchesAccesible =
        selectedAccesible === 'Todos' ||
        (selectedAccesible === 'Sí' && s.accesible) ||
        (selectedAccesible === 'No' && !s.accesible);
      const matchesCapacidad = s.capacidad >= minCapacidad;
      return matchesSearch && matchesFac && matchesTipo && matchesAccesible && matchesCapacidad;
    })
    .sort((a, b) => {
      if (sortBy === 'nombre') return a.nombre.localeCompare(b.nombre);
      if (sortBy === 'capacidad') return b.capacidad - a.capacidad;
      if (sortBy === 'edificio') return a.edificio.localeCompare(b.edificio);
      return 0;
    });

  const handleOpenAdd = () => {
    setIsEditing(false);
    setFormId(`SALA-${(salas.length + 101).toString().padStart(3, '0')}`);
    setFormNombre('');
    setFormFacultadId(facultades[0]?.id || '');
    setFormEdificio('');
    setFormPiso(1);
    setFormCapacidad(30);
    setFormAccesible(true);
    setFormTipo('Teórica');
    setFormEquipamiento([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Sala) => {
    setIsEditing(true);
    setFormId(s.id);
    setFormNombre(s.nombre);
    setFormFacultadId(s.facultadId);
    setFormEdificio(s.edificio);
    setFormPiso(s.piso);
    setFormCapacidad(s.capacidad);
    setFormAccesible(s.accesible);
    setFormTipo(s.tipo);
    setFormEquipamiento(s.equipamiento);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const sala: Sala = {
      id: formId,
      nombre: formNombre,
      facultadId: formFacultadId,
      edificio: formEdificio,
      piso: formPiso,
      capacidad: formCapacidad,
      accesible: formAccesible,
      tipo: formTipo,
      equipamiento: formEquipamiento,
      activa: true,
    };
    if (isEditing) onUpdateSala(sala);
    else onAddSala(sala);
    setIsModalOpen(false);
  };

  const toggleEq = (eq: string) => {
    setFormEquipamiento((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]
    );
  };

  const tipoColors = {
    'Teórica': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300',
    'Práctica': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    'Taller': 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  };

  return (
    <div className={`space-y-5 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Listado de Salas</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{filteredSalas.length} de {salas.length} salas · filtra y busca por cualquier criterio</p>
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-lg transition ${viewMode === 'cards' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition ${viewMode === 'table' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border transition ${showFilters ? 'bg-indigo-50 border-indigo-300 text-indigo-600 dark:bg-indigo-950/30 dark:border-indigo-700 dark:text-indigo-400' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'}`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filtros
          </button>
          {(role === 'admin' || role === 'gestor') && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Nueva Sala
            </button>
          )}
        </div>
      </div>

      {/* Search bar always visible */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar por nombre, edificio, ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition shadow-sm"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Extended Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 shadow-sm animate-fade-slide-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Facultad</label>
              <select value={selectedFacultad} onChange={(e) => setSelectedFacultad(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200">
                <option value="Todas">Todas</option>
                {initialFacultades.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Tipo de Sala</label>
              <select value={selectedTipo} onChange={(e) => setSelectedTipo(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200">
                <option value="Todos">Todos</option>
                <option value="Teórica">Teórica</option>
                <option value="Práctica">Práctica</option>
                <option value="Taller">Taller</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Accesibilidad</label>
              <select value={selectedAccesible} onChange={(e) => setSelectedAccesible(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200">
                <option value="Todos">Todas</option>
                <option value="Sí">♿ Accesible</option>
                <option value="No">🚫 No accesible</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Cap. Mínima</label>
              <input type="number" min={0} value={minCapacidad || ''}
                onChange={(e) => setMinCapacidad(parseInt(e.target.value) || 0)}
                placeholder="Ej: 50"
                className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
              />
            </div>
          </div>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
            <label className="text-[10px] font-black text-slate-400 uppercase">Ordenar por:</label>
            {(['nombre', 'capacidad', 'edificio'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl transition ${sortBy === s ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            <button
              onClick={() => { setSelectedFacultad('Todas'); setSelectedTipo('Todos'); setSelectedAccesible('Todos'); setMinCapacidad(0); }}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      )}

      {/* Card view */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSalas.map((s) => {
            const fac = facultades.find((f) => f.id === s.facultadId);
            return (
              <div
                key={s.id}
                className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 overflow-hidden flex flex-col cursor-pointer group"
                onClick={() => setDetailSala(s)}
              >
                {/* Top color bar */}
                <div className={`h-1.5 ${fac?.color || 'bg-slate-200'}`} />
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">{fac?.id || '—'}</span>
                      <h3 className="font-extrabold text-slate-800 dark:text-white text-sm mt-0.5 truncate">{s.nombre}</h3>
                      <p className="text-[11px] text-slate-400 truncate">{s.edificio} · Piso {s.piso}</p>
                    </div>
                    {(role === 'admin' || role === 'gestor') && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleOpenEdit(s)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-indigo-600 transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteSala(s.id)}
                          className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg text-slate-400 hover:text-rose-500 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Capacity bar */}
                  <div>
                    <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
                      <span>Capacidad</span>
                      <span className="font-extrabold text-slate-600 dark:text-slate-200">{s.capacidad} pers.</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${fac?.color || 'bg-indigo-400'}`}
                        style={{ width: `${Math.min((s.capacidad / 120) * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tipoColors[s.tipo]}`}>
                      {s.tipo}
                    </span>
                    {s.accesible ? (
                      <Badge variant="success" size="xs">♿</Badge>
                    ) : (
                      <Badge variant="warning" size="xs">Sin acceso</Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {s.equipamiento.slice(0, 3).map((eq, i) => (
                      <span key={i} className="text-[9px] px-1.5 py-0.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-slate-500 rounded-md font-medium">
                        {eq}
                      </span>
                    ))}
                    {s.equipamiento.length > 3 && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-slate-400 rounded-md">
                        +{s.equipamiento.length - 3}
                      </span>
                    )}
                  </div>
                </div>
                <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
                  <span className="text-[10px] text-slate-400 font-bold">{s.id}</span>
                </div>
              </div>
            );
          })}
          {filteredSalas.length === 0 && (
            <div className="col-span-full text-center py-20 text-slate-400">
              <Search className="w-12 h-12 mx-auto mb-3 text-slate-200 dark:text-slate-700" />
              <p className="font-semibold text-sm">No se encontraron salas con los filtros actuales</p>
            </div>
          )}
        </div>
      )}

      {/* Table view */}
      {viewMode === 'table' && (
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">ID</th>
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Sala</th>
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Facultad</th>
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Edificio</th>
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Cap.</th>
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Tipo</th>
                  <th className="px-4 py-3 text-left text-[11px] font-black text-slate-400 uppercase tracking-wider">Acceso</th>
                  {(role === 'admin' || role === 'gestor') && (
                    <th className="px-4 py-3 text-right text-[11px] font-black text-slate-400 uppercase tracking-wider">Acciones</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredSalas.map((s) => {
                  const fac = facultades.find((f) => f.id === s.facultadId);
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60 transition cursor-pointer"
                      onClick={() => setDetailSala(s)}
                    >
                      <td className="px-4 py-3 text-[11px] font-bold text-slate-400">{s.id}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${fac?.color || 'bg-slate-300'}`} />
                          <span className="text-xs font-bold text-slate-800 dark:text-white">{s.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px]">{fac?.nombre || '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{s.edificio} · P{s.piso}</td>
                      <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-200">{s.capacidad}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tipoColors[s.tipo]}`}>
                          {s.tipo}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {s.accesible
                          ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          : <ShieldAlert className="w-4 h-4 text-amber-400" />}
                      </td>
                      {(role === 'admin' || role === 'gestor') && (
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEdit(s)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-indigo-600 transition"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteSala(s.id)}
                              className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg text-slate-400 hover:text-rose-500 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredSalas.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-sm font-semibold">
                Sin resultados para los filtros aplicados.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      {detailSala && (
        <div className="fixed inset-0 z-50 flex" onClick={() => setDetailSala(null)}>
          <div className="flex-1 bg-slate-900/30 backdrop-blur-sm" />
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 h-full overflow-y-auto border-l border-slate-200 dark:border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const fac = facultades.find((f) => f.id === detailSala.facultadId);
              return (
                <>
                  <div className={`p-6 text-white ${fac?.color || 'bg-indigo-500'}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-70">{detailSala.id}</p>
                        <h3 className="text-2xl font-extrabold mt-1">{detailSala.nombre}</h3>
                        <p className="text-sm opacity-80 mt-1">{detailSala.edificio} · Piso {detailSala.piso}</p>
                      </div>
                      <button onClick={() => setDetailSala(null)} className="p-2 bg-white/20 hover:bg-white/30 rounded-xl transition">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Facultad', value: fac?.nombre || '—' },
                        { label: 'Capacidad', value: `${detailSala.capacidad} personas` },
                        { label: 'Tipo de Sala', value: detailSala.tipo },
                        { label: 'Accesibilidad', value: detailSala.accesible ? '♿ Accesible' : '🚫 Sin acceso' },
                      ].map((item, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                          <p className="text-[10px] font-black uppercase text-slate-400">{item.label}</p>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-0.5">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Equipamiento</p>
                      <div className="flex flex-wrap gap-1.5">
                        {detailSala.equipamiento.map((eq, i) => (
                          <span key={i} className="text-[11px] font-semibold px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900 rounded-lg">
                            {eq}
                          </span>
                        ))}
                      </div>
                    </div>
                    {(role === 'admin' || role === 'gestor') && (
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => { setDetailSala(null); handleOpenEdit(detailSala); }}
                          className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
                        >
                          <Edit className="w-3.5 h-3.5" /> Editar Sala
                        </button>
                        <button
                          onClick={() => { onDeleteSala(detailSala.id); setDetailSala(null); }}
                          className="py-2.5 px-3.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-xl transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white">
                  {isEditing ? '✏️ Editar Sala' : '➕ Crear Nueva Sala'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Completa todos los datos del espacio académico.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl text-slate-400 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Nombre de la Sala *</label>
                  <input
                    type="text" required value={formNombre} onChange={(e) => setFormNombre(e.target.value)}
                    placeholder="Ej: Sala 301"
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Facultad</label>
                  <select value={formFacultadId} onChange={(e) => setFormFacultadId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                    {facultades.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Edificio *</label>
                  <input
                    type="text" required value={formEdificio} onChange={(e) => setFormEdificio(e.target.value)}
                    placeholder="Ej: Edificio Central"
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Piso</label>
                  <input type="number" min={1} value={formPiso} onChange={(e) => setFormPiso(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Capacidad</label>
                  <input type="number" min={5} value={formCapacidad} onChange={(e) => setFormCapacidad(parseInt(e.target.value) || 20)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Tipo de Sala</label>
                  <select value={formTipo} onChange={(e) => setFormTipo(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="Teórica">🎓 Teórica</option>
                    <option value="Práctica">🔬 Práctica</option>
                    <option value="Taller">🎨 Taller</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="accesible_chk" checked={formAccesible} onChange={(e) => setFormAccesible(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <label htmlFor="accesible_chk" className="text-xs font-semibold text-slate-600 dark:text-slate-300 select-none">
                  ♿ Sala accesible (rampas / ascensor)
                </label>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-2">Equipamiento disponible</label>
                <div className="grid grid-cols-2 gap-2">
                  {equipamientoOpciones.map((eq) => (
                    <button
                      key={eq} type="button" onClick={() => toggleEq(eq)}
                      className={`py-2 px-3 rounded-xl border text-[11px] font-semibold text-left transition ${
                        formEquipamiento.includes(eq)
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 text-indigo-700 dark:text-indigo-300'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-200'
                      }`}
                    >
                      {formEquipamiento.includes(eq) ? '✓ ' : ''}{eq}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-700">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition">
                  Cancelar
                </button>
                <button type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition">
                  {isEditing ? 'Guardar Cambios' : 'Crear Sala'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
