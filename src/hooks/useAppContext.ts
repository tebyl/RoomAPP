import { useState, useMemo, useEffect, useCallback } from 'react';
import { Facultad, Sala, Asignacion } from '../types';
import { initialFacultades, initialSalas, initialAsignaciones } from '../data/mockData';

export type ViewType =
  | 'dashboard'
  | 'salas'
  | 'mapa'
  | 'calendario'
  | 'solicitudes'
  | 'conflictos'
  | 'facultades'
  | 'reportes';

export type RoleType = 'admin' | 'gestor' | 'visualizador';
export type DensityType = 'compact' | 'spacious';
export type ThemeType = 'light' | 'dark' | 'system';

const LS_KEY = 'sala-app-state';

interface PersistedState {
  facultades: Facultad[];
  salas: Sala[];
  asignaciones: Asignacion[];
  role: RoleType;
  density: DensityType;
  theme: ThemeType;
}

function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.facultades && parsed.salas) return parsed as PersistedState;
    }
  } catch { /* ignore */ }
  return null;
}

function saveState(state: PersistedState) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
}

export function useAppContext() {
  const persisted = loadState();

  const [facultades, setFacultades] = useState<Facultad[]>(persisted?.facultades || initialFacultades);
  const [salas, setSalas] = useState<Sala[]>(persisted?.salas || initialSalas);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>(persisted?.asignaciones || initialAsignaciones);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [role, setRole] = useState<RoleType>(persisted?.role || 'admin');
  const [density, setDensity] = useState<DensityType>(persisted?.density || 'compact');
  const [theme, setTheme] = useState<ThemeType>(persisted?.theme || 'dark');

  // Persist on data change
  useEffect(() => {
    saveState({ facultades, salas, asignaciones, role, density, theme });
  }, [facultades, salas, asignaciones, role, density, theme]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
    };

    applyTheme();
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [theme]);

  const addFacultad = useCallback((facultad: Facultad) => {
    setFacultades((prev) => [...prev, facultad]);
  }, []);

  const updateFacultad = useCallback((updated: Facultad) => {
    setFacultades((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
  }, []);

  const deleteFacultad = useCallback((id: string) => {
    setFacultades((prev) => prev.filter((f) => f.id !== id));
    setSalas((prev) => prev.filter((s) => s.facultadId !== id));
    setAsignaciones((prev) => prev.filter((a) => a.facultadId !== id));
  }, []);

  const addSala = useCallback((sala: Sala) => {
    setSalas((prev) => [...prev, sala]);
  }, []);

  const updateSala = useCallback((updated: Sala) => {
    setSalas((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  }, []);

  const deleteSala = useCallback((id: string) => {
    setSalas((prev) => prev.filter((s) => s.id !== id));
    setAsignaciones((prev) => prev.filter((a) => a.salaId !== id));
  }, []);

  const addAsignacion = useCallback((asignacion: Asignacion) => {
    setAsignaciones((prev) => [...prev, asignacion]);
  }, []);

  const updateAsignacion = useCallback((updated: Asignacion) => {
    setAsignaciones((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  }, []);

  const deleteAsignacion = useCallback((id: string) => {
    setAsignaciones((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const resetToDemo = useCallback(() => {
    setFacultades(initialFacultades);
    setSalas(initialSalas);
    setAsignaciones(initialAsignaciones);
    localStorage.removeItem(LS_KEY);
  }, []);

  const detectConflicts = useMemo(() => {
    const list: { id: string; msg: string; type: string; a1: Asignacion; a2: Asignacion }[] = [];
    const active = asignaciones.filter((a) => a.aprobada);

    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a1 = active[i];
        const a2 = active[j];

        if (a1.salaId === a2.salaId && a1.diaSemana === a2.diaSemana) {
          const s1 = parseInt(a1.horaInicio.replace(':', ''));
          const e1 = parseInt(a1.horaFin.replace(':', ''));
          const s2 = parseInt(a2.horaInicio.replace(':', ''));
          const e2 = parseInt(a2.horaFin.replace(':', ''));

          if ((s1 >= s2 && s1 < e2) || (e1 > s2 && e1 <= e2) || (s1 <= s2 && e1 >= e2)) {
            list.push({
              id: `${a1.id}-${a2.id}`,
              msg: `Superposición horaria entre [${a1.nombreCurso}] y [${a2.nombreCurso}] el ${a1.diaSemana}`,
              type: 'superposicion',
              a1,
              a2,
            });
          }
        }
      }
    }

    asignaciones.forEach((a) => {
      const s = salas.find((room) => room.id === a.salaId);
      if (s && a.estudiantes > s.capacidad) {
        list.push({
          id: `cap-${a.id}`,
          msg: `Capacidad insuficiente en ${s.nombre} para el curso [${a.nombreCurso}] (${a.estudiantes} alumnos vs ${s.capacidad} capacidad)`,
          type: 'capacidad',
          a1: a,
          a2: a,
        });
      }
    });

    return list;
  }, [asignaciones, salas]);

  return {
    facultades,
    salas,
    asignaciones,
    activeView,
    role,
    density,
    theme,
    setActiveView,
    setRole,
    setDensity,
    setTheme,
    addFacultad,
    updateFacultad,
    deleteFacultad,
    addSala,
    updateSala,
    deleteSala,
    addAsignacion,
    updateAsignacion,
    deleteAsignacion,
    detectConflicts,
    resetToDemo,
  };
}
