import type {
  Deadline,
  Followup,
  Matter,
  Task,
  TenantDataBundle,
} from '../types/legalOs';

export function formatGuaranies(amount: number, moneda: 'PYG' | 'USD' = 'PYG'): string {
  if (moneda === 'USD') {
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(amount);
  }
  const formatted = new Intl.NumberFormat('es-PY', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `Gs. ${formatted}`;
}

export function getAsuncionDateParts(date: Date = new Date()) {
  const time = new Intl.DateTimeFormat('es-PY', {
    timeZone: 'America/Asuncion',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  const weekday = new Intl.DateTimeFormat('es-PY', {
    timeZone: 'America/Asuncion',
    weekday: 'long',
  }).format(date);

  const fullDate = new Intl.DateTimeFormat('es-PY', {
    timeZone: 'America/Asuncion',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const isoToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Asuncion',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

  return {
    time,
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    fullDate,
    isoToday,
  };
}

export function daysElapsedSince(dateStr: string): number {
  const start = new Date(dateStr);
  if (Number.isNaN(start.getTime())) return 0;
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function calculateFocusMetrics(data: TenantDataBundle) {
  const { isoToday } = getAsuncionDateParts();
  const tasks: Task[] = data.tasks;
  const followups: Followup[] = data.followups;
  const deadlines: Deadline[] = data.deadlines;
  const matters: Matter[] = data.matters;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.estado === 'Completada').length;
  const overdueTasks = tasks.filter(
    (t) => t.estado !== 'Completada' && t.fechaLimite < isoToday
  ).length;
  const criticalPending = tasks.filter(
    (t) => t.estado !== 'Completada' && t.prioridad === 'Crítico'
  ).length;

  const weeklyGoals = tasks.filter((t) => t.objetivoSemanal);
  const weeklyDone = weeklyGoals.filter((t) => t.estado === 'Completada').length;
  const weeklyPct =
    weeklyGoals.length > 0
      ? Math.round((weeklyDone / weeklyGoals.length) * 100)
      : 0;

  const overdueFollowups = followups.filter(
    (f) => f.estado !== 'Resuelto' && daysElapsedSince(f.fechaInicio) >= f.alertaDias
  ).length;

  const unvalidatedDeadlines = deadlines.filter(
    (d) => d.estado === 'Pendiente de validación'
  ).length;

  const mattersWithoutOwner = matters.filter((m) => !m.responsable?.trim()).length;

  // Transparent Focus Score formula (0-100):
  // Base 100 - (overdueTasks * 12) - (criticalPending * 6) - (overdueFollowups * 5) + bonus from weekly progress
  let focusScore: number | null = null;
  if (totalTasks > 0 || followups.length > 0) {
    const raw =
      75 +
      Math.round(weeklyPct * 0.25) -
      overdueTasks * 12 -
      criticalPending * 5 -
      overdueFollowups * 4;
    focusScore = Math.max(0, Math.min(100, raw));
  }

  let operationalHealth: number | null = null;
  if (totalTasks > 0 || matters.length > 0) {
    const rawHealth =
      100 -
      overdueTasks * 10 -
      unvalidatedDeadlines * 8 -
      overdueFollowups * 6 -
      mattersWithoutOwner * 10;
    operationalHealth = Math.max(0, Math.min(100, rawHealth));
  }

  return {
    focusScore,
    operationalHealth,
    weeklyPct,
    weeklyDone,
    weeklyTotal: weeklyGoals.length,
    overdueTasks,
    criticalPending,
    overdueFollowups,
    unvalidatedDeadlines,
    completedTasks,
    totalTasks,
    formulaText:
      '75 + (25% × % Objetivos Semanales) − (12 × Tareas Vencidas) − (5 × Críticas Pendientes) − (4 × Seguimientos Alertados)',
  };
}

export async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const PARAGUAY_LAW_CATALOG = [
  {
    norma: 'Constitución Nacional de la República del Paraguay',
    anio: '1992',
    fuero: 'Constitucional',
    nota: 'Norma suprema de la República.',
    url: 'https://www.bacn.gov.py/leyes-paraguayas',
  },
  {
    norma: 'Ley N.º 1183/85 — Código Civil Paraguayo',
    anio: '1985',
    fuero: 'Civil y Comercial',
    nota: 'Verificar modificaciones posteriores (ej. tasas, sociedades, familia).',
    url: 'https://www.bacn.gov.py/leyes-paraguayas',
  },
  {
    norma: 'Ley N.º 1337/88 — Código Procesal Civil',
    anio: '1988',
    fuero: 'Civil y Comercial',
    nota: 'Cómputo de plazos (Arts. 145–149), juicio ejecutivo (Arts. 439 ss.).',
    url: 'https://www.bacn.gov.py/leyes-paraguayas',
  },
  {
    norma: 'Ley N.º 213/93 — Código del Trabajo',
    anio: '1993',
    fuero: 'Laboral',
    nota: 'Verificar reformas y leyes laborales complementarias.',
    url: 'https://www.bacn.gov.py/leyes-paraguayas',
  },
  {
    norma: 'Ley N.º 1160/97 y Ley N.º 1286/98 — Código Penal y Procesal Penal',
    anio: '1997 / 1998',
    fuero: 'Penal',
    nota: 'Revisar Ley 3440/08 y modificatorias vigentes.',
    url: 'https://www.bacn.gov.py/leyes-paraguayas',
  },
  {
    norma: 'Ley N.º 1376/88 — Arancel de Honorarios de Abogados y Procuradores',
    anio: '1988',
    fuero: 'Honorarios / Práctica',
    nota: 'Base referencial para regulación judicial y presupuestación asistida.',
    url: 'https://www.bacn.gov.py/leyes-paraguayas/2444/arancel-de-honorarios',
  },
  {
    norma: 'Ley N.º 6822/2021 — Servicios de Confianza y Documentos Electrónicos',
    anio: '2021',
    fuero: 'Digital / Corporativo',
    nota: 'Regula firma electrónica cualificada, sello de tiempo y documentos electrónicos.',
    url: 'https://www.bacn.gov.py/leyes-paraguayas',
  },
  {
    norma: 'Ley N.º 7593/2025 — Protección de Datos Personales',
    anio: '2025',
    fuero: 'Datos Personales / Compliance',
    nota: 'PRECAUCIÓN: Verificar fecha de publicación oficial, vacatio legis de 24 meses y reglamentación vigente.',
    url: 'https://www.bacn.gov.py/leyes-paraguayas/12924/ley-n-7593-proteccion-de-datos-personales',
  },
  {
    norma: 'Resolución CSJ N.º 12.677 (04/03/2026) — Directrices de Uso de IA',
    anio: '2026',
    fuero: 'Gobernanza IA / Poder Judicial',
    nota: 'Directrices operacionales para magistrados y funcionarios; estándar ético de referencia.',
    url: 'https://www.pj.gov.py/descargas/ID1-133_resolucion_nro_12677_politica_operacional_que_establece_directrices_para_el_uso_de_sistemas_de_inteligencia_artificial_version_1.pdf',
  },
];

export const OFFICIAL_PARAGUAY_LINKS = [
  { label: 'BACN Leyes Paraguayas', url: 'https://www.bacn.gov.py/leyes-paraguayas' },
  { label: 'Poder Judicial (PJ)', url: 'https://www.pj.gov.py/' },
  { label: 'CSJ Gestión', url: 'https://www.csj.gov.py/gestion/' },
  { label: 'CSJ Portal', url: 'https://www.csj.gov.py/portal' },
  { label: 'Portal Gestión Jurisdiccional', url: 'https://apps.csj.gov.py/login' },
  { label: 'Ingresos Judiciales CSJ', url: 'https://apps.csj.gov.py/ingresos-judiciales' },
  { label: 'CSJ Jurisprudencia', url: 'https://www.csj.gov.py/jurisprudencia/' },
  { label: 'CSJ Legislación', url: 'https://www.csj.gov.py/legislacion/' },
];
