import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { Organization, TenantDataBundle, UserRole } from '../../types/legalOs';
import type { ServerStatus } from '../../lib/api';
import {
  calculateFocusMetrics,
  daysElapsedSince,
  getAsuncionDateParts,
} from '../../lib/paraguay';
import type { NavSection } from '../common/UniversalSearchModal';

interface TerminalShellProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  organizations: Organization[];
  activeOrgId: string;
  onChangeOrg: (orgId: string) => void;
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  data: TenantDataBundle;
  serverStatus: ServerStatus | null;
  onOpenSearch: () => void;
  onOpenQuickNote: () => void;
  userDisplayName?: string;
  userEmail?: string;
  onSignOut?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Centro de Mando', sub: 'Dashboard · Command', icon: LayoutDashboard },
  { id: 'work', label: 'Práctica & War Room', sub: 'Asuntos · Follow-Ups', icon: Briefcase },
  { id: 'intelligence', label: 'Inteligencia IA', sub: 'Partner · BACN · Pruebas', icon: Sparkles },
  { id: 'knowledge', label: 'Conocimiento', sub: 'Vault · Decisiones', icon: BookOpen },
  { id: 'clients', label: 'Clientes & Voz', sub: 'Reuniones · Portal', icon: Users },
  { id: 'business', label: 'Finanzas & Tiempo', sub: 'Ley 1376 · Horas · CRM', icon: Wallet },
  { id: 'control', label: 'Control & Radar PY', sub: 'Plazos · CSJ · Ley 7593', icon: ShieldAlert },
  { id: 'admin', label: 'Administración', sub: 'Tenants · Matriz 25', icon: Building2 },
];

const ROLES: UserRole[] = [
  'Socio Administrador',
  'Abogado',
  'Procurador',
  'Asistente',
  'Finanzas',
  'Auditor',
  'Cliente Externo',
];

