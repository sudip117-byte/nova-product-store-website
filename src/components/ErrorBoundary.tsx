import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.errorMessage;
      let operationContext = '';

      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && parsed.error) {
          friendlyMessage = parsed.error;
          operationContext = `Operation: ${parsed.operationType || 'unknown'} on path: ${parsed.path || 'unknown'}`;
        }
      } catch {
        // Regular non-JSON error string
      }

      return (
        <div className="min-h-screen bg-white flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-slate-200 rounded-2xl p-6 bg-slate-50/60 text-left">
            <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">
              Unable to complete action
            </h1>
            <p className="text-sm text-slate-600 mb-3 leading-relaxed">
              {friendlyMessage}
            </p>
            {operationContext && (
              <p className="text-xs font-mono-tabular text-slate-500 bg-white border border-slate-200 rounded-lg p-2.5 mb-5">
                {operationContext}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Marketplace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
