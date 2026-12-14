import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  ExternalLink,
  FileSearch,
  FileText,
  Scale,
  Send,
  Shield,
  Sparkles,
  Upload,
} from 'lucide-react';
import type {
  DraftDocument,
  EvidenceItem,
  LegalResearchLog,
  TenantDataBundle,
  UserRole,
} from '../../types/legalOs';
import {
  computeSha256,
  formatGuaranies,
  getAsuncionDateParts,
  OFFICIAL_PARAGUAY_LINKS,
  PARAGUAY_LAW_CATALOG,
} from '../../lib/paraguay';
import {
  analyzeDocument,
  runAiPartnerQuery,
  runLegalResearch,
} from '../../lib/api';

interface IntelligenceWorkspaceProps {
  orgId: string;
  actor: { name: string; role: UserRole };
  data: TenantDataBundle;
  initialTab?: string;
  onRefresh: () => Promise<void>;
  onSaveResearchLog?: (log: Partial<LegalResearchLog>) => Promise<void>;
  onCreateEvidence: (e: Partial<EvidenceItem>) => Promise<void>;
  onCreateDraft: (d: Partial<DraftDocument>) => Promise<void>;
  onUpdateDraft: (id: string, patch: Partial<DraftDocument>) => Promise<void>;
}

const AI_MODES = [
  'Executive Briefing',
  'Matter Intelligence',
  'Second Brain',
  'Adversarial Review',
  'Drafting Copilot',
  'Legal Research Paraguay',
  'Financial Copilot',
  'Meeting Copilot',
  'Compliance Copilot',
];

