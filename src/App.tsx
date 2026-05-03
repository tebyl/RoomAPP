import { useState, useCallback } from 'react';
import { useAppContext, ViewType } from './hooks/useAppContext';
import { Dashboard } from './components/Dashboard';
import { SalasView } from './components/SalasView';
import { CampusMap } from './components/CampusMap';
import { CalendarView } from './components/CalendarView';
import { SolicitudesForm } from './components/SolicitudesForm';
import { ConflictosView } from './components/ConflictosView';
import { FacultadesView } from './components/FacultadesView';
import { ReportesView } from './components/ReportesView';
import { ToastContainer, ToastMessage } from './components/ui/Toast';
import { GlobalSearch } from './components/ui/GlobalSearch';
import {
  LayoutDashboard, Map, Calendar, Grid3X3, FilePlus, AlertOctagon,
  Building2, BarChart3, UserCheck, Zap, Menu, X, Compass,
  LayoutGrid, Sun, Moon, Monitor
} from 'lucide-react';

export default function App() {
  const {
    facultades, salas, asignaciones, activeView, role, density, theme,
    setActiveView, setRole, setDensity, setTheme,
    addFacultad, updateFacultad, deleteFacultad,
    addSala, updateSala, deleteSala,
    addAsignacion, updateAsignacion, deleteAsignacion,
    detectConflicts, resetToDemo,
  } = useAppContext();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    setToasts((prev) => [...prev, { ...toast, id: `toast-${Date.now()}-${Math.random()}` }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleApprove = (asig: any) => {
    updateAsignacion({ ...asig, aprobada: true });
    addToast({ type: 'success', title: '✅ Asignación aprobada', message: `"${asig.nombreCurso}" ha sido confirmada.` });
  };

  const handleDeny = (id: string) => {
    const asig = asignaciones.find((a) => a.id === id);
    deleteAsignacion(id);
    addToast({ type: 'error', title: '🗑️ Solicitud rechazada', message: asig ? `"${asig.nombreCurso}" fue eliminada.` : '' });
  };

  const handleAddAsignacion = (asig: any) => {
    addAsignacion(asig);
    addToast({
      type: asig.aprobada ? 'success' : 'info',
      title: asig.aprobada ? '✅ Asignación creada' : '⏳ Solicitud enviada',
      message: asig.aprobada ? `"${asig.nombreCurso}" asignado directamente.` : `"${asig.nombreCurso}" pendiente de aprobación.`,
    });
  };

  const handleDeleteAsignacion = (id: string) => {
    const asig = asignaciones.find((a) => a.id === id);
    deleteAsignacion(id);
    addToast({ type: 'warning', title: '🗑️ Asignación eliminada', message: asig ? `"${asig.nombreCurso}" fue removida.` : '' });
  };

  const handleDeleteSala = (id: string) => {
    const sala = salas.find((s) => s.id === id);
    deleteSala(id);
    addToast({ type: 'warning', title: 'Sala eliminada', message: sala ? `${sala.nombre} fue eliminada.` : '' });
  };

  const handleDeleteFacultad = (id: string) => {
    const fac = facultades.find((f) => f.id === id);
    deleteFacultad(id);
    addToast({ type: 'error', title: 'Facultad eliminada', message: fac ? `${fac.nombre} y sus salas fueron removidas.` : '' });
  };

  const handleResetDemo = () => {
    resetToDemo();
    addToast({ type: 'info', title: '🔄 Datos reiniciados', message: 'Se restauraron los datos demo originales.' });
  };

  const handleSelectSalaFromSearch = (_s: any) => {
    setActiveView('salas');
  };

  const handleSelectFacFromSearch = (_f: any) => {
    setActiveView('facultades');
  };

  const navigation: { id: ViewType; name: string; icon: any; emoji: string }[] = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, emoji: '📊' },
    { id: 'salas', name: 'Listado de Salas', icon: Grid3X3, emoji: '🏫' },
    { id: 'mapa', name: 'Mapa del Campus', icon: Map, emoji: '🗺️' },
    { id: 'calendario', name: 'Calendario Semanal', icon: Calendar, emoji: '📅' },
    { id: 'solicitudes', name: 'Nueva Asignación', icon: FilePlus, emoji: '➕' },
    { id: 'conflictos', name: 'Resolución de Conflictos', icon: AlertOctagon, emoji: '⚠️' },
    { id: 'facultades', name: 'Facultades / Dptos.', icon: Building2, emoji: '🏛️' },
    { id: 'reportes', name: 'Reportes', icon: BarChart3, emoji: '📈' },
  ];

  const navGroups = [
    { label: 'Principal', items: navigation.slice(0, 1) },
    { label: 'Gestión de Espacio', items: navigation.slice(1, 5) },
    { label: 'Administración', items: navigation.slice(5) },
  ];

  const themeIcons = { light: Sun, dark: Moon, system: Monitor };
  const themeOrder: Array<typeof theme> = ['light', 'dark', 'system'];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-slate-900 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800">
          <div className="w-9 h-9 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-white leading-none">Sala APP</h1>
            <p className="text-[10px] text-indigo-400 font-bold tracking-wider uppercase mt-0.5">v3.0 · Interactivo</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-3 mb-1">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  const hasAlert = item.id === 'conflictos' && detectConflicts.length > 0;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveView(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
                        isActive
                          ? 'bg-indigo-600 text-white nav-active-glow'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.name}</span>
                      {hasAlert && (
                        <span className="ml-auto min-w-[20px] h-5 bg-rose-500 text-white rounded-full text-[9px] font-black flex items-center justify-center px-1 pulse-ring shrink-0">
                          {detectConflicts.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom settings */}
        <div className="p-3 border-t border-slate-800 space-y-3">
          {/* Theme toggle */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5 px-1">Tema</p>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-800 rounded-xl">
              {themeOrder.map((t) => {
                const TIcon = themeIcons[t];
                return (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`py-1.5 text-[10px] font-bold rounded-lg transition flex items-center justify-center gap-1 ${
                      theme === t ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'
                    }`}
                    title={t === 'light' ? 'Claro' : t === 'dark' ? 'Oscuro' : 'Sistema'}
                  >
                    <TIcon className="w-3 h-3" />
                    <span className="hidden xl:inline">{t === 'light' ? 'Claro' : t === 'dark' ? 'Oscuro' : 'Auto'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Density */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5 px-1">Densidad</p>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-800 rounded-xl">
              {(['compact', 'spacious'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDensity(d)}
                  className={`py-1.5 text-[10px] font-bold rounded-lg transition flex items-center justify-center gap-1 ${
                    density === d ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {d === 'compact' ? <><Zap className="w-3 h-3" /> <span className="hidden xl:inline">Compacta</span></> : <><LayoutGrid className="w-3 h-3" /> <span className="hidden xl:inline">Espaciosa</span></>}
                </button>
              ))}
            </div>
          </div>

          {/* Role */}
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5 px-1">Rol de Usuario</p>
            <div className="relative">
              <UserCheck className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as any);
                  addToast({ type: 'info', title: 'Rol cambiado', message: `Ahora eres: ${e.target.value}` });
                }}
                className="w-full pl-8 pr-2 py-2 text-[11px] font-bold bg-slate-800 border border-slate-700 text-slate-200 rounded-xl outline-none cursor-pointer hover:border-slate-500 transition"
              >
                <option value="admin">👑 Administrador</option>
                <option value="gestor">🔧 Gestor de Salas</option>
                <option value="visualizador">👁 Visualizador</option>
              </select>
            </div>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-1 text-center">
            {[
              { label: 'Salas', value: salas.length },
              { label: 'Cursos', value: asignaciones.filter(a => a.aprobada).length },
              { label: 'Conflict.', value: detectConflicts.length },
            ].map((item, i) => (
              <div key={i} className="bg-slate-800 rounded-xl py-2">
                <p className={`text-sm font-extrabold ${item.label === 'Conflict.' && item.value > 0 ? 'text-rose-400' : 'text-white'}`}>{item.value}</p>
                <p className="text-[8px] font-bold text-slate-500 uppercase">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        {/* Top header */}
        <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 font-medium hidden sm:block">Sala APP</span>
              <span className="text-slate-300 hidden sm:block">/</span>
              <span className="font-bold text-slate-800 dark:text-white">
                {navigation.find(n => n.id === activeView)?.name || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GlobalSearch
              salas={salas}
              facultades={facultades}
              asignaciones={asignaciones}
              onSelectSala={handleSelectSalaFromSearch}
              onSelectFacultad={handleSelectFacFromSearch}
              onSelectView={(view) => setActiveView(view as ViewType)}
            />

            {detectConflicts.length > 0 && (
              <button
                onClick={() => setActiveView('conflictos')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-xl text-[11px] font-bold transition hover:bg-rose-100"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{detectConflicts.length} conflicto{detectConflicts.length !== 1 ? 's' : ''}</span>
              </button>
            )}

            {/* Theme toggle for mobile (hidden on desktop since it's in sidebar) */}
            <div className="lg:hidden flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
              <button onClick={() => setTheme('light')} className={`p-1.5 rounded-lg transition ${theme === 'light' ? 'bg-white dark:bg-slate-700 shadow-sm text-amber-500' : 'text-slate-400'}`}>
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setTheme('dark')} className={`p-1.5 rounded-lg transition ${theme === 'dark' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-500' : 'text-slate-400'}`}>
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-500">Rol:</span>
              <span className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
                {role === 'admin' ? '👑 Admin' : role === 'gestor' ? '🔧 Gestor' : '👁 Visualizador'}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className={`flex-1 p-4 md:p-6 ${density === 'compact' ? '' : 'md:p-8'}`}>
          {activeView === 'dashboard' && (
            <Dashboard
              facultades={facultades}
              salas={salas}
              asignaciones={asignaciones}
              onApprove={handleApprove}
              onDeny={handleDeny}
              onChangeView={setActiveView}
              onResetDemo={handleResetDemo}
              conflicts={detectConflicts}
              density={density}
              role={role}
            />
          )}
          {activeView === 'salas' && (
            <SalasView
              salas={salas} facultades={facultades}
              onAddSala={(s) => { addSala(s); addToast({ type: 'success', title: 'Sala creada', message: `${s.nombre} agregada correctamente.` }); }}
              onUpdateSala={(s) => { updateSala(s); addToast({ type: 'info', title: 'Sala actualizada', message: `${s.nombre} fue modificada.` }); }}
              onDeleteSala={handleDeleteSala}
              density={density} role={role}
            />
          )}
          {activeView === 'mapa' && (
            <CampusMap salas={salas} facultades={facultades} asignaciones={asignaciones} onSelectSala={() => setActiveView('salas')} density={density} />
          )}
          {activeView === 'calendario' && (
            <CalendarView salas={salas} asignaciones={asignaciones} facultades={facultades} onChangeView={setActiveView} density={density} />
          )}
          {activeView === 'solicitudes' && (
            <SolicitudesForm salas={salas} facultades={facultades} asignaciones={asignaciones} onAddAsignacion={handleAddAsignacion} density={density} role={role} />
          )}
          {activeView === 'conflictos' && (
            <ConflictosView conflicts={detectConflicts} onDeleteAsignacion={handleDeleteAsignacion} density={density} />
          )}
          {activeView === 'facultades' && (
            <FacultadesView
              facultades={facultades}
              onAddFacultad={(f) => { addFacultad(f); addToast({ type: 'success', title: 'Facultad creada', message: `${f.nombre} fue registrada.` }); }}
              onUpdateFacultad={updateFacultad}
              onDeleteFacultad={handleDeleteFacultad}
              density={density} role={role}
            />
          )}
          {activeView === 'reportes' && (
            <ReportesView salas={salas} facultades={facultades} asignaciones={asignaciones} density={density} />
          )}
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-slate-900 flex flex-col overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 rounded-xl flex items-center justify-center text-white">
                  <Compass className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-white text-sm">Sala APP</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                    {item.id === 'conflictos' && detectConflicts.length > 0 && (
                      <span className="ml-auto px-1.5 py-0.5 bg-rose-500 text-white rounded-full text-[9px] font-black">{detectConflicts.length}</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-800 space-y-2">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full px-3 py-2 text-xs font-bold bg-slate-800 border border-slate-700 text-slate-200 rounded-xl outline-none"
              >
                <option value="admin">👑 Administrador</option>
                <option value="gestor">🔧 Gestor</option>
                <option value="visualizador">👁 Visualizador</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom tab bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-40 safe-area-bottom">
        <div className="flex items-center justify-around py-2 px-1">
          {navigation.slice(0, 5).map((item) => {
            const isActive = activeView === item.id;
            const hasAlert = item.id === 'conflictos' && detectConflicts.length > 0;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className="flex flex-col items-center gap-0.5 min-w-0 px-2 py-1 relative"
              >
                <span className="text-lg">{item.emoji}</span>
                <span className={`text-[9px] font-bold ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>
                  {item.id === 'calendario' ? 'Calend.' : item.id === 'solicitudes' ? 'Asignar' : item.name.split(' ')[0]}
                </span>
                {isActive && <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />}
                {hasAlert && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-rose-500 text-white rounded-full text-[7px] font-black flex items-center justify-center pulse-ring">
                    {detectConflicts.length}
                  </span>
                )}
              </button>
            );
          })}
          {/* More menu */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center gap-0.5 px-2 py-1"
          >
            <Menu className="w-5 h-5 text-slate-400" />
            <span className="text-[9px] font-bold text-slate-400">Más</span>
          </button>
        </div>
      </div>

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
