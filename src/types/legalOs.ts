export type UserRole =
  | 'Socio Administrador'
  | 'Abogado'
  | 'Procurador'
  | 'Asistente'
  | 'Finanzas'
  | 'Auditor'
  | 'Cliente Externo';

export interface Organization {
  id: string;
  nombre: string;
  plan: 'Solo' | 'Professional' | 'Studio' | 'Enterprise';
  isDemo: boolean;
  ruc: string;
  ciudad: string;
}

export interface Client {
  id: string;
  organizationId: string;
  nombre: string;
  documento: string;
  tipo: 'Persona Física' | 'Persona Jurídica';
  email: string;
  telefono: string;
  estado: 'Prospecto' | 'Activo' | 'Inactivo';
  portalHabilitado: boolean;
  isDemo?: boolean;
}

export interface WarRoomNode {
  id: string;
  label: string;
  rol: 'Cliente' | 'Contraparte' | 'Testigo' | 'Socio' | 'Empresa' | 'Proceso';
}

export interface WarRoomData {
  objetivo: string;
  pretension: string;
  riesgos: { id: string; texto: string; nivel: 'Alto' | 'Medio' | 'Bajo' }[];
  fortalezas: string[];
  debilidades: string[];
  proximosPasos: string[];
  estrategiaActual: string;
  nodos: WarRoomNode[];
}

export interface Matter {
  id: string;
  organizationId: string;
  clientId: string;
  titulo: string;
  fuero: 'Civil y Comercial' | 'Laboral' | 'Penal' | 'Contencioso-Administrativo' | 'Corporativo' | 'Niñez';
  circunscripcion: string;
  organo: string;
  expediente: string;
  caratula: string;
  rolCliente: 'Actor / Demandante' | 'Demandado' | 'Querellante' | 'Asesorado';
  responsable: string;
  estado: 'Activo' | 'En negociación' | 'Suspendido' | 'Cerrado';
  warRoom: WarRoomData;
  isDemo?: boolean;
}

export interface Task {
  id: string;
  organizationId: string;
  matterId?: string;
  titulo: string;
  descripcion: string;
  prioridad: 'Crítico' | 'Importante' | 'Delegado' | 'En espera';
  estado: 'Pendiente' | 'En progreso' | 'Completada';
  fechaLimite: string;
  responsable: string;
  objetivoSemanal: boolean;
  isDemo?: boolean;
}

export interface Followup {
  id: string;
  organizationId: string;
  clientId: string;
  matterId?: string;
  titulo: string;
  categoria: 'Esperando cliente' | 'Esperando tercero';
  subtipo: 'Poder' | 'Factura' | 'Prueba' | 'Documentación' | 'Contador' | 'Escribano' | 'Perito' | 'Proveedor';
  responsable: string;
  fechaInicio: string;
  alertaDias: 7 | 15 | 30;
  estado: 'Pendiente' | 'Alertado' | 'Resuelto';
  isDemo?: boolean;
}

export interface Meeting {
  id: string;
  organizationId: string;
  clientId: string;
  matterId?: string;
  fecha: string;
  tipo: 'Primera consulta' | 'Reunión estratégica' | 'Seguimiento';
  problema: string;
  objetivo: string;
  documentos: string;
  notas: string;
  consentimientoGrabacion: boolean;
  resumenIA: string;
  pendientes: string[];
  presupuestoSugerido: string;
  proximoContacto: string;
  isDemo?: boolean;
}

export interface Payment {
  id: string;
  organizationId: string;
  clientId: string;
  matterId?: string;
  categoria: 'Honorario' | 'Anticipo' | 'Gasto recuperable';
  concepto: string;
  montoAcordado: number;
  montoPagado: number;
  moneda: 'PYG' | 'USD';
  estado: 'Pendiente' | 'Parcial' | 'Cobrado' | 'Vencido';
  fecha: string;
  isDemo?: boolean;
}

export interface TimeEntry {
  id: string;
  organizationId: string;
  clientId?: string;
  matterId?: string;
  actividad: 'Redacción' | 'Investigación' | 'Audiencia' | 'Consulta' | 'Administración';
  descripcion: string;
  facturable: boolean;
  inicio: string;
  fin: string;
  duracionSegundos: number;
  responsable: string;
  isDemo?: boolean;
}

export interface KnowledgeNote {
  id: string;
  organizationId: string;
  titulo: string;
  categoria: 'Argumento jurídico' | 'Jurisprudencia personal' | 'Estrategia' | 'Lección aprendida' | 'Plantilla';
  contenido: string;
  relevancia?: string;
  cuandoUsar?: string;
  fuenteOficial?: string;
  tags: string[];
  visibilidad: 'Privada' | 'Estudio';
  autor: string;
  fecha: string;
  isDemo?: boolean;
}

export interface Decision {
  id: string;
  organizationId: string;
  matterId?: string;
  pregunta: string;
  alternativas: string[];
  riesgoEstimado: 'Bajo' | 'Medio' | 'Alto';
  decisionAdoptada: string;
  fundamento: string;
  resultadoPosterior: string;
  fecha: string;
  isDemo?: boolean;
}

