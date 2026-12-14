import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type { TenantDataBundle, UserRole } from './src/types/legalOs.ts';
import {
  appendAuditEvent,
  getTenantScopedData,
  readDb,
  resetDatabase,
  writeDb,
} from './server/db.ts';
import {
  analyzeEvidenceDocument,
  PARAGUAY_OFFICIAL_SOURCES,
  runAiPartner,
  runParaguayLegalResearch,
  summarizeMeetingNotes,
  transcribeAudioFile,
} from './server/ai.ts';

const PORT = 3000;

type CollectionKey = Exclude<keyof TenantDataBundle, 'organizations' | 'auditEvents'>;

const ALLOWED_COLLECTIONS: Set<CollectionKey> = new Set([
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
]);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // Health & real server capability status
  app.get('/api/status', (_req, res) => {
    res.json({
      ok: true,
      timezone: 'America/Asuncion',
      currency: 'PYG',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      officialSources: PARAGUAY_OFFICIAL_SOURCES,
      externalJudicialApiConnected: false,
      judicialAdapterMode: 'Manual + Enlaces Oficiales CSJ/BACN/PJ',
    });
  });

  // Get tenant-scoped data (Strict RLS simulation on server)
  app.get('/api/tenant/:orgId/data', (req, res) => {
    try {
      const orgId = req.params.orgId;
      const data = getTenantScopedData(orgId);
      res.json(data);
    } catch (err) {
      res.status(403).json({
        error: err instanceof Error ? err.message : 'Acceso denegado al tenant',
      });
    }
  });

  // Generic CRUD with strict organizationId validation and audit trail
  app.post('/api/tenant/:orgId/:collection', (req, res) => {
    const { orgId, collection } = req.params;
    if (!ALLOWED_COLLECTIONS.has(collection as CollectionKey)) {
      return res.status(400).json({ error: 'Colección inválida' });
    }
    const actor = (req.headers['x-actor-name'] as string) || 'Abogado Titular';
    const rol =
      ((req.headers['x-actor-role'] as string) as UserRole) ||
      'Socio Administrador';

    if (rol === 'Cliente Externo' || rol === 'Auditor') {
      const db = readDb();
      appendAuditEvent(db, {
        organizationId: orgId,
        actor,
        rol,
        accion: `Intento de creación bloqueado en ${collection}`,
        modulo: collection,
        recurso: 'Nuevo registro',
        resultado: 'Denegado',
      });
      writeDb(db);
      return res.status(403).json({
        error: `El rol "${rol}" tiene permisos de solo lectura y no puede crear registros.`,
      });
    }

    const db = readDb();
    if (!db.organizations.some((o) => o.id === orgId)) {
      return res.status(404).json({ error: 'Organización no encontrada' });
    }

    const item = {
      ...req.body,
      id:
        req.body.id ||
        `${collection.slice(0, 3)}_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      organizationId: orgId,
    };

    const list = db[collection as CollectionKey] as unknown as Array<
      Record<string, unknown>
    >;
    list.unshift(item);

    appendAuditEvent(db, {
      organizationId: orgId,
      actor,
      rol,
      accion: `Creación en ${collection}`,
      modulo: collection,
      recurso: String(item.titulo || item.nombre || item.concepto || item.id),
      resultado: 'Permitido',
    });

    writeDb(db);
    return res.status(201).json(item);
  });

  app.put('/api/tenant/:orgId/:collection/:id', (req, res) => {
    const { orgId, collection, id } = req.params;
    if (!ALLOWED_COLLECTIONS.has(collection as CollectionKey)) {
      return res.status(400).json({ error: 'Colección inválida' });
    }
    const actor = (req.headers['x-actor-name'] as string) || 'Abogado Titular';
    const rol =
      ((req.headers['x-actor-role'] as string) as UserRole) ||
      'Socio Administrador';

    if (rol === 'Cliente Externo' || rol === 'Auditor') {
      return res.status(403).json({
        error: `El rol "${rol}" no está autorizado para modificar registros.`,
      });
    }

    const db = readDb();
    const list = db[collection as CollectionKey] as unknown as Array<{
      id: string;
      organizationId: string;
      [k: string]: unknown;
    }>;
    const idx = list.findIndex(
      (item) => item.id === id && item.organizationId === orgId
    );
    if (idx === -1) {
      return res.status(404).json({
        error: 'Registro no encontrado dentro de este estudio (RLS activo).',
      });
    }

    list[idx] = {
      ...list[idx],
      ...req.body,
      id,
      organizationId: orgId,
    };

    appendAuditEvent(db, {
      organizationId: orgId,
      actor,
      rol,
      accion: `Actualización en ${collection}`,
      modulo: collection,
      recurso: String(
        list[idx].titulo || list[idx].nombre || list[idx].concepto || id
      ),
      resultado: 'Permitido',
    });

    writeDb(db);
    return res.json(list[idx]);
  });

  app.delete('/api/tenant/:orgId/:collection/:id', (req, res) => {
    const { orgId, collection, id } = req.params;
    if (!ALLOWED_COLLECTIONS.has(collection as CollectionKey)) {
      return res.status(400).json({ error: 'Colección inválida' });
    }
    const actor = (req.headers['x-actor-name'] as string) || 'Abogado Titular';
    const rol =
      ((req.headers['x-actor-role'] as string) as UserRole) ||
      'Socio Administrador';

    if (rol !== 'Socio Administrador' && rol !== 'Abogado') {
      return res.status(403).json({
        error: `Solo Socio Administrador o Abogado pueden eliminar registros en ${collection}.`,
      });
    }

    const db = readDb();
    const list = db[collection as CollectionKey] as Array<{
      id: string;
      organizationId: string;
    }>;
    const idx = list.findIndex(
      (item) => item.id === id && item.organizationId === orgId
    );
    if (idx === -1) {
      return res.status(404).json({
        error: 'Registro no encontrado dentro del tenant autorizado.',
      });
    }

    list.splice(idx, 1);

    appendAuditEvent(db, {
      organizationId: orgId,
      actor,
      rol,
      accion: `Eliminación en ${collection}`,
      modulo: collection,
      recurso: id,
      resultado: 'Permitido',
    });

    writeDb(db);
    return res.json({ deleted: true, id });
  });

  // Reset database to demo or clean empty state
  app.post('/api/admin/reset', (req, res) => {
    const mode = req.body?.mode === 'empty' ? 'empty' : 'demo';
    const fresh = resetDatabase(mode);
    res.json(fresh);
  });

  // Server-side AI routes
  app.post('/api/ai/research', async (req, res) => {
    try {
      const { orgId, consulta, fuero } = req.body;
      if (!orgId || !consulta) {
        return res
          .status(400)
          .json({ error: 'orgId y consulta son obligatorios.' });
      }
      const result = await runParaguayLegalResearch({ consulta, fuero });

      const logEntry = {
        id: `res_${Date.now()}`,
        organizationId: orgId,
        consulta,
        fuero: fuero || 'General Paraguay',
        respuesta: result.respuesta,
        fuentes: result.fuentes,
        vigenciaEstado: result.vigenciaEstado,
        fechaConsulta: result.fechaConsulta,
        modelo: result.modelo,
        isDemo: false,
      };

      try {
        const db = readDb();
        if (db.organizations.some((o) => o.id === orgId)) {
          db.researchLogs.unshift(logEntry);
          appendAuditEvent(db, {
            organizationId: orgId,
            actor: (req.headers['x-actor-name'] as string) || 'Abogado',
            rol:
              ((req.headers['x-actor-role'] as string) as UserRole) ||
              'Socio Administrador',
            accion: 'Consulta jurídica web (Google Search Grounding)',
            modulo: 'Investigación Paraguay',
            recurso: consulta.slice(0, 80),
            resultado: 'Permitido',
          });
          writeDb(db);
        }
      } catch {
        // Local JSON mirror is optional when persisted in Firestore
      }

      return res.json(logEntry);
    } catch (err) {
      return res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al consultar fuentes jurídicas con Gemini.',
      });
    }
  });

  app.post('/api/ai/partner', async (req, res) => {
    try {
      const { orgId, mode, prompt, matterId, history, tenantContext } = req.body;
      if (!orgId || !prompt) {
        return res
          .status(400)
          .json({ error: 'orgId y prompt son obligatorios.' });
      }
      const tenantData =
        tenantContext && Array.isArray(tenantContext.matters)
          ? (tenantContext as TenantDataBundle)
          : getTenantScopedData(orgId);

      const result = await runAiPartner({
        mode: mode || 'Executive Briefing',
        prompt,
        matterId,
        tenantData,
        history,
      });

      try {
        const db = readDb();
        if (db.organizations.some((o) => o.id === orgId)) {
          appendAuditEvent(db, {
            organizationId: orgId,
            actor: (req.headers['x-actor-name'] as string) || 'Abogado',
            rol:
              ((req.headers['x-actor-role'] as string) as UserRole) ||
              'Socio Administrador',
            accion: `AI Partner (${mode || 'General'})`,
            modulo: 'AI Partner',
            recurso: prompt.slice(0, 80),
            resultado: 'Permitido',
          });
          writeDb(db);
        }
      } catch {
        // Local JSON mirror is optional when persisted in Firestore
      }

      return res.json(result);
    } catch (err) {
      return res.status(500).json({
        error:
          err instanceof Error ? err.message : 'Error ejecutando AI Partner.',
      });
    }
  });

  app.post('/api/ai/summarize-meeting', async (req, res) => {
    try {
      const { clienteNombre, tipo, problema, objetivo, notas } = req.body;
      const result = await summarizeMeetingNotes({
        clienteNombre,
        tipo,
        problema,
        objetivo,
        notas,
      });
      return res.json(result);
    } catch (err) {
      return res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al generar resumen IA de reunión.',
      });
    }
  });

  app.post('/api/ai/analyze-document', async (req, res) => {
    try {
      const { fileName, mimeType, base64Data, matterContext } = req.body;
      if (!base64Data || !mimeType) {
        return res
          .status(400)
          .json({ error: 'Se requiere archivo codificado en base64 y mimeType.' });
      }
      const result = await analyzeEvidenceDocument({
        fileName: fileName || 'documento',
        mimeType,
        base64Data,
        matterContext: matterContext || 'Asunto jurídico general en Paraguay',
      });
      return res.json(result);
    } catch (err) {
      return res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al analizar documento probatorio.',
      });
    }
  });

  app.post('/api/ai/transcribe-audio', async (req, res) => {
    try {
      const { mimeType, base64Data } = req.body;
      if (!base64Data || !mimeType) {
        return res
          .status(400)
          .json({ error: 'Se requiere audio en base64 y mimeType.' });
      }
      const result = await transcribeAudioFile({ mimeType, base64Data });
      return res.json(result);
    } catch (err) {
      return res.status(500).json({
        error:
          err instanceof Error ? err.message : 'Error al transcribir audio.',
      });
    }
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `BLACK & COPPER — Legal OS Elite running on http://localhost:${PORT}`
    );
  });
}

startServer();
