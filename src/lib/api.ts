import type { TenantDataBundle, UserRole } from '../types/legalOs';

export interface ServerStatus {
  ok: boolean;
  timezone: string;
  currency: string;
  geminiConfigured: boolean;
  externalJudicialApiConnected: boolean;
  judicialAdapterMode: string;
}

export async function fetchServerStatus(): Promise<ServerStatus> {
  const res = await fetch('/api/status');
  if (!res.ok) throw new Error('Error al consultar estado del servidor');
  return res.json();
}

export async function fetchTenantData(orgId: string): Promise<TenantDataBundle> {
  const res = await fetch(`/api/tenant/${encodeURIComponent(orgId)}/data`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error cargando datos del estudio');
  return data;
}

export async function createRecord<T>(
  orgId: string,
  collection: string,
  payload: Partial<T>,
  actor: { name: string; role: UserRole }
): Promise<T> {
  const res = await fetch(`/api/tenant/${encodeURIComponent(orgId)}/${collection}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor-name': actor.name,
      'x-actor-role': actor.role,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Error creando registro en ${collection}`);
  return data;
}

export async function updateRecord<T>(
  orgId: string,
  collection: string,
  id: string,
  payload: Partial<T>,
  actor: { name: string; role: UserRole }
): Promise<T> {
  const res = await fetch(
    `/api/tenant/${encodeURIComponent(orgId)}/${collection}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-actor-name': actor.name,
        'x-actor-role': actor.role,
      },
      body: JSON.stringify(payload),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Error actualizando ${collection}`);
  return data;
}

export async function deleteRecord(
  orgId: string,
  collection: string,
  id: string,
  actor: { name: string; role: UserRole }
): Promise<void> {
  const res = await fetch(
    `/api/tenant/${encodeURIComponent(orgId)}/${collection}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: {
        'x-actor-name': actor.name,
        'x-actor-role': actor.role,
      },
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Error eliminando de ${collection}`);
}

export async function resetTenantDatabase(mode: 'demo' | 'empty'): Promise<TenantDataBundle> {
  const res = await fetch('/api/admin/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error reiniciando base de datos');
  return data;
}

export async function runLegalResearch(
  orgId: string,
  consulta: string,
  fuero: string,
  actor: { name: string; role: UserRole }
) {
  const res = await fetch('/api/ai/research', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor-name': actor.name,
      'x-actor-role': actor.role,
    },
    body: JSON.stringify({ orgId, consulta, fuero }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error en investigación jurídica');
  return data;
}

export async function runAiPartnerQuery(
  params: {
    orgId: string;
    mode: string;
    prompt: string;
    matterId?: string;
    history?: { role: 'user' | 'model'; text: string }[];
    tenantContext?: TenantDataBundle;
  },
  actor: { name: string; role: UserRole }
) {
  const res = await fetch('/api/ai/partner', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-actor-name': actor.name,
      'x-actor-role': actor.role,
    },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error consultando AI Partner');
  return data;
}

export async function summarizeMeeting(payload: {
  clienteNombre: string;
  tipo: string;
  problema: string;
  objetivo: string;
  notas: string;
}) {
  const res = await fetch('/api/ai/summarize-meeting', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error resumiendo reunión');
  return data;
}

export async function analyzeDocument(payload: {
  fileName: string;
  mimeType: string;
  base64Data: string;
  matterContext: string;
}) {
  const res = await fetch('/api/ai/analyze-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error analizando documento');
  return data;
}

export async function transcribeAudio(payload: {
  mimeType: string;
  base64Data: string;
}) {
  const res = await fetch('/api/ai/transcribe-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error transcribiendo audio');
  return data;
}
