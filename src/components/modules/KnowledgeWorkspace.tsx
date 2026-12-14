import React, { useMemo, useState } from 'react';
import { BookOpen, Lock, Plus, Search, Trash2, Users } from 'lucide-react';
import type { Decision, KnowledgeNote, TenantDataBundle } from '../../types/legalOs';
import { getAsuncionDateParts } from '../../lib/paraguay';

interface KnowledgeWorkspaceProps {
  data: TenantDataBundle;
  initialTab?: string;
  onCreateNote: (n: Partial<KnowledgeNote>) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onCreateDecision: (d: Partial<Decision>) => Promise<void>;
  onUpdateDecision: (id: string, patch: Partial<Decision>) => Promise<void>;
}

export const KnowledgeWorkspace: React.FC<KnowledgeWorkspaceProps> = ({
  data,
  initialTab,
  onCreateNote,
  onDeleteNote,
  onCreateDecision,
  onUpdateDecision,
}) => {
  const [tab, setTab] = useState<'vault' | 'decisions'>(
    initialTab === 'decisions' ? 'decisions' : 'vault'
  );
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('Todas');
  const [showNewNote, setShowNewNote] = useState(false);

  const [nTitulo, setNTitulo] = useState('');
  const [nCat, setNCat] = useState<KnowledgeNote['categoria']>('Argumento jurídico');
  const [nContenido, setNContenido] = useState('');
  const [nTags, setNTags] = useState('Civil');
  const [nVis, setNVis] = useState<'Privada' | 'Estudio'>('Estudio');

  // New Decision
  const [showNewDec, setShowNewDec] = useState(false);
  const [dPregunta, setDPregunta] = useState('');
  const [dAlternativas, setDAlternativas] = useState('Apelar, No apelar, Negociar');
  const [dRiesgo, setDRiesgo] = useState<Decision['riesgoEstimado']>('Medio');
  const [dAdoptada, setDAdoptada] = useState('');
  const [dFundamento, setDFundamento] = useState('');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    data.knowledgeNotes.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return ['Todas', ...Array.from(set)];
  }, [data.knowledgeNotes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.knowledgeNotes.filter((n) => {
      const matchTag = tagFilter === 'Todas' || n.tags.includes(tagFilter);
      const matchQuery =
        !q ||
        n.titulo.toLowerCase().includes(q) ||
        n.contenido.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q));
      return matchTag && matchQuery;
    });
  }, [data.knowledgeNotes, search, tagFilter]);

  async function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!nTitulo.trim() || !nContenido.trim()) return;
    await onCreateNote({
      titulo: nTitulo.trim(),
      categoria: nCat,
      contenido: nContenido.trim(),
      tags: nTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      visibilidad: nVis,
      autor: 'Abogado Titular',
      fecha: getAsuncionDateParts().isoToday,
    });
    setNTitulo('');
    setNContenido('');
    setShowNewNote(false);
  }

  async function handleSaveDecision(e: React.FormEvent) {
    e.preventDefault();
    if (!dPregunta.trim() || !dAdoptada.trim()) return;
    await onCreateDecision({
      pregunta: dPregunta.trim(),
      alternativas: dAlternativas
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      riesgoEstimado: dRiesgo,
      decisionAdoptada: dAdoptada.trim(),
      fundamento: dFundamento.trim(),
      resultadoPosterior: 'Pendiente de evaluación tras resultado procesal.',
      fecha: getAsuncionDateParts().isoToday,
    });
    setDPregunta('');
    setDAdoptada('');
    setDFundamento('');
    setShowNewDec(false);
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Memoria Jurídica &amp; Decision Intelligence
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Argumentos propios, jurisprudencia analizada, lecciones y trazabilidad de decisiones
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('vault')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'vault'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Knowledge Vault ({data.knowledgeNotes.length})
          </button>
          <button
            onClick={() => setTab('decisions')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'decisions'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Decision Intelligence ({data.decisions.length})
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'vault' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md px-3 py-2 rounded-lg bg-[var(--bc-card)] border border-[var(--bc-border)]">
                <Search className="w-3.5 h-3.5 text-[var(--bc-muted)]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrar argumentos, fallos, lecciones..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-card)] border border-[var(--bc-border)] text-xs"
                >
                  {allTags.map((t) => (
                    <option key={t} value={t}>
                      Etiqueta: {t}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowNewNote((s) => !s)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nueva Nota Jurídica</span>
                </button>
              </div>
            </div>

            {showNewNote && (
              <form
                onSubmit={handleSaveNote}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    required
                    value={nTitulo}
                    onChange={(e) => setNTitulo(e.target.value)}
                    placeholder="Título del argumento, fallo o lección..."
                    className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  />
                  <select
                    value={nCat}
                    onChange={(e) =>
                      setNCat(e.target.value as KnowledgeNote['categoria'])
                    }
                    className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  >
                    <option value="Argumento jurídico">Argumento jurídico</option>
                    <option value="Jurisprudencia personal">Jurisprudencia personal</option>
                    <option value="Estrategia">Estrategia</option>
                    <option value="Lección aprendida">Lección aprendida</option>
                    <option value="Plantilla">Plantilla</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={nContenido}
                  onChange={(e) => setNContenido(e.target.value)}
                  placeholder="Análisis jurídico, qué resolvió, por qué es relevante y cuándo aplicarlo..."
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <input
                      value={nTags}
                      onChange={(e) => setNTags(e.target.value)}
                      placeholder="Etiquetas (Civil, Laboral...)"
                      className="px-3 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    />
                    <select
                      value={nVis}
                      onChange={(e) =>
                        setNVis(e.target.value as 'Privada' | 'Estudio')
                      }
                      className="px-3 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    >
                      <option value="Estudio">Compartida en estudio</option>
                      <option value="Privada">Privada del abogado</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                  >
                    Guardar en Vault
                  </button>
                </div>
              </form>
            )}

            {filteredNotes.length === 0 ? (
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] py-10 text-center text-xs text-[var(--bc-muted)]">
                Sin entradas en Knowledge Vault que coincidan con el filtro.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[var(--bc-copper)] font-medium flex items-center gap-1.5">
                          <BookOpen className="w-3 h-3" />
                          <span>{note.categoria}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-[var(--bc-muted)]">
                            {note.visibilidad === 'Privada' ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Users className="w-3 h-3" />
                            )}
                            {note.visibilidad}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold mt-1">{note.titulo}</h3>
                      </div>
                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1 text-[var(--bc-muted)] hover:text-rose-500"
                        title="Eliminar nota"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[var(--bc-muted)] leading-relaxed">
                      {note.contenido}
                    </p>
                    <div className="text-[11px] text-[var(--bc-muted)] pt-1 border-t border-[var(--bc-border)] flex items-center justify-between">
                      <span>{note.tags.join(' · ')}</span>
                      <span className="font-mono-tabular">{note.fecha}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'decisions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bc-border)] bg-[var(--bc-surface)] px-4 py-2.5 text-xs">
              <span>
                Registro empírico de decisiones estratégicas. La IA identifica correlaciones históricas sin convertirlas en predicciones garantizadas.
              </span>
              <button
                onClick={() => setShowNewDec((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Decisión</span>
              </button>
            </div>

            {showNewDec && (
              <form
                onSubmit={handleSaveDecision}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-2 gap-3"
              >
                <input
                  required
                  value={dPregunta}
                  onChange={(e) => setDPregunta(e.target.value)}
                  placeholder="Dilema o pregunta (ej. ¿Apelar auto interlocutorio o negociar?)"
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <input
                  value={dAlternativas}
                  onChange={(e) => setDAlternativas(e.target.value)}
                  placeholder="Alternativas separadas por coma"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <select
                  value={dRiesgo}
                  onChange={(e) =>
                    setDRiesgo(e.target.value as Decision['riesgoEstimado'])
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Bajo">Riesgo Bajo</option>
                  <option value="Medio">Riesgo Medio</option>
                  <option value="Alto">Riesgo Alto</option>
                </select>
                <input
                  required
                  value={dAdoptada}
                  onChange={(e) => setDAdoptada(e.target.value)}
                  placeholder="Decisión adoptada"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <input
                  value={dFundamento}
                  onChange={(e) => setDFundamento(e.target.value)}
                  placeholder="Fundamento jurídico o táctico"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                  >
                    Guardar Decisión
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {data.decisions.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-[var(--bc-copper)] font-medium">
                        Riesgo estimado: {d.riesgoEstimado} · {d.fecha}
                      </div>
                      <h3 className="text-sm font-semibold">{d.pregunta}</h3>
                    </div>
                    <span className="text-xs font-medium px-2.5 py-1 rounded bg-[var(--bc-surface)]">
                      Decisión: {d.decisionAdoptada}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--bc-muted)]">
                    <strong>Alternativas:</strong> {d.alternativas.join(' / ')}
                  </div>
                  <div className="text-xs text-[var(--bc-muted)]">
                    <strong>Fundamento:</strong> {d.fundamento}
                  </div>
                  <div className="pt-2 border-t border-[var(--bc-border)] flex items-center gap-2">
                    <span className="text-xs font-medium shrink-0">Resultado posterior:</span>
                    <input
                      defaultValue={d.resultadoPosterior}
                      onBlur={(e) => {
                        if (e.target.value !== d.resultadoPosterior) {
                          onUpdateDecision(d.id, {
                            resultadoPosterior: e.target.value,
                          });
                        }
                      }}
                      className="flex-1 bg-[var(--bc-surface)] border border-[var(--bc-border)] rounded px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
