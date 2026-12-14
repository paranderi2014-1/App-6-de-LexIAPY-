import React, { useState } from 'react';
import {
  Building2,
  Download,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { TenantDataBundle, UserRole } from '../../types/legalOs';
import {
  HONEST_LIMITATIONS,
  TRACEABILITY_MATRIX,
} from '../../lib/architectureSpec';

interface AdminWorkspaceProps {
  orgId: string;
  role: UserRole;
  data: TenantDataBundle;
  onSwitchOrg: (orgId: string) => void;
  onCreateOrg?: (params: { nombre: string; ciudad: string; ruc: string }) => Promise<void>;
  onResetDb: (mode: 'demo' | 'empty') => Promise<void>;
}

export const AdminWorkspace: React.FC<AdminWorkspaceProps> = ({
  orgId,
  role,
  data,
  onSwitchOrg,
  onCreateOrg,
  onResetDb,
}) => {
  const [tab, setTab] = useState<'ops' | 'blueprint'>('ops');
  const [phaseFilter, setPhaseFilter] = useState('Todas');
  const [busy, setBusy] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgCity, setNewOrgCity] = useState('Ciudad del Este, Paraguay');
  const [newOrgRuc, setNewOrgRuc] = useState('80112233-7');

  function handleExportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `black_copper_backup_${orgId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredModules = TRACEABILITY_MATRIX.filter((m) =>
    phaseFilter === 'Todas' ? true : m.fase === phaseFilter
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-display font-bold">
            Administración, Seguridad Multi-Tenant &amp; Blueprint
          </h1>
          <p className="text-xs text-[var(--bc-muted)]">
            Aislamiento de estudios, auditoría RBAC, respaldo JSON y matriz de los 25 módulos
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)]">
          <button
            onClick={() => setTab('ops')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'ops'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Tenants, Roles &amp; Auditoría
          </button>
          <button
            onClick={() => setTab('blueprint')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              tab === 'blueprint'
                ? 'bg-[var(--bc-card)] text-[var(--bc-text)] border border-[var(--bc-copper)]/40'
                : 'text-[var(--bc-muted)] hover:text-[var(--bc-text)]'
            }`}
          >
            Matriz 25 Módulos &amp; Limitaciones
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto terminal-scroll">
        {tab === 'ops' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[var(--bc-copper)]">
                  <Building2 className="w-4 h-4" />
                  <span>Prueba de Aislamiento Multi-Tenant</span>
                </div>
                <p className="text-[var(--bc-muted)]">
                  Cambia entre estudios para comprobar que los clientes, asuntos, notas y consultas de IA están estrictamente aislados por <code>organizationId</code>.
                </p>
                <div className="flex flex-col gap-1.5 pt-1">
                  {data.organizations.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => onSwitchOrg(o.id)}
                      className={`px-3 py-2 rounded-lg text-left border transition-colors ${
                        o.id === orgId
                          ? 'bg-[var(--bc-surface)] border-[var(--bc-copper)] font-medium'
                          : 'border-[var(--bc-border)] hover:border-[var(--bc-copper)]/40'
                      }`}
                    >
                      <div>{o.nombre}</div>
                      <div className="text-[11px] text-[var(--bc-muted)]">
                        Plan {o.plan} · RUC {o.ruc}
                      </div>
                    </button>
                  ))}
                </div>
                {onCreateOrg && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newOrgName.trim()) return;
                      setBusy(true);
                      await onCreateOrg({
                        nombre: newOrgName.trim(),
                        ciudad: newOrgCity.trim(),
                        ruc: newOrgRuc.trim(),
                      });
                      setNewOrgName('');
                      setBusy(false);
                    }}
                    className="pt-2 border-t border-[var(--bc-border)] space-y-1.5"
                  >
                    <input
                      value={newOrgName}
                      onChange={(e) => setNewOrgName(e.target.value)}
                      placeholder="Nuevo estudio aislado (ej. Estudio B)..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        value={newOrgCity}
                        onChange={(e) => setNewOrgCity(e.target.value)}
                        placeholder="Ciudad"
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                      />
                      <input
                        value={newOrgRuc}
                        onChange={(e) => setNewOrgRuc(e.target.value)}
                        placeholder="RUC"
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy || !newOrgName.trim()}
                      className="w-full px-3 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white font-medium disabled:opacity-50"
                    >
                      Crear Tenant Aislado en Firestore
                    </button>
                  </form>
                )}
              </div>

              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[var(--bc-copper)]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Control de Datos &amp; Respaldo</span>
                </div>
                <p className="text-[var(--bc-muted)]">
                  Rol activo en sesión: <strong className="text-[var(--bc-text)]">{role}</strong>. Los roles "Auditor" y "Cliente Externo" tienen bloqueadas las escrituras en servidor.
                </p>
                <div className="space-y-2">
                  <button
                    onClick={handleExportBackup}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] hover:border-[var(--bc-copper)] font-medium"
                  >
                    <Download className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
                    <span>Exportar Respaldo JSON del Tenant</span>
                  </button>
                  <button
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      await onResetDb('demo');
                      setBusy(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] hover:border-[var(--bc-copper)]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Restaurar Datos [DEMO] Paraguay</span>
                  </button>
                  <button
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      await onResetDb('empty');
                      setBusy(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Limpiar a Estado Vacío Real</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-4 space-y-2 text-xs">
                <div className="font-semibold">Resumen del Tenant Activo</div>
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tabular">
                  <div className="p-2 rounded bg-[var(--bc-surface)]">
                    Clientes: {data.clients.length}
                  </div>
                  <div className="p-2 rounded bg-[var(--bc-surface)]">
                    Asuntos: {data.matters.length}
                  </div>
                  <div className="p-2 rounded bg-[var(--bc-surface)]">
                    Tareas: {data.tasks.length}
                  </div>
                  <div className="p-2 rounded bg-[var(--bc-surface)]">
                    Notas Vault: {data.knowledgeNotes.length}
                  </div>
                  <div className="p-2 rounded bg-[var(--bc-surface)]">
                    Pagos: {data.payments.length}
                  </div>
                  <div className="p-2 rounded bg-[var(--bc-surface)]">
                    Eventos Audit: {data.auditEvents.length}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] overflow-x-auto">
              <div className="px-4 py-3 border-b border-[var(--bc-border)] text-xs font-semibold">
                Bitácora de Auditoría (Audit_events)
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--bc-border)] text-[var(--bc-muted)]">
                  <tr>
                    <th className="py-2 px-4 font-medium">Fecha / Hora</th>
                    <th className="py-2 px-4 font-medium">Actor / Rol</th>
                    <th className="py-2 px-4 font-medium">Módulo</th>
                    <th className="py-2 px-4 font-medium">Acción</th>
                    <th className="py-2 px-4 font-medium">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bc-border)]">
                  {data.auditEvents.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2 px-4 font-mono-tabular text-[11px] text-[var(--bc-muted)]">
                        {ev.timestamp.replace('T', ' ').slice(0, 19)}
                      </td>
                      <td className="py-2 px-4">
                        {ev.actor} · <span className="text-[var(--bc-muted)]">{ev.rol}</span>
                      </td>
                      <td className="py-2 px-4">{ev.modulo}</td>
                      <td className="py-2 px-4">{ev.accion}</td>
                      <td
                        className={`py-2 px-4 font-medium ${
                          ev.resultado === 'Denegado'
                            ? 'text-rose-500'
                            : 'text-emerald-500'
                        }`}
                      >
                        {ev.resultado}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'blueprint' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--bc-copper)]/40 bg-[var(--bc-card)] p-4 space-y-2 text-xs">
              <div className="font-semibold text-[var(--bc-copper)]">
                Transparencia Técnica, Contradicciones Resueltas y Limitaciones Reales
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[var(--bc-muted)]">
                {HONEST_LIMITATIONS.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] w-fit">
              {[
                'Todas',
                'MVP (Fase 2)',
                'Fase 1 (Fundación)',
                'Fase 3 (Productividad)',
                'Fase 4 (IA Jurídica)',
                'Fase 5 (Operación)',
              ].map((f) => (
                <button
                  key={f}
                  onClick={() => setPhaseFilter(f)}
                  className={`px-2.5 py-1 text-xs rounded-md ${
                    phaseFilter === f
                      ? 'bg-[var(--bc-card)] text-[var(--bc-text)] font-medium'
                      : 'text-[var(--bc-muted)]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--bc-border)] text-[var(--bc-muted)]">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">#</th>
                    <th className="py-2.5 px-3 font-medium">Módulo</th>
                    <th className="py-2.5 px-3 font-medium">Fase</th>
                    <th className="py-2.5 px-3 font-medium">Ubicación en UI</th>
                    <th className="py-2.5 px-3 font-medium">Estado Real</th>
                    <th className="py-2.5 px-3 font-medium">Alcance Funcional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bc-border)]">
                  {filteredModules.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--bc-surface)]/40">
                      <td className="py-2.5 px-3 font-mono-tabular text-[var(--bc-copper)]">
                        {String(row.id).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">{row.modulo}</td>
                      <td className="py-2.5 px-3 text-[var(--bc-muted)]">{row.fase}</td>
                      <td className="py-2.5 px-3">{row.pantalla}</td>
                      <td className="py-2.5 px-3 text-[var(--bc-copper)] font-medium">
                        {row.estadoReal}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--bc-muted)]">
                        {row.descripcion}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
