import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { X } from 'lucide-react';
import type {
  Client,
  ConflictCheck,
  ConsentRecord,
  Deadline,
  Decision,
  DraftDocument,
  EvidenceItem,
  Followup,
  KnowledgeNote,
  LegalResearchLog,
  LitigationUpdate,
  Matter,
  Meeting,
  Organization,
  Payment,
  Proposal,
  Task,
  TenantDataBundle,
  TimeEntry,
  UserRole,
} from './types/legalOs';
import { fetchServerStatus, type ServerStatus } from './lib/api';
import { auth, signOutFirebase } from './lib/firebase';
import {
  clearOrgDataInFirestore,
  createFirestoreOrganization,
  createFirestoreRecord,
  deleteFirestoreRecord,
  ensureUserAndDefaultOrg,
  loadTenantBundleFromFirestore,
  seedDemoDataInFirestore,
  updateFirestoreRecord,
} from './lib/firestoreStore';
import { getAsuncionDateParts } from './lib/paraguay';
import { FirebaseAuthGate } from './components/auth/FirebaseAuthGate';
import { TerminalShell } from './components/layout/TerminalShell';
import {
  type NavSection,
  UniversalSearchModal,
} from './components/common/UniversalSearchModal';
import { OverviewWorkspace } from './components/modules/OverviewWorkspace';
import { WorkWorkspace } from './components/modules/WorkWorkspace';
import { KnowledgeWorkspace } from './components/modules/KnowledgeWorkspace';
import { ClientsWorkspace } from './components/modules/ClientsWorkspace';
import { BusinessWorkspace } from './components/modules/BusinessWorkspace';
import { IntelligenceWorkspace } from './components/modules/IntelligenceWorkspace';
import { ControlWorkspace } from './components/modules/ControlWorkspace';
import { AdminWorkspace } from './components/modules/AdminWorkspace';

const EMPTY_DATA: TenantDataBundle = {
  organizations: [],
  clients: [],
  matters: [],
  tasks: [],
  followups: [],
  meetings: [],
  payments: [],
  timeEntries: [],
  knowledgeNotes: [],
  decisions: [],
  proposals: [],
  deadlines: [],
  evidenceItems: [],
  drafts: [],
  conflictChecks: [],
  consents: [],
  incidents: [],
  litigationUpdates: [],
  researchLogs: [],
  auditEvents: [],
};

