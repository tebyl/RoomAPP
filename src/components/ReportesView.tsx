import React, { useState } from 'react';
import { Asignacion, Sala, Facultad } from '../types';
import { CalendarDays, BarChart2, Layers, TrendingUp, Download, Users, CheckCircle2 } from 'lucide-react';
import { DonutChart } from './ui/DonutChart';
import { Badge } from './ui/Badge';

interface ReportesViewProps {
  salas: Sala[];
  facultades: Facultad[];
  asignaciones: Asignacion[];
  density: 'compact' | 'spacious';
}

const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const DONUT_COLORS: Record<string, string> = {
  'FAC-ENG': '#10b981',
  'FAC-MED': '#f43f5e',
  'FAC-ART': '#f59e0b',
  'FAC-LAW': '#6366f1',
  'FAC-BUS': '#3b82f6',
  'FAC-ARC': '#14b8a6',
  'FAC-EDU': '#06b6d4',
  'FAC-SCI': '#84cc16',
  'FAC-COM': '#d946ef',
  'FAC-PSY': '#a855f7',
};

export const ReportesView: React.FC<ReportesViewProps> = ({
  salas,
  facultades,
  asignaciones,
  density,
}) => {
  const [selectedFacultad, setSelectedFacultad] = useState<string>('Todas');

  const filteredAsig = selectedFacultad === 'Todas' ? asignaciones : asignaciones.filter((a) => a.facultadId === selectedFacultad);
  const approvedAsig = filteredAsig.filter((a) => a.aprobada);

  // Usage distribution per weekday
  const weekdayStats = dias.map((d) => {
    const total = approvedAsig.filter((a) => a.diaSemana === d).length;
    return { dia: d, total };
  });
  const maxSlots = Math.max(...weekdayStats.map((d) => d.total), 1);

  // Equipment stats
  const equipmentStats = [
    { label: '📽️ Proyector HD', total: salas.filter((s) => s.equipamiento.includes('Proyector HD')).length },
    { label: '❄️ Aire Acondicionado', total: salas.filter((s) => s.equipamiento.includes('Aire Acondicionado')).length },
    { label: '💻 Computadores', total: salas.filter((s) => s.equipamiento.includes('Computadores Alumno')).length },
    { label: '🖥️ Pizarra Inteligente', total: salas.filter((s) => s.equipamiento.includes('Pizarra Inteligente')).length },
    { label: '🔬 Microscopios', total: salas.filter((s) => s.equipamiento.includes('Microscopios')).length },
    { label: '♿ Accesibles', total: salas.filter((s) => s.accesible).length },
  ];
  const maxEquip = Math.max(...equipmentStats.map((e) => e.total), 1);

  // Faculty distribution for donut
  const donutData = facultades.map((fac) => ({
    label: fac.nombre,
    value: approvedAsig.filter((a) => a.facultadId === fac.id).length,
    color: DONUT_COLORS[fac.id] || '#94a3b8',
  })).filter((d) => d.value > 0);

  // Aggregate KPIs
  const totalStudents = approvedAsig.reduce((acc, a) => acc + a.estudiantes, 0);
  const avgCapacity = salas.length ? Math.round(salas.reduce((acc, s) => acc + s.capacidad, 0) / salas.length) : 0;
  const utilizationRate = salas.length ? Math.min(Math.round((approvedAsig.length / (salas.length * 5)) * 100), 100) : 0;

  return (
    <div className={`space-y-6 animate-fade-slide-up ${density === 'compact' ? '' : 'py-2'}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Reportes y Estadísticas</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Análisis integral del uso de infraestructura universitaria.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedFacultad}
            onChange={(e) => setSelectedFacultad(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
          >
            <option value="Todas">Todas las Facultades</option>
            {facultades.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}
          </select>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition">
            <Download className="w-3.5 h-3.5" />
            Exportar
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Asignaciones', value: approvedAsig.length, icon: CheckCircle2, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
          { label: 'Alumnos Atendidos', value: totalStudents.toLocaleString('es-CL'), icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
          { label: 'Cap. Promedio / Sala', value: `${avgCapacity} pers.`, icon: Layers, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950/30' },
          { label: 'Tasa de Utilización', value: `${utilizationRate}%`, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex items-center gap-3">
            <div className={`w-10 h-10 ${kpi.bg} ${kpi.color} rounded-xl flex items-center justify-center shrink-0`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-slate-800 dark:text-white">{kpi.value}</p>
              <p className="text-[11px] text-slate-400 font-semibold">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donut chart: Faculty distribution */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Cursos por Facultad</h3>
          </div>
          {donutData.length > 0 ? (
            <>
              <div className="flex justify-center mb-4">
                <DonutChart
                  segments={donutData}
                  size={150}
                  strokeWidth={20}
                  centerLabel={`${approvedAsig.length}`}
                  centerSubLabel="cursos"
                />
              </div>
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {donutData.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                      <span className="text-slate-600 dark:text-slate-400 truncate">{d.label}</span>
                    </div>
                    <Badge variant="neutral" size="xs">{d.value}</Badge>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-10 text-slate-400 text-sm">Sin datos para el filtro seleccionado</div>
          )}
        </div>

        {/* Weekly occupation bar chart */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <CalendarDays className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Ocupación por Día</h3>
          </div>
          <div className="space-y-3">
            {weekdayStats.map((stat, i) => {
              const pct = Math.round((stat.total / maxSlots) * 100);
              const heatColor = pct === 0 ? 'bg-slate-200 dark:bg-slate-700' : pct < 40 ? 'bg-blue-400' : pct < 70 ? 'bg-indigo-500' : 'bg-violet-600';
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 w-20">{stat.dia}</span>
                    <div className="flex-1 mx-3 h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full heat-bar ${heatColor} transition-all duration-700`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-500 w-8 text-right">{stat.total}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center gap-3 text-[10px] font-semibold text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-400 inline-block"/> Bajo</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block"/> Medio</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-violet-600 inline-block"/> Alto</span>
          </div>
        </div>

        {/* Equipment availability */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Infraestructura Disponible</h3>
          </div>
          <div className="space-y-3">
            {equipmentStats.map((stat, i) => {
              const pct = Math.round((stat.total / maxEquip) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-[140px]">{stat.label}</span>
                    <span className="text-xs font-bold text-slate-500 shrink-0 ml-2">{stat.total} salas</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full heat-bar"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full table: Faculty detail */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Detalle por Facultad</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900 text-left">
                <th className="px-5 py-3 text-[11px] font-black text-slate-400 uppercase tracking-wider">Facultad</th>
                <th className="px-5 py-3 text-[11px] font-black text-slate-400 uppercase tracking-wider">Salas</th>
                <th className="px-5 py-3 text-[11px] font-black text-slate-400 uppercase tracking-wider">Cap. Prom.</th>
                <th className="px-5 py-3 text-[11px] font-black text-slate-400 uppercase tracking-wider">Cursos</th>
                <th className="px-5 py-3 text-[11px] font-black text-slate-400 uppercase tracking-wider">Alumnos</th>
                <th className="px-5 py-3 text-[11px] font-black text-slate-400 uppercase tracking-wider">Utilización</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {facultades.map((f) => {
                const sList = salas.filter((s) => s.facultadId === f.id);
                const avgCap = sList.length ? Math.round(sList.reduce((acc, s) => acc + s.capacidad, 0) / sList.length) : 0;
                const fAsig = approvedAsig.filter((a) => a.facultadId === f.id);
                const students = fAsig.reduce((acc, a) => acc + a.estudiantes, 0);
                const utiliz = sList.length ? Math.min(Math.round((fAsig.length / (sList.length * 5)) * 100), 100) : 0;
                return (
                  <tr key={f.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${f.color}`} />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[180px]">{f.nombre}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 font-semibold">{sList.length}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 font-semibold">{avgCap} pers.</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={fAsig.length > 0 ? 'default' : 'neutral'} size="xs">{fAsig.length}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-slate-700 dark:text-slate-200">{students.toLocaleString('es-CL')}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${utiliz > 70 ? 'bg-rose-500' : utiliz > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${utiliz}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{utiliz}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
