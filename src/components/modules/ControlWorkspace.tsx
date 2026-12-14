import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import type {
  ConflictCheck,
  ConsentRecord,
  Deadline,
  LitigationUpdate,
  TenantDataBundle,
  UserRole,
} from '../../types/legalOs';
import { getAsuncionDateParts } from '../../lib/paraguay';

interface ControlWorkspaceProps {
  actor: { name: string; role: UserRole };
  data: TenantDataBundle;
  initialTab?: string;
  onCreateDeadline: (d: Partial<Deadline>) => Promise<void>;
  onUpdateDeadline: (id: string, patch: Partial<Deadline>) => Promise<void>;
  onCreateLitigationUpdate: (u: Partial<LitigationUpdate>) => Promise<void>;
  onCreateConflictCheck: (c: Partial<ConflictCheck>) => Promise<void>;
  onCreateConsent: (c: Partial<ConsentRecord>) => Promise<void>;
}

function addBusinessDaysPreview(startStr: string, businessDays: number): string {
  const d = new Date(`${startStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return startStr;
  let added = 0;
  while (added < businessDays) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) {
      added++;
    }
  }
  return d.toISOString().slice(0, 10);
}

export const ControlWorkspace: React.FC<ControlWorkspaceProps> = ({
  actor,
  data,
  initialTab,
  onCreateDeadline,
  onUpdateDeadline,
  onCreateLitigationUpdate,
  onCreateConflictCheck,
  onCreateConsent,
}) => {
  const [tab, setTab] = useState<'deadlines' | 'radar' | 'compliance'>(
    initialTab === 'radar'
      ? 'radar'
      : initialTab === 'compliance'
      ? 'compliance'
      : 'deadlines'
  );

  // Deadline form
  const [showNewDdl, setShowNewDdl] = useState(false);
  const [dMatterId, setDMatterId] = useState(data.matters[0]?.id || '');
  const [dTitulo, setDTitulo] = useState('');
  const [dFuente, setDFuente] = useState('Art. 145–147 CPC (Ley 1337/88)');
  const [dNotif, setDNotif] = useState(getAsuncionDateParts().isoToday);
  const [dDias, setDDias] = useState(5);
  const [dResp, setDResp] = useState('Dra. Sofía Mendoza');

  // Litigation Radar manual entry
  const [lMatterId, setLMatterId] = useState(data.matters[0]?.id || '');
  const [lOrgano, setLOrgano] = useState('Juzgado Civil 4º Turno');
  const [lTipo, setLTipo] = useState('Providencia / Cédula');
  const [lResumen, setLResumen] = useState('');

  // Conflict Shield
  const [cSolicitante, setCSolicitante] = useState('');
  const [cContraparte, setCContraparte] = useState('');
  const [cVinculados, setCVinculados] = useState('');
  const [cResolucion, setCResolucion] =
    useState<ConflictCheck['resolucion']>('Falso positivo');

  // Consent form
  const [conTitular, setConTitular] = useState('');
  const [conFin, setConFin] = useState('');

  async function handleSaveDeadline(e: React.FormEvent) {
    e.preventDefault();
    if (!dTitulo.trim()) return;
    const venc = addBusinessDaysPreview(dNotif, Number(dDias) || 1);
    await onCreateDeadline({
      matterId: dMatterId || data.matters[0]?.id || '',
      titulo: dTitulo.trim(),
      tipo: 'Judicial',
      hechoGenerador: 'Carga de notificación / resolución',
      fuenteDocumental: dFuente.trim(),
      fechaNotificacion: dNotif,
      fechaVencimiento: venc,
      fuero: 'Civil y Comercial',
      reglaComputo: `${dDias} días hábiles desde notificación (excluir sábados/domingos y verificar feriados judiciales CSJ)`,
      diasHabiles: Number(dDias) || 1,
      responsable: dResp.trim(),
      estado: 'Pendiente de validación',
    });
    setDTitulo('');
    setShowNewDdl(false);
  }

  async function handleSaveLitigation(e: React.FormEvent) {
    e.preventDefault();
    if (!lResumen.trim()) return;
    await onCreateLitigationUpdate({
      matterId: lMatterId || data.matters[0]?.id || '',
      fechaActuacion: getAsuncionDateParts().isoToday,
      organo: lOrgano.trim(),
      tipo: lTipo.trim(),
      resumen: lResumen.trim(),
      origen: 'Carga manual',
      enlaceOficial: 'https://apps.csj.gov.py/login',
    });
    setLResumen('');
  }

  async function handleRunConflictCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!cSolicitante.trim() && !cContraparte.trim()) return;

    const terms = [cSolicitante, cContraparte, cVinculados]
      .join(' ')
      .toLowerCase()
      .split(/[\s,;]+/)
      .filter((w) => w.length > 3);

    const matches: string[] = [];
    data.clients.forEach((c) => {
      const hay = c.nombre.toLowerCase();
      if (terms.some((t) => hay.includes(t))) {
        matches.push(`Cliente registrado: ${c.nombre}`);
      }
    });
    data.matters.forEach((m) => {
      const hay = `${m.caratula} ${m.warRoom.nodos
        .map((n) => n.label)
        .join(' ')}`.toLowerCase();
      if (terms.some((t) => hay.includes(t))) {
        matches.push(`Asunto/Actor vinculado: ${m.expediente} (${m.titulo})`);
      }
    });

    await onCreateConflictCheck({
      solicitante: cSolicitante.trim(),
      contraparte: cContraparte.trim(),
      vinculados: cVinculados.trim(),
      coincidencias: matches,
      revisor: actor.name,
      resolucion: matches.length > 0 ? 'Pendiente' : cResolucion,
      observacion:
        matches.length > 0
          ? 'Requiere revisión por socio administrador (alerta confidencial).'
          : 'Sin coincidencias en base del estudio.',
      fecha: getAsuncionDateParts().isoToday,
    });
    setCSolicitante('');
    setCContraparte('');
    setCVinculados('');
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Control de Plazos, Radar Judicial &amp; Cumplimiento
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Deadline Guardian con validación humana, Radar CSJ Manual, Conflict Shield y Ley 7593/2025
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('deadlines')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'deadlines'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Deadline Guardian ({data.deadlines.length})
          </button>
          <button
            onClick={() => setTab('radar')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'radar'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Litigation Radar PY
          </button>
          <button
            onClick={() => setTab('compliance')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'compliance'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Conflict Shield &amp; Ley 7593
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'deadlines' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-surface)] px-4 py-2.5 text-xs">
              <span>
                <strong>Regla Crítica:</strong> Ningún cómputo estimado de plazo procesal se considera definitivo sin verificación humana explícita y verificación de feriados judiciales CSJ.
              </span>
              <button
                onClick={() => setShowNewDdl((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Proponer Plazo</span>
              </button>
            </div>

            {showNewDdl && (
              <form
                onSubmit={handleSaveDeadline}
                className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
              >
                <input
                  required
                  value={dTitulo}
                  onChange={(e) => setDTitulo(e.target.value)}
                  placeholder="Descripción del plazo procesal o contractual..."
                  className="md:col-span-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                />
                <select
                  value={dMatterId}
                  onChange={(e) => setDMatterId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                >
                  {data.matters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.expediente}
                    </option>
                  ))}
                </select>
                <input
                  value={dFuente}
                  onChange={(e) => setDFuente(e.target.value)}
                  placeholder="Fuente normativa o resolución"
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                />
                <input
                  type="date"
                  value={dNotif}
                  onChange={(e) => setDNotif(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    value={dDias}
                    onChange={(e) => setDDias(Number(e.target.value))}
                    placeholder="Días hábiles"
                    className="w-24 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] font-mono-tabular"
                  />
                  <input
                    value={dResp}
                    onChange={(e) => setDResp(e.target.value)}
                    placeholder="Responsable"
                    className="flex-1 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                  />
                </div>
                <div className="md:col-span-3 flex items-center justify-between">
                  <span className="text-[var(--bc-muted)]">
                    Vencimiento preliminar estimado (días hábiles L-V):{' '}
                    <strong className="font-mono-tabular text-[var(--bc-copper)]">
                      {addBusinessDaysPreview(dNotif, Number(dDias) || 1)}
                    </strong>
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white font-medium"
                  >
                    Registrar para Validación
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {data.deadlines.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular font-bold text-[var(--bc-copper)]">
                        Vence: {d.fechaVencimiento}
                      </span>
                      <span>·</span>
                      <span className="font-semibold text-sm">{d.titulo}</span>
                    </div>
                    <div className="text-[var(--bc-muted)]">
                      <strong>Fuente:</strong> {d.fuenteDocumental} ·{' '}
                      <strong>Regla:</strong> {d.reglaComputo}
                    </div>
                    <div className="text-[var(--bc-muted)]">
                      Responsable: {d.responsable} · Estado:{' '}
                      <strong className="text-[var(--bc-text)]">{d.estado}</strong>
                      {d.validadoPor ? ` (Validado por ${d.validadoPor})` : ''}
                    </div>
                  </div>

                  {d.estado === 'Pendiente de validación' ? (
                    <button
                      onClick={() =>
                        onUpdateDeadline(d.id, {
                          estado: 'Validado',
                          validadoPor: actor.name,
                          validadoFecha: getAsuncionDateParts().isoToday,
                        })
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white font-medium shrink-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Validar Cómputo</span>
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        onUpdateDeadline(d.id, { estado: 'Cumplido' })
                      }
                      className="px-3 py-1.5 rounded-lg border border-[var(--bc-border)] hover:border-[var(--bc-copper)] shrink-0"
                    >
                      {d.estado === 'Cumplido' ? 'Cumplido' : 'Marcar Cumplido'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'radar' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-surface)] p-3.5 text-xs space-y-2">
              <div className="font-semibold text-[var(--bc-copper)]">
                Estado del Adaptador Judicial: Modo Manual + Enlaces Oficiales CSJ
              </div>
              <p className="text-[var(--bc-muted)]">
                No existe conexión API automática universal al Expediente Judicial Electrónico; por seguridad y cumplimiento normativo no se realiza scraping ni almacenamiento de credenciales. Consulta directamente en los portales oficiales y registra aquí tus actuaciones.
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { l: 'Portal Gestión Jurisdiccional', u: 'https://apps.csj.gov.py/login' },
                  { l: 'Ingresos Judiciales CSJ', u: 'https://apps.csj.gov.py/ingresos-judiciales' },
                  { l: 'CSJ Gestión', u: 'https://www.csj.gov.py/gestion/' },
                  { l: 'Notificaciones Electrónicas PJ', u: 'https://www.pj.gov.py/contenido/1577-notificaciones-electronicas/1577' },
                ].map((link) => (
                  <a
                    key={link.u}
                    href={link.u}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--bc-card)] border border-[var(--bc-border)] hover:border-[var(--bc-copper)]"
                  >
                    <ExternalLink className="w-3 h-3 text-[var(--bc-copper)]" />
                    <span>{link.l}</span>
                  </a>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveLitigation}
              className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs"
            >
              <select
                value={lMatterId}
                onChange={(e) => setLMatterId(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
              >
                {data.matters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.expediente}
                  </option>
                ))}
              </select>
              <input
                value={lOrgano}
                onChange={(e) => setLOrgano(e.target.value)}
                placeholder="Órgano jurisdiccional"
                className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
              />
              <input
                value={lTipo}
                onChange={(e) => setLTipo(e.target.value)}
                placeholder="Tipo de actuación"
                className="px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
              />
              <input
                required
                value={lResumen}
                onChange={(e) => setLResumen(e.target.value)}
                placeholder="Resumen de providencia / cédula recibida..."
                className="md:col-span-3 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[var(--bc-copper)] text-white font-medium"
              >
                Registrar Actuación Manual
              </button>
            </form>

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] divide-y divide-[var(--bc-border)]">
              {data.litigationUpdates.map((u) => (
                <div key={u.id} className="p-4 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[var(--bc-copper)]">
                      {u.tipo} · {u.organo}
                    </span>
                    <span className="font-mono-tabular text-[var(--bc-muted)]">
                      {u.fechaActuacion}
                    </span>
                  </div>
                  <div>{u.resumen}</div>
                  <div className="text-[11px] text-[var(--bc-muted)]">
                    Origen: {u.origen}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'compliance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Conflict Shield */}
            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[var(--bc-copper)]">
                  <SearchCheck className="w-4 h-4" />
                  <span>Conflict of Interest Shield</span>
                </div>
                <form onSubmit={handleRunConflictCheck} className="space-y-2">
                  <input
                    required
                    value={cSolicitante}
                    onChange={(e) => setCSolicitante(e.target.value)}
                    placeholder="Solicitante / Cliente potencial"
                    className="w-full px-3 py-2 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                  />
                  <input
                    required
                    value={cContraparte}
                    onChange={(e) => setCContraparte(e.target.value)}
                    placeholder="Contraparte / Demandado"
                    className="w-full px-3 py-2 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                  />
                  <input
                    value={cVinculados}
                    onChange={(e) => setCVinculados(e.target.value)}
                    placeholder="Beneficiarios finales, socios o vinculados"
                    className="w-full px-3 py-2 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-[var(--bc-copper)] text-white font-medium"
                  >
                    Ejecutar Verificación de Conflictos
                  </button>
                </form>

                <div className="space-y-2 pt-2 border-t border-[var(--bc-border)]">
                  {data.conflictChecks.map((c) => (
                    <div key={c.id} className="p-2.5 rounded bg-[var(--bc-surface)] space-y-1">
                      <div className="flex justify-between font-medium">
                        <span>
                          {c.solicitante} vs. {c.contraparte}
                        </span>
                        <span className="text-[var(--bc-copper)]">{c.resolucion}</span>
                      </div>
                      {c.coincidencias.length > 0 && (
                        <div className="text-amber-500">
                          Alertas: {c.coincidencias.join(' | ')}
                        </div>
                      )}
                      <div className="text-[11px] text-[var(--bc-muted)]">
                        {c.observacion} · {c.fecha}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Privacy Center Ley 7593/2025 & CSJ 12.677/2026 */}
            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[var(--bc-copper)]">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Privacy Center (Ref. Ley 7593/2025 &amp; Res. CSJ 12.677/2026)</span>
                </div>
                <p className="text-[var(--bc-muted)]">
                  Registro de consentimientos y bases legales. Nota normativa: La Ley 7593/2025 contempla vacatio legis de 24 meses desde publicación oficial; este centro provee controles preventivos y no constituye certificación legal automática.
                </p>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!conTitular.trim() || !conFin.trim()) return;
                    await onCreateConsent({
                      titular: conTitular.trim(),
                      finalidad: conFin.trim(),
                      baseLegal: 'Consentimiento expreso (Ref. Ley 7593/2025)',
                      estado: 'Activo',
                      fecha: getAsuncionDateParts().isoToday,
                    });
                    setConTitular('');
                    setConFin('');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                >
                  <input
                    required
                    value={conTitular}
                    onChange={(e) => setConTitular(e.target.value)}
                    placeholder="Titular del dato"
                    className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                  />
                  <input
                    required
                    value={conFin}
                    onChange={(e) => setConFin(e.target.value)}
                    placeholder="Finalidad autorizada"
                    className="px-2.5 py-1.5 rounded bg-[var(--bc-surface)] border border-[var(--bc-border)]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-[var(--bc-copper)] text-white font-medium"
                  >
                    Registrar
                  </button>
                </form>

                <div className="space-y-2 pt-2 border-t border-[var(--bc-border)]">
                  {data.consents.map((con) => (
                    <div key={con.id} className="p-2.5 rounded bg-[var(--bc-surface)]">
                      <div className="flex justify-between font-medium">
                        <span>{con.titular}</span>
                        <span className="text-emerald-500">{con.estado}</span>
                      </div>
                      <div className="text-[var(--bc-muted)]">{con.finalidad}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
