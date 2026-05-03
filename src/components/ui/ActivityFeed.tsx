import React from 'react';
import { Asignacion, Sala, Facultad } from '../../types';
import { CheckCircle2, PlusCircle, Clock, AlertTriangle } from 'lucide-react';

interface ActivityFeedProps {
  asignaciones: Asignacion[];
  salas: Sala[];
  facultades: Facultad[];
  maxItems?: number;
}

interface ActivityItem {
  id: string;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  detail: string;
  time: string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  asignaciones,
  salas,
  facultades,
  maxItems = 8,
}) => {
  // Generate activity from recent assignments
  const items: ActivityItem[] = [];

  // Sort by most recent (using id timestamp)
  const sorted = [...asignaciones].sort((a, b) => {
    const aNum = parseInt(a.id.replace('ASIG-', '')) || 0;
    const bNum = parseInt(b.id.replace('ASIG-', '')) || 0;
    return bNum - aNum;
  });

  sorted.forEach((a) => {
    const sala = salas.find((s) => s.id === a.salaId);
    const fac = facultades.find((f) => f.id === a.facultadId);
    const facShort = fac?.nombre.substring(0, 20) || '—';

    if (a.aprobada) {
      items.push({
        id: `aprob-${a.id}`,
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        iconBg: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600',
        title: `Asignación aprobada: ${a.nombreCurso}`,
        detail: `${sala?.nombre || '—'} · ${a.diaSemana} ${a.horaInicio} · ${facShort}`,
        time: 'Aprobada',
      });
    } else {
      items.push({
        id: `pend-${a.id}`,
        icon: <Clock className="w-3.5 h-3.5" />,
        iconBg: 'bg-amber-100 dark:bg-amber-950/40 text-amber-600',
        title: `Solicitud pendiente: ${a.nombreCurso}`,
        detail: `${a.profesor} · ${a.estudiantes} alumnos · ${facShort}`,
        time: 'Pendiente',
      });
    }
  });

  // Add some synthetic recent activity
  items.push(
    {
      id: 'synth-1',
      icon: <PlusCircle className="w-3.5 h-3.5" />,
      iconBg: 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600',
      title: 'Sistema iniciado',
      detail: 'Datos demo cargados correctamente',
      time: 'Inicio',
    },
    {
      id: 'synth-2',
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
      iconBg: 'bg-rose-100 dark:bg-rose-950/40 text-rose-600',
      title: 'Detección de conflictos',
      detail: `${asignaciones.length} asignaciones verificadas automáticamente`,
      time: 'Automático',
    }
  );

  return (
    <div className="space-y-0">
      {items.slice(0, maxItems).map((item, i) => (
        <div
          key={item.id}
          className={`flex items-start gap-3 py-3 ${i < items.length - 1 ? 'border-b border-slate-100 dark:border-slate-700/40' : ''}`}
        >
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}>
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-white truncate leading-tight">{item.title}</p>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.detail}</p>
          </div>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mt-0.5">{item.time}</span>
        </div>
      ))}
    </div>
  );
};