export const IntelligenceWorkspace: React.FC<IntelligenceWorkspaceProps> = ({
  orgId,
  actor,
  data,
  initialTab,
  onRefresh,
  onSaveResearchLog,
  onCreateEvidence,
  onCreateDraft,
  onUpdateDraft,
}) => {
  const [tab, setTab] = useState<'partner' | 'research' | 'evidence' | 'drafting'>(
    initialTab === 'research'
      ? 'research'
      : initialTab === 'evidence'
      ? 'evidence'
      : initialTab === 'drafting'
      ? 'drafting'
      : 'partner'
  );

  // AI Partner state
  const [aiMode, setAiMode] = useState('Executive Briefing');
  const [aiMatterId, setAiMatterId] = useState(data.matters[0]?.id || '');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMessages, setAiMessages] = useState<
    { role: 'user' | 'model'; text: string; fuentes?: { title: string; uri: string }[] }[]
  >([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Paraguay Legal Research state
  const [resQuery, setResQuery] = useState('');
  const [resFuero, setResFuero] = useState('Civil y Comercial');
  const [resLoading, setResLoading] = useState(false);
  const [resError, setResError] = useState('');
  const [selectedResearch, setSelectedResearch] =
    useState<LegalResearchLog | null>(data.researchLogs[0] || null);

  // Evidence Lab state
  const [eviMatterId, setEviMatterId] = useState(data.matters[0]?.id || '');
  const [eviTipo, setEviTipo] =
    useState<EvidenceItem['tipoPrueba']>('Documental');
  const [eviLoading, setEviLoading] = useState(false);
  const [eviError, setEviError] = useState('');

  // Drafting & Strategy Simulator state
  const [selectedDraftId, setSelectedDraftId] = useState(
    data.drafts[0]?.id || ''
  );
  const [newDraftTitle, setNewDraftTitle] = useState('');
  const [newDraftType, setNewDraftType] =
    useState<DraftDocument['tipoEscrito']>('Demanda');
  const [newDraftMatter, setNewDraftMatter] = useState(
    data.matters[0]?.id || ''
  );
  const [draftGenerating, setDraftGenerating] = useState(false);

  // Strategy Simulator variables
  const [simCostNegociar, setSimCostNegociar] = useState(4500000);
  const [simCostDemandar, setSimCostDemandar] = useState(18000000);
  const [simMesesNegociar, setSimMesesNegociar] = useState(1);
  const [simMesesDemandar, setSimMesesDemandar] = useState(14);
  const [simExposicion, setSimExposicion] = useState(340000000);

  const selectedDraft =
    data.drafts.find((d) => d.id === selectedDraftId) || data.drafts[0];

  async function handleSendAiPartner(customPrompt?: string) {
    const q = (customPrompt ?? aiPrompt).trim();
    if (!q) return;
    setAiError('');
    const nextHistory = [...aiMessages, { role: 'user' as const, text: q }];
    setAiMessages(nextHistory);
    if (!customPrompt) setAiPrompt('');
    setAiLoading(true);
    try {
      const res = await runAiPartnerQuery(
        {
          orgId,
          mode: aiMode,
          prompt: q,
          matterId: aiMatterId || undefined,
          history: aiMessages.map((m) => ({ role: m.role, text: m.text })),
          tenantContext: data,
        },
        actor
      );
      setAiMessages([
        ...nextHistory,
        { role: 'model', text: res.respuesta, fuentes: res.fuentes },
      ]);
      await onRefresh();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error consultando AI Partner.');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleRunResearch(e: React.FormEvent) {
    e.preventDefault();
    if (!resQuery.trim()) return;
    setResError('');
    setResLoading(true);
    try {
      const log = await runLegalResearch(orgId, resQuery.trim(), resFuero, actor);
      if (onSaveResearchLog) {
        await onSaveResearchLog(log);
      } else {
        await onRefresh();
      }
      setSelectedResearch(log);
      setResQuery('');
    } catch (err) {
      setResError(
        err instanceof Error ? err.message : 'Error en investigación jurídica.'
      );
    } finally {
      setResLoading(false);
    }
  }

  async function handleEvidenceUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setEviError('');
    setEviLoading(true);
    try {
      const hash = await computeSha256(file);
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const s = String(reader.result || '');
          resolve(s.split(',')[1] || '');
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const matter = data.matters.find((m) => m.id === eviMatterId);
      const extraction = await analyzeDocument({
        fileName: file.name,
        mimeType: file.type || 'text/plain',
        base64Data,
        matterContext: matter
          ? `${matter.titulo} (${matter.expediente})`
          : 'Asunto jurídico en Paraguay',
      });

      const clasificacionValida = ['Favorable', 'Neutra', 'Adversa', 'Vacío probatorio'].includes(
        extraction.clasificacion
      )
        ? (extraction.clasificacion as EvidenceItem['clasificacion'])
        : 'Neutra';

      await onCreateEvidence({
        matterId: eviMatterId || data.matters[0]?.id || '',
        nombreArchivo: file.name,
        tipoPrueba: eviTipo,
        hashSha256: hash,
        fechaDocumento: extraction.fechaDocumento || getAsuncionDateParts().isoToday,
        hechoAlegado: extraction.hechoAlegado || 'Por vincular',
        clasificacion: clasificacionValida,
        paginaFragmento: extraction.paginaFragmento || 'Revisar archivo original',
        contradiccionDetectada: extraction.contradiccionDetectada || '',
        resumenExtraccion: extraction.resumenExtraccion || '',
        cargadoPor: actor.name,
        fechaCarga: getAsuncionDateParts().isoToday,
      });
    } catch (err) {
      setEviError(
        err instanceof Error ? err.message : 'Error procesando evidencia.'
      );
    } finally {
      setEviLoading(false);
    }
  }

  async function handleGenerateDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!newDraftTitle.trim()) return;
    setDraftGenerating(true);
    try {
      const matter = data.matters.find((m) => m.id === newDraftMatter);
      const res = await runAiPartnerQuery(
        {
          orgId,
          mode: 'Drafting Copilot',
          matterId: newDraftMatter || undefined,
          prompt: `Redacta un borrador jurídico paraguayo de tipo "${newDraftType}" titulado "${newDraftTitle}". Asunto: ${
            matter ? `${matter.caratula} (${matter.expediente})` : 'General'
          }. Incluye estructura forense completa y marca [COMPLETAR] donde falten datos.`,
          tenantContext: data,
        },
        actor
      );
      await onCreateDraft({
        matterId: newDraftMatter || data.matters[0]?.id || '',
        titulo: newDraftTitle.trim(),
        tipoEscrito: newDraftType,
        contenido: res.respuesta,
        version: 1,
        estadoAprobacion: 'Borrador IA',
        fuentesCitadas: [],
        fechaActualizacion: getAsuncionDateParts().isoToday,
      });
      setNewDraftTitle('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error generando borrador.');
    } finally {
      setDraftGenerating(false);
    }
  }

  function handleExportDraft(draft: DraftDocument) {
    if (draft.estadoAprobacion !== 'Aprobado para exportar') return;
    const blob = new Blob(
      [
        `${draft.titulo}\nTipo: ${draft.tipoEscrito} | Versión: ${draft.version} | Aprobado por: ${draft.aprobadoPor || 'Responsable'}\n\n${draft.contenido}`,
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.titulo.replace(/[^a-z0-9]/gi, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Inteligencia Jurídica Paraguay &amp; IA Multiagente
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            AI Partner aislado por tenant, Grounding BACN/CSJ/PJ, Evidence Lab y Drafting Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('partner')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'partner'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            AI Partner &amp; Second Brain
          </button>
          <button
            onClick={() => setTab('research')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'research'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Investigación Paraguay
          </button>
          <button
            onClick={() => setTab('evidence')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'evidence'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Evidence Lab ({data.evidenceItems.length})
          </button>
          <button
            onClick={() => setTab('drafting')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'drafting'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Drafting &amp; Simulador
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'partner' && (
          <div className="h-full flex flex-col gap-3">
            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={aiMode}
                  onChange={(e) => setAiMode(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-copper)]/40 text-xs font-medium"
                >
                  {AI_MODES.map((m) => (
                    <option key={m} value={m}>
                      Modo: {m}
                    </option>
                  ))}
                </select>
                <select
                  value={aiMatterId}
                  onChange={(e) => setAiMatterId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs max-w-[260px]"
                >
                  <option value="">Contexto: Todo el estudio</option>
                  {data.matters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.expediente} · {m.titulo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  'Briefing ejecutivo de hoy',
                  '¿Qué cliente es más rentable?',
                  'Análisis adversarial de mi asunto activo',
                  '¿Qué argumentos uso en Knowledge Vault?',
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSendAiPartner(q)}
                    className="px-2.5 py-1 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-[11px] hover:border-[var(--bc-copper)]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-[260px] rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 overflow-y-auto terminal-scroll space-y-3">
              {aiMessages.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--bc-muted)] space-y-2">
                  <Sparkles className="w-6 h-6 mx-auto text-[var(--bc-copper)]" />
                  <p className="max-w-lg mx-auto">
                    AI Partner consulta únicamente los registros autorizados del estudio activo (aislamiento estricto de tenant). Distingue hechos acreditados, inferencias y borradores sujetos a aprobación humana.
                  </p>
                </div>
              ) : (
                aiMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-xl text-xs whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[var(--bc-surface)] border border-[var(--bc-copper)]/30 ml-8'
                        : 'bg-[var(--bc-bg)] border border-[var(--bc-border)] mr-4'
                    }`}
                  >
                    <div className="text-[10px] font-semibold text-[var(--bc-copper)] mb-1">
                      {msg.role === 'user' ? actor.name : `AI Partner (${aiMode})`}
                    </div>
                    {msg.text}
                    {msg.fuentes && msg.fuentes.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-[var(--bc-border)] flex flex-wrap gap-2">
                        {msg.fuentes.map((f, idx) => (
                          <a
                            key={idx}
                            href={f.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-[var(--bc-copper)] hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>{f.title}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
              {aiLoading && (
                <div className="text-xs text-[var(--bc-copper)]">
                  Analizando contexto autorizado del estudio con Gemini...
                </div>
              )}
            </div>

            {aiError && (
              <div className="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg shrink-0">
                {aiError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAiPartner();
              }}
              className="flex gap-2 shrink-0"
            >
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Consultar a AI Partner / Second Brain sobre expedientes, finanzas, estrategia o normativa..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bc-card)] border border-[var(--bc-border)] text-xs focus:outline-none focus:border-[var(--bc-copper)]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bc-copper)] text-white text-xs font-medium disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Consultar</span>
              </button>
            </form>
          </div>
        )}

        {tab === 'research' && (
          <div className="space-y-4">
            {/* Official Paraguay Portal Bar */}
            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 space-y-2">
              <div className="text-xs font-semibold">
                Fuentes Oficiales Primarias de la República del Paraguay
              </div>
              <div className="flex flex-wrap gap-2">
                {OFFICIAL_PARAGUAY_LINKS.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-[11px] hover:border-[var(--bc-copper)] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3 text-[var(--bc-copper)]" />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleRunResearch}
              className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-3.5 flex flex-wrap gap-2"
            >
              <select
                value={resFuero}
                onChange={(e) => setResFuero(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
              >
                <option value="Civil y Comercial">Civil y Comercial</option>
                <option value="Laboral">Laboral y Seguridad Social</option>
                <option value="Penal">Penal y Procesal Penal</option>
                <option value="Constitucional">Constitucional</option>
                <option value="Datos Personales / Digital">Datos Personales / Digital</option>
                <option value="Administrativo / Tributario">Administrativo / Tributario</option>
              </select>
              <input
                required
                value={resQuery}
                onChange={(e) => setResQuery(e.target.value)}
                placeholder="Buscar ley, artículo, acordada o jurisprudencia en BACN / CSJ / PJ..."
                className="flex-1 min-w-[240px] px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
              />
              <button
                type="submit"
                disabled={resLoading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium disabled:opacity-50"
              >
                <FileSearch className="w-3.5 h-3.5" />
                <span>
                  {resLoading ? 'Consultando fuentes...' : 'Investigar en Tiempo Real'}
                </span>
              </button>
            </form>

            {resError && (
              <div className="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg">
                {resError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3">
                {!selectedResearch ? (
                  <div className="py-8 text-center text-xs text-[var(--bc-muted)]">
                    Realiza una consulta para verificar normativa o jurisprudencia oficial paraguaya.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bc-border)] pb-2.5">
                      <div>
                        <div className="text-[11px] text-[var(--bc-copper)] font-medium">
                          {selectedResearch.fuero} · {selectedResearch.vigenciaEstado}
                        </div>
                        <h3 className="text-sm font-semibold">
                          {selectedResearch.consulta}
                        </h3>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-[var(--bc-muted)]">
                        {selectedResearch.fechaConsulta.slice(0, 10)}
                      </span>
                    </div>
                    <div className="text-xs whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto terminal-scroll">
                      {selectedResearch.respuesta}
                    </div>
                    {selectedResearch.fuentes.length > 0 && (
                      <div className="pt-2 border-t border-[var(--bc-border)] space-y-1">
                        <div className="text-[11px] font-semibold">
                          Enlaces verificados (Google Search Grounding):
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedResearch.fuentes.map((f, i) => (
                            <a
                              key={i}
                              href={f.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[var(--bc-copper)] hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>{f.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="lg:col-span-4 space-y-3">
                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 space-y-2">
                  <div className="text-xs font-semibold">
                    Historial de Consultas ({data.researchLogs.length})
                  </div>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto terminal-scroll">
                    {data.researchLogs.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedResearch(r)}
                        className="w-full text-left p-2 rounded-lg bg-[var(--bc-surface)] hover:border-[var(--bc-copper)]/40 border border-transparent text-xs"
                      >
                        <div className="font-medium line-clamp-1">{r.consulta}</div>
                        <div className="text-[11px] text-[var(--bc-muted)]">
                          {r.vigenciaEstado}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 space-y-2">
                  <div className="text-xs font-semibold">
                    Catálogo Base Paraguay (Verificar Vigencia)
                  </div>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto terminal-scroll">
                    {PARAGUAY_LAW_CATALOG.map((law) => (
                      <a
                        key={law.norma}
                        href={law.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-2 rounded-lg bg-[var(--bc-surface)] text-[11px] hover:border-[var(--bc-copper)]/40 border border-transparent"
                      >
                        <div className="font-medium text-[var(--bc-text)]">
                          {law.norma}
                        </div>
                        <div className="text-[var(--bc-muted)]">{law.nota}</div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'evidence' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={eviMatterId}
                  onChange={(e) => setEviMatterId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                >
                  {data.matters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.expediente} · {m.titulo}
                    </option>
                  ))}
                </select>
                <select
                  value={eviTipo}
                  onChange={(e) =>
                    setEviTipo(e.target.value as EvidenceItem['tipoPrueba'])
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                >
                  <option value="Documental">Documental</option>
                  <option value="Instrumental">Instrumental</option>
                  <option value="Digital / Mensajería">Digital / Mensajería</option>
                  <option value="Pericial">Pericial</option>
                  <option value="Testimonial">Testimonial</option>
                </select>
              </div>

              <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {eviLoading
                    ? 'Calculando SHA-256 y analizando...'
                    : 'Cargar Prueba (PDF / Imagen / Texto)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
                  onChange={handleEvidenceUpload}
                  className="hidden"
                />
              </label>
            </div>

            {eviError && (
              <div className="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg">
                {eviError}
              </div>
            )}

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
              {data.evidenceItems.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--bc-muted)]">
                  Sin evidencias cargadas. Sube un archivo para generar su hash de cadena de custodia y matriz probatoria.
                </div>
              ) : (
                data.evidenceItems.map((evi) => (
                  <div key={evi.id} className="p-4 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[var(--bc-copper)]" />
                        <span>{evi.nombreArchivo}</span>
                      </div>
                      <span className="text-[var(--bc-copper)] font-medium">
                        {evi.clasificacion} · {evi.tipoPrueba}
                      </span>
                    </div>
                    <div>
                      <strong>Hecho alegado:</strong> {evi.hechoAlegado}
                    </div>
                    <div className="text-[var(--bc-muted)]">
                      <strong>Ubicación / Fragmento:</strong> {evi.paginaFragmento}
                    </div>
                    {evi.contradiccionDetectada && (
                      <div className="p-2 rounded bg-amber-500/10 text-amber-500 flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>
                          <strong>Posible contradicción:</strong>{' '}
                          {evi.contradiccionDetectada}
                        </span>
                      </div>
                    )}
                    <div className="font-mono-tabular text-[10px] text-[var(--bc-muted)] pt-1 border-t border-[var(--bc-border)] truncate">
                      SHA-256: {evi.hashSha256} · Cargado por {evi.cargadoPor} ({evi.fechaCarga})
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'drafting' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Drafting Studio */}
            <div className="lg:col-span-7 space-y-3">
              <form
                onSubmit={handleGenerateDraft}
                className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-3.5 flex flex-wrap gap-2"
              >
                <select
                  value={newDraftMatter}
                  onChange={(e) => setNewDraftMatter(e.target.value)}
                  className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs max-w-[180px]"
                >
                  {data.matters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.expediente}
                    </option>
                  ))}
                </select>
                <select
                  value={newDraftType}
                  onChange={(e) =>
                    setNewDraftType(
                      e.target.value as DraftDocument['tipoEscrito']
                    )
                  }
                  className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Demanda">Demanda</option>
                  <option value="Contestación">Contestación</option>
                  <option value="Intimación">Intimación</option>
                  <option value="Recurso">Recurso</option>
                  <option value="Contrato">Contrato</option>
                  <option value="Dictamen">Dictamen</option>
                </select>
                <input
                  required
                  value={newDraftTitle}
                  onChange={(e) => setNewDraftTitle(e.target.value)}
                  placeholder="Título del borrador a generar con IA..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <button
                  type="submit"
                  disabled={draftGenerating}
                  className="px-3 py-1.5 rounded bg-[var(--bc-copper)] text-white text-xs font-medium disabled:opacity-50"
                >
                  {draftGenerating ? 'Redactando...' : 'Generar Borrador'}
                </button>
              </form>

              {selectedDraft ? (
                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={selectedDraft.id}
                      onChange={(e) => setSelectedDraftId(e.target.value)}
                      className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-medium max-w-xs"
                    >
                      {data.drafts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.titulo} (v{d.version})
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-[var(--bc-copper)] font-medium">
                      {selectedDraft.estadoAprobacion}
                    </span>
                  </div>

                  <textarea
                    rows={11}
                    value={selectedDraft.contenido}
                    onChange={(e) =>
                      onUpdateDraft(selectedDraft.id, {
                        contenido: e.target.value,
                      })
                    }
                    className="w-full p-3 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular leading-relaxed"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--bc-border)]">
                    <button
                      onClick={() =>
                        onUpdateDraft(selectedDraft.id, {
                          estadoAprobacion: 'Aprobado para exportar',
                          aprobadoPor: actor.name,
                        })
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--bc-copper)] text-[var(--bc-copper)] text-xs font-medium"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Aprobar Revisión Humana</span>
                    </button>

                    <button
                      disabled={
                        selectedDraft.estadoAprobacion !==
                        'Aprobado para exportar'
                      }
                      onClick={() => handleExportDraft(selectedDraft)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Exportar Borrador Aprobado</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] py-10 text-center text-xs text-[var(--bc-muted)]">
                  Sin borradores creados.
                </div>
              )}
            </div>

            {/* Strategy Simulator */}
            <div className="lg:col-span-5 rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--bc-copper)]">
                <Scale className="w-4 h-4" />
                <span>Legal Strategy Simulator (Supuestos Editables)</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <label>
                  <span className="text-[var(--bc-muted)]">Exposición (Gs.)</span>
                  <input
                    type="number"
                    value={simExposicion}
                    onChange={(e) => setSimExposicion(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                  />
                </label>
                <label>
                  <span className="text-[var(--bc-muted)]">Costo Negociación</span>
                  <input
                    type="number"
                    value={simCostNegociar}
                    onChange={(e) => setSimCostNegociar(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                  />
                </label>
                <label>
                  <span className="text-[var(--bc-muted)]">Meses Negociación</span>
                  <input
                    type="number"
                    value={simMesesNegociar}
                    onChange={(e) =>
                      setSimMesesNegociar(Number(e.target.value))
                    }
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                  />
                </label>
                <label>
                  <span className="text-[var(--bc-muted)]">Costo Demanda</span>
                  <input
                    type="number"
                    value={simCostDemandar}
                    onChange={(e) => setSimCostDemandar(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                  />
                </label>
                <label className="col-span-2">
                  <span className="text-[var(--bc-muted)]">Meses estimados de litigio</span>
                  <input
                    type="number"
                    value={simMesesDemandar}
                    onChange={(e) =>
                      setSimMesesDemandar(Number(e.target.value))
                    }
                    className="mt-1 w-full px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                  />
                </label>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-[var(--bc-border)]">
                <div className="p-2.5 rounded-lg bg-[var(--bc-surface)]">
                  <div className="font-semibold">Ruta A: Negociación Directa / Intimación</div>
                  <div className="text-[var(--bc-muted)] mt-0.5">
                    Costo: <span className="font-mono-tabular">{formatGuaranies(simCostNegociar)}</span> · Tiempo: <span className="font-mono-tabular">{simMesesNegociar} mes(es)</span> · Escenario base: Recupero parcial rápido sin desgaste procesal.
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bc-surface)]">
                  <div className="font-semibold">Ruta B: Demanda + Embargo Preventivo</div>
                  <div className="text-[var(--bc-muted)] mt-0.5">
                    Costo inicial: <span className="font-mono-tabular">{formatGuaranies(simCostDemandar)}</span> · Tiempo: <span className="font-mono-tabular">{simMesesDemandar} meses</span> · Exposición: <span className="font-mono-tabular">{formatGuaranies(simExposicion)}</span>.
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-lg border border-[var(--bc-border)] text-[11px] text-[var(--bc-muted)] flex items-start gap-2">
                <Shield className="w-4 h-4 text-[var(--bc-copper)] shrink-0 mt-0.5" />
                <span>
                  El simulador muestra rangos cualitativos y supuestos editables; no genera porcentajes de éxito judicial sin base estadística validada.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
