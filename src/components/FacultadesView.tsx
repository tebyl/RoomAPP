import React, { useState } from 'react';
import { Facultad } from '../types';
import { Plus, Trash2, Building2, Layers, X, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from './ui/Badge';

interface FacultadesViewProps {
  facultades: Facultad[];
  onAddFacultad: (facultad: Facultad) => void;
  onUpdateFacultad: (facultad: Facultad) => void;
  onDeleteFacultad: (id: string) => void;
  density: 'compact' | 'spacious';
  role: string;
}

const colorOptions = [
  { label: 'Índigo', value: 'bg-indigo-500' },
  { label: 'Esmeralda', value: 'bg-emerald-500' },
  { label: 'Rosa', value: 'bg-rose-500' },
  { label: 'Ámbar', value: 'bg-amber-500' },
  { label: 'Azul', value: 'bg-blue-500' },
  { label: 'Fucsia', value: 'bg-fuchsia-500' },
  { label: 'Cian', value: 'bg-cyan-500' },
  { label: 'Teal', value: 'bg-teal-500' },
  { label: 'Lima', value: 'bg-lime-500' },
  { label: 'Violeta', value: 'bg-violet-500' },
];

export const FacultadesView: React.FC<FacultadesViewProps> = ({
  facultades,
  onAddFacultad,
  onUpdateFacultad,
  onDeleteFacultad,
  density,
  role,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [nombreFac, setNombreFac] = useState('');
  const [colorFac, setColorFac] = useState('bg-indigo-500');

  const [expandedFacId, setExpandedFacId] = useState<string | null>(null);
  const [newDept, setNewDept] = useState('');
  const [addingDeptTo, setAddingDeptTo] = useState<string | null>(null);

  const handleCreateFacultad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreFac.trim()) return;
    const colorBase = colorFac.replace('bg-', '').replace('-500', '');
    const newFac: Facultad = {
      id: `FAC-${nombreFac.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      nombre: nombreFac,
      color: colorFac,
      textColor: `text-${colorBase}-700`,
      borderColor: `border-${colorBase}-300`,
      departamentos: [],
    };
    onAddFacultad(newFac);
    setNombreFac('');
    setShowAddForm(false);
  };

  const handleAddDept = (e: React.FormEvent, facId: string) => {
    e.preventDefault();
    if (!newDept.trim()) return;
    const fac = facultades.find((f) => f.id === facId);
    if (fac) {
      onUpdateFacultad({ ...fac, departamentos: [...fac.departamentos, newDept] });
      setNewDept('');
      setAddingDeptTo(null);
    }
  };

  const handleRemoveDept = (facId: string, dept: string) => {
    const fac = facultades.find((f) => f.id === facId);
    if (fac) {
      onUpdateFacultad({ ...fac, departamentos: fac.departamentos.filter((d) => d !== dept) });
    }
  };

  return (
    <div className={`space-y-6 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Gestión de Facultades</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{facultades.length} facultades · {facultades.reduce((acc, f) => acc + f.departamentos.length, 0)} departamentos</p>
        </div>
        {(role === 'admin' || role === 'gestor') && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showAddForm ? 'Cerrar' : 'Nueva Facultad'}
          </button>
        )}
      </div>

      {/* Add faculty form */}
      {showAddForm && (
        <div className="bg-white dark:bg-slate-800 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-5 shadow-sm animate-fade-slide-up">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <Building2 className="w-4 h-4 text-indigo-500" />
            Registrar Nueva Facultad
          </h3>
          <form onSubmit={handleCreateFacultad} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Nombre de la Facultad *</label>
                <input
                  type="text" required value={nombreFac} onChange={(e) => setNombreFac(e.target.value)}
                  placeholder="Ej: Facultad de Humanidades"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Color Identificador</label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((c) => (
                    <button
                      key={c.value} type="button" onClick={() => setColorFac(c.value)}
                      className={`w-7 h-7 rounded-full ${c.value} transition-transform hover:scale-110 ${colorFac === c.value ? 'ring-2 ring-offset-2 ring-slate-700 dark:ring-slate-200 scale-110' : ''}`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
            </div>
            {nombreFac && (
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-white text-xs font-bold ${colorFac}`}>
                <Building2 className="w-3.5 h-3.5" />
                {nombreFac}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition">
                Cancelar
              </button>
              <button type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition">
                Registrar Facultad
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Faculty Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {facultades.map((fac) => {
          const isExpanded = expandedFacId === fac.id;
          return (
            <div
              key={fac.id}
              className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition"
            >
              {/* Top color strip */}
              <div className={`h-1.5 ${fac.color}`} />

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl ${fac.color} text-white flex items-center justify-center shrink-0 font-black text-xs`}>
                      {fac.nombre.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">{fac.id}</span>
                      <h4 className="font-extrabold text-slate-800 dark:text-white text-sm leading-tight truncate">{fac.nombre}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="neutral" size="xs">
                          <Users className="w-2.5 h-2.5 mr-0.5" />
                          {fac.departamentos.length} dpto{fac.departamentos.length !== 1 ? 's.' : '.'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {(role === 'admin') && (
                      <button
                        onClick={() => onDeleteFacultad(fac.id)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-500 rounded-lg transition"
                        title="Eliminar Facultad"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setExpandedFacId(isExpanded ? null : fac.id)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 rounded-lg transition"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Departments preview (first 4 always) */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {fac.departamentos.slice(0, isExpanded ? undefined : 4).map((dept, i) => (
                    <div key={i} className="group flex items-center gap-1 text-[11px] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-lg font-medium">
                      {dept}
                      {isExpanded && (role === 'admin' || role === 'gestor') && (
                        <button
                          onClick={() => handleRemoveDept(fac.id, dept)}
                          className="ml-1 text-slate-300 hover:text-rose-500 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  {!isExpanded && fac.departamentos.length > 4 && (
                    <button
                      onClick={() => setExpandedFacId(fac.id)}
                      className="text-[11px] px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-lg font-bold hover:bg-indigo-100 transition"
                    >
                      +{fac.departamentos.length - 4} más
                    </button>
                  )}
                  {fac.departamentos.length === 0 && (
                    <span className="text-[11px] text-slate-400 italic">Sin departamentos registrados.</span>
                  )}
                </div>

                {/* Add dept form (when expanded) */}
                {isExpanded && (role === 'admin' || role === 'gestor') && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 animate-fade-slide-up">
                    {addingDeptTo === fac.id ? (
                      <form onSubmit={(e) => handleAddDept(e, fac.id)} className="flex gap-2">
                        <input
                          type="text"
                          value={newDept}
                          onChange={(e) => setNewDept(e.target.value)}
                          placeholder="Nombre del departamento..."
                          className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                          autoFocus
                        />
                        <button type="submit" className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition">
                          <Plus className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => { setAddingDeptTo(null); setNewDept(''); }} className="px-3 py-2 border border-slate-200 dark:border-slate-700 text-slate-500 text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition">
                          <X className="w-4 h-4" />
                        </button>
                      </form>
                    ) : (
                      <button
                        onClick={() => setAddingDeptTo(fac.id)}
                        className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Agregar departamento
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {facultades.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
          <Building2 className="w-12 h-12 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500 font-semibold text-sm">No hay facultades registradas</p>
          <button onClick={() => setShowAddForm(true)} className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition">
            Crear primera facultad
          </button>
        </div>
      )}
    </div>
  );
};
