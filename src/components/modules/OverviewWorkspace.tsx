import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Task, TenantDataBundle } from '../../types/legalOs';
import {
  calculateFocusMetrics,
  daysElapsedSince,
  formatGuaranies,
  getAsuncionDateParts,
} from '../../lib/paraguay';
import type { NavSection } from '../common/UniversalSearchModal';

interface OverviewWorkspaceProps {
  data: TenantDataBundle;
  initialTab?: string;
  onCreateTask: (task: Partial<Task>) => Promise<void>;
  onUpdateTask: (id: string, patch: Partial<Task>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onNavigate: (section: NavSection, tab?: string) => void;
}

export const OverviewWorkspace: React.FC<OverviewWorkspaceProps> = ({
  data,
  initialTab,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'dashboard' | 'command' | 'agenda'>(
    initialTab === 'command' ? 'command' : 'dashboard'
  );
  const [priorityFilter, setPriorityFilter] = useState<string>('Todas');
  const [showFormula, setShowFormula] = useState(false);

  // New Task form
  const [showNewForm, setShowNewForm] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<Task['prioridad']>('Crítico');
  const [fechaLimite, setFechaLimite] = useState(getAsuncionDateParts().isoToday);
  const [responsable, setResponsable] = useState('Dra. Sofía Mendoza');
  const [matterId, setMatterId] = useState('');
  const [objetivoSemanal, setObjetivoSemanal] = useState(true);
  const [saving, setSaving] = useState(false);

  const metrics = useMemo(() => calculateFocusMetrics(data), [data]);
  const { isoToday } = getAsuncionDateParts();

  const totalBilledPaid = useMemo(
    () =>
      data.payments
        .filter((p) => p.moneda === 'PYG')
        .reduce((acc, p) => acc + p.montoPagado, 0),
    [data.payments]
  );

  const totalPendingPayments = useMemo(
    () =>
      data.payments
        .filter((p) => p.moneda === 'PYG')
        .reduce((acc, p) => acc + Math.max(0, p.montoAcordado - p.montoPagado), 0),
    [data.payments]
  );

  const billableHours = useMemo(() => {
    const secs = data.timeEntries
      .filter((t) => t.facturable)
      .reduce((acc, t) => acc + t.duracionSegundos, 0);
    return (secs / 3600).toFixed(1);
  }, [data.timeEntries]);

  const activeClients = data.clients.filter((c) => c.estado === 'Activo').length;
  const openFollowups = data.followups.filter((f) => f.estado !== 'Resuelto').length;
  const meetingsToday = data.meetings.filter((m) =>
    m.fecha.startsWith(isoToday)
  ).length;
  const activeOpportunities = data.proposals.filter(
    (p) => p.estado === 'Enviada' || p.estado === 'Negociando'
  ).length;

  const filteredTasks = useMemo(() => {
    return data.tasks.filter((t) =>
      priorityFilter === 'Todas' ? true : t.prioridad === priorityFilter
    );
  }, [data.tasks, priorityFilter]);

  const upcoming7Days = useMemo(() => {
    const todayDate = new Date(isoToday);
    const limitDate = new Date(todayDate);
    limitDate.setDate(limitDate.getDate() + 7);
    const limitStr = limitDate.toISOString().slice(0, 10);

    const taskItems = data.tasks
      .filter((t) => t.estado !== 'Completada' && t.fechaLimite <= limitStr)
      .map((t) => ({
        id: `t_${t.id}`,
        fecha: t.fechaLimite,
        tipo: `Tarea (${t.prioridad})`,
        titulo: t.titulo,
        responsable: t.responsable,
      }));

    const deadlineItems = data.deadlines
      .filter((d) => d.estado !== 'Cumplido' && d.fechaVencimiento <= limitStr)
      .map((d) => ({
        id: `d_${d.id}`,
        fecha: d.fechaVencimiento,
        tipo: `Plazo (${d.estado})`,
        titulo: d.titulo,
        responsable: d.responsable,
      }));

    return [...taskItems, ...deadlineItems].sort((a, b) =>
      a.fecha.localeCompare(b.fecha)
    );
  }, [data.tasks, data.deadlines, isoToday]);

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim()) return;
    setSaving(true);
    try {
      await onCreateTask({
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        prioridad,
        estado: 'Pendiente',
        fechaLimite,
        responsable: responsable.trim() || 'Abogado Titular',
        matterId: matterId || undefined,
        objetivoSemanal,
      });
      setTitulo('');
      setDescripcion('');
      setShowNewForm(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      {/* Compact Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold text-[var(--bc-text)]">
            Centro de Mando Ejecutivo
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Control diario calculado exclusivamente sobre registros reales del estudio
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('dashboard')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'dashboard'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Executive Dashboard
          </button>
          <button
            onClick={() => setTab('command')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'command'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Command Center ({data.tasks.filter((t) => t.estado !== 'Completada').length})
          </button>
          <button
            onClick={() => setTab('agenda')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'agenda'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Próximos 7 Días ({upcoming7Days.length})
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 shrink-0">
        <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
          <div className="flex items-center justify-between text-xs text-[var(--bc-muted)]">
            <span>Focus Score</span>
            <button
              onClick={() => setShowFormula((s) => !s)}
              title="Ver fórmula de cálculo"
              className="hover:text-[var(--bc-copper)]"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--bc-copper)]">
            {metrics.focusScore !== null ? `${metrics.focusScore}%` : 'Sin datos'}
          </div>
          <div className="text-[11px] text-[var(--bc-muted)]">
            Salud operativa: {metrics.operationalHealth !== null ? `${metrics.operationalHealth}/100` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
          <div className="text-xs text-[var(--bc-muted)]">Facturación Cobrada</div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--bc-copper)] truncate">
            {formatGuaranies(totalBilledPaid)}
          </div>
          <div className="text-[11px] text-[var(--bc-muted)] truncate">
            Por cobrar: {formatGuaranies(totalPendingPayments)}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
          <div className="text-xs text-[var(--bc-muted)]">Críticas &amp; Objetivos</div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold">
            {metrics.criticalPending}
          </div>
          <div className="text-[11px] text-[var(--bc-muted)]">
            Objetivos semanales: {metrics.weeklyPct}% ({metrics.weeklyDone}/{metrics.weeklyTotal})
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
          <div className="text-xs text-[var(--bc-muted)]">Seguimientos</div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold">
            {openFollowups}
          </div>
          <div className="text-[11px] text-[var(--bc-muted)]">
            Alertados por demora: {metrics.overdueFollowups}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
          <div className="text-xs text-[var(--bc-muted)]">Horas Facturables</div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold">
            {billableHours}h
          </div>
          <div className="text-[11px] text-[var(--bc-muted)]">
            Reuniones hoy: {meetingsToday}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
          <div className="text-xs text-[var(--bc-muted)]">Clientes Activos</div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold">
            {activeClients}
          </div>
          <div className="text-[11px] text-[var(--bc-muted)]">
            Oportunidades: {activeOpportunities}
          </div>
        </div>
      </div>

      {showFormula && (
        <div className="shrink-0 rounded-lg border border-[var(--bc-copper)]/40 bg-[var(--bc-surface)] px-4 py-2.5 text-xs flex items-center justify-between gap-4">
          <span>
            <strong className="text-[var(--bc-copper)]">Fórmula Focus Score:</strong>{' '}
            {metrics.formulaText}
          </span>
          <button
            onClick={() => setShowFormula(false)}
            className="text-[var(--bc-muted)] hover:text-[var(--bc-text)] shrink-0"
          >
            Ocultar
          </button>
        </div>
      )}

      {/* Main Internal Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 7 cols: Priority Actions + Active War Rooms */}
            <div className="lg:col-span-7 space-y-4">
              <section className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold">Acciones Prioritarias de Hoy</h2>
                  <button
                    onClick={() => setTab('command')}
                    className="text-xs text-[var(--bc-copper)] hover:underline"
                  >
                    Gestionar todas
                  </button>
                </div>

                {data.tasks.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[var(--bc-muted)] space-y-2">
                    <p>No existen tareas registradas en este estudio.</p>
                    <button
                      onClick={() => {
                        setTab('command');
                        setShowNewForm(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white font-medium"
                    >
                      Crear primera tarea
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--bc-border)]">
                    {data.tasks
                      .filter((t) => t.estado !== 'Completada')
                      .slice(0, 5)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="py-2.5 flex items-start justify-between gap-3"
                        >
                          <button
                            onClick={() =>
                              onUpdateTask(task.id, { estado: 'Completada' })
                            }
                            className="mt-0.5 text-[var(--bc-muted)] hover:text-[var(--bc-copper)] shrink-0"
                            title="Marcar completada"
                          >
                            <Circle className="w-4 h-4" />
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">
                              {task.titulo}
                            </div>
                            <div className="text-xs text-[var(--bc-muted)] flex items-center gap-2">
                              <span
                                className={
                                  task.prioridad === 'Crítico'
                                    ? 'text-[var(--bc-copper)] font-medium'
                                    : ''
                                }
                              >
                                {task.prioridad}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{task.fechaLimite}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{task.responsable}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold">War Rooms Estratégicos Activos</h2>
                  <button
                    onClick={() => onNavigate('work', 'warroom')}
                    className="text-xs text-[var(--bc-copper)] hover:underline"
                  >
                    Abrir War Room
                  </button>
                </div>

                {data.matters.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[var(--bc-muted)]">
                    No hay asuntos activos. Crea un asunto desde Práctica &amp; War Room.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data.matters.slice(0, 2).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => onNavigate('work', 'warroom')}
                        className="text-left p-3.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] hover:border-[var(--bc-copper)]/50 transition-colors space-y-2"
                      >
                        <div className="text-xs text-[var(--bc-copper)] font-mono-tabular">
                          {m.expediente} · {m.fuero}
                        </div>
                        <div className="text-sm font-semibold line-clamp-1">
                          {m.titulo}
                        </div>
                        <div className="text-xs text-[var(--bc-muted)] line-clamp-2">
                          {m.warRoom.objetivo}
                        </div>
                        <div className="text-[11px] text-[var(--bc-muted)]">
                          Riesgos: {m.warRoom.riesgos.length} · Fortalezas:{' '}
                          {m.warRoom.fortalezas.length}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right 5 cols: Follow-ups, Deadlines & Second Brain Quick Access */}
            <div className="lg:col-span-5 space-y-4">
              <section className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold">Follow-Up Engine</h2>
                  <button
                    onClick={() => onNavigate('work', 'followups')}
                    className="text-xs text-[var(--bc-copper)] hover:underline"
                  >
                    Ver motor
                  </button>
                </div>
                {data.followups.length === 0 ? (
                  <div className="py-5 text-center text-xs text-[var(--bc-muted)]">
                    Sin seguimientos registrados.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {data.followups
                      .filter((f) => f.estado !== 'Resuelto')
                      .slice(0, 4)
                      .map((f) => {
                        const days = daysElapsedSince(f.fechaInicio);
                        const isOver = days >= f.alertaDias;
                        return (
                          <div
                            key={f.id}
                            className="p-2.5 rounded-lg bg-[var(--bc-surface)] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">
                                {f.titulo}
                              </div>
                              <div className="text-[11px] text-[var(--bc-muted)] truncate">
                                {f.categoria} ({f.subtipo}) · {f.responsable}
                              </div>
                            </div>
                            <span
                              className={`font-mono-tabular text-xs font-semibold shrink-0 ${
                                isOver
                                  ? 'text-[var(--bc-copper)]'
                                  : 'text-[var(--bc-muted)]'
                              }`}
                            >
                              {days}d
                            </span>
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold">
                    Plazos &amp; Control Humano
                  </h2>
                  <button
                    onClick={() => onNavigate('control')}
                    className="text-xs text-[var(--bc-copper)] hover:underline"
                  >
                    Deadline Guardian
                  </button>
                </div>
                {data.deadlines.length === 0 ? (
                  <div className="py-5 text-center text-xs text-[var(--bc-muted)]">
                    No hay plazos registrados.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {data.deadlines.slice(0, 3).map((d) => (
                      <div
                        key={d.id}
                        className="p-2.5 rounded-lg bg-[var(--bc-surface)] space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono-tabular font-semibold text-[var(--bc-copper)]">
                            {d.fechaVencimiento}
                          </span>
                          <span className="text-[11px] text-[var(--bc-muted)]">
                            {d.estado}
                          </span>
                        </div>
                        <div className="text-xs font-medium truncate">{d.titulo}</div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {tab === 'command' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
                {['Todas', 'Crítico', 'Importante', 'Delegado', 'En espera'].map(
                  (p) => (
                    <button
                      key={p}
                      onClick={() => setPriorityFilter(p)}
                      className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                        priorityFilter === p
                          ? 'bg-[var(--bc-card)] text-[var(--bc-text)] font-medium'
                          : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => setShowNewForm((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva Tarea</span>
              </button>
            </div>

            {showNewForm && (
              <form
                onSubmit={handleAddTask}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                <input
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Título de la tarea..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs focus:outline-none focus:border-[var(--bc-copper)]"
                />
                <select
                  value={prioridad}
                  onChange={(e) =>
                    setPrioridad(e.target.value as Task['prioridad'])
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Crítico">Crítico</option>
                  <option value="Importante">Importante</option>
                  <option value="Delegado">Delegado</option>
                  <option value="En espera">En espera</option>
                </select>
                <input
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Descripción o instrucción..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <input
                  type="date"
                  value={fechaLimite}
                  onChange={(e) => setFechaLimite(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                />
                <input
                  value={responsable}
                  onChange={(e) => setResponsable(e.target.value)}
                  placeholder="Responsable"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <select
                  value={matterId}
                  onChange={(e) => setMatterId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="">Sin asunto vinculado</option>
                  {data.matters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.expediente} · {m.titulo}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={objetivoSemanal}
                      onChange={(e) => setObjetivoSemanal(e.target.checked)}
                    />
                    Objetivo semanal
                  </label>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            )}

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
              {filteredTasks.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--bc-muted)]">
                  No hay tareas en la bandeja "{priorityFilter}".
                </div>
              ) : (
                filteredTasks.map((t) => (
                  <div
                    key={t.id}
                    className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-[var(--bc-surface)]/40 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={() =>
                          onUpdateTask(t.id, {
                            estado:
                              t.estado === 'Completada'
                                ? 'Pendiente'
                                : 'Completada',
                          })
                        }
                        className="mt-0.5 text-[var(--bc-copper)] shrink-0"
                        title="Cambiar estado"
                      >
                        {t.estado === 'Completada' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium ${
                            t.estado === 'Completada'
                              ? 'line-through text-[var(--bc-muted)]'
                              : ''
                          }`}
                        >
                          {t.titulo}
                        </div>
                        {t.descripcion && (
                          <div className="text-xs text-[var(--bc-muted)] truncate">
                            {t.descripcion}
                          </div>
                        )}
                        <div className="text-[11px] text-[var(--bc-muted)] mt-0.5 flex flex-wrap items-center gap-2">
                          <span className="text-[var(--bc-copper)]">{t.prioridad}</span>
                          <span>·</span>
                          <span>{t.estado}</span>
                          <span>·</span>
                          <span className="font-mono-tabular">{t.fechaLimite}</span>
                          <span>·</span>
                          <span>{t.responsable}</span>
                          {t.objetivoSemanal && (
                            <>
                              <span>·</span>
                              <span>Objetivo semanal</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteTask(t.id)}
                      className="p-1.5 rounded-lg text-[var(--bc-muted)] hover:text-rose-500 transition-colors shrink-0"
                      title="Eliminar tarea"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'agenda' && (
          <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
            {upcoming7Days.length === 0 ? (
              <div className="py-10 text-center text-xs text-[var(--bc-muted)]">
                Sin vencimientos ni tareas programadas en los próximos 7 días.
              </div>
            ) : (
              upcoming7Days.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Clock className="w-4 h-4 text-[var(--bc-copper)] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {item.titulo}
                      </div>
                      <div className="text-xs text-[var(--bc-muted)]">
                        {item.tipo} · {item.responsable}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold shrink-0">
                    {item.fecha}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