export interface Proposal {
  id: string;
  organizationId: string;
  clientId: string;
  titulo: string;
  monto: number;
  etapa: 'Consulta' | 'Propuesta' | 'Contratación' | 'Cliente Activo';
  estado: 'Enviada' | 'Negociando' | 'Aceptada' | 'Perdida';
  fuenteOrigen: 'Referido' | 'Orgánico' | 'Corporativo' | 'Evento';
  motivoPerdida?: string;
  fecha: string;
  isDemo?: boolean;
}

export interface Deadline {
  id: string;
  organizationId: string;
  matterId: string;
  titulo: string;
  tipo: 'Judicial' | 'Administrativo' | 'Contractual';
  hechoGenerador: string;
  fuenteDocumental: string;
  fechaNotificacion: string;
  fechaVencimiento: string;
  fuero: string;
  reglaComputo: string;
  diasHabiles: number;
  responsable: string;
  validadoPor?: string;
  validadoFecha?: string;
  estado: 'Pendiente de validación' | 'Validado' | 'Cumplido' | 'Vencido';
  isDemo?: boolean;
}

export interface EvidenceItem {
  id: string;
  organizationId: string;
  matterId: string;
  nombreArchivo: string;
  tipoPrueba: 'Documental' | 'Instrumental' | 'Testimonial' | 'Pericial' | 'Digital / Mensajería' | 'Audio';
  hashSha256: string;
  fechaDocumento: string;
  hechoAlegado: string;
  clasificacion: 'Favorable' | 'Neutra' | 'Adversa' | 'Vacío probatorio';
  paginaFragmento: string;
  contradiccionDetectada?: string;
  resumenExtraccion: string;
  cargadoPor: string;
  fechaCarga: string;
  isDemo?: boolean;
}

export interface DraftDocument {
  id: string;
  organizationId: string;
  matterId: string;
  titulo: string;
  tipoEscrito: 'Demanda' | 'Contestación' | 'Intimación' | 'Recurso' | 'Contrato' | 'Dictamen';
  contenido: string;
  version: number;
  estadoAprobacion: 'Borrador IA' | 'En revisión' | 'Aprobado para exportar';
  aprobadoPor?: string;
  fuentesCitadas: string[];
  fechaActualizacion: string;
  isDemo?: boolean;
}

export interface ConflictCheck {
  id: string;
  organizationId: string;
  solicitante: string;
  contraparte: string;
  vinculados: string;
  coincidencias: string[];
  revisor: string;
  resolucion: 'Pendiente' | 'Falso positivo' | 'Permitido con medidas' | 'Derivación' | 'Rechazo';
  observacion: string;
  fecha: string;
  isDemo?: boolean;
}

export interface ConsentRecord {
  id: string;
  organizationId: string;
  titular: string;
  finalidad: string;
  baseLegal: string;
  estado: 'Activo' | 'Revocado';
  fecha: string;
  isDemo?: boolean;
}

export interface SecurityIncident {
  id: string;
  organizationId: string;
  titulo: string;
  severidad: 'Baja' | 'Media' | 'Alta';
  estado: 'Abierto' | 'Mitigado' | 'Cerrado';
  responsable: string;
  fecha: string;
  medidas: string;
  isDemo?: boolean;
}

export interface LitigationUpdate {
  id: string;
  organizationId: string;
  matterId: string;
  fechaActuacion: string;
  organo: string;
  tipo: string;
  resumen: string;
  origen: 'Carga manual' | 'Fuente oficial autorizada';
  enlaceOficial: string;
  plazoSugerido?: string;
  isDemo?: boolean;
}

export interface LegalResearchLog {
  id: string;
  organizationId: string;
  consulta: string;
  fuero: string;
  respuesta: string;
  fuentes: { title: string; uri: string }[];
  vigenciaEstado: 'Verificada en fuente oficial' | 'Pendiente / Vacatio Legis' | 'VIGENCIA NO VERIFICADA';
  fechaConsulta: string;
  modelo: string;
  isDemo?: boolean;
}

export interface AuditEvent {
  id: string;
  organizationId: string;
  actor: string;
  rol: UserRole;
  accion: string;
  modulo: string;
  recurso: string;
  resultado: 'Permitido' | 'Denegado';
  timestamp: string;
}

export interface TenantDataBundle {
  organizations: Organization[];
  clients: Client[];
  matters: Matter[];
  tasks: Task[];
  followups: Followup[];
  meetings: Meeting[];
  payments: Payment[];
  timeEntries: TimeEntry[];
  knowledgeNotes: KnowledgeNote[];
  decisions: Decision[];
  proposals: Proposal[];
  deadlines: Deadline[];
  evidenceItems: EvidenceItem[];
  drafts: DraftDocument[];
  conflictChecks: ConflictCheck[];
  consents: ConsentRecord[];
  incidents: SecurityIncident[];
  litigationUpdates: LitigationUpdate[];
  researchLogs: LegalResearchLog[];
  auditEvents: AuditEvent[];
}
