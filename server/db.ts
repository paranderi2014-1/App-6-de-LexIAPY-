import fs from 'fs';
import path from 'path';
import type { AuditEvent, TenantDataBundle, UserRole } from '../src/types/legalOs.ts';
import { createInitialDatabase } from './seed.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'legal_os_db.json');

function ensureDbFile(): TenantDataBundle {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw) as TenantDataBundle;
}

export function readDb(): TenantDataBundle {
  return ensureDbFile();
}

export function writeDb(db: TenantDataBundle): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function getTenantScopedData(organizationId: string): TenantDataBundle {
  const db = readDb();
  const orgExists = db.organizations.some((o) => o.id === organizationId);
  if (!orgExists) {
    throw new Error(`Organización no autorizada o inexistente: ${organizationId}`);
  }
  return {
    organizations: db.organizations,
    clients: db.clients.filter((x) => x.organizationId === organizationId),
    matters: db.matters.filter((x) => x.organizationId === organizationId),
    tasks: db.tasks.filter((x) => x.organizationId === organizationId),
    followups: db.followups.filter((x) => x.organizationId === organizationId),
    meetings: db.meetings.filter((x) => x.organizationId === organizationId),
    payments: db.payments.filter((x) => x.organizationId === organizationId),
    timeEntries: db.timeEntries.filter((x) => x.organizationId === organizationId),
    knowledgeNotes: db.knowledgeNotes.filter((x) => x.organizationId === organizationId),
    decisions: db.decisions.filter((x) => x.organizationId === organizationId),
    proposals: db.proposals.filter((x) => x.organizationId === organizationId),
    deadlines: db.deadlines.filter((x) => x.organizationId === organizationId),
    evidenceItems: db.evidenceItems.filter((x) => x.organizationId === organizationId),
    drafts: db.drafts.filter((x) => x.organizationId === organizationId),
    conflictChecks: db.conflictChecks.filter((x) => x.organizationId === organizationId),
    consents: db.consents.filter((x) => x.organizationId === organizationId),
    incidents: db.incidents.filter((x) => x.organizationId === organizationId),
    litigationUpdates: db.litigationUpdates.filter((x) => x.organizationId === organizationId),
    researchLogs: db.researchLogs.filter((x) => x.organizationId === organizationId),
    auditEvents: db.auditEvents
      .filter((x) => x.organizationId === organizationId)
      .slice(0, 100),
  };
}

export function appendAuditEvent(
  db: TenantDataBundle,
  params: {
    organizationId: string;
    actor: string;
    rol: UserRole;
    accion: string;
    modulo: string;
    recurso: string;
    resultado?: 'Permitido' | 'Denegado';
  }
): void {
  const event: AuditEvent = {
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    organizationId: params.organizationId,
    actor: params.actor,
    rol: params.rol,
    accion: params.accion,
    modulo: params.modulo,
    recurso: params.recurso,
    resultado: params.resultado ?? 'Permitido',
    timestamp: new Date().toISOString(),
  };
  db.auditEvents.unshift(event);
  if (db.auditEvents.length > 500) {
    db.auditEvents = db.auditEvents.slice(0, 500);
  }
}

export function resetDatabase(mode: 'demo' | 'empty'): TenantDataBundle {
  if (mode === 'demo') {
    const seeded = createInitialDatabase();
    writeDb(seeded);
    return seeded;
  }
  const empty: TenantDataBundle = {
    organizations: [
      {
        id: 'org_demo_py',
        nombre: 'Mi Estudio Jurídico (PY)',
        plan: 'Solo',
        isDemo: false,
        ruc: '80000000-0',
        ciudad: 'Asunción, Paraguay',
      },
      {
        id: 'org_estudio_b',
        nombre: 'Estudio B — Tenant Aislado',
        plan: 'Solo',
        isDemo: false,
        ruc: '80112233-7',
        ciudad: 'Ciudad del Este, Paraguay',
      },
    ],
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
    auditEvents: [
      {
        id: `aud_${Date.now()}`,
        organizationId: 'org_demo_py',
        actor: 'Usuario',
        rol: 'Socio Administrador',
        accion: 'Reinicio de base de datos a estado vacío limpio',
        modulo: 'Administración',
        recurso: 'org_demo_py',
        resultado: 'Permitido',
        timestamp: new Date().toISOString(),
      },
    ],
  };
  writeDb(empty);
  return empty;
}
