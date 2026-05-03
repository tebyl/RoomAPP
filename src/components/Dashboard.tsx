import React, { useState, useEffect } from 'react';
import { Sala, Asignacion, Facultad } from '../types';
import {
  Layers, CheckCircle2, Users, Activity, FilePlus,
  TrendingUp, AlertTriangle, Zap, ChevronRight, Calendar, RotateCcw,
  Globe, Hourglass
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { DonutChart } from './ui/DonutChart';
import { ActivityFeed } from './ui/ActivityFeed';
import { Sparkline } from './ui/Sparkline';

interface DashboardProps {
  facultades: Facultad[];
  salas: Sala[];
  asignaciones: Asignacion[];
  onApprove: (asig: Asignacion) => void;
  onDeny: (id: string) => void;
  onChangeView: (view: any) => void;
  onResetDemo?: () => void;
  conflicts: { id: string; msg: string; type: string }[];
  density: 'compact' | 'spacious';
  role: string;
}

export const Dashboard: React.FC<DashboardProps> = ({
  facultades,
  salas,
  asignaciones,
  onApprove,
  onDeny,
  onChangeView,
  onResetDemo,
  conflicts,
  density,
  role,
}) => {
  const [pendingTab, setPendingTab] = useState<'pending' | 'recent'>('pending');
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const approvedAsig = asignaciones.filter((a) => a.aprobada);
  const pendingAsig = asignaciones.filter((a) => !a.aprobada);
  const totalStudents = approvedAsig.reduce((acc, a) => acc + a.estudiantes, 0);
  const activeRooms = salas.filter((s) => s.activa).length;
  const occupancyPct = salas.length ? Math.min(Math.round((approvedAsig.length / (salas.length * 5)) * 100), 100) : 0;

  // Simulated trend data for sparklines
  const occupancyTrend = [28, 35, 40, 44, occupancyPct];
  const studentsTrend = [180, 220, 265, 310, Math.round(totalStudents / 3)];
  const conflictsTrend = [6, 4, 3, 2, conflicts.length];

  // Semester progress (fake: Aug–Dec 2025)
  const semesterStart = new Date('2025-08-01');
  const semesterEnd = new Date('2025-12-31');
  const today = new Date();
  const totalDays = semesterEnd.getTime() - semesterStart.getTime();
  const elapsed = today.getTime() - semesterStart.getTime();
  const semesterPct = Math.min(Math.max(Math.round((elapsed / totalDays) * 100), 5), 95);

  // Faculty distribution bars
  const facultyBars = facultades.map((fac) => {
    const rooms = salas.filter((s) => s.facultadId === fac.id).length;
    const slots = approvedAsig.filter((a) => a.facultadId === fac.id).length;
    return { fac, rooms, slots };
  }).sort((a, b) => b.slots - a.slots);

  // Room type counts
  const teoricaCount = salas.filter((s) => s.tipo === 'Teórica').length;
  const practicaCount = salas.filter((s) => s.tipo === 'Práctica').length;
  const tallerCount = salas.filter((s) => s.tipo === 'Taller').length;

  const kpis = [
    {
      label: 'Total Salas',
      value: salas.length,
      sub: `${activeRooms} activas`,
      icon: Layers,
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      text: 'text-indigo-600',
      trend: '+2 este mes',
      positive: true,
      spark: occupancyTrend,
      sparkColor: '#6366f1',
    },
    {
      label: 'Ocupación General',
      value: `${occupancyPct}%`,
      sub: `${approvedAsig.length} cursos activos`,
      icon: Activity,
      bg: 'bg-violet-50 dark:bg-violet-950/30',
      text: 'text-violet-600',
      trend: '+5% vs semana ant.',
      positive: true,
      spark: occupancyTrend,
      sparkColor: '#8b5cf6',
    },
    {
      label: 'Alumnos Beneficiados',
      value: totalStudents.toLocaleString('es-CL'),
      sub: 'en cursos asignados',
      icon: Users,
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      text: 'text-emerald-600',
      trend: `${facultades.length} facultades`,
      positive: true,
      spark: studentsTrend,
      sparkColor: '#10b981',
    },
    {
      label: 'Pendientes de Aprobar',
      value: pendingAsig.length,
      sub: 'solicitudes en cola',
      icon: Hourglass,
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      text: 'text-amber-600',
      trend: conflicts.length > 0 ? `${conflicts.length} conflictos` : 'Sin conflictos',
      positive: conflicts.length === 0,
      spark: conflictsTrend,
      sparkColor: '#f59e0b',
    },
  ];

  const quickActions = [
    { label: 'Nueva Asignación', icon: FilePlus, view: 'solicitudes', color: 'bg-indigo-600 hover:bg-indigo-700 text-white' },
    { label: 'Ver Mapa', icon: Globe, view: 'mapa', color: 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm' },
    { label: 'Calendario', icon: Calendar, view: 'calendario', color: 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm' },
    { label: 'Conflictos', icon: AlertTriangle, view: 'conflictos', color: conflicts.length > 0 ? 'bg-rose-500/90 hover:bg-rose-600 text-white backdrop-blur-sm' : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm' },
  ];

  const timeStr = liveTime.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = liveTime.toLocaleDateString('es-CL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className={`space-y-6 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Hero Header with live clock and semester progress */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 rounded-3xl p-7 text-white shadow-2xl shadow-indigo-200/40 dark:shadow-none">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider">🏛️ Universidad</span>
              <span className="px-2.5 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider">Semestre Activo</span>
              <span className="px-2.5 py-1 bg-emerald-400/30 rounded-full text-[10px] font-bold uppercase tracking-wider">{semesterPct}% avanzado</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
              Centro de Control de Salas
            </h2>
            <p className="text-indigo-100/90 text-sm max-w-md">
              Asignación inteligente · {salas.length} salas · {facultades.length} facultades · {approvedAsig.length} cursos activos
            </p>
            {/* Semester progress bar */}
            <div className="w-full max-w-xs">
              <div className="flex justify-between text-[10px] font-bold mb-1 opacity-80">
                <span>Avance del Semestre</span>
                <span>{semesterPct}%</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all duration-1000 ease-out" style={{ width: `${semesterPct}%` }} />
              </div>
              <div className="flex justify-between text-[9px] font-semibold mt-0.5 opacity-60">
                <span>Ago 2025</span>
                <span>Dic 2025</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3 shrink-0">
            {/* Live clock */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-3 text-center border border-white/20">
              <p className="text-2xl font-mono font-black tracking-wider">{timeStr}</p>
              <p className="text-[10px] opacity-70 font-semibold capitalize">{dateStr}</p>
            </div>
            {/* Quick actions */}
            <div className="flex flex-wrap gap-2 justify-end">
              {quickActions.map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.view}
                    onClick={() => onChangeView(qa.view)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition duration-200 ${qa.color}`}
                  >
                    <Icon className="w-4 h-4" />
                    {qa.label}
                    {qa.view === 'conflictos' && conflicts.length > 0 && (
                      <span className="w-5 h-5 bg-rose-500 text-white rounded-full text-[9px] flex items-center justify-center font-black pulse-ring">
                        {conflicts.length}
                      </span>
                    )}
                  </button>
                );
              })}
              {onResetDemo && (
                <button
                  onClick={onResetDemo}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition"
                  title="Restaurar datos demo"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards with sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={i}
              className="kpi-card bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm flex flex-col gap-3 overflow-hidden relative"
            >
              <div className="flex items-start justify-between">
                <div className={`w-11 h-11 rounded-xl ${kpi.bg} ${kpi.text} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <Sparkline data={kpi.spark} color={kpi.sparkColor} width={70} height={28} fill />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-slate-800 dark:text-white">{kpi.value}</div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{kpi.label}</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-50 dark:border-slate-700/40">
                <span className="text-[11px] text-slate-400">{kpi.sub}</span>
                <div className={`flex items-center gap-1 text-[10px] font-bold ${kpi.positive ? 'text-emerald-600' : 'text-rose-500'}`}>
                  <TrendingUp className="w-3 h-3" />
                  {kpi.trend}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Pending Approvals */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm flex flex-col">
          <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
              {(['pending', 'recent'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setPendingTab(tab)}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                    pendingTab === tab
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  {tab === 'pending' ? (
                    <span className="flex items-center gap-1.5">
                      Pendientes
                      {pendingAsig.length > 0 && (
                        <span className="w-5 h-5 bg-amber-500 text-white rounded-full text-[9px] font-black flex items-center justify-center">
                          {pendingAsig.length}
                        </span>
                      )}
                    </span>
                  ) : 'Aprobadas'}
                </button>
              ))}
            </div>
            {(role === 'admin' || role === 'gestor') && pendingTab === 'pending' && (
              <button
                onClick={() => onChangeView('solicitudes')}
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <FilePlus className="w-3.5 h-3.5" />
                Nueva
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3 max-h-[420px]">
            {pendingTab === 'pending' ? (
              pendingAsig.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center py-12">
                  <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/30 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 font-bold text-sm">¡Todo al día!</p>
                  <p className="text-slate-400 text-xs mt-1">No hay solicitudes pendientes de revisión.</p>
                  <button
                    onClick={() => onChangeView('solicitudes')}
                    className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                    Crear nueva asignación
                  </button>
                </div>
              ) : (
                pendingAsig.map((asig) => {
                  const sala = salas.find((s) => s.id === asig.salaId);
                  const fac = facultades.find((f) => f.id === asig.facultadId);
                  const capacityOk = sala && asig.estudiantes <= sala.capacidad;

                  return (
                    <div key={asig.id} className="group relative p-4 bg-slate-50/60 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 rounded-2xl transition duration-200">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-sm text-slate-800 dark:text-white truncate">{asig.nombreCurso}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded-md font-black uppercase tracking-wider text-white shrink-0 ${fac?.color || 'bg-slate-400'}`}>
                              {fac?.id || '—'}
                            </span>
                            <Badge variant={asig.tipo === 'Práctica' ? 'info' : asig.tipo === 'Taller' ? 'warning' : 'neutral'} size="xs">
                              {asig.tipo}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span>👤 {asig.profesor}</span>
                            <span>👥 {asig.estudiantes} alumnos</span>
                            <span>🏠 {sala?.nombre || '—'} ({sala?.capacidad})</span>
                            <span>📅 {asig.diaSemana} {asig.horaInicio}-{asig.horaFin}</span>
                          </div>
                          {!capacityOk && sala && (
                            <div className="flex items-center gap-1.5 text-rose-600 text-[11px] font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Capacidad insuficiente ({asig.estudiantes} vs {sala.capacidad})
                            </div>
                          )}
                        </div>
                        {(role === 'admin' || role === 'gestor') && (
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <button
                              onClick={() => onApprove(asig)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold transition"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Aprobar
                            </button>
                            <button
                              onClick={() => onDeny(asig.id)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold transition"
                            >
                              Rechazar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              approvedAsig.slice(0, 10).map((asig) => {
                const sala = salas.find((s) => s.id === asig.salaId);
                const fac = facultades.find((f) => f.id === asig.facultadId);
                return (
                  <div key={asig.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700">
                    <div className={`w-2 h-10 rounded-full shrink-0 ${fac?.color || 'bg-slate-300'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{asig.nombreCurso}</p>
                      <p className="text-[11px] text-slate-500 truncate">{sala?.nombre} · {asig.diaSemana} {asig.horaInicio} · {asig.profesor}</p>
                    </div>
                    <Badge variant="success" size="xs" dot>Activa</Badge>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: Donut + Activity Feed */}
        <div className="space-y-4">
          {/* Donut: Room types */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Tipos de Sala</h3>
              <Zap className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="flex items-center gap-4">
              <DonutChart
                size={100}
                strokeWidth={12}
                segments={[
                  { value: teoricaCount, color: '#6366f1', label: 'Teórica' },
                  { value: practicaCount, color: '#10b981', label: 'Práctica' },
                  { value: tallerCount, color: '#f59e0b', label: 'Taller' },
                ]}
                centerLabel={`${salas.length}`}
                centerSubLabel="salas"
              />
              <div className="space-y-2 text-xs flex-1">
                {[
                  { label: 'Teóricas', value: teoricaCount, color: 'bg-indigo-500' },
                  { label: 'Prácticas', value: practicaCount, color: 'bg-emerald-500' },
                  { label: 'Talleres', value: tallerCount, color: 'bg-amber-500' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                      <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                    </div>
                    <span className="font-extrabold text-slate-800 dark:text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Faculty usage bars */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm flex flex-col max-h-[200px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Uso por Facultad</h3>
              <button onClick={() => onChangeView('reportes')} className="text-[11px] text-indigo-500 font-bold flex items-center gap-1 hover:underline">
                Ver todo <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {facultyBars.slice(0, 6).map(({ fac, rooms, slots }) => {
                const pct = rooms ? Math.min(Math.round((slots / rooms) * 100), 100) : 0;
                return (
                  <div key={fac.id} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[130px]" title={fac.nombre}>{fac.nombre}</span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">{slots}/{rooms}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full heat-bar ${fac.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm max-h-[200px] overflow-y-auto">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white mb-3">Actividad Reciente</h3>
            <ActivityFeed
              asignaciones={asignaciones}
              salas={salas}
              facultades={facultades}
              maxItems={6}
            />
          </div>
        </div>
      </div>

      {/* Bottom: Room type summary strip */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Salas Teóricas', value: teoricaCount, icon: '🎓', color: 'from-indigo-50 to-indigo-100/50 dark:from-indigo-950/20 dark:to-indigo-900/10 border-indigo-100 dark:border-indigo-900/40' },
          { label: 'Salas Prácticas', value: practicaCount, icon: '🔬', color: 'from-emerald-50 to-emerald-100/50 dark:from-emerald-950/20 dark:to-emerald-900/10 border-emerald-100 dark:border-emerald-900/40' },
          { label: 'Salas Taller', value: tallerCount, icon: '🎨', color: 'from-amber-50 to-amber-100/50 dark:from-amber-950/20 dark:to-amber-900/10 border-amber-100 dark:border-amber-900/40' },
        ].map((item, i) => (
          <div
            key={i}
            onClick={() => onChangeView('salas')}
            className={`cursor-pointer p-4 rounded-2xl bg-gradient-to-br ${item.color} border flex items-center gap-4 hover:shadow-md transition`}
          >
            <span className="text-2xl">{item.icon}</span>
            <div>
              <div className="text-2xl font-extrabold text-slate-800 dark:text-white">{item.value}</div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
