import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { firebaseProjectInfo, type FirestoreErrorInfo } from '../../lib/firebase';

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override render() {
    if (!this.state.error) {
      return this.props.children;
    }

    let parsed: FirestoreErrorInfo | null = null;
    try {
      const candidate = JSON.parse(this.state.error.message);
      if (candidate && typeof candidate === 'object' && 'operationType' in candidate) {
        parsed = candidate as FirestoreErrorInfo;
      }
    } catch {
      parsed = null;
    }

    const rawMessage = parsed?.error || this.state.error.message;
    const isQuotaError =
      rawMessage.includes('Quota exceeded') ||
      rawMessage.includes('Free daily');

    return (
      <div className="min-h-screen w-screen flex items-center justify-center p-6 bg-[var(--bc-bg)] text-[var(--bc-text)]">
        <div className="w-full max-w-lg rounded-2xl border border-rose-500/40 bg-[var(--bc-card)] p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-display font-bold">
                Error de Operación en Firestore
              </h2>
              <p className="text-xs text-[var(--bc-muted)]">
                BLACK &amp; COPPER — Legal OS Elite
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[var(--bc-surface)] border border-[var(--bc-border)] p-4 text-xs space-y-2">
            <p className="font-medium text-rose-400 break-words">{rawMessage}</p>
            {parsed && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--bc-border)] text-[11px] text-[var(--bc-muted)]">
                <div>
                  Operación:{' '}
                  <strong className="text-[var(--bc-text)]">
                    {parsed.operationType}
                  </strong>
                </div>
                <div>
                  Ruta:{' '}
                  <strong className="text-[var(--bc-text)] break-all">
                    {parsed.path || '—'}
                  </strong>
                </div>
              </div>
            )}
            {isQuotaError && (
              <p className="text-[11px] text-[var(--bc-muted)] pt-2">
                Se alcanzó la cuota diaria gratuita de Firestore (se reinicia a
                la medianoche hora del Pacífico). Console:{' '}
                <a
                  href={`https://console.firebase.google.com/project/${firebaseProjectInfo.projectId}/firestore/databases/${firebaseProjectInfo.databaseId}/data?openUpgradeDialog=true`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--bc-copper)] underline"
                >
                  Ver uso y plan en Firebase Console
                </a>
              </p>
            )}
          </div>

          <button
            onClick={() => {
              this.setState({ error: null });
              window.location.reload();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--bc-copper)] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reintentar y Recargar Terminal</span>
          </button>
        </div>
      </div>
    );
  }
}