export const TerminalShell: React.FC<TerminalShellProps> = ({
  activeSection,
  onSelectSection,
  theme,
  onToggleTheme,
  organizations,
  activeOrgId,
  onChangeOrg,
  activeRole,
  onChangeRole,
  data,
  serverStatus,
  onOpenSearch,
  onOpenQuickNote,
  userDisplayName,
  userEmail,
  onSignOut,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [clock, setClock] = useState(() => getAsuncionDateParts());

  useEffect(() => {
    const id = setInterval(() => setClock(getAsuncionDateParts()), 30000);
    return () => clearInterval(id);
  }, []);

  const metrics = calculateFocusMetrics(data);
  const activeOrg = organizations.find((o) => o.id === activeOrgId);

  const overdueFollowupList = data.followups.filter(
    (f) => f.estado !== 'Resuelto' && daysElapsedSince(f.fechaInicio) >= f.alertaDias
  );
  const unvalidatedDeadlineList = data.deadlines.filter(
    (d) => d.estado === 'Pendiente de validación'
  );
  const criticalTaskList = data.tasks.filter(
    (t) => t.estado !== 'Completada' && t.prioridad === 'Crítico'
  );
  const totalAlerts =
    overdueFollowupList.length +
    unvalidatedDeadlineList.length +
    criticalTaskList.length;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--bc-bg)] text-[var(--bc-text)]">
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--bc-border)] bg-[var(--bc-card)] transition-all duration-200 ${
            collapsed ? 'w-[74px]' : 'w-[256px]'
          }`}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--bc-border)]">
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-display font-bold tracking-tight text-base text-[var(--bc-text)] whitespace-nowrap">
                  BLACK <span className="text-[var(--bc-copper)]">&amp;</span> COPPER
                </div>
                <div className="text-[11px] text-[var(--bc-muted)] truncate">
                  Legal OS Elite · Paraguay
                </div>
              </div>
            )}
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="p-2 rounded-lg text-[var(--bc-muted)] hover:text-[var(--bc-text)] hover:bg-[var(--bc-surface)] transition-colors"
              title={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
              aria-label="Alternar barra lateral"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto terminal-scroll p-2.5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  title={item.label}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                    isActive
                      ? 'bg-[var(--bc-surface)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                      : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)] hover:bg-[var(--bc-surface)]/60 border border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[var(--bc-copper)]' : ''
                    }`}
                  />
                  {!collapsed && (
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium leading-tight truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[var(--bc-muted)] truncate">
                        {item.sub}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </nav>

          {!collapsed && (
            <div className="p-3 border-t border-[var(--bc-border)] space-y-2">
              <button
                onClick={onOpenQuickNote}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-[var(--bc-copper)] text-white hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nota Rápida (Ctrl+N)</span>
              </button>
              {userEmail && (
                <div className="pt-2 border-t border-[var(--bc-border)] flex items-center justify-between gap-2 text-[11px]">
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--bc-text)] truncate">
                      {userDisplayName || 'Sesión Google'}
                    </div>
                    <div className="text-[var(--bc-muted)] truncate">
                      {userEmail}
                    </div>
                  </div>
                  {onSignOut && (
                    <button
                      onClick={onSignOut}
                      title="Cerrar sesión"
                      aria-label="Cerrar sesión"
                      className="p-1.5 rounded-lg border border-[var(--bc-border)] text-[var(--bc-muted)] hover:text-rose-500 hover:border-rose-500/40 shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-xs flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="w-72 h-full bg-[var(--bc-card)] border-r border-[var(--bc-border)] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--bc-border)]">
                <div className="font-display font-bold text-base">
                  BLACK <span className="text-[var(--bc-copper)]">&amp;</span> COPPER
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-[var(--bc-muted)]"
                  aria-label="Cerrar menú"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left ${
                        isActive
                          ? 'bg-[var(--bc-surface)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                          : 'text-[var(--bc-muted)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Persistent Strategic Header */}
          <header className="h-16 shrink-0 px-4 lg:px-6 border-b border-[var(--bc-border)] bg-[var(--bc-card)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[var(--bc-border)] text-[var(--bc-text)]"
                aria-label="Abrir navegación"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="hidden sm:flex items-center gap-2 min-w-0">
                <select
                  value={activeOrgId}
                  onChange={(e) => onChangeOrg(e.target.value)}
                  aria-label="Estudio o Tenant Activo"
                  className="bg-[var(--bc-surface)] border border-[var(--bc-border)] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--bc-text)] max-w-[200px] truncate focus:outline-none focus:border-[var(--bc-copper)]"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.nombre}
                    </option>
                  ))}
                </select>
                {activeOrg?.isDemo && (
                  <span className="text-[11px] font-mono-tabular font-semibold text-[var(--bc-copper)] whitespace-nowrap">
                    DEMO
                  </span>
                )}
              </div>

              <select
                value={activeRole}
                onChange={(e) => onChangeRole(e.target.value as UserRole)}
                aria-label="Rol RBAC Activo"
                className="hidden md:block bg-[var(--bc-surface)] border border-[var(--bc-border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--bc-muted)] focus:outline-none focus:border-[var(--bc-copper)]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    Rol: {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Universal Search Trigger */}
            <button
              onClick={onOpenSearch}
              className="flex-1 max-w-md flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs text-[var(--bc-muted)] hover:border-[var(--bc-copper)]/50 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Buscar clientes, asuntos, argumentos, plazos...
                </span>
              </span>
              <span className="hidden sm:inline font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[var(--bc-card)] border border-[var(--bc-border)] shrink-0">
                ⌘K
              </span>
            </button>

            {/* Right Controls: Focus Score, Alerts, Theme Toggle */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden xl:flex items-center gap-3 pr-2 border-r border-[var(--bc-border)]">
                <div className="text-right">
                  <div className="text-[10px] text-[var(--bc-muted)]">
                    Focus Score
                  </div>
                  <div className="font-mono-tabular text-sm font-bold text-[var(--bc-copper)]">
                    {metrics.focusScore !== null ? `${metrics.focusScore}%` : '—'}
                  </div>
                </div>
              </div>

              <div className="relative">
                <button
                  onClick={() => setAlertsOpen((o) => !o)}
                  className="relative p-2 rounded-lg border border-[var(--bc-border)] bg-[var(--bc-surface)] text-[var(--bc-text)] hover:border-[var(--bc-copper)]/50 transition-colors"
                  aria-label="Centro de alertas"
                >
                  <Bell className="w-4 h-4" />
                  {totalAlerts > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--bc-copper)] text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center">
                      {totalAlerts}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] shadow-2xl z-40 p-3 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-[var(--bc-border)] pb-2">
                      <span className="text-xs font-semibold">
                        Centro de Alertas ({totalAlerts})
                      </span>
                      <button
                        onClick={() => setAlertsOpen(false)}
                        className="text-xs text-[var(--bc-muted)] hover:text-[var(--bc-text)]"
                      >
                        Cerrar
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto terminal-scroll space-y-2 text-xs">
                      {totalAlerts === 0 ? (
                        <div className="py-4 text-center text-[var(--bc-muted)]">
                          Sin alertas críticas o vencidas pendientes.
                        </div>
                      ) : (
                        <>
                          {unvalidatedDeadlineList.map((d) => (
                            <button
                              key={d.id}
                              onClick={() => {
                                onSelectSection('control');
                                setAlertsOpen(false);
                              }}
                              className="w-full text-left p-2 rounded-lg bg-[var(--bc-surface)] hover:border-[var(--bc-copper)]/50 border border-transparent"
                            >
                              <div className="text-[var(--bc-copper)] font-medium">
                                Plazo sin validación humana · {d.fechaVencimiento}
                              </div>
                              <div className="truncate">{d.titulo}</div>
                            </button>
                          ))}
                          {criticalTaskList.map((t) => (
                            <button
                              key={t.id}
                              onClick={() => {
                                onSelectSection('overview');
                                setAlertsOpen(false);
                              }}
                              className="w-full text-left p-2 rounded-lg bg-[var(--bc-surface)]"
                            >
                              <div className="text-amber-500 font-medium">
                                Tarea crítica · {t.fechaLimite}
                              </div>
                              <div className="truncate">{t.titulo}</div>
                            </button>
                          ))}
                          {overdueFollowupList.map((f) => (
                            <button
                              key={f.id}
                              onClick={() => {
                                onSelectSection('work');
                                setAlertsOpen(false);
                              }}
                              className="w-full text-left p-2 rounded-lg bg-[var(--bc-surface)]"
                            >
                              <div className="text-rose-500 font-medium">
                                Seguimiento {daysElapsedSince(f.fechaInicio)} días ({f.categoria})
                              </div>
                              <div className="truncate">{f.titulo}</div>
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={onToggleTheme}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--bc-border)] bg-[var(--bc-surface)] text-xs font-medium text-[var(--bc-text)] hover:border-[var(--bc-copper)]/50 transition-colors whitespace-nowrap shrink-0"
                aria-label="Cambiar entre modo oscuro y claro"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
                    <span className="hidden sm:inline">Modo Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
                    <span className="hidden sm:inline">Modo Oscuro</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 min-h-0 overflow-hidden p-4 lg:p-5 flex flex-col">
            {children}
          </main>

          {/* Compact Executive Status Bar */}
          <footer className="h-9 shrink-0 px-4 lg:px-6 border-t border-[var(--bc-border)] bg-[var(--bc-card)] flex items-center justify-between text-[11px] text-[var(--bc-muted)] gap-4 overflow-x-auto">
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span className="font-medium text-[var(--bc-text)]">
                {activeOrg?.nombre || 'Sin organización'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Rol: {activeRole}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {clock.weekday} {clock.fullDate} · {clock.time} (America/Asuncion)
              </span>
            </div>

            <div className="flex items-center gap-3 whitespace-nowrap">
              <span>
                IA Investigación:{' '}
                <strong className="text-[var(--bc-text)]">
                  {serverStatus?.geminiConfigured
                    ? 'Gemini Grounding Activo'
                    : 'Requiere GEMINI_API_KEY'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Judicial: Modo Manual + Enlaces CSJ/BACN</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
