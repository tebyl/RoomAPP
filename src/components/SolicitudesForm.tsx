import React, { useState, useMemo } from 'react';
import { Asignacion, Sala, Facultad, DiaSemana, TipoSala } from '../types';
import { initialFacultades, equipamientoOpciones } from '../data/mockData';
import { Sparkles, AlertTriangle, CheckCircle2, Calendar, ChevronRight, ChevronLeft, Zap, Users, Clock, MapPin } from 'lucide-react';
import { Badge } from './ui/Badge';

interface SolicitudesFormProps {
  salas: Sala[];
  facultades: Facultad[];
  asignaciones: Asignacion[];
  onAddAsignacion: (asig: Asignacion) => void;
  onSuccess?: () => void;
  density: 'compact' | 'spacious';
  role: string;
}

const horas = ['08:30', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30'];
const dias: DiaSemana[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const STEPS = [
  { label: 'Datos del Curso', icon: '📚' },
  { label: 'Horario y Tipo', icon: '⏰' },
  { label: 'Selección de Sala', icon: '🏛️' },
];

export const SolicitudesForm: React.FC<SolicitudesFormProps> = ({
  salas,
  facultades,
  asignaciones,
  onAddAsignacion,
  onSuccess,
  density,
  role,
}) => {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Step 1 fields
  const [curso, setCurso] = useState('');
  const [profesor, setProfesor] = useState('');
  const [facultadId, setFacultadId] = useState(facultades[0]?.id || '');
  const [departamento, setDepartamento] = useState('');
  const [estudiantes, setEstudiantes] = useState<number>(30);

  // Step 2 fields
  const [diaSemana, setDiaSemana] = useState<DiaSemana>('Lunes');
  const [horaInicio, setHoraInicio] = useState('10:00');
  const [horaFin, setHoraFin] = useState('11:30');
  const [tipoSala, setTipoSala] = useState<TipoSala>('Teórica');
  const [equipamientoReq, setEquipamientoReq] = useState<string[]>([]);
  const [accesibilidadReq, setAccesibilidadReq] = useState(false);

  // Step 3 fields
  const [selectedSalaId, setSelectedSalaId] = useState<string>('');

  const selectedFac = facultades.find((f) => f.id === facultadId);

  // Smart suggestions engine
  const suggestions = useMemo(() => {
    if (!facultadId || !estudiantes) return [];

    return salas
      .filter((s) => s.activa)
      .map((s) => {
        let score = 0;
        const breakdown: string[] = [];

        if (s.capacidad >= estudiantes) {
          score += 35;
          const excess = s.capacidad - estudiantes;
          if (excess <= 15) { score += 20; breakdown.push('🎯 Mejor ajuste de capacidad'); }
          else { breakdown.push(`✅ Capacidad suficiente (+${excess})`); }
        } else {
          breakdown.push('❌ Capacidad insuficiente');
        }

        if (s.facultadId === facultadId) { score += 25; breakdown.push('🏛️ Misma facultad'); }
        else breakdown.push('↗️ Facultad externa');

        if (s.tipo === tipoSala) { score += 20; breakdown.push(`✅ Tipo ${tipoSala}`); }
        else breakdown.push(`⚠️ Tipo diferente (${s.tipo})`);

        const missingEq = equipamientoReq.filter((eq) => !s.equipamiento.includes(eq));
        if (equipamientoReq.length > 0) {
          if (missingEq.length === 0) { score += 20; breakdown.push('✅ Todo el equipamiento disponible'); }
          else { breakdown.push(`⚠️ Falta: ${missingEq.join(', ')}`); }
        }

        if (accesibilidadReq && s.accesible) { score += 10; breakdown.push('♿ Accesible'); }
        else if (accesibilidadReq && !s.accesible) { breakdown.push('❌ No accesible'); }

        const isConflict = asignaciones.some((a) => {
          if (a.salaId !== s.id || a.diaSemana !== diaSemana || !a.aprobada) return false;
          const s1 = parseInt(a.horaInicio.replace(':', ''));
          const e1 = parseInt(a.horaFin.replace(':', ''));
          const s2 = parseInt(horaInicio.replace(':', ''));
          const e2 = parseInt(horaFin.replace(':', ''));
          return (s2 >= s1 && s2 < e1) || (e2 > s1 && e2 <= e1) || (s2 <= s1 && e2 >= e1);
        });

        if (isConflict) { score = 0; breakdown.push('🔴 Conflicto horario'); }
        else breakdown.push('✅ Horario libre');

        return { sala: s, score, breakdown, isConflict };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [salas, facultadId, estudiantes, tipoSala, equipamientoReq, accesibilidadReq, diaSemana, horaInicio, horaFin, asignaciones]);

  const selectedSalaObj = salas.find((s) => s.id === selectedSalaId);
  const hasConflict = useMemo(() => {
    if (!selectedSalaId) return null;
    const s1 = parseInt(horaInicio.replace(':', ''));
    const e1 = parseInt(horaFin.replace(':', ''));
    return asignaciones.find((a) => {
      if (a.salaId !== selectedSalaId || a.diaSemana !== diaSemana || !a.aprobada) return false;
      const s2 = parseInt(a.horaInicio.replace(':', ''));
      const e2 = parseInt(a.horaFin.replace(':', ''));
      return (s1 >= s2 && s1 < e2) || (e1 > s2 && e1 <= e2) || (s1 <= s2 && e1 >= e2);
    });
  }, [selectedSalaId, diaSemana, horaInicio, horaFin, asignaciones]);

  const capacityOk = selectedSalaObj ? estudiantes <= selectedSalaObj.capacidad : true;

  const toggleEquip = (eq: string) =>
    setEquipamientoReq((prev) => prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]);

  const handleSubmit = () => {
    if (!curso || !profesor || !selectedSalaId) return;
    const asig: Asignacion = {
      id: `ASIG-${Date.now()}`,
      salaId: selectedSalaId,
      facultadId,
      departamento: departamento || selectedFac?.departamentos[0] || 'General',
      nombreCurso: curso,
      profesor,
      estudiantes,
      diaSemana,
      horaInicio,
      horaFin,
      tipo: tipoSala,
      aprobada: role === 'admin',
    };
    onAddAsignacion(asig);
    setSubmitted(true);
    if (onSuccess) onSuccess();
  };

  const resetForm = () => {
    setStep(0);
    setSubmitted(false);
    setCurso('');
    setProfesor('');
    setEstudiantes(30);
    setSelectedSalaId('');
    setEquipamientoReq([]);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-slide-up text-center space-y-4">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mb-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">
          {role === 'admin' ? '¡Asignación Realizada!' : '¡Solicitud Enviada!'}
        </h3>
        <p className="text-slate-500 text-sm max-w-sm">
          {role === 'admin'
            ? `El curso "${curso}" ha sido asignado a ${selectedSalaObj?.nombre} para el ${diaSemana} ${horaInicio}–${horaFin}.`
            : `Tu solicitud para "${curso}" ha sido enviada y está pendiente de aprobación.`}
        </p>
        <div className="flex gap-3 mt-4">
          <button onClick={resetForm} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition">
            Nueva Asignación
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Nueva Solicitud de Asignación</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Asistente en 3 pasos · el sistema sugiere las mejores salas en tiempo real</p>
      </div>

      {/* Step indicator */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div
                  onClick={() => i < step && setStep(i)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold transition cursor-pointer ${
                    i < step
                      ? 'bg-indigo-600 text-white shadow-md'
                      : i === step
                      ? 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 ring-2 ring-indigo-600 ring-offset-2 dark:ring-offset-slate-800'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                  }`}
                >
                  {i < step ? '✓' : s.icon}
                </div>
                <span className={`text-[11px] font-bold text-center leading-tight ${i <= step ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 mx-2 rounded-full transition-all duration-500 ${i < step ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Main form */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          {/* Step 0: Course data */}
          {step === 0 && (
            <div className="space-y-5 animate-fade-slide-up">
              <h3 className="text-base font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-2">📚 Datos del Curso</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Nombre del Curso / Actividad *</label>
                  <input
                    type="text"
                    required
                    value={curso}
                    onChange={(e) => setCurso(e.target.value)}
                    placeholder="Ej: Álgebra Lineal, Taller de Teatro..."
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200 transition"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Profesor / Docente *</label>
                  <input
                    type="text"
                    required
                    value={profesor}
                    onChange={(e) => setProfesor(e.target.value)}
                    placeholder="Ej: Dra. María González"
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200 transition"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">
                    Alumnos Previstos *
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="number"
                      min={1}
                      value={estudiantes}
                      onChange={(e) => setEstudiantes(parseInt(e.target.value) || 1)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200 transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Facultad *</label>
                  <select
                    value={facultadId}
                    onChange={(e) => { setFacultadId(e.target.value); setDepartamento(''); }}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200 transition"
                  >
                    {initialFacultades.map((f) => (
                      <option key={f.id} value={f.id}>{f.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Departamento</label>
                  <select
                    value={departamento}
                    onChange={(e) => setDepartamento(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200 transition"
                  >
                    <option value="">Seleccionar departamento...</option>
                    {selectedFac?.departamentos.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => setStep(1)}
                  disabled={!curso || !profesor}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition"
                >
                  Siguiente <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Schedule & Type */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-slide-up">
              <h3 className="text-base font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-2">⏰ Horario y Requerimientos</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Día</label>
                  <select
                    value={diaSemana}
                    onChange={(e) => setDiaSemana(e.target.value as DiaSemana)}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                  >
                    {dias.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Inicio</label>
                  <select
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                  >
                    {horas.map((h) => <option key={h} value={h}>{h} hrs</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5">Término</label>
                  <select
                    value={horaFin}
                    onChange={(e) => setHoraFin(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                  >
                    {horas.map((h) => <option key={h} value={h}>{h} hrs</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-2">Tipo de Clase</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Teórica', 'Práctica', 'Taller'] as TipoSala[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTipoSala(t)}
                      className={`py-2.5 px-3 rounded-xl border-2 font-bold text-xs transition ${
                        tipoSala === t
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
                      }`}
                    >
                      {t === 'Teórica' ? '🎓' : t === 'Práctica' ? '🔬' : '🎨'} {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-2">Equipamiento Necesario</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {equipamientoOpciones.map((eq) => (
                    <button
                      key={eq}
                      onClick={() => toggleEquip(eq)}
                      className={`py-2 px-2.5 rounded-xl border text-[11px] font-semibold transition text-left ${
                        equipamientoReq.includes(eq)
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 text-indigo-700 dark:text-indigo-300'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-200'
                      }`}
                    >
                      {equipamientoReq.includes(eq) ? '✓ ' : ''}{eq}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="accesible_req"
                  checked={accesibilidadReq}
                  onChange={(e) => setAccesibilidadReq(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <label htmlFor="accesible_req" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  ♿ Requiero sala accesible (rampas / ascensor)
                </label>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(0)} className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition">
                  <ChevronLeft className="w-4 h-4" /> Atrás
                </button>
                <button onClick={() => setStep(2)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition">
                  Siguiente <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Room selection */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-slide-up">
              <h3 className="text-base font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-2">🏛️ Selección Final de Sala</h3>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1.5 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Sala Asignada</label>
                <select
                  value={selectedSalaId}
                  onChange={(e) => setSelectedSalaId(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                >
                  <option value="">Selecciona una sala o usa las sugerencias →</option>
                  {salas.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} — {s.edificio} (Cap: {s.capacidad}, {s.tipo})
                    </option>
                  ))}
                </select>
              </div>

              {/* Selection validation */}
              {selectedSalaId && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                  hasConflict
                    ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900'
                    : !capacityOk
                    ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'
                    : 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900'
                }`}>
                  {hasConflict ? (
                    <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  ) : !capacityOk ? (
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className={`text-xs font-bold ${hasConflict ? 'text-rose-700' : !capacityOk ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {hasConflict
                        ? `⚠️ Conflicto: "${hasConflict.nombreCurso}" ya está asignado en este horario`
                        : !capacityOk
                        ? `⚠️ La sala tiene solo ${selectedSalaObj?.capacidad} puestos para ${estudiantes} alumnos`
                        : `✅ Sala disponible y compatible`}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {selectedSalaObj?.nombre} · {selectedSalaObj?.edificio} · Capacidad: {selectedSalaObj?.capacidad}
                    </p>
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 space-y-2">
                <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-3">Resumen de la solicitud</p>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <span className="text-slate-500">Curso:</span><span className="font-bold text-slate-700 dark:text-slate-200">{curso || '—'}</span>
                  <span className="text-slate-500">Profesor:</span><span className="font-bold text-slate-700 dark:text-slate-200">{profesor || '—'}</span>
                  <span className="text-slate-500">Alumnos:</span><span className="font-bold text-slate-700 dark:text-slate-200">{estudiantes}</span>
                  <span className="text-slate-500">Horario:</span><span className="font-bold text-slate-700 dark:text-slate-200">{diaSemana} {horaInicio}–{horaFin}</span>
                  <span className="text-slate-500">Tipo:</span><span className="font-bold text-slate-700 dark:text-slate-200">{tipoSala}</span>
                  <span className="text-slate-500">Sala:</span><span className="font-bold text-slate-700 dark:text-slate-200">{selectedSalaObj?.nombre || '—'}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <button onClick={() => setStep(1)} className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition">
                  <ChevronLeft className="w-4 h-4" /> Atrás
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!selectedSalaId || !!hasConflict}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-200/50 transition"
                >
                  <Zap className="w-4 h-4" />
                  {role === 'admin' ? 'Asignar Ahora' : 'Enviar para Aprobación'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* AI Suggestions Panel */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-indigo-50 via-violet-50/60 to-fuchsia-50/30 dark:from-indigo-950/30 dark:via-violet-950/20 dark:to-fuchsia-950/10 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-indigo-600 text-white rounded-xl">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white">Sugerencias IA</p>
                <p className="text-[10px] text-slate-400">Mejores salas según criterios</p>
              </div>
            </div>

            {suggestions.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <div className="text-3xl">🤖</div>
                <p className="text-xs font-semibold text-slate-500">Completa los datos del curso y horario para ver recomendaciones automáticas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {suggestions.map(({ sala, score, breakdown }, i) => {
                  const fac = facultades.find((f) => f.id === sala.facultadId);
                  const isSelected = sala.id === selectedSalaId;
                  return (
                    <div
                      key={sala.id}
                      onClick={() => { setSelectedSalaId(sala.id); if (step < 2) setStep(2); }}
                      className={`cursor-pointer p-3.5 rounded-2xl border-2 transition-all duration-200 ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-400 shadow-md shadow-indigo-100 dark:shadow-none'
                          : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-indigo-200 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-1.5 h-10 rounded-full shrink-0 ${fac?.color || 'bg-slate-300'}`} />
                          <div className="min-w-0">
                            <p className={`text-xs font-extrabold truncate ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-white'}`}>
                              {i === 0 && <span className="mr-1">⭐</span>}{sala.nombre}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">{sala.edificio}</p>
                          </div>
                        </div>
                        <div className={`shrink-0 px-2 py-1 rounded-full text-[10px] font-black ${
                          score >= 80 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : score >= 50 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-500'
                        }`}>
                          {score}%
                        </div>
                      </div>
                      {/* Match breakdown */}
                      <div className="space-y-0.5 mb-2">
                        {breakdown.slice(0, 3).map((line, j) => (
                          <p key={j} className="text-[10px] text-slate-500 dark:text-slate-400">{line}</p>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>👥 {sala.capacidad}</span>
                        <span>·</span>
                        <span>{sala.tipo}</span>
                        {sala.accesible && <Badge variant="info" size="xs">♿</Badge>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tip card */}
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 text-xs text-amber-800 dark:text-amber-300">
            <p className="font-bold mb-1">💡 Modo Híbrido</p>
            <p className="text-amber-700 dark:text-amber-400">El sistema sugiere, pero tú tienes la última palabra. {role === 'admin' ? 'Como admin, tu aprobación es inmediata.' : 'Tu solicitud será revisada por un administrador.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
