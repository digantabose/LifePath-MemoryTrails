import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        readable = `${parsed.error}${parsed.path ? ` (${parsed.operationType ?? 'op'} on ${parsed.path})` : ''}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application boundary caught error:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fbf8ff] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-200/70 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#ffdad7] text-[#ae2f34] flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">explore_off</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#161a32]">Something interrupted your trail</h1>
            <p className="text-sm text-[#574140] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white font-bold text-sm shadow-md hover:opacity-95 transition-opacity"
            >
              Reload LifePath
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
