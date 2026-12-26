import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

const SITE_DATA_KEY = 'sourabh_seo_site_data_v5';

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetData = () => {
    try {
      localStorage.removeItem(SITE_DATA_KEY);
    } catch {
      // ignore storage errors
    }
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4 py-24">
          <div className="w-full max-w-md rounded-[2.5rem] clay-card-static p-10 text-center">
            <p className="font-display font-extrabold text-5xl text-sage/30 mb-4">!</p>
            <h1 className="font-display font-bold text-2xl text-forest mb-2">Something went wrong</h1>
            <p className="text-sm text-stone mb-6 leading-relaxed">
              An unexpected error interrupted this page. Reloading usually fixes it.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold"
              >
                Reload Page
              </button>
              <a href="/" className="px-6 py-3 rounded-full clay-btn-secondary text-forest text-sm font-semibold">
                Go Home
              </a>
            </div>
            <button
              type="button"
              onClick={this.handleResetData}
              className="mt-5 text-[11px] font-semibold text-stone underline underline-offset-2 hover:text-forest transition-colors"
            >
              Still broken? Clear saved site data & reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}