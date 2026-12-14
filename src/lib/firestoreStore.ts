import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type {
  AuditEvent,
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
  SecurityIncident,
  Task,
  TenantDataBundle,
  TimeEntry,
  UserRole,
} from '../types/legalOs';
import { db, handleFirestoreError, OperationType } from './firebase';

export type TenantCollectionKey = Exclude<
  keyof TenantDataBundle,
  'organizations' | 'auditEvents'
>;

const TENANT_COLLECTIONS: TenantCollectionKey[] = [
  'clients',
  'matters',
  'tasks',
  'followups',
  'meetings',
  'payments',
  'timeEntries',
  'knowledgeNotes',
  'decisions',
  'proposals',
  'deadlines',
  'evidenceItems',
  'drafts',
  'conflictChecks',
  'consents',
  'incidents',
  'litigationUpdates',
  'researchLogs',
];

const ALLOWED_UPDATE_FIELDS: Partial<Record<TenantCollectionKey, string[]>> = {
  clients: [
    'nombre',
    'documento',
    'tipo',
    'email',
    'telefono',
    'estado',
    'portalHabilitado',
  ],
  matters: [
    'clientId',
    'titulo',
    'fuero',
    'circunscripcion',
    'organo',
    'expediente',
    'caratula',
    'rolCliente',
    'responsable',
    'estado',
    'warRoom',
  ],
  tasks: [
    'matterId',
    'titulo',
    'descripcion',
    'prioridad',
    'estado',
    'fechaLimite',
    'responsable',
    'objetivoSemanal',
  ],
  followups: [
    'titulo',
    'categoria',
    'subtipo',
    'responsable',
    'alertaDias',
    'estado',
  ],
  meetings: [
    'problema',
    'objetivo',
    'documentos',
    'notas',
    'consentimientoGrabacion',
    'resumenIA',
    'pendientes',
    'presupuestoSugerido',
    'proximoContacto',
  ],
  payments: ['montoAcordado', 'montoPagado', 'estado', 'concepto'],
  knowledgeNotes: [
    'titulo',
    'categoria',
    'contenido',
    'relevancia',
    'cuandoUsar',
    'fuenteOficial',
    'tags',
    'visibilidad',
  ],
};

function sanitizeId(raw: string, prefix = 'rec'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned || `${prefix}_${Date.now()}`;
}

function clampStr(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen);
}

function clampOptStr(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.slice(0, maxLen);
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function normalizeTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function defaultOrgIdForUser(uid: string): string {
  return sanitizeId(`org_${uid}`, 'org');
}

export async function ensureUserAndDefaultOrg(user: User): Promise<{
  organizations: Organization[];
  defaultOrgId: string;
}> {
  const uid = sanitizeId(user.uid, 'usr');
  const displayName = clampStr(user.displayName || 'Abogado Titular', 120) || 'Abogado Titular';
  const email = clampStr(user.email || `${uid}@usuario.local`, 200);
  const defaultOrgId = defaultOrgIdForUser(uid);

  const userRef = doc(db, 'users', uid);
  try {
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName,
        activeOrgId: defaultOrgId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  const privRef = doc(db, 'users', uid, 'private', 'profile');
  try {
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      await setDoc(privRef, {
        uid,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/profile`);
  }

  let organizations: Organization[] = [];
  try {
    const q = query(
      collection(db, 'organizations'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const orgSnaps = await getDocs(q);
    organizations = orgSnaps.docs.map((d) => {
      const raw = d.data();
      return {
        id: String(raw.id || d.id),
        nombre: String(raw.nombre || 'Mi Estudio Jurídico (PY)'),
        plan: (raw.plan as Organization['plan']) || 'Professional',
        isDemo: Boolean(raw.isDemo),
        ruc: String(raw.ruc || '80000000-0'),
        ciudad: String(raw.ciudad || 'Asunción, Paraguay'),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'organizations');
  }

  if (organizations.length === 0) {
    const initialOrg: Organization = {
      id: defaultOrgId,
      nombre: 'Mi Estudio Jurídico (PY)',
      plan: 'Professional',
      isDemo: false,
      ruc: '80000000-0',
      ciudad: 'Asunción, Paraguay',
    };
    try {
      await setDoc(doc(db, 'organizations', defaultOrgId), {
        ...initialOrg,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'organizations', defaultOrgId, 'members', uid), {
        uid,
        orgId: defaultOrgId,
        role: 'Socio Administrador',
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      organizations = [initialOrg];
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `organizations/${defaultOrgId}`
      );
    }
  } else {
    // Ensure owner membership document exists for the first org
    const targetOrgId = organizations[0].id;
    const memberRef = doc(db, 'organizations', targetOrgId, 'members', uid);
    try {
      const mSnap = await getDoc(memberRef);
      if (!mSnap.exists()) {
        await setDoc(memberRef, {
          uid,
          orgId: targetOrgId,
          role: 'Socio Administrador',
          displayName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `organizations/${targetOrgId}/members/${uid}`
      );
    }
  }

  return {
    organizations,
    defaultOrgId: organizations[0].id,
  };
}

export async function createFirestoreOrganization(
  user: User,
  params: { nombre: string; ciudad: string; ruc: string; plan?: Organization['plan'] }
): Promise<Organization> {
  const uid = sanitizeId(user.uid, 'usr');
  const orgId = sanitizeId(`org_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, 'org');
  const displayName = clampStr(user.displayName || 'Abogado Titular', 120) || 'Abogado Titular';
  const org: Organization = {
    id: orgId,
    nombre: clampStr(params.nombre.trim(), 160) || 'Nuevo Estudio Jurídico',
    plan: params.plan || 'Solo',
    isDemo: false,
    ruc: clampStr(params.ruc.trim() || '80000000-0', 40),
    ciudad: clampStr(params.ciudad.trim() || 'Asunción, Paraguay', 120),
  };

  try {
    await setDoc(doc(db, 'organizations', orgId), {
      ...org,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'organizations', orgId, 'members', uid), {
      uid,
      orgId,
      role: 'Socio Administrador',
      displayName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `organizations/${orgId}`);
  }
  return org;
}

async function listSubCollection<T>(
  orgId: string,
  colName: string,
  maxItems = 100
): Promise<T[]> {
  const path = `organizations/${orgId}/${colName}`;
  try {
    const q = query(
      collection(db, 'organizations', orgId, colName),
      where('organizationId', '==', orgId),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: String(data.id || d.id),
      } as T;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

async function listKnowledgeNotesScoped(
  orgId: string,
  uid: string
): Promise<KnowledgeNote[]> {
  const path = `organizations/${orgId}/knowledgeNotes`;
  try {
    const qEstudio = query(
      collection(db, 'organizations', orgId, 'knowledgeNotes'),
      where('organizationId', '==', orgId),
      where('visibilidad', '==', 'Estudio'),
      limit(100)
    );
    const qPrivate = query(
      collection(db, 'organizations', orgId, 'knowledgeNotes'),
      where('organizationId', '==', orgId),
      where('ownerId', '==', uid),
      limit(100)
    );
    const [snapEstudio, snapPrivate] = await Promise.all([
      getDocs(qEstudio),
      getDocs(qPrivate),
    ]);
    const map = new Map<string, KnowledgeNote>();
    for (const d of [...snapEstudio.docs, ...snapPrivate.docs]) {
      const data = d.data();
      map.set(d.id, {
        ...(data as unknown as KnowledgeNote),
        id: String(data.id || d.id),
      });
    }
    return Array.from(map.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function loadTenantBundleFromFirestore(
  orgId: string,
  uid: string,
  organizations: Organization[]
): Promise<TenantDataBundle> {
  const [
    clients,
    matters,
    tasks,
    followups,
    meetings,
    payments,
    timeEntries,
    knowledgeNotes,
    decisions,
    proposals,
    deadlines,
    evidenceItems,
    drafts,
    conflictChecks,
    consents,
    incidents,
    litigationUpdates,
    researchLogs,
    rawAudits,
  ] = await Promise.all([
    listSubCollection<Client>(orgId, 'clients'),
    listSubCollection<Matter>(orgId, 'matters'),
    listSubCollection<Task>(orgId, 'tasks'),
    listSubCollection<Followup>(orgId, 'followups'),
    listSubCollection<Meeting>(orgId, 'meetings'),
    listSubCollection<Payment>(orgId, 'payments'),
    listSubCollection<TimeEntry>(orgId, 'timeEntries'),
    listKnowledgeNotesScoped(orgId, uid),
    listSubCollection<Decision>(orgId, 'decisions'),
    listSubCollection<Proposal>(orgId, 'proposals'),
    listSubCollection<Deadline>(orgId, 'deadlines'),
    listSubCollection<EvidenceItem>(orgId, 'evidenceItems'),
    listSubCollection<DraftDocument>(orgId, 'drafts'),
    listSubCollection<ConflictCheck>(orgId, 'conflictChecks'),
    listSubCollection<ConsentRecord>(orgId, 'consents'),
    listSubCollection<SecurityIncident>(orgId, 'incidents'),
    listSubCollection<LitigationUpdate>(orgId, 'litigationUpdates'),
    listSubCollection<LegalResearchLog>(orgId, 'researchLogs'),
    listSubCollection<Record<string, unknown>>(orgId, 'auditEvents', 100),
  ]);

  const auditEvents: AuditEvent[] = rawAudits
    .map((a) => ({
      id: String(a.id || ''),
      organizationId: String(a.organizationId || orgId),
      actor: String(a.actor || ''),
      rol: (a.rol as UserRole) || 'Socio Administrador',
      accion: String(a.accion || ''),
      modulo: String(a.modulo || ''),
      recurso: String(a.recurso || ''),
      resultado: (a.resultado as 'Permitido' | 'Denegado') || 'Permitido',
      timestamp: normalizeTimestamp(a.timestamp),
    }))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return {
    organizations,
    clients,
    matters,
    tasks,
    followups,
    meetings,
    payments,
    timeEntries,
    knowledgeNotes,
    decisions,
    proposals,
    deadlines,
    evidenceItems,
    drafts,
    conflictChecks,
    consents,
    incidents,
    litigationUpdates,
    researchLogs,
    auditEvents,
  };
}

export async function appendFirestoreAuditEvent(
  orgId: string,
  uid: string,
  params: {
    actor: string;
    rol: UserRole;
    accion: string;
    modulo: string;
    recurso: string;
    resultado: 'Permitido' | 'Denegado';
  }
): Promise<void> {
  const id = sanitizeId(`aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'aud');
  const path = `organizations/${orgId}/auditEvents/${id}`;
  try {
    await setDoc(doc(db, 'organizations', orgId, 'auditEvents', id), {
      id,
      organizationId: orgId,
      ownerId: uid,
      actor: clampStr(params.actor || 'Usuario', 120),
      rol: clampStr(params.rol || 'Abogado', 60),
      accion: clampStr(params.accion, 300),
      modulo: clampStr(params.modulo, 100),
      recurso: clampStr(params.recurso, 300),
      resultado: params.resultado,
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

function buildCreateDocument(
  collectionName: TenantCollectionKey,
  orgId: string,
  uid: string,
  docId: string,
  payload: Record<string, unknown>
): Record<string, unknown> {
  const base = {
    id: docId,
    organizationId: orgId,
    ownerId: uid,
    isDemo: Boolean(payload.isDemo),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  switch (collectionName) {
    case 'clients':
      return stripUndefined({
        ...base,
        nombre: clampStr(payload.nombre || 'Cliente sin nombre', 200),
        documento: clampOptStr(payload.documento, 80),
        tipo:
          payload.tipo === 'Persona Jurídica'
            ? 'Persona Jurídica'
            : 'Persona Física',
        email: clampOptStr(payload.email, 200),
        telefono: clampOptStr(payload.telefono, 60),
        estado:
          payload.estado === 'Prospecto' || payload.estado === 'Inactivo'
            ? payload.estado
            : 'Activo',
        portalHabilitado: Boolean(payload.portalHabilitado),
      });

    case 'matters':
      return stripUndefined({
        ...base,
        clientId: clampOptStr(payload.clientId, 128),
        titulo: clampStr(payload.titulo || 'Nuevo Asunto', 240),
        fuero: clampStr(payload.fuero || 'Civil y Comercial', 80),
        circunscripcion: clampOptStr(payload.circunscripcion, 120),
        organo: clampOptStr(payload.organo, 180),
        expediente: clampOptStr(payload.expediente, 80),
        caratula: clampOptStr(payload.caratula, 400),
        rolCliente: clampOptStr(payload.rolCliente, 80),
        responsable: clampOptStr(payload.responsable, 120),
        estado:
          payload.estado === 'En negociación' ||
          payload.estado === 'Suspendido' ||
          payload.estado === 'Cerrado'
            ? payload.estado
            : 'Activo',
        warRoom:
          payload.warRoom && typeof payload.warRoom === 'object'
            ? payload.warRoom
            : {
                objetivo: '',
                pretension: '',
                riesgos: [],
                fortalezas: [],
                debilidades: [],
                proximosPasos: [],
                estrategiaActual: '',
                nodos: [],
              },
      });

    case 'tasks':
      return stripUndefined({
        ...base,
        matterId: clampOptStr(payload.matterId, 128),
        titulo: clampStr(payload.titulo || 'Nueva tarea', 240),
        descripcion: clampOptStr(payload.descripcion, 2000),
        prioridad: ['Crítico', 'Importante', 'Delegado', 'En espera'].includes(
          String(payload.prioridad)
        )
          ? payload.prioridad
          : 'Importante',
        estado: ['Pendiente', 'En progreso', 'Completada'].includes(
          String(payload.estado)
        )
          ? payload.estado
          : 'Pendiente',
        fechaLimite: clampStr(
          payload.fechaLimite || new Date().toISOString().slice(0, 10),
          32
        ),
        responsable: clampStr(payload.responsable || 'Abogado Titular', 120),
        objetivoSemanal: Boolean(payload.objetivoSemanal),
      });

    case 'followups': {
      const alertaNum = Number(payload.alertaDias);
      const alertaDias = alertaNum === 7 || alertaNum === 15 || alertaNum === 30 ? alertaNum : 7;
      return stripUndefined({
        ...base,
        clientId: clampOptStr(payload.clientId, 128),
        matterId: clampOptStr(payload.matterId, 128),
        titulo: clampStr(payload.titulo || 'Seguimiento pendiente', 240),
        categoria:
          payload.categoria === 'Esperando tercero'
            ? 'Esperando tercero'
            : 'Esperando cliente',
        subtipo: clampStr(payload.subtipo || 'Documentación', 60),
        responsable: clampStr(payload.responsable || 'Abogado Titular', 120),
        fechaInicio: clampStr(
          payload.fechaInicio || new Date().toISOString().slice(0, 10),
          32
        ),
        alertaDias,
        estado: ['Pendiente', 'Alertado', 'Resuelto'].includes(
          String(payload.estado)
        )
          ? payload.estado
          : 'Pendiente',
      });
    }

    case 'meetings':
      return stripUndefined({
        ...base,
        clientId: clampOptStr(payload.clientId, 128),
        matterId: clampOptStr(payload.matterId, 128),
        fecha: clampStr(payload.fecha || new Date().toISOString().slice(0, 16), 40),
        tipo: ['Primera consulta', 'Reunión estratégica', 'Seguimiento'].includes(
          String(payload.tipo)
        )
          ? payload.tipo
          : 'Primera consulta',
        problema: clampStr(payload.problema || 'Consulta jurídica', 1000),
        objetivo: clampOptStr(payload.objetivo, 1000),
        documentos: clampOptStr(payload.documentos, 1000),
        notas: clampOptStr(payload.notas, 8000),
        consentimientoGrabacion: Boolean(payload.consentimientoGrabacion),
        resumenIA: clampOptStr(payload.resumenIA, 4000),
        pendientes: Array.isArray(payload.pendientes)
          ? payload.pendientes.slice(0, 30).map((s) => clampStr(s, 300))
          : [],
        presupuestoSugerido: clampOptStr(payload.presupuestoSugerido, 500),
        proximoContacto: clampOptStr(payload.proximoContacto, 40),
      });

    case 'payments': {
      const montoAcordado = Math.max(0, Number(payload.montoAcordado) || 0);
      const montoPagado = Math.max(0, Number(payload.montoPagado) || 0);
      if (montoPagado > montoAcordado) {
        throw new Error(
          'El monto pagado no puede superar el monto acordado.'
        );
      }
      return stripUndefined({
        ...base,
        clientId: clampOptStr(payload.clientId, 128),
        matterId: clampOptStr(payload.matterId, 128),
        categoria: ['Honorario', 'Anticipo', 'Gasto recuperable'].includes(
          String(payload.categoria)
        )
          ? payload.categoria
          : 'Honorario',
        concepto: clampStr(payload.concepto || 'Honorarios profesionales', 300),
        montoAcordado,
        montoPagado,
        moneda: payload.moneda === 'USD' ? 'USD' : 'PYG',
        estado: ['Pendiente', 'Parcial', 'Cobrado', 'Vencido'].includes(
          String(payload.estado)
        )
          ? payload.estado
          : 'Pendiente',
        fecha: clampStr(
          payload.fecha || new Date().toISOString().slice(0, 10),
          32
        ),
      });
    }

    case 'timeEntries':
      return stripUndefined({
        ...base,
        clientId: clampOptStr(payload.clientId, 128),
        matterId: clampOptStr(payload.matterId, 128),
        actividad: [
          'Redacción',
          'Investigación',
          'Audiencia',
          'Consulta',
          'Administración',
        ].includes(String(payload.actividad))
          ? payload.actividad
          : 'Redacción',
        descripcion: clampOptStr(payload.descripcion, 500),
        facturable: Boolean(payload.facturable),
        inicio: clampStr(payload.inicio || new Date().toISOString().slice(0, 16), 40),
        fin: clampStr(payload.fin || new Date().toISOString().slice(0, 16), 40),
        duracionSegundos: Math.max(0, Number(payload.duracionSegundos) || 0),
        responsable: clampStr(payload.responsable || 'Abogado Titular', 120),
      });

    case 'knowledgeNotes':
      return stripUndefined({
        ...base,
        titulo: clampStr(payload.titulo || 'Nota jurídica', 240),
        categoria: clampStr(payload.categoria || 'Estrategia', 80),
        contenido: clampStr(payload.contenido || 'Sin contenido', 12000),
        relevancia: clampOptStr(payload.relevancia, 1000),
        cuandoUsar: clampOptStr(payload.cuandoUsar, 1000),
        fuenteOficial: clampOptStr(payload.fuenteOficial, 500),
        tags: Array.isArray(payload.tags)
          ? payload.tags.slice(0, 15).map((t) => clampStr(t, 40))
          : [],
        visibilidad: payload.visibilidad === 'Estudio' ? 'Estudio' : 'Privada',
        autor: clampStr(payload.autor || 'Abogado Titular', 120),
        fecha: clampStr(
          payload.fecha || new Date().toISOString().slice(0, 10),
          32
        ),
      });

    default:
      return stripUndefined({
        ...payload,
        ...base,
      });
  }
}

export async function createFirestoreRecord<T extends Record<string, unknown>>(
  orgId: string,
  uid: string,
  collectionName: TenantCollectionKey,
  payload: Partial<T>,
  actor: { name: string; role: UserRole }
): Promise<T> {
  if (actor.role === 'Cliente Externo' || actor.role === 'Auditor') {
    await appendFirestoreAuditEvent(orgId, uid, {
      actor: actor.name,
      rol: actor.role,
      accion: `Intento de creación bloqueado en ${collectionName}`,
      modulo: collectionName,
      recurso: 'Nuevo registro',
      resultado: 'Denegado',
    });
    throw new Error(
      `El rol "${actor.role}" tiene permisos de solo lectura y no puede crear registros.`
    );
  }

  const docId = sanitizeId(
    typeof payload.id === 'string' && payload.id
      ? payload.id
      : `${collectionName.slice(0, 3)}_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 6)}`,
    collectionName.slice(0, 3)
  );
  const docData = buildCreateDocument(
    collectionName,
    orgId,
    uid,
    docId,
    payload as Record<string, unknown>
  );
  const path = `organizations/${orgId}/${collectionName}/${docId}`;

  try {
    await setDoc(doc(db, 'organizations', orgId, collectionName, docId), docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  await appendFirestoreAuditEvent(orgId, uid, {
    actor: actor.name,
    rol: actor.role,
    accion: `Creación en ${collectionName}`,
    modulo: collectionName,
    recurso: String(
      docData.titulo || docData.nombre || docData.concepto || docId
    ),
    resultado: 'Permitido',
  });

  return docData as unknown as T;
}

export async function updateFirestoreRecord<T extends Record<string, unknown>>(
  orgId: string,
  uid: string,
  collectionName: TenantCollectionKey,
  id: string,
  patch: Partial<T>,
  actor: { name: string; role: UserRole }
): Promise<void> {
  if (actor.role === 'Cliente Externo' || actor.role === 'Auditor') {
    await appendFirestoreAuditEvent(orgId, uid, {
      actor: actor.name,
      rol: actor.role,
      accion: `Intento de modificación bloqueado en ${collectionName}`,
      modulo: collectionName,
      recurso: id,
      resultado: 'Denegado',
    });
    throw new Error(
      `El rol "${actor.role}" no está autorizado para modificar registros.`
    );
  }

  if (collectionName === 'timeEntries') {
    throw new Error('Los registros de tiempo son inmutables una vez guardados.');
  }

  const allowed = ALLOWED_UPDATE_FIELDS[collectionName];
  const sanitizedPatch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (['id', 'organizationId', 'ownerId', 'createdAt', 'isDemo'].includes(key)) {
      continue;
    }
    if (allowed && !allowed.includes(key)) {
      continue;
    }
    sanitizedPatch[key] = stripUndefined(value);
  }

  if (
    collectionName === 'payments' &&
    typeof sanitizedPatch.montoPagado === 'number' &&
    typeof sanitizedPatch.montoAcordado === 'number' &&
    sanitizedPatch.montoPagado > sanitizedPatch.montoAcordado
  ) {
    throw new Error('El monto pagado no puede superar el monto acordado.');
  }

  sanitizedPatch.updatedAt = serverTimestamp();

  const path = `organizations/${orgId}/${collectionName}/${id}`;
  try {
    await updateDoc(
      doc(db, 'organizations', orgId, collectionName, id),
      sanitizedPatch
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }

  await appendFirestoreAuditEvent(orgId, uid, {
    actor: actor.name,
    rol: actor.role,
    accion: `Actualización en ${collectionName}`,
    modulo: collectionName,
    recurso: String(
      sanitizedPatch.titulo || sanitizedPatch.nombre || sanitizedPatch.concepto || id
    ),
    resultado: 'Permitido',
  });
}

export async function deleteFirestoreRecord(
  orgId: string,
  uid: string,
  collectionName: TenantCollectionKey,
  id: string,
  actor: { name: string; role: UserRole }
): Promise<void> {
  if (actor.role !== 'Socio Administrador' && actor.role !== 'Abogado') {
    await appendFirestoreAuditEvent(orgId, uid, {
      actor: actor.name,
      rol: actor.role,
      accion: `Intento de eliminación bloqueado en ${collectionName}`,
      modulo: collectionName,
      recurso: id,
      resultado: 'Denegado',
    });
    throw new Error(
      `Solo Socio Administrador o Abogado pueden eliminar registros en ${collectionName}.`
    );
  }

  const path = `organizations/${orgId}/${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, 'organizations', orgId, collectionName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }

  await appendFirestoreAuditEvent(orgId, uid, {
    actor: actor.name,
    rol: actor.role,
    accion: `Eliminación en ${collectionName}`,
    modulo: collectionName,
    recurso: id,
    resultado: 'Permitido',
  });
}

export async function clearOrgDataInFirestore(
  orgId: string,
  uid: string,
  actor: { name: string; role: UserRole }
): Promise<void> {
  try {
    const refsToDelete: ReturnType<typeof doc>[] = [];
    for (const colName of TENANT_COLLECTIONS) {
      if (colName === 'knowledgeNotes') {
        const notes = await listKnowledgeNotesScoped(orgId, uid);
        for (const n of notes) {
          refsToDelete.push(doc(db, 'organizations', orgId, 'knowledgeNotes', n.id));
        }
      } else {
        const q = query(
          collection(db, 'organizations', orgId, colName),
          where('organizationId', '==', orgId),
          limit(100)
        );
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          refsToDelete.push(d.ref);
        }
      }
    }

    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(db);
      for (const ref of refsToDelete.slice(i, i + 400)) {
        batch.delete(ref);
      }
      await batch.commit();
    }

    await updateDoc(doc(db, 'organizations', orgId), {
      isDemo: false,
      updatedAt: serverTimestamp(),
    });

    await appendFirestoreAuditEvent(orgId, uid, {
      actor: actor.name,
      rol: actor.role,
      accion: 'Limpieza de estudio a estado vacío real',
      modulo: 'Administración',
      recurso: orgId,
      resultado: 'Permitido',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `organizations/${orgId}`);
  }
}

export async function seedDemoDataInFirestore(
  orgId: string,
  uid: string,
  actor: { name: string; role: UserRole }
): Promise<void> {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const addDays = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  try {
    const batch = writeBatch(db);
    const put = (colName: TenantCollectionKey, id: string, raw: Record<string, unknown>) => {
      const payload = buildCreateDocument(colName, orgId, uid, id, {
        ...raw,
        isDemo: true,
      });
      batch.set(doc(db, 'organizations', orgId, colName, id), payload);
    };

    put('clients', 'cli_demo_1', {
      nombre: 'Banco Atlas S.A. — Cartera Corporativa [DEMO]',
      documento: 'RUC 80020155-4',
      tipo: 'Persona Jurídica',
      email: 'legales.demo@atlas-ejemplo.py',
      telefono: '+595 21 618 0000',
      estado: 'Activo',
      portalHabilitado: true,
    });
    put('clients', 'cli_demo_2', {
      nombre: 'Juan Carlos Pérez Benítez [DEMO]',
      documento: 'C.I. 3.452.910',
      tipo: 'Persona Física',
      email: 'jcperez.demo@correo.py',
      telefono: '+595 981 440 210',
      estado: 'Activo',
      portalHabilitado: false,
    });

    put('matters', 'mat_demo_1', {
      clientId: 'cli_demo_1',
      titulo: 'Cobro Ejecutivo — Pagaré Comercial Mora 2026 [DEMO]',
      fuero: 'Civil y Comercial',
      circunscripcion: 'Capital (Asunción)',
      organo: 'Juzgado de 1ª Instancia en lo Civil y Comercial — 4º Turno',
      expediente: 'EXP-2026-04182',
      caratula:
        'BANCO ATLAS S.A. C/ DISTRIBUIDORA DEL SUR S.A. S/ ACCIÓN PREPARATORIA DE JUICIO EJECUTIVO',
      rolCliente: 'Actor / Demandante',
      responsable: actor.name,
      estado: 'Activo',
      warRoom: {
        objetivo:
          'Recuperar crédito principal de Gs. 340.000.000 más intereses mediante embargo preventivo.',
        pretension: 'Ejecución de pagaré con firma certificada.',
        riesgos: [
          {
            id: 'r1',
            texto: 'Posible transferencia de bienes registrables del garante.',
            nivel: 'Alto',
          },
        ],
        fortalezas: ['Pagaré original certificado ante Escribano Público.'],
        debilidades: ['Domicilio especial requiere constatación.'],
        proximosPasos: ['Solicitar mandamiento de intimación y embargo.'],
        estrategiaActual: 'Presión procesal con embargo preventivo previo.',
        nodos: [
          { id: 'n1', label: 'Banco Atlas S.A.', rol: 'Cliente' },
          { id: 'n2', label: 'Distribuidora del Sur S.A.', rol: 'Contraparte' },
        ],
      },
    });
    put('matters', 'mat_demo_2', {
      clientId: 'cli_demo_2',
      titulo: 'Despido Injustificado y Cobro de Haberes Laborales [DEMO]',
      fuero: 'Laboral',
      circunscripcion: 'Capital (Asunción)',
      organo: 'Juzgado de 1ª Instancia en lo Laboral — 2º Turno',
      expediente: 'EXP-2026-01904',
      caratula:
        'PÉREZ BENÍTEZ, JUAN CARLOS C/ LOGÍSTICA PARAGUAYA S.A. S/ INDEMNIZACIÓN',
      rolCliente: 'Actor / Demandante',
      responsable: 'Dr. Carlos Ayala',
      estado: 'Activo',
      warRoom: {
        objetivo: 'Cobro íntegro de preaviso e indemnización (Ley 213/93).',
        pretension: 'Liquidación laboral Gs. 118.400.000.',
        riesgos: [
          {
            id: 'r2',
            texto: 'Empleador alega abandono sin telegrama colacionado.',
            nivel: 'Medio',
          },
        ],
        fortalezas: ['Extractos de IPS acreditan 8 años de aporte.'],
        debilidades: ['Certificación notarial pendiente de WhatsApp.'],
        proximosPasos: ['Certificar mensajería ante Escribanía.'],
        estrategiaActual: 'Prueba digital certificada y testifical.',
        nodos: [
          { id: 'n3', label: 'Juan C. Pérez', rol: 'Cliente' },
          { id: 'n4', label: 'Logística Paraguaya S.A.', rol: 'Contraparte' },
        ],
      },
    });

    put('tasks', 'tsk_demo_1', {
      matterId: 'mat_demo_1',
      titulo: 'Presentar pedido de embargo ejecutivo (Banco Atlas)',
      descripcion: 'Adjuntar informe del Registro del Automotor.',
      prioridad: 'Crítico',
      estado: 'Pendiente',
      fechaLimite: todayStr,
      responsable: actor.name,
      objetivoSemanal: true,
    });
    put('tasks', 'tsk_demo_2', {
      matterId: 'mat_demo_2',
      titulo: 'Acta notarial de constatación WhatsApp',
      descripcion: 'Enviar capturas certificables a Escribanía.',
      prioridad: 'Importante',
      estado: 'En progreso',
      fechaLimite: addDays(1),
      responsable: 'Dr. Carlos Ayala',
      objetivoSemanal: true,
    });

    put('followups', 'fup_demo_1', {
      clientId: 'cli_demo_2',
      matterId: 'mat_demo_2',
      titulo: 'Poder especial laboral firmado ante Escribanía',
      categoria: 'Esperando cliente',
      subtipo: 'Poder',
      responsable: 'Dr. Carlos Ayala',
      fechaInicio: addDays(-16),
      alertaDias: 15,
      estado: 'Alertado',
    });

    put('meetings', 'mtg_demo_1', {
      clientId: 'cli_demo_1',
      matterId: 'mat_demo_1',
      fecha: `${todayStr}T10:00`,
      tipo: 'Reunión estratégica',
      problema: 'Mora de 90 días en pagaré comercial por Gs. 340M.',
      objetivo: 'Definir estrategia de embargo preventivo.',
      documentos: 'Pagaré original y certificación de firma.',
      notas: 'Gerencia aprueba avanzar con embargo de rodados.',
      consentimientoGrabacion: true,
      resumenIA:
        'Crédito exigible documentado. Pendiente oficio al Registro del Automotor.',
      pendientes: ['Solicitar mandamiento de embargo', 'Confirmar tasas Ley 669/95'],
      presupuestoSugerido: 'Gs. 18.000.000 + 10% sobre recupero (Ley 1376/88).',
      proximoContacto: addDays(4),
    });

    put('payments', 'pay_demo_1', {
      clientId: 'cli_demo_1',
      matterId: 'mat_demo_1',
      categoria: 'Anticipo',
      concepto: 'Anticipo de honorarios — Juicio Ejecutivo Banco Atlas',
      montoAcordado: 18000000,
      montoPagado: 12000000,
      moneda: 'PYG',
      estado: 'Parcial',
      fecha: addDays(-5),
    });
    put('payments', 'pay_demo_2', {
      clientId: 'cli_demo_2',
      matterId: 'mat_demo_2',
      categoria: 'Gasto recuperable',
      concepto: 'Tasas de actuación y diligenciamiento de oficios',
      montoAcordado: 1450000,
      montoPagado: 0,
      moneda: 'PYG',
      estado: 'Pendiente',
      fecha: todayStr,
    });

    put('timeEntries', 'tim_demo_1', {
      clientId: 'cli_demo_1',
      matterId: 'mat_demo_1',
      actividad: 'Redacción',
      descripcion: 'Redacción de escrito inicial de ejecución y liquidación.',
      facturable: true,
      inicio: `${todayStr}T08:15`,
      fin: `${todayStr}T10:00`,
      duracionSegundos: 6300,
      responsable: actor.name,
    });

    put('knowledgeNotes', 'kno_demo_1', {
      titulo: 'Excepción de Inhabilidad de Título — Art. 462 CPC (Ley 1337/88)',
      categoria: 'Argumento jurídico',
      contenido:
        'La excepción de inhabilidad de título solo procede por defectos extrínsecos del instrumento sin ingresar a la causa de la obligación.',
      relevancia: 'Clave para rechazar defensas dilatorias en ejecuciones.',
      cuandoUsar: 'Contestación de excepciones en juicios ejecutivos.',
      fuenteOficial: 'https://www.bacn.gov.py/leyes-paraguayas',
      tags: ['Civil', 'Ejecutivo', 'CPC'],
      visibilidad: 'Estudio',
      autor: actor.name,
      fecha: addDays(-10),
    });

    put('decisions', 'dec_demo_1', {
      matterId: 'mat_demo_1',
      pregunta: '¿Intimar extrajudicialmente o iniciar preparación ejecutiva con embargo?',
      alternativas: ['Intimación previa', 'Embargo preventivo directo'],
      riesgoEstimado: 'Medio',
      decisionAdoptada: 'Embargo preventivo directo',
      fundamento: 'Evitar distracción de rodados registrables.',
      resultadoPosterior: 'Pendiente de diligenciamiento.',
      fecha: addDays(-3),
    });

    put('proposals', 'pro_demo_1', {
      clientId: 'cli_demo_1',
      titulo: 'Representación Ejecutiva Cartera 2026 [DEMO]',
      monto: 18000000,
      etapa: 'Contratación',
      estado: 'Aceptada',
      fuenteOrigen: 'Corporativo',
      fecha: todayStr,
    });

    put('deadlines', 'ddl_demo_1', {
      matterId: 'mat_demo_1',
      titulo: 'Cómputo de oposición de excepciones (Art. 460 CPC)',
      tipo: 'Judicial',
      hechoGenerador: 'Cédula electrónica estimada',
      fuenteDocumental: 'Art. 460 Ley 1337/88',
      fechaNotificacion: todayStr,
      fechaVencimiento: addDays(5),
      fuero: 'Civil y Comercial',
      reglaComputo: '5 días hábiles judiciales desde día siguiente a notificación',
      diasHabiles: 5,
      responsable: actor.name,
      estado: 'Pendiente de validación',
    });

    put('evidenceItems', 'evi_demo_1', {
      matterId: 'mat_demo_1',
      nombreArchivo: 'Pagare_Original_Certificado_2026.pdf',
      tipoPrueba: 'Instrumental',
      hashSha256:
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      fechaDocumento: '2026-03-15',
      hechoAlegado: 'Obligación líquida y exigible por Gs. 340.000.000',
      clasificacion: 'Favorable',
      paginaFragmento: 'Cláusula 2ª y certificación notarial al dorso.',
      resumenExtraccion: 'Instrumento completo con cláusula sin protesto.',
      cargadoPor: actor.name,
      fechaCarga: addDays(-6),
    });

    put('drafts', 'drf_demo_1', {
      matterId: 'mat_demo_1',
      titulo: 'Escrito de Solicitud de Mandamiento de Intimación y Embargo',
      tipoEscrito: 'Demanda',
      version: 1,
      estadoAprobacion: 'En revisión',
      fuentesCitadas: ['Ley 1337/88 (CPC) Art. 443 y 451'],
      fechaActualizacion: todayStr,
      contenido:
        'OBJETO: PROMOVER PREPARACIÓN DE ACCIÓN EJECUTIVA.\n\nSEÑOR JUEZ DE PRIMERA INSTANCIA EN LO CIVIL Y COMERCIAL:\n\n[BORRADOR DEMO SUJETO A VERIFICACIÓN HUMANA]',
    });

    put('conflictChecks', 'cnf_demo_1', {
      solicitante: 'Banco Atlas S.A.',
      contraparte: 'Distribuidora del Sur S.A.',
      vinculados: 'Garante R. Villalba',
      coincidencias: [],
      revisor: actor.name,
      resolucion: 'Falso positivo',
      observacion: 'Sin conflicto con clientes activos.',
      fecha: todayStr,
    });

    put('consents', 'con_demo_1', {
      titular: 'Banco Atlas S.A. (Representante)',
      finalidad: 'Registro y minuta de reunión estratégica',
      baseLegal: 'Consentimiento expreso (referencia Ley 7593/2025)',
      estado: 'Activo',
      fecha: todayStr,
    });

    put('litigationUpdates', 'lit_demo_1', {
      matterId: 'mat_demo_2',
      fechaActuacion: addDays(-4),
      organo: 'Juzgado Laboral 2º Turno',
      tipo: 'Providencia de audiencia',
      resumen: 'Fijación de audiencia de conciliación y ofrecimiento de pruebas.',
      origen: 'Carga manual',
      enlaceOficial: 'https://apps.csj.gov.py/login',
      plazoSugerido: 'Preparar pliego 48h antes.',
    });

    put('researchLogs', 'res_demo_1', {
      consulta: 'Vigencia y vacatio legis de la Ley 7593/2025 en Paraguay',
      fuero: 'Corporativo / Datos Personales',
      respuesta:
        'La Ley N.º 7593/2025 prevé un período de vacatio legis de 24 meses desde su publicación oficial en BACN; verificar entrada en vigor y reglamentación.',
      fuentes: [
        {
          title: 'BACN — Leyes Paraguayas',
          uri: 'https://www.bacn.gov.py/leyes-paraguayas',
        },
      ],
      vigenciaEstado: 'Pendiente / Vacatio Legis',
      fechaConsulta: todayStr,
      modelo: 'gemini-4-hydrogen',
    });

    batch.update(doc(db, 'organizations', orgId), {
      isDemo: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    await appendFirestoreAuditEvent(orgId, uid, {
      actor: actor.name,
      rol: actor.role,
      accion: 'Carga explícita de datos de demostración [DEMO] Paraguay',
      modulo: 'Administración',
      recurso: orgId,
      resultado: 'Permitido',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `organizations/${orgId}`);
  }
}