function isStructuredFirestoreError(err: unknown): err is Error {
  if (!(err instanceof Error)) return false;
  try {
    const parsed = JSON.parse(err.message);
    return Boolean(parsed && typeof parsed === 'object' && 'operationType' in parsed);
  } catch {
    return false;
  }
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('bc_theme') as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeOrgId, setActiveOrgId] = useState('');
  const [activeRole, setActiveRole] = useState<UserRole>('Socio Administrador');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [activeSubTab, setActiveSubTab] = useState<string | undefined>(undefined);

  const [data, setData] = useState<TenantDataBundle>(EMPTY_DATA);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [qnTitle, setQnTitle] = useState('');
  const [qnBody, setQnBody] = useState('');
  const [qnTag, setQnTag] = useState('Civil');

  const actor = {
    name:
      activeRole === 'Socio Administrador'
        ? user?.displayName || 'Abogado Titular'
        : `${user?.displayName || 'Usuario'} (${activeRole})`,
    role: activeRole,
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('bc_theme', theme);
  }, [theme]);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setOrganizations([]);
        setActiveOrgId('');
        setData(EMPTY_DATA);
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Bootstrap user & default organization in Firestore upon sign-in
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [boot, status] = await Promise.all([
          ensureUserAndDefaultOrg(user),
          fetchServerStatus().catch(() => null),
        ]);
        if (cancelled) return;
        setOrganizations(boot.organizations);
        setActiveOrgId((prev) =>
          prev && boot.organizations.some((o) => o.id === prev)
            ? prev
            : boot.defaultOrgId
        );
        if (status) setServerStatus(status);
      } catch (err) {
        if (cancelled) return;
        if (isStructuredFirestoreError(err)) {
          setFatalError(err);
        } else {
          setErrorBanner(
            err instanceof Error ? err.message : 'Error inicializando Firestore.'
          );
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const loadData = useCallback(async () => {
    if (!authReady || !user || !activeOrgId) return;
    try {
      setErrorBanner(null);
      const bundle = await loadTenantBundleFromFirestore(
        activeOrgId,
        user.uid,
        organizations
      );
      setData(bundle);
    } catch (err) {
      if (isStructuredFirestoreError(err)) {
        setFatalError(err);
      } else {
        setErrorBanner(
          err instanceof Error
            ? err.message
            : 'Error cargando datos desde Firestore.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [authReady, user, activeOrgId, organizations]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Global keyboard shortcuts: Cmd/Ctrl+K and Ctrl+N
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((s) => !s);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setQuickNoteOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (fatalError) {
    throw fatalError;
  }

  if (!authReady) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[var(--bc-bg)] text-[var(--bc-muted)] text-xs">
        Verificando sesión segura en BLACK &amp; COPPER...
      </div>
    );
  }

  if (!user) {
    return (
      <FirebaseAuthGate
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  async function mutate(fn: () => Promise<unknown>) {
    try {
      setErrorBanner(null);
      await fn();
      await loadData();
    } catch (err) {
      if (isStructuredFirestoreError(err)) {
        setFatalError(err);
      } else {
        setErrorBanner(
          err instanceof Error
            ? err.message
            : 'Operación rechazada por permisos o validación.'
        );
      }
    }
  }

  function handleNavigate(section: NavSection, tab?: string) {
    setActiveSection(section);
    setActiveSubTab(tab);
  }

  const uid = user.uid;

  return (
    <>
      <TerminalShell
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        organizations={data.organizations.length ? data.organizations : organizations}
        activeOrgId={activeOrgId}
        onChangeOrg={(id) => {
          setLoading(true);
          setActiveOrgId(id);
        }}
        activeRole={activeRole}
        onChangeRole={setActiveRole}
        data={data}
        serverStatus={serverStatus}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenQuickNote={() => setQuickNoteOpen(true)}
        userDisplayName={user.displayName || undefined}
        userEmail={user.email || undefined}
        onSignOut={() => void signOutFirebase()}
      >
        {errorBanner && (
          <div className="mb-3 shrink-0 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-500 flex items-center justify-between gap-2">
            <span>{errorBanner}</span>
            <button onClick={() => setErrorBanner(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {loading || !activeOrgId ? (
          <div className="flex-1 flex items-center justify-center text-xs text-[var(--bc-muted)]">
            Sincronizando estudio jurídico en Cloud Firestore...
          </div>
        ) : (
          <>
            {activeSection === 'overview' && (
              <OverviewWorkspace
                key={`ov_${activeSubTab || 'default'}`}
                data={data}
                initialTab={activeSubTab}
                onCreateTask={(t) =>
                  mutate(() =>
                    createFirestoreRecord<Task & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'tasks',
                      t,
                      actor
                    )
                  )
                }
                onUpdateTask={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Task & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'tasks',
                      id,
                      patch,
                      actor
                    )
                  )
                }
                onDeleteTask={(id) =>
                  mutate(() =>
                    deleteFirestoreRecord(activeOrgId, uid, 'tasks', id, actor)
                  )
                }
                onNavigate={handleNavigate}
              />
            )}

            {activeSection === 'work' && (
              <WorkWorkspace
                key={`wk_${activeSubTab || 'default'}_${activeOrgId}`}
                data={data}
                initialTab={activeSubTab}
                onCreateMatter={(m) =>
                  mutate(() =>
                    createFirestoreRecord<Matter & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'matters',
                      m,
                      actor
                    )
                  )
                }
                onUpdateMatter={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Matter & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'matters',
                      id,
                      patch,
                      actor
                    )
                  )
                }
                onCreateFollowup={(f) =>
                  mutate(() =>
                    createFirestoreRecord<Followup & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'followups',
                      f,
                      actor
                    )
                  )
                }
                onUpdateFollowup={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Followup & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'followups',
                      id,
                      patch,
                      actor
                    )
                  )
                }
                onDeleteFollowup={(id) =>
                  mutate(() =>
                    deleteFirestoreRecord(activeOrgId, uid, 'followups', id, actor)
                  )
                }
              />
            )}

            {activeSection === 'intelligence' && (
              <IntelligenceWorkspace
                key={`in_${activeSubTab || 'default'}_${activeOrgId}`}
                orgId={activeOrgId}
                actor={actor}
                data={data}
                initialTab={activeSubTab}
                onRefresh={loadData}
                onSaveResearchLog={(log) =>
                  mutate(() =>
                    createFirestoreRecord<
                      LegalResearchLog & Record<string, unknown>
                    >(activeOrgId, uid, 'researchLogs', log, actor)
                  )
                }
                onCreateEvidence={(e) =>
                  mutate(() =>
                    createFirestoreRecord<EvidenceItem & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'evidenceItems',
                      e,
                      actor
                    )
                  )
                }
                onCreateDraft={(d) =>
                  mutate(() =>
                    createFirestoreRecord<DraftDocument & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'drafts',
                      d,
                      actor
                    )
                  )
                }
                onUpdateDraft={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<DraftDocument & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'drafts',
                      id,
                      patch,
                      actor
                    )
                  )
                }
              />
            )}

            {activeSection === 'knowledge' && (
              <KnowledgeWorkspace
                key={`kn_${activeSubTab || 'default'}`}
                data={data}
                initialTab={activeSubTab}
                onCreateNote={(n) =>
                  mutate(() =>
                    createFirestoreRecord<KnowledgeNote & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'knowledgeNotes',
                      n,
                      actor
                    )
                  )
                }
                onDeleteNote={(id) =>
                  mutate(() =>
                    deleteFirestoreRecord(
                      activeOrgId,
                      uid,
                      'knowledgeNotes',
                      id,
                      actor
                    )
                  )
                }
                onCreateDecision={(d) =>
                  mutate(() =>
                    createFirestoreRecord<Decision & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'decisions',
                      d,
                      actor
                    )
                  )
                }
                onUpdateDecision={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Decision & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'decisions',
                      id,
                      patch,
                      actor
                    )
                  )
                }
              />
            )}

            {activeSection === 'clients' && (
              <ClientsWorkspace
                key={`cl_${activeSubTab || 'default'}_${activeOrgId}`}
                data={data}
                initialTab={activeSubTab}
                onCreateClient={(c) =>
                  mutate(() =>
                    createFirestoreRecord<Client & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'clients',
                      c,
                      actor
                    )
                  )
                }
                onUpdateClient={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Client & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'clients',
                      id,
                      patch,
                      actor
                    )
                  )
                }
                onCreateMeeting={(m) =>
                  mutate(() =>
                    createFirestoreRecord<Meeting & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'meetings',
                      m,
                      actor
                    )
                  )
                }
                onUpdateMeeting={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Meeting & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'meetings',
                      id,
                      patch,
                      actor
                    )
                  )
                }
              />
            )}

            {activeSection === 'business' && (
              <BusinessWorkspace
                key={`bu_${activeSubTab || 'default'}_${activeOrgId}`}
                data={data}
                initialTab={activeSubTab}
                onCreatePayment={(p) =>
                  mutate(() =>
                    createFirestoreRecord<Payment & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'payments',
                      p,
                      actor
                    )
                  )
                }
                onUpdatePayment={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Payment & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'payments',
                      id,
                      patch,
                      actor
                    )
                  )
                }
                onDeletePayment={(id) =>
                  mutate(() =>
                    deleteFirestoreRecord(activeOrgId, uid, 'payments', id, actor)
                  )
                }
                onCreateTimeEntry={(t) =>
                  mutate(() =>
                    createFirestoreRecord<TimeEntry & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'timeEntries',
                      t,
                      actor
                    )
                  )
                }
                onCreateProposal={(p) =>
                  mutate(() =>
                    createFirestoreRecord<Proposal & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'proposals',
                      p,
                      actor
                    )
                  )
                }
                onUpdateProposal={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Proposal & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'proposals',
                      id,
                      patch,
                      actor
                    )
                  )
                }
              />
            )}

            {activeSection === 'control' && (
              <ControlWorkspace
                key={`co_${activeSubTab || 'default'}_${activeOrgId}`}
                actor={actor}
                data={data}
                initialTab={activeSubTab}
                onCreateDeadline={(d) =>
                  mutate(() =>
                    createFirestoreRecord<Deadline & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'deadlines',
                      d,
                      actor
                    )
                  )
                }
                onUpdateDeadline={(id, patch) =>
                  mutate(() =>
                    updateFirestoreRecord<Deadline & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'deadlines',
                      id,
                      patch,
                      actor
                    )
                  )
                }
                onCreateLitigationUpdate={(u) =>
                  mutate(() =>
                    createFirestoreRecord<
                      LitigationUpdate & Record<string, unknown>
                    >(activeOrgId, uid, 'litigationUpdates', u, actor)
                  )
                }
                onCreateConflictCheck={(c) =>
                  mutate(() =>
                    createFirestoreRecord<
                      ConflictCheck & Record<string, unknown>
                    >(activeOrgId, uid, 'conflictChecks', c, actor)
                  )
                }
                onCreateConsent={(c) =>
                  mutate(() =>
                    createFirestoreRecord<ConsentRecord & Record<string, unknown>>(
                      activeOrgId,
                      uid,
                      'consents',
                      c,
                      actor
                    )
                  )
                }
              />
            )}

            {activeSection === 'admin' && (
              <AdminWorkspace
                orgId={activeOrgId}
                role={activeRole}
                data={data}
                onSwitchOrg={(id) => {
                  setLoading(true);
                  setActiveOrgId(id);
                }}
                onCreateOrg={async (params) => {
                  await mutate(async () => {
                    const created = await createFirestoreOrganization(user, params);
                    setOrganizations((prev) => [...prev, created]);
                    setActiveOrgId(created.id);
                  });
                }}
                onResetDb={async (mode) => {
                  await mutate(async () => {
                    if (mode === 'empty') {
                      await clearOrgDataInFirestore(activeOrgId, uid, actor);
                      setOrganizations((prev) =>
                        prev.map((o) =>
                          o.id === activeOrgId ? { ...o, isDemo: false } : o
                        )
                      );
                    } else {
                      await seedDemoDataInFirestore(activeOrgId, uid, actor);
                      setOrganizations((prev) =>
                        prev.map((o) =>
                          o.id === activeOrgId ? { ...o, isDemo: true } : o
                        )
                      );
                    }
                  });
                }}
              />
            )}
          </>
        )}
      </TerminalShell>

      <UniversalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        data={data}
        onNavigate={handleNavigate}
      />

      {/* Quick Note Modal (Ctrl+N) */}
      {quickNoteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={() => setQuickNoteOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!qnTitle.trim() || !qnBody.trim()) return;
              await mutate(() =>
                createFirestoreRecord<KnowledgeNote & Record<string, unknown>>(
                  activeOrgId,
                  uid,
                  'knowledgeNotes',
                  {
                    titulo: qnTitle.trim(),
                    categoria: 'Estrategia',
                    contenido: qnBody.trim(),
                    tags: [qnTag.trim() || 'General'],
                    visibilidad: 'Privada',
                    autor: actor.name,
                    fecha: getAsuncionDateParts().isoToday,
                  },
                  actor
                )
              );
              setQnTitle('');
              setQnBody('');
              setQuickNoteOpen(false);
            }}
            className="w-full max-w-md rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Nota Rápida a Knowledge Vault (Ctrl+N)
              </h3>
              <button
                type="button"
                onClick={() => setQuickNoteOpen(false)}
                className="text-[var(--bc-muted)] hover:text-[var(--bc-text)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              autoFocus
              required
              value={qnTitle}
              onChange={(e) => setQnTitle(e.target.value)}
              placeholder="Título de idea, argumento o nota..."
              className="w-full px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
            />
            <textarea
              required
              rows={4}
              value={qnBody}
              onChange={(e) => setQnBody(e.target.value)}
              placeholder="Contenido jurídico o recordatorio..."
              className="w-full px-3 py-2 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
            />
            <div className="flex items-center justify-between gap-2">
              <input
                value={qnTag}
                onChange={(e) => setQnTag(e.target.value)}
                placeholder="Etiqueta (Civil, Penal...)"
                className="px-3 py-1.5 rounded-lg bg-[var(--bc-surface)] border border-[var(--bc-border)] text-xs"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-medium"
              >
                Guardar Nota
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
