import React, { useMemo, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import type { TenantDataBundle } from '../../types/legalOs';
import { formatGuaranies } from '../../lib/paraguay';

export type NavSection =
  | 'overview'
  | 'work'
  | 'intelligence'
  | 'knowledge'
  | 'clients'
  | 'business'
  | 'control'
  | 'admin';

interface UniversalSearchModalProps {
  open: boolean;
  onClose: () => void;
  data: TenantDataBundle;
  onNavigate: (section: NavSection, tab?: string) => void;
}

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({
  open,
  onClose,
  data,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: {
      id: string;
      tipo: string;
      titulo: string;
      detalle: string;
      section: NavSection;
      tab?: string;
    }[] = [];

    data.clients.forEach((c) => {
      items.push({
        id: c.id,
        tipo: 'Cliente',
        titulo: c.nombre,
        detalle: `${c.documento} · ${c.estado}`,
        section: 'clients',
        tab: 'clients',
      });
    });

    data.matters.forEach((m) => {
      items.push({
        id: m.id,
        tipo: 'Asunto / War Room',
        titulo: m.titulo,
        detalle: `${m.expediente} · ${m.fuero}`,
        section: 'work',
        tab: 'warroom',
      });
    });

    data.tasks.forEach((t) => {
      items.push({
        id: t.id,
        tipo: 'Tarea',
        titulo: t.titulo,
        detalle: `${t.prioridad} · ${t.estado} · ${t.fechaLimite}`,
        section: 'overview',
        tab: 'command',
      });
    });

    data.followups.forEach((f) => {
      items.push({
        id: f.id,
        tipo: 'Seguimiento',
        titulo: f.titulo,
        detalle: `${f.categoria} (${f.subtipo}) · ${f.responsable}`,
        section: 'work',
        tab: 'followups',
      });
    });

    data.knowledgeNotes.forEach((k) => {
      items.push({
        id: k.id,
        tipo: k.categoria,
        titulo: k.titulo,
        detalle: k.tags.join(' · '),
        section: 'knowledge',
        tab: 'vault',
      });
    });

    data.payments.forEach((p) => {
      items.push({
        id: p.id,
        tipo: 'Pago / Honorario',
        titulo: p.concepto,
        detalle: `${formatGuaranies(p.montoAcordado, p.moneda)} · ${p.estado}`,
        section: 'business',
        tab: 'financial',
      });
    });

    data.deadlines.forEach((d) => {
      items.push({
        id: d.id,
        tipo: 'Plazo',
        titulo: d.titulo,
        detalle: `${d.fechaVencimiento} · ${d.estado}`,
        section: 'control',
        tab: 'deadlines',
      });
    });

    if (!q) return items.slice(0, 12);
    return items
      .filter(
        (it) =>
          it.titulo.toLowerCase().includes(q) ||
          it.detalle.toLowerCase().includes(q) ||
          it.tipo.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [data, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-[var(--bc-border)] bg-[var(--bc-card)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--bc-border)]">
          <Search className="w-4 h-4 text-[var(--bc-copper)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar clientes, expedientes, tareas, argumentos, plazos o pagos..."
            className="w-full bg-transparent text-sm text-[var(--bc-text)] placeholder:text-[var(--bc-muted)] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--bc-muted)] hover:text-[var(--bc-text)] hover:bg-[var(--bc-surface)] transition-colors"
            aria-label="Cerrar búsqueda"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto terminal-scroll divide-y divide-[var(--bc-border)]">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--bc-muted)]">
              No se encontraron registros para "{query}" dentro del estudio activo.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={`${item.tipo}_${item.id}`}
                onClick={() => {
                  onNavigate(item.section, item.tab);
                  onClose();
                }}
                className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-[var(--bc-surface)] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[var(--bc-copper)] font-medium">
                    {item.tipo}
                  </div>
                  <div className="text-sm font-medium text-[var(--bc-text)] truncate">
                    {item.titulo}
                  </div>
                  <div className="text-xs text-[var(--bc-muted)] truncate">
                    {item.detalle}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--bc-muted)] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
