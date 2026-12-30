import { buildWhatsAppUrl } from '../utils/enrollment';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { MessageCircle, RefreshCw } from 'lucide-react';
import { ADMIN_CONTACTS } from '../data/speqsData';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally omit stack traces from user-visible UI.
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-16 text-[var(--text-primary)]">
        <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-6 text-center shadow-sm sm:p-8">
          <h1 className="font-serif text-3xl font-bold text-[var(--heading-color)]">
            Halaman tidak dapat dipaparkan
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            Berlaku ralat teknikal sementara pada pelayar anda. Sila muat semula
            halaman atau hubungi terus admin rasmi SPeQS melalui WhatsApp.
          </p>

          <button
            type="button"
            onClick={this.handleReload}
            className="btn-press mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[var(--cta-primary-bg)] px-6 py-2.5 text-sm font-bold text-[var(--cta-primary-fg)] hover:bg-[var(--cta-primary-hover)]"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Muat Semula Halaman</span>
          </button>

          <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
            {ADMIN_CONTACTS.map((admin) => (
              <a
                key={admin.id}
                href={buildWhatsAppUrl(admin.phoneRaw, [], 'penuh')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-whatsapp)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--accent-whatsapp-hover)]"
              >
                <MessageCircle
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{admin.name}</span>
              </a>
            ))}
          </div>
        </div>
      </main>
    );
  }
}
