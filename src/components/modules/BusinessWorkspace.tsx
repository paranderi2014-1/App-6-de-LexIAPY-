import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Pause,
  Play,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  Payment,
  Proposal,
  TenantDataBundle,
  TimeEntry,
} from '../../types/legalOs';
import { formatGuaranies, getAsuncionDateParts } from '../../lib/paraguay';

interface BusinessWorkspaceProps {
  data: TenantDataBundle;
  initialTab?: string;
  onCreatePayment: (p: Partial<Payment>) => Promise<void>;
  onUpdatePayment: (id: string, patch: Partial<Payment>) => Promise<void>;
  onDeletePayment: (id: string) => Promise<void>;
  onCreateTimeEntry: (t: Partial<TimeEntry>) => Promise<void>;
  onCreateProposal: (p: Partial<Proposal>) => Promise<void>;
  onUpdateProposal: (id: string, patch: Partial<Proposal>) => Promise<void>;
}

export const BusinessWorkspace: React.FC<BusinessWorkspaceProps> = ({
  data,
  initialTab,
  onCreatePayment,
  onUpdatePayment,
  onDeletePayment,
  onCreateTimeEntry,
  onCreateProposal,
  onUpdateProposal,
}) => {
  const [tab, setTab] = useState<'financial' | 'time' | 'revenue'>(
    initialTab === 'time'
      ? 'time'
      : initialTab === 'revenue'
      ? 'revenue'
      : 'financial'
  );

  // Payment form
  const [showNewPay, setShowNewPay] = useState(false);
  const [pClientId, setPClientId] = useState(data.clients[0]?.id || '');
  const [pCat, setPCat] = useState<Payment['categoria']>('Honorario');
  const [pConcepto, setPConcepto] = useState('');
  const [pAcordado, setPAcordado] = useState('');
  const [pPagado, setPPagado] = useState('0');

  // Ley 1376/88 assisted calculator
  const [cuantia, setCuantia] = useState('340000000');
  const [porcentajeArancel, setPorcentajeArancel] = useState('12');
  const [gastosEstudio, setGastosEstudio] = useState('2500000');

  // Live Stopwatch (Billable Time)
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerStartIso, setTimerStartIso] = useState<string | null>(null);
  const [tActividad, setTActividad] =
    useState<TimeEntry['actividad']>('Redacción');
  const [tDesc, setTDesc] = useState('');
  const [tClientId, setTClientId] = useState(data.clients[0]?.id || '');
  const [tFacturable, setTFacturable] = useState(true);

  // Proposal form
  const [showNewProp, setShowNewProp] = useState(false);
  const [prClientId, setPrClientId] = useState(data.clients[0]?.id || '');
  const [prTitulo, setPrTitulo] = useState('');
  const [prMonto, setPrMonto] = useState('');
  const [prOrigen, setPrOrigen] =
    useState<Proposal['fuenteOrigen']>('Referido');

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const financialSummary = useMemo(() => {
    const pyg = data.payments.filter((p) => p.moneda === 'PYG');
    const cobrado = pyg.reduce((a, p) => a + p.montoPagado, 0);
    const acordado = pyg.reduce((a, p) => a + p.montoAcordado, 0);
    const pendiente = Math.max(0, acordado - cobrado);
    const gastos = pyg
      .filter((p) => p.categoria === 'Gasto recuperable')
      .reduce((a, p) => a + p.montoAcordado, 0);
    return { cobrado, acordado, pendiente, gastos };
  }, [data.payments]);

  const timeStats = useMemo(() => {
    const billable = data.timeEntries
      .filter((t) => t.facturable)
      .reduce((a, t) => a + t.duracionSegundos, 0);
    const admin = data.timeEntries
      .filter((t) => !t.facturable)
      .reduce((a, t) => a + t.duracionSegundos, 0);
    return {
      billableHours: (billable / 3600).toFixed(2),
      adminHours: (admin / 3600).toFixed(2),
    };
  }, [data.timeEntries]);

  const funnelStats = useMemo(() => {
    const total = data.proposals.length;
    const accepted = data.proposals.filter((p) => p.estado === 'Aceptada').length;
    const rate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    return { total, accepted, rate };
  }, [data.proposals]);

  const arancelCalculado = useMemo(() => {
    const c = Number(cuantia) || 0;
    const pct = Number(porcentajeArancel) || 0;
    const g = Number(gastosEstudio) || 0;
    const honorario = Math.round((c * pct) / 100);
    return { honorario, total: honorario + g };
  }, [cuantia, porcentajeArancel, gastosEstudio]);

  function formatDuration(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(
      2,
      '0'
    )}:${String(s).padStart(2, '0')}`;
  }

  async function handleSavePayment(e: React.FormEvent) {
    e.preventDefault();
    const acordado = Number(pAcordado) || 0;
    const pagado = Number(pPagado) || 0;
    if (!pConcepto.trim() || acordado <= 0) return;

    const estado: Payment['estado'] =
      pagado >= acordado ? 'Cobrado' : pagado > 0 ? 'Parcial' : 'Pendiente';

    await onCreatePayment({
      clientId: pClientId || data.clients[0]?.id || '',
      categoria: pCat,
      concepto: pConcepto.trim(),
      montoAcordado: acordado,
      montoPagado: Math.min(pagado, acordado),
      moneda: 'PYG',
      estado,
      fecha: getAsuncionDateParts().isoToday,
    });
    setPConcepto('');
    setPAcordado('');
    setPPagado('0');
    setShowNewPay(false);
  }

  async function handleStopAndSaveTimer() {
    setTimerRunning(false);
    const duration = Math.max(60, elapsedSec);
    const nowIso = new Date().toISOString().slice(0, 16);
    await onCreateTimeEntry({
      clientId: tClientId || undefined,
      actividad: tActividad,
      descripcion: tDesc.trim() || `Registro de ${tActividad}`,
      facturable: tFacturable,
      inicio: timerStartIso || nowIso,
      fin: nowIso,
      duracionSegundos: duration,
      responsable: 'Abogado Titular',
    });
    setElapsedSec(0);
    setTimerStartIso(null);
    setTDesc('');
  }

  async function handleSaveProposal(e: React.FormEvent) {
    e.preventDefault();
    if (!prTitulo.trim()) return;
    await onCreateProposal({
      clientId: prClientId || data.clients[0]?.id || '',
      titulo: prTitulo.trim(),
      monto: Number(prMonto) || 0,
      etapa: 'Propuesta',
      estado: 'Enviada',
      fuenteOrigen: prOrigen,
      fecha: getAsuncionDateParts().isoToday,
    });
    setPrTitulo('');
    setPrMonto('');
    setShowNewProp(false);
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Gestión Financiera, Tiempo &amp; Crecimiento
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Control operativo en Guaraníes (PYG), cronómetro jurídico y embudo comercial
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('financial')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'financial'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Financial Desk &amp; Ley 1376/88
          </button>
          <button
            onClick={() => setTab('time')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'time'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Billable Time ({timeStats.billableHours}h)
          </button>
          <button
            onClick={() => setTab('revenue')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'revenue'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Revenue &amp; Crecimiento ({funnelStats.rate}%)
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'financial' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
                <div className="text-xs text-[var(--bc-muted)]">Cobrado Efectivo</div>
                <div className="font-mono-tabular text-lg font-bold text-[var(--bc-copper)] mt-1">
                  {formatGuaranies(financialSummary.cobrado)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
                <div className="text-xs text-[var(--bc-muted)]">Saldo por Cobrar</div>
                <div className="font-mono-tabular text-lg font-bold mt-1">
                  {formatGuaranies(financialSummary.pendiente)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
                <div className="text-xs text-[var(--bc-muted)]">Total Acordado</div>
                <div className="font-mono-tabular text-lg font-bold mt-1">
                  {formatGuaranies(financialSummary.acordado)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
                <div className="text-xs text-[var(--bc-muted)]">Gastos Recuperables</div>
                <div className="font-mono-tabular text-lg font-bold mt-1">
                  {formatGuaranies(financialSummary.gastos)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Ledger */}
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">
                    Control de Honorarios, Anticipos y Gastos (No Contabilidad Fiscal)
                  </h2>
                  <button
                    onClick={() => setShowNewPay((s) => !s)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Registrar Movimiento</span>
                  </button>
                </div>

                {showNewPay && (
                  <form
                    onSubmit={handleSavePayment}
                    className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
                  >
                    <select
                      value={pClientId}
                      onChange={(e) => setPClientId(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    >
                      <option value="">Cliente...</option>
                      {data.clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                    <select
                      value={pCat}
                      onChange={(e) =>
                        setPCat(e.target.value as Payment['categoria'])
                      }
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    >
                      <option value="Honorario">Honorario</option>
                      <option value="Anticipo">Anticipo</option>
                      <option value="Gasto recuperable">Gasto recuperable</option>
                    </select>
                    <input
                      required
                      value={pConcepto}
                      onChange={(e) => setPConcepto(e.target.value)}
                      placeholder="Concepto..."
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    />
                    <input
                      required
                      type="number"
                      min="0"
                      value={pAcordado}
                      onChange={(e) => setPAcordado(e.target.value)}
                      placeholder="Monto acordado (Gs.)"
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                    />
                    <input
                      type="number"
                      min="0"
                      value={pPagado}
                      onChange={(e) => setPPagado(e.target.value)}
                      placeholder="Pagado hasta ahora (Gs.)"
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                    >
                      Guardar
                    </button>
                  </form>
                )}

                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
                  {data.payments.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[var(--bc-muted)]">
                      Sin registros financieros.
                    </div>
                  ) : (
                    data.payments.map((p) => {
                      const saldo = Math.max(0, p.montoAcordado - p.montoPagado);
                      return (
                        <div
                          key={p.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium">{p.concepto}</div>
                            <div className="text-[11px] text-[var(--bc-muted)]">
                              {p.categoria} · {p.estado} · {p.fecha}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right font-mono-tabular text-xs">
                              <div>{formatGuaranies(p.montoAcordado, p.moneda)}</div>
                              <div className="text-[11px] text-[var(--bc-copper)]">
                                Saldo: {formatGuaranies(saldo, p.moneda)}
                              </div>
                            </div>
                            {saldo > 0 && (
                              <button
                                onClick={() =>
                                  onUpdatePayment(p.id, {
                                    montoPagado: p.montoAcordado,
                                    estado: 'Cobrado',
                                  })
                                }
                                className="px-2 py-1 rounded border border-[var(--bc-border)] text-[11px] hover:border-[var(--bc-copper)]"
                              >
                                Liquidar
                              </button>
                            )}
                            <button
                              onClick={() => onDeletePayment(p.id)}
                              className="p-1 text-[var(--bc-muted)] hover:text-rose-500"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Ley 1376/88 Assisted Calculator */}
              <div className="lg:col-span-4 rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--bc-copper)]">
                  <Calculator className="w-4 h-4" />
                  <span>Calculadora Asistida — Ref. Ley 1376/88</span>
                </div>
                <div className="space-y-2 text-xs">
                  <label className="block">
                    <span className="text-[var(--bc-muted)]">Cuantía del asunto (Gs.)</span>
                    <input
                      type="number"
                      value={cuantia}
                      onChange={(e) => setCuantia(e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[var(--bc-muted)]">Porcentaje arancelario editable (%)</span>
                    <input
                      type="number"
                      step="0.5"
                      value={porcentajeArancel}
                      onChange={(e) => setPorcentajeArancel(e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[var(--bc-muted)]">Gastos estimados (Gs.)</span>
                    <input
                      type="number"
                      value={gastosEstudio}
                      onChange={(e) => setGastosEstudio(e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                    />
                  </label>
                </div>

                <div className="p-3 rounded-lg bg-[var(--bc-surface)] space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--bc-muted)]">Honorario base:</span>
                    <span className="font-mono-tabular font-semibold">
                      {formatGuaranies(arancelCalculado.honorario)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--bc-border)] pt-1">
                    <span className="font-medium">Presupuesto Total:</span>
                    <span className="font-mono-tabular font-bold text-[var(--bc-copper)]">
                      {formatGuaranies(arancelCalculado.total)}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--bc-muted)] leading-snug">
                  Estimación asistida editable. No sustituye regulación judicial de honorarios ni pacto de cuota litis conforme Ley N.º 1376/88.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'time' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="font-mono-tabular text-3xl font-bold text-[var(--bc-copper)]">
                  {formatDuration(elapsedSec)}
                </div>
                <div className="flex items-center gap-2">
                  {!timerRunning ? (
                    <button
                      onClick={() => {
                        if (!timerStartIso) {
                          setTimerStartIso(new Date().toISOString().slice(0, 16));
                        }
                        setTimerRunning(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Iniciar</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setTimerRunning(false)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--bc-copper)] text-[var(--bc-copper)] text-xs font-medium"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar</span>
                    </button>
                  )}
                  <button
                    onClick={handleStopAndSaveTimer}
                    disabled={elapsedSec === 0 && !timerRunning}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-medium disabled:opacity-40"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Finalizar y Guardar</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={tActividad}
                  onChange={(e) =>
                    setTActividad(e.target.value as TimeEntry['actividad'])
                  }
                  className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                >
                  <option value="Redacción">Redacción</option>
                  <option value="Investigación">Investigación</option>
                  <option value="Audiencia">Audiencia</option>
                  <option value="Consulta">Consulta</option>
                  <option value="Administración">Administración</option>
                </select>
                <select
                  value={tClientId}
                  onChange={(e) => setTClientId(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                >
                  <option value="">Sin cliente...</option>
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <input
                  value={tDesc}
                  onChange={(e) => setTDesc(e.target.value)}
                  placeholder="Detalle de actividad..."
                  className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                />
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={tFacturable}
                    onChange={(e) => setTFacturable(e.target.checked)}
                  />
                  Facturable
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
                <div className="text-xs text-[var(--bc-muted)]">Horas Facturables</div>
                <div className="font-mono-tabular text-xl font-bold text-[var(--bc-copper)]">
                  {timeStats.billableHours} h
                </div>
              </div>
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5">
                <div className="text-xs text-[var(--bc-muted)]">Horas Administrativas</div>
                <div className="font-mono-tabular text-xl font-bold">
                  {timeStats.adminHours} h
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
              {data.timeEntries.map((t) => (
                <div
                  key={t.id}
                  className="px-4 py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="font-medium">
                      {t.actividad} — {t.descripcion}
                    </div>
                    <div className="text-[var(--bc-muted)]">
                      {t.facturable ? 'Facturable' : 'Administrativa'} · {t.responsable} · {t.inicio}
                    </div>
                  </div>
                  <span className="font-mono-tabular font-semibold text-[var(--bc-copper)]">
                    {formatDuration(t.duracionSegundos)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'revenue' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[var(--bc-muted)]">
                Embudo: Consulta → Propuesta → Contratación → Cliente Activo · Conversión actual:{' '}
                <strong className="text-[var(--bc-copper)] font-mono-tabular">
                  {funnelStats.rate}% ({funnelStats.accepted}/{funnelStats.total})
                </strong>
              </div>
              <button
                onClick={() => setShowNewProp((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva Propuesta</span>
              </button>
            </div>

            {showNewProp && (
              <form
                onSubmit={handleSaveProposal}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
              >
                <select
                  value={prClientId}
                  onChange={(e) => setPrClientId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={prTitulo}
                  onChange={(e) => setPrTitulo(e.target.value)}
                  placeholder="Alcance de la propuesta..."
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <input
                  required
                  type="number"
                  value={prMonto}
                  onChange={(e) => setPrMonto(e.target.value)}
                  placeholder="Monto (Gs.)"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                />
                <div className="flex gap-2">
                  <select
                    value={prOrigen}
                    onChange={(e) =>
                      setPrOrigen(e.target.value as Proposal['fuenteOrigen'])
                    }
                    className="flex-1 px-2 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  >
                    <option value="Referido">Referido</option>
                    <option value="Corporativo">Corporativo</option>
                    <option value="Orgánico">Orgánico</option>
                    <option value="Evento">Evento</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                  >
                    Crear
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.proposals.map((p) => {
                const clientName =
                  data.clients.find((c) => c.id === p.clientId)?.nombre || 'Prospecto';
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[var(--bc-copper)] font-medium">
                          {p.fuenteOrigen} · {clientName}
                        </div>
                        <div className="text-sm font-semibold mt-0.5">{p.titulo}</div>
                      </div>
                      <span className="font-mono-tabular font-bold">
                        {formatGuaranies(p.monto)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--bc-border)]">
                      <span className="text-[var(--bc-muted)]">Estado actual: {p.estado}</span>
                      <select
                        value={p.estado}
                        onChange={(e) =>
                          onUpdateProposal(p.id, {
                            estado: e.target.value as Proposal['estado'],
                          })
                        }
                        className="px-2 py-1 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                      >
                        <option value="Enviada">Enviada</option>
                        <option value="Negociando">Negociando</option>
                        <option value="Aceptada">Aceptada</option>
                        <option value="Perdida">Perdida</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
