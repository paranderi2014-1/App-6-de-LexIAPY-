import React, { useMemo, useState } from 'react';
import {
  Eye,
  FileAudio,
  Lock,
  Mic,
  MicOff,
  Plus,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import type { Client, Meeting, TenantDataBundle } from '../../types/legalOs';
import {
  formatGuaranies,
  getAsuncionDateParts,
} from '../../lib/paraguay';
import { summarizeMeeting, transcribeAudio } from '../../lib/api';

interface ClientsWorkspaceProps {
  data: TenantDataBundle;
  initialTab?: string;
  onCreateClient: (c: Partial<Client>) => Promise<void>;
  onUpdateClient: (id: string, patch: Partial<Client>) => Promise<void>;
  onCreateMeeting: (m: Partial<Meeting>) => Promise<void>;
  onUpdateMeeting: (id: string, patch: Partial<Meeting>) => Promise<void>;
}

export const ClientsWorkspace: React.FC<ClientsWorkspaceProps> = ({
  data,
  initialTab,
  onCreateClient,
  onUpdateClient,
  onCreateMeeting,
}) => {
  const [tab, setTab] = useState<'meetings' | 'clients' | 'portal'>(
    initialTab === 'clients'
      ? 'clients'
      : initialTab === 'portal'
      ? 'portal'
      : 'meetings'
  );

  // Meeting state
  const [showNewMeeting, setShowNewMeeting] = useState(false);
  const [mClientId, setMClientId] = useState(data.clients[0]?.id || '');
  const [mTipo, setMTipo] = useState<Meeting['tipo']>('Primera consulta');
  const [mProblema, setMProblema] = useState('');
  const [mObjetivo, setMObjetivo] = useState('');
  const [mDocs, setMDocs] = useState('');
  const [mNotas, setMNotas] = useState('');
  const [mConsent, setMConsent] = useState(false);
  const [mResumenIA, setMResumenIA] = useState('');
  const [mPendientes, setMPendientes] = useState('');
  const [mPresupuesto, setMPresupuesto] = useState('');
  const [mProxContacto, setMProxContacto] = useState(getAsuncionDateParts().isoToday);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [dictating, setDictating] = useState(false);

  // Client state
  const [showNewClient, setShowNewClient] = useState(false);
  const [cNombre, setCNombre] = useState('');
  const [cDoc, setCDoc] = useState('');
  const [cTipo, setCTipo] = useState<Client['tipo']>('Persona Física');
  const [cEmail, setCEmail] = useState('');
  const [cTel, setCTel] = useState('');

  // Portal Preview client selector
  const [portalClientId, setPortalClientId] = useState(
    data.clients.find((c) => c.portalHabilitado)?.id || data.clients[0]?.id || ''
  );

  const portalClient = useMemo(
    () => data.clients.find((c) => c.id === portalClientId),
    [data.clients, portalClientId]
  );

  function handleVoiceDictation() {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setAiError(
        'Dictado directo del navegador no disponible aquí; puedes subir un archivo de audio para transcripción con Gemini.'
      );
      return;
    }

    if (!mConsent) {
      setAiError('Debes marcar el consentimiento expreso de grabación/dictado antes de iniciar.');
      return;
    }

    setAiError('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new (SpeechRec as any)();
    rec.lang = 'es-PY';
    rec.continuous = false;
    rec.interimResults = false;
    setDictating(true);
    rec.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      setMNotas((prev) => (prev ? `${prev}\n${transcript}` : transcript));
      setDictating(false);
    };
    rec.onerror = () => setDictating(false);
    rec.onend = () => setDictating(false);
    rec.start();
  }

  async function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!mConsent) {
      setAiError('Marca el consentimiento expreso de grabación antes de transcribir audio.');
      return;
    }
    setAiError('');
    setAiBusy(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          resolve(result.split(',')[1] || '');
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await transcribeAudio({
        mimeType: file.type || 'audio/mp3',
        base64Data,
      });
      setMNotas((prev) =>
        prev ? `${prev}\n[Transcripción]: ${res.transcripcion}` : res.transcripcion
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error transcribiendo audio.');
    } finally {
      setAiBusy(false);
    }
  }

  async function handleGenerateAiSummary() {
    setAiError('');
    setAiBusy(true);
    try {
      const clienteNombre =
        data.clients.find((c) => c.id === mClientId)?.nombre || 'Cliente';
      const res = await summarizeMeeting({
        clienteNombre,
        tipo: mTipo,
        problema: mProblema,
        objetivo: mObjetivo,
        notas: mNotas,
      });
      setMResumenIA(res.resumenIA || '');
      setMPendientes(Array.isArray(res.pendientes) ? res.pendientes.join('\n') : '');
      setMPresupuesto(res.presupuestoSugerido || '');
      if (res.proximoContacto) setMProxContacto(res.proximoContacto);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error generando resumen IA.');
    } finally {
      setAiBusy(false);
    }
  }

  async function handleSaveMeeting(e: React.FormEvent) {
    e.preventDefault();
    if (!mProblema.trim()) return;
    await onCreateMeeting({
      clientId: mClientId || data.clients[0]?.id || '',
      fecha: `${getAsuncionDateParts().isoToday}T${getAsuncionDateParts().time}`,
      tipo: mTipo,
      problema: mProblema.trim(),
      objetivo: mObjetivo.trim(),
      documentos: mDocs.trim(),
      notas: mNotas.trim(),
      consentimientoGrabacion: mConsent,
      resumenIA: mResumenIA.trim(),
      pendientes: mPendientes
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      presupuestoSugerido: mPresupuesto.trim(),
      proximoContacto: mProxContacto,
    });
    setMProblema('');
    setMObjetivo('');
    setMDocs('');
    setMNotas('');
    setMResumenIA('');
    setMPendientes('');
    setMPresupuesto('');
    setShowNewMeeting(false);
  }

  async function handleSaveClient(e: React.FormEvent) {
    e.preventDefault();
    if (!cNombre.trim()) return;
    await onCreateClient({
      nombre: cNombre.trim(),
      documento: cDoc.trim() || 'Por completar',
      tipo: cTipo,
      email: cEmail.trim(),
      telefono: cTel.trim(),
      estado: 'Activo',
      portalHabilitado: false,
    });
    setCNombre('');
    setCDoc('');
    setCEmail('');
    setCTel('');
    setShowNewClient(false);
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Clientes, Reuniones &amp; Portal Seguro
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Client Meeting Hub, Asistente de Voz y Portal aislado para clientes
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('meetings')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'meetings'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Meeting Hub &amp; Voz ({data.meetings.length})
          </button>
          <button
            onClick={() => setTab('clients')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'clients'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Directorio de Clientes ({data.clients.length})
          </button>
          <button
            onClick={() => setTab('portal')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'portal'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Client Portal (Vista Previa)
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'meetings' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowNewMeeting((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Reunión / Consulta</span>
              </button>
            </div>

            {showNewMeeting && (
              <form
                onSubmit={handleSaveMeeting}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                    value={mTipo}
                    onChange={(e) =>
                      setMTipo(e.target.value as Meeting['tipo'])
                    }
                    className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  >
                    <option value="Primera consulta">Primera consulta</option>
                    <option value="Reunión estratégica">Reunión estratégica</option>
                    <option value="Seguimiento">Seguimiento</option>
                  </select>
                  <input
                    value={mDocs}
                    onChange={(e) => setMDocs(e.target.value)}
                    placeholder="Documentos aportados / solicitados"
                    className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    required
                    value={mProblema}
                    onChange={(e) => setMProblema(e.target.value)}
                    placeholder="Problema jurídico planteado..."
                    className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  />
                  <input
                    value={mObjetivo}
                    onChange={(e) => setMObjetivo(e.target.value)}
                    placeholder="Objetivo del cliente..."
                    className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mConsent}
                      onChange={(e) => setMConsent(e.target.checked)}
                    />
                    <span>
                      Consentimiento expreso para grabación/transcripción (aviso informado)
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleVoiceDictation}
                      className="flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--bc-border)] bg-[var(--bc-card)] hover:border-[var(--bc-copper)]"
                    >
                      {dictating ? (
                        <MicOff className="w-3.5 h-3.5 text-rose-500" />
                      ) : (
                        <Mic className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
                      )}
                      <span>{dictating ? 'Escuchando...' : 'Dictar'}</span>
                    </button>
                    <label className="flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--bc-border)] bg-[var(--bc-card)] hover:border-[var(--bc-copper)] cursor-pointer">
                      <FileAudio className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
                      <span>Transcribir Audio</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={mNotas}
                  onChange={(e) => setMNotas(e.target.value)}
                  placeholder="Notas de reunión o transcripción..."
                  className="w-full px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />

                {aiError && (
                  <div className="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg">
                    {aiError}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={handleGenerateAiSummary}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--bc-copper)] text-[var(--bc-copper)] text-xs font-medium disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {aiBusy
                        ? 'Procesando con Gemini...'
                        : 'Generar Resumen IA Editable'}
                    </span>
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                  >
                    Guardar Reunión
                  </button>
                </div>

                {(mResumenIA || mPendientes || mPresupuesto) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[var(--bc-border)]">
                    <textarea
                      rows={2}
                      value={mResumenIA}
                      onChange={(e) => setMResumenIA(e.target.value)}
                      placeholder="Resumen IA (editable antes de guardar)"
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    />
                    <textarea
                      rows={2}
                      value={mPendientes}
                      onChange={(e) => setMPendientes(e.target.value)}
                      placeholder="Pendientes (uno por línea)"
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    />
                    <input
                      value={mPresupuesto}
                      onChange={(e) => setMPresupuesto(e.target.value)}
                      placeholder="Presupuesto sugerido"
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    />
                    <input
                      type="date"
                      value={mProxContacto}
                      onChange={(e) => setMProxContacto(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                    />
                  </div>
                )}
              </form>
            )}

            <div className="space-y-3">
              {data.meetings.length === 0 ? (
                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] py-10 text-center text-xs text-[var(--bc-muted)]">
                  No hay reuniones registradas.
                </div>
              ) : (
                data.meetings.map((m) => {
                  const clientName =
                    data.clients.find((c) => c.id === m.clientId)?.nombre ||
                    'Cliente';
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-[var(--bc-copper)] font-medium">
                            {m.tipo} · {clientName}
                          </div>
                          <h3 className="text-sm font-semibold">{m.problema}</h3>
                        </div>
                        <span className="font-mono-tabular text-xs text-[var(--bc-muted)]">
                          {m.fecha}
                        </span>
                      </div>
                      {m.resumenIA && (
                        <div className="p-2.5 rounded-lg bg-[var(--bc-surface)] text-xs">
                          <strong className="text-[var(--bc-copper)]">Síntesis:</strong>{' '}
                          {m.resumenIA}
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[var(--bc-muted)]">
                        <div>
                          <strong>Pendientes:</strong>{' '}
                          {m.pendientes.join(' · ') || 'Ninguno'}
                        </div>
                        <div>
                          <strong>Presupuesto referencial:</strong>{' '}
                          {m.presupuestoSugerido || 'No definido'}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === 'clients' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowNewClient((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Nuevo Cliente</span>
              </button>
            </div>

            {showNewClient && (
              <form
                onSubmit={handleSaveClient}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-5 gap-3"
              >
                <input
                  required
                  value={cNombre}
                  onChange={(e) => setCNombre(e.target.value)}
                  placeholder="Nombre o Razón Social"
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <input
                  value={cDoc}
                  onChange={(e) => setCDoc(e.target.value)}
                  placeholder="RUC o C.I."
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs font-mono-tabular"
                />
                <select
                  value={cTipo}
                  onChange={(e) => setCTipo(e.target.value as Client['tipo'])}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                >
                  <option value="Persona Física">Persona Física</option>
                  <option value="Persona Jurídica">Persona Jurídica</option>
                </select>
                <input
                  value={cTel}
                  onChange={(e) => setCTel(e.target.value)}
                  placeholder="Teléfono"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <input
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="md:col-span-3 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                />
                <button
                  type="submit"
                  className="md:col-span-2 px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
                >
                  Crear Ficha de Cliente
                </button>
              </form>
            )}

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--bc-border)] text-[var(--bc-muted)]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Cliente</th>
                    <th className="py-2.5 px-4 font-medium">Documento</th>
                    <th className="py-2.5 px-4 font-medium">Contacto</th>
                    <th className="py-2.5 px-4 font-medium">Estado</th>
                    <th className="py-2.5 px-4 font-medium">Portal Cliente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bc-border)]">
                  {data.clients.map((c) => (
                    <tr key={c.id} className="hover:bg-[var(--bc-surface)]/40">
                      <td className="py-2.5 px-4 font-medium">
                        {c.nombre}
                        <div className="text-[11px] text-[var(--bc-muted)]">{c.tipo}</div>
                      </td>
                      <td className="py-2.5 px-4 font-mono-tabular">{c.documento}</td>
                      <td className="py-2.5 px-4 text-[var(--bc-muted)]">
                        {c.email || '—'} · {c.telefono || '—'}
                      </td>
                      <td className="py-2.5 px-4">{c.estado}</td>
                      <td className="py-2.5 px-4">
                        <button
                          onClick={() =>
                            onUpdateClient(c.id, {
                              portalHabilitado: !c.portalHabilitado,
                            })
                          }
                          className={`px-2.5 py-1 rounded text-[11px] border ${
                            c.portalHabilitado
                              ? 'border-[var(--bc-copper)] text-[var(--bc-copper)]'
                              : 'border-[var(--bc-border)] text-[var(--bc-muted)]'
                          }`}
                        >
                          {c.portalHabilitado ? 'Habilitado' : 'Deshabilitado'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'portal' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-surface)] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[var(--bc-copper)]" />
                <span>
                  <strong>Vista Previa Aislada (Client Intelligence Portal):</strong> Solo muestra asuntos, hitos y pagos autorizados de este cliente. Oculta estrategia interna del War Room y notas confidenciales.
                </span>
              </div>
              <select
                value={portalClientId}
                onChange={(e) => setPortalClientId(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[var(--bc-card)] border border-[var(--bc-border)] text-xs"
              >
                {data.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            {!portalClient ? (
              <div className="py-8 text-center text-xs text-[var(--bc-muted)]">
                Selecciona un cliente para previsualizar su portal.
              </div>
            ) : !portalClient.portalHabilitado ? (
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-6 text-center text-xs text-[var(--bc-muted)] space-y-2">
                <Eye className="w-6 h-6 mx-auto text-[var(--bc-muted)]" />
                <p>
                  El acceso al Portal Cliente está deshabilitado para{' '}
                  <strong>{portalClient.nombre}</strong>. Habilítalo en el Directorio de Clientes.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold">
                    Mis Asuntos Activos — {portalClient.nombre}
                  </h3>
                  {data.matters
                    .filter((m) => m.clientId === portalClient.id)
                    .map((m) => (
                      <div
                        key={m.id}
                        className="p-3 rounded-lg bg-[var(--bc-surface)] text-xs space-y-1"
                      >
                        <div className="font-mono-tabular text-[var(--bc-copper)]">
                          {m.expediente} · {m.fuero}
                        </div>
                        <div className="font-medium">{m.titulo}</div>
                        <div className="text-[var(--bc-muted)]">Estado: {m.estado}</div>
                      </div>
                    ))}
                </div>

                <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold">Estado de Honorarios y Gastos</h3>
                  {data.payments
                    .filter((p) => p.clientId === portalClient.id)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-lg bg-[var(--bc-surface)] text-xs flex items-center justify-between"
                      >
                        <div>
                          <div className="font-medium">{p.concepto}</div>
                          <div className="text-[var(--bc-muted)]">{p.estado}</div>
                        </div>
                        <div className="text-right font-mono-tabular">
                          <div>{formatGuaranies(p.montoAcordado, p.moneda)}</div>
                          <div className="text-[11px] text-[var(--bc-copper)]">
                            Pagado: {formatGuaranies(p.montoPagado, p.moneda)}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
