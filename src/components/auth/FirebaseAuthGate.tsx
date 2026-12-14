import React, { useState } from 'react';
import { Lock, Moon, Scale, ShieldCheck, Sun } from 'lucide-react';
import { signInWithGooglePopup } from '../../lib/firebase';

interface FirebaseAuthGateProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const FirebaseAuthGate: React.FC<FirebaseAuthGateProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleLogin() {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'No se pudo completar el inicio de sesión.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Se cerró la ventana de autenticación antes de completar el ingreso.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('El navegador bloqueó la ventana emergente de Google. Habilite popups e intente nuevamente.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-screen flex flex-col bg-[var(--bc-bg)] text-[var(--bc-text)]">
      <header className="h-16 px-6 border-b border-[var(--bc-border)] bg-[var(--bc-card)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Scale className="w-5 h-5 text-[var(--bc-copper)]" />
          <div>
            <div className="font-display font-bold tracking-tight text-base leading-none">
              BLACK <span className="text-[var(--bc-copper)]">&amp;</span> COPPER
            </div>
            <div className="text-[11px] text-[var(--bc-muted)]">
              Legal OS Elite · República del Paraguay
            </div>
          </div>
        </div>

        <button
          onClick={onToggleTheme}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--bc-border)] bg-[var(--bc-surface)] text-xs font-medium hover:border-[var(--bc-copper)]/50 transition-colors"
          aria-label="Cambiar entre modo oscuro y claro"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
              <span>Modo Claro</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--bc-copper)]" />
              <span>Modo Oscuro</span>
            </>
          )}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-[var(--bc-border)] bg-[var(--bc-card)] p-7 space-y-5 shadow-2xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--bc-copper)]">
              <Lock className="w-3.5 h-3.5" />
              <span>Acceso Multi-Tenant Protegido · Firebase Auth</span>
            </div>
            <h1 className="text-2xl font-display font-bold tracking-tight">
              Terminal Legal Elite
            </h1>
            <p className="text-xs text-[var(--bc-muted)] leading-relaxed">
              Inicia sesión con tu cuenta de Google para acceder a tu estudio jurídico aislado en Cloud Firestore, War Rooms estratégicos, cómputo de plazos y análisis con Gemini Grounding sobre normativa paraguaya.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--bc-border)] bg-[var(--bc-surface)] p-4 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[var(--bc-text)]">
              <ShieldCheck className="w-4 h-4 text-[var(--bc-copper)] shrink-0" />
              <span>Aislamiento y Seguridad Activos</span>
            </div>
            <ul className="space-y-1 text-[var(--bc-muted)] text-[11px] list-disc pl-4">
              <li>Aislamiento estricto por organización y membresía verificada.</li>
              <li>Bitácora inmutable de auditoría y control de roles RBAC.</li>
              <li>Zona horaria oficial America/Asuncion y moneda PYG (Gs.).</li>
            </ul>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
              {errorMsg}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--bc-copper)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
            </svg>
            <span>
              {loading ? 'Conectando con Google...' : 'Continuar con Google'}
            </span>
          </button>
        </div>
      </main>
    </div>
  );
};
