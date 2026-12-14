import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Followup, Matter, TenantDataBundle } from '../../types/legalOs';
import { daysElapsedSince, getAsuncionDateParts } from '../../lib/paraguay';

interface WorkWorkspaceProps {
  data: TenantDataBundle;
  initialTab?: string;
  onCreateMatter: (m: Partial<Matter>) => Promise<void>;
  onUpdateMatter: (id: string, patch: Partial<Matter>) => Promise<void>;
  onCreateFollowup: (f: Partial<Followup>) => Promise<void>;
  onUpdateFollowup: (id: string, patch: Partial<Followup>) => Promise<void>;
  onDeleteFollowup: (id: string) => Promise<void>;
}

export const WorkWorkspace: React.FC<WorkWorkspaceProps> = ({
  data,
  initialTab,
  onCreateMatter,
  onUpdateMatter,
  onCreateFollowup,
  onUpdateFollowup,
  onDeleteFollowup,
}) => {
  const [tab, setTab] = useState<'warroom' | 'followups'>(
    initialTab === 'followups' ? 'followups' : 'warroom'
  );
  const [selectedMatterId, setSelectedMatterId] = useState<string>(
    data.matters[0]?.id || ''
  );
  const [showNewMatter, setShowNewMatter] = useState(false);

  // New matter fields
  const [mTitulo, setMTitulo] = useState('');
  const [mClientId, setMClientId] = useState(data.clients[0]?.id || '');
  const [mFuero, setMFuero] = useState<Matter['fuero']>('Civil y Comercial');
  const [mExpediente, setMExpediente] = useState('');
  const [mObjetivo, setMObjetivo] = useState('');

  // Quick War Room additions
  const [newStrength, setNewStrength] = useState('');
  const [newRisk, setNewRisk] = useState('');
  const [newStep, setNewStep] = useState('');

  // Follow-up state
  const [fFilter, setFFilter] = useState<'Todos' | 'Esperando cliente' | 'Esperando tercero'>('Todos');
  const [showNewFollowup, setShowNewFollowup] = useState(false);
  const [fTitulo, setFTitulo] = useState('');
  const [fClientId, setFClientId] = useState(data.clients[0]?.id || '');
  const [fCat, setFCat] = useState<Followup['categoria']>('Esperando cliente');
  const [fSubtipo, setFSubtipo] = useState<Followup['subtipo']>('Documentación');
  const [fResponsable, setFResponsable] = useState('Dra. Sofía Mendoza');
  const [fAlertaDias, setFAlertaDias] = useState<7 | 15 | 30>(7);

  const selectedMatter = useMemo(
    () =>
      data.matters.find((m) => m.id === selectedMatterId) || data.matters[0],
    [data.matters, selectedMatterId]
  );

  const filteredFollowups = useMemo(() => {
    return data.followups.filter((f) =>
      fFilter === 'Todos' ? true : f.categoria === fFilter
    );
  }, [data.followups, fFilter]);

  async function handleCreateMatter(e: React.FormEvent) {
    e.preventDefault();
    if (!mTitulo.trim()) return;
    await onCreateMatter({
      titulo: mTitulo.trim(),
      clientId: mClientId || data.clients[0]?.id || '',
      fuero: mFuero,
      circunscripcion: 'Capital (Asunción)',
      organo: 'Por asignar',
      expediente: mExpediente.trim() || `EXP-${new Date().getFullYear()}`,
      caratula: mTitulo.trim().toUpperCase(),
      rolCliente: 'Actor / Demandante',
      responsable: 'Abogado Titular',
      estado: 'Activo',
      warRoom: {
        objetivo: mObjetivo.trim() || 'Definir objetivo estratégico principal.',
        pretension: 'Por especificar',
        riesgos: [],
        fortalezas: [],
        debilidades: [],
        proximosPasos: [],
        estrategiaActual: 'Análisis inicial',
        nodos: [],
      },
    });
    setMTitulo('');
    setMExpediente('');
    setMObjetivo('');
    setShowNewMatter(false);
  }

  async function handleCreateFollowup(e: React.FormEvent) {
    e.preventDefault();
    if (!fTitulo.trim()) return;
    await onCreateFollowup({
      titulo: fTitulo.trim(),
      clientId: fClientId || data.clients[0]?.id || '',
      categoria: fCat,
      subtipo: fSubtipo,
      responsable: fResponsable.trim() || 'Abogado Titular',
      fechaInicio: getAsuncionDateParts().isoToday,
      alertaDias: fAlertaDias,
      estado: 'Pendiente',
    });
    setFTitulo('');
    setShowNewFollowup(false);
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Práctica Estratégica &amp; Seguimientos
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Legal War Room por asunto y Motor de Seguimientos (7 / 15 / 30 días)
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('warroom')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'warroom'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Legal War Room ({data.matters.length})
          </button>
          <button
            onClick={() => setTab('followups')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'followups'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Follow-Up Engine ({data.followups.filter((f) => f.estado !== 'Resuelto').length})
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'warroom' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {data.matters.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMatterId(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                      selectedMatter?.id === m.id
                        ? 'bg-[var(--bc-surface)] border-[var(--bc-copper)] text-[var(--bc-text)] font-medium'
                        : 'bg-[var(--bc-card)] border-[var(--bc-border)] text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
                    }`}
                  >
                    <span className="font-mono-tabular text-[var(--bc-copper)] mr-1.5">
                      {m.expediente}
                    </span>
                    {m.titulo}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowNewMatter((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo Asunto / War Room</span>
              </button>
            </div>

            {showNewMatter && (
              <form
                onSubmit={handleCreateMatter}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
              >
                <input
                  required
                  value={mTitulo}
                  onChange={(e) => setMTitulo(e.target.value)}
                  placeholder="Título o carátula corta del asunto..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <select
                  value={mClientId}
                  onChange={(e) => setMClientId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="">Seleccionar cliente...</option>
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <select
                  value={mFuero}
                  onChange={(e) => setMFuero(e.target.value as Matter['fuero'])}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Civil y Comercial">Civil y Comercial</option>
                  <option value="Laboral">Laboral</option>
                  <option value="Penal">Penal</option>
                  <option value="Contencioso-Administrativo">Contencioso-Administrativo</option>
                  <option value="Corporativo">Corporativo</option>
                  <option value="Niñez">Niñez</option>
                </select>
                <input
                  value={mExpediente}
                  onChange={(e) => setMExpediente(e.target.value)}
                  placeholder="N.º Expediente"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                />
                <input
                  value={mObjetivo}
                  onChange={(e) => setMObjetivo(e.target.value)}
                  placeholder="Objetivo principal del War Room..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                >
                  Crear War Room
                </button>
              </form>
            )}

            {!selectedMatter ? (
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] py-12 text-center text-xs text-[var(--bc-muted)]">
                No hay asuntos creados aún. Crea un asunto para abrir su War Room estratégico.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Summary & Strategy */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-[var(--bc-copper)] font-mono-tabular">
                          {selectedMatter.expediente} · {selectedMatter.fuero} · {selectedMatter.circunscripcion}
                        </div>
                        <h2 className="text-base font-bold mt-0.5">
                          {selectedMatter.titulo}
                        </h2>
                        <div className="text-xs text-[var(--bc-muted)]">
                          {selectedMatter.organo} · Responsable: {selectedMatter.responsable}
                        </div>
                      </div>
                      <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-[var(--bc-surface)] border border-[var(--bc-border)]">
                        {selectedMatter.estado}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--bc-border)]">
                      <div>
                        <div className="text-[11px] text-[var(--bc-muted)]">Objetivo Principal</div>
                        <div className="text-xs mt-1 leading-relaxed">
                          {selectedMatter.warRoom.objetivo}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--bc-muted)]">Estrategia Actual</div>
                        <div className="text-xs mt-1 leading-relaxed">
                          {selectedMatter.warRoom.estrategiaActual}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Risks, Strengths, Next Steps */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-500">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Riesgos ({selectedMatter.warRoom.riesgos.length})</span>
                      </div>
                      <div className="space-y-2">
                        {selectedMatter.warRoom.riesgos.map((r) => (
                          <div key={r.id} className="p-2 rounded-lg bg-[var(--bc-surface)] text-xs">
                            <span className="text-[10px] font-semibold text-[var(--bc-copper)]">
                              Riesgo {r.nivel}
                            </span>
                            <p className="mt-0.5">{r.texto}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          value={newRisk}
                          onChange={(e) => setNewRisk(e.target.value)}
                          placeholder="Agregar riesgo..."
                          className="flex-1 min-w-0 px-2 py-1 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                        />
                        <button
                          onClick={async () => {
                            if (!newRisk.trim()) return;
                            await onUpdateMatter(selectedMatter.id, {
                              warRoom: {
                                ...selectedMatter.warRoom,
                                riesgos: [
                                  ...selectedMatter.warRoom.riesgos,
                                  {
                                    id: `r_${Date.now()}`,
                                    texto: newRisk.trim(),
                                    nivel: 'Medio',
                                  },
                                ],
                              },
                            });
                            setNewRisk('');
                          }}
                          className="px-2 py-1 rounded bg-[var(--bc-copper)] text-white text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Fortalezas ({selectedMatter.warRoom.fortalezas.length})</span>
                      </div>
                      <ul className="space-y-2">
                        {selectedMatter.warRoom.fortalezas.map((f, idx) => (
                          <li key={idx} className="p-2 rounded-lg bg-[var(--bc-surface)] text-xs">
                            {f}
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-1.5">
                        <input
                          value={newStrength}
                          onChange={(e) => setNewStrength(e.target.value)}
                          placeholder="Agregar fortaleza..."
                          className="flex-1 min-w-0 px-2 py-1 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                        />
                        <button
                          onClick={async () => {
                            if (!newStrength.trim()) return;
                            await onUpdateMatter(selectedMatter.id, {
                              warRoom: {
                                ...selectedMatter.warRoom,
                                fortalezas: [
                                  ...selectedMatter.warRoom.fortalezas,
                                  newStrength.trim(),
                                ],
                              },
                            });
                            setNewStrength('');
                          }}
                          className="px-2 py-1 rounded bg-[var(--bc-copper)] text-white text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--bc-copper)]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Próximos Pasos ({selectedMatter.warRoom.proximosPasos.length})</span>
                      </div>
                      <ul className="space-y-2">
                        {selectedMatter.warRoom.proximosPasos.map((p, idx) => (
                          <li key={idx} className="p-2 rounded-lg bg-[var(--bc-surface)] text-xs">
                            {p}
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-1.5">
                        <input
                          value={newStep}
                          onChange={(e) => setNewStep(e.target.value)}
                          placeholder="Agregar paso..."
                          className="flex-1 min-w-0 px-2 py-1 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                        />
                        <button
                          onClick={async () => {
                            if (!newStep.trim()) return;
                            await onUpdateMatter(selectedMatter.id, {
                              warRoom: {
                                ...selectedMatter.warRoom,
                                proximosPasos: [
                                  ...selectedMatter.warRoom.proximosPasos,
                                  newStep.trim(),
                                ],
                              },
                            });
                            setNewStep('');
                          }}
                          className="px-2 py-1 rounded bg-[var(--bc-copper)] text-white text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visual Relationship Map */}
                <div className="lg:col-span-4 rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 flex flex-col">
                  <div className="flex items-center gap-2 text-xs font-semibold mb-3">
                    <GitBranch className="w-4 h-4 text-[var(--bc-copper)]" />
                    <span>Mapa de Relaciones del Asunto</span>
                  </div>
                  {selectedMatter.warRoom.nodos.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-xs text-[var(--bc-muted)] py-8">
                      Sin actores vinculados en el grafo.
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-center">
                      <svg viewBox="0 0 320 260" className="w-full h-56">
                        <circle
                          cx="160"
                          cy="130"
                          r="32"
                          fill="var(--bc-surface)"
                          stroke="var(--bc-copper)"
                          strokeWidth="1.5"
                        />
                        <text
                          x="160"
                          y="128"
                          textAnchor="middle"
                          fill="var(--bc-text)"
                          fontSize="9"
                          fontWeight="600"
                        >
                          ASUNTO
                        </text>
                        <text
                          x="160"
                          y="140"
                          textAnchor="middle"
                          fill="var(--bc-copper)"
                          fontSize="8"
                        >
                          {selectedMatter.expediente.slice(0, 12)}
                        </text>
                        {selectedMatter.warRoom.nodos.map((node, i) => {
                          const angle =
                            (i / selectedMatter.warRoom.nodos.length) *
                              Math.PI *
                              2 -
                            Math.PI / 2;
                          const x = 160 + Math.cos(angle) * 98;
                          const y = 130 + Math.sin(angle) * 86;
                          return (
                            <g key={node.id}>
                              <line
                                x1="160"
                                y1="130"
                                x2={x}
                                y2={y}
                                stroke="var(--bc-border)"
                                strokeWidth="1.2"
                              />
                              <rect
                                x={x - 52}
                                y={y - 16}
                                width="104"
                                height="32"
                                rx="6"
                                fill="var(--bc-surface)"
                                stroke="var(--bc-border)"
                              />
                              <text
                                x={x}
                                y={y - 2}
                                textAnchor="middle"
                                fill="var(--bc-copper)"
                                fontSize="8"
                                fontWeight="600"
                              >
                                {node.rol}
                              </text>
                              <text
                                x={x}
                                y={y + 9}
                                textAnchor="middle"
                                fill="var(--bc-text)"
                                fontSize="8.5"
                              >
                                {node.label.slice(0, 18)}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'followups' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
                {(['Todos', 'Esperando cliente', 'Esperando tercero'] as const).map(
                  (c) => (
                    <button
                      key={c}
                      onClick={() => setFFilter(c)}
                      className={`px-3 py-1 text-xs rounded-md transition-colors ${
                        fFilter === c
                          ? 'bg-[var(--bc-card)] text-[var(--bc-text)] font-medium'
                          : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
                      }`}
                    >
                      {c}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => setShowNewFollowup((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo Seguimiento</span>
              </button>
            </div>

            {showNewFollowup && (
              <form
                onSubmit={handleCreateFollowup}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                <input
                  required
                  value={fTitulo}
                  onChange={(e) => setFTitulo(e.target.value)}
                  placeholder="Qué estamos esperando (ej. Poder firmado, Certificado, Pericia)..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <select
                  value={fClientId}
                  onChange={(e) => setFClientId(e.target.value)}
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
                  value={fCat}
                  onChange={(e) =>
                    setFCat(e.target.value as Followup['categoria'])
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Esperando cliente">Esperando cliente</option>
                  <option value="Esperando tercero">Esperando tercero</option>
                </select>
                <select
                  value={fSubtipo}
                  onChange={(e) =>
                    setFSubtipo(e.target.value as Followup['subtipo'])
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Poder">Poder</option>
                  <option value="Factura">Factura</option>
                  <option value="Prueba">Prueba</option>
                  <option value="Documentación">Documentación</option>
                  <option value="Contador">Contador</option>
                  <option value="Escribano">Escribano</option>
                  <option value="Perito">Perito</option>
                  <option value="Proveedor">Proveedor</option>
                </select>
                <select
                  value={fAlertaDias}
                  onChange={(e) =>
                    setFAlertaDias(Number(e.target.value) as 7 | 15 | 30)
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value={7}>Alerta a los 7 días</option>
                  <option value={15}>Alerta a los 15 días</option>
                  <option value={30}>Alerta a los 30 días</option>
                </select>
                <input
                  value={fResponsable}
                  onChange={(e) => setFResponsable(e.target.value)}
                  placeholder="Responsable del seguimiento"
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                >
                  Registrar Seguimiento
                </button>
              </form>
            )}

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
              {filteredFollowups.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--bc-muted)]">
                  No hay seguimientos pendientes en esta vista.
                </div>
              ) : (
                filteredFollowups.map((f) => {
                  const elapsed = daysElapsedSince(f.fechaInicio);
                  const triggered =
                    f.estado !== 'Resuelto' && elapsed >= f.alertaDias;
                  const clientName =
                    data.clients.find((c) => c.id === f.clientId)?.nombre ||
                    'Sin cliente';
                  return (
                    <div
                      key={f.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium">{f.titulo}</div>
                        <div className="text-xs text-[var(--bc-muted)] flex flex-wrap items-center gap-2 mt-0.5">
                          <span>{clientName}</span>
                          <span>·</span>
                          <span>
                            {f.categoria} ({f.subtipo})
                          </span>
                          <span>·</span>
                          <span>Resp: {f.responsable}</span>
                          <span>·</span>
                          <span className="font-mono-tabular">
                            Inicio: {f.fechaInicio}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`font-mono-tabular text-xs font-semibold ${
                            triggered
                              ? 'text-[var(--bc-copper)]'
                              : 'text-[var(--bc-muted)]'
                          }`}
                        >
                          {elapsed}d / umbral {f.alertaDias}d
                        </span>
                        <button
                          onClick={() =>
                            onUpdateFollowup(f.id, {
                              estado:
                                f.estado === 'Resuelto'
                                  ? 'Pendiente'
                                  : 'Resuelto',
                            })
                          }
                          className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                            f.estado === 'Resuelto'
                              ? 'border-emerald-500/40 text-emerald-500'
                              : 'border-[var(--bc-border)] hover:border-[var(--bc-copper)]'
                          }`}
                        >
                          {f.estado === 'Resuelto' ? 'Resuelto' : 'Marcar resuelto'}
                        </button>
                        <button
                          onClick={() => onDeleteFollowup(f.id)}
                          className="p-1 text-[var(--bc-muted)] hover:text-rose-500"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
