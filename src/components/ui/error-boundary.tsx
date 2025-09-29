'use client';

import React from 'react';
import { Button } from './button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error?: Error; resetError: () => void }>;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error} resetError={this.resetError} />;
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error?: Error;
  resetError: () => void;
}

function DefaultErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Something went wrong</h2>
      <p className="text-gray-500 mb-4 max-w-md">
        {error?.message || 'An unexpected error occurred. Please try again.'}
      </p>
      <Button onClick={resetError} variant="primary">
        <RefreshCw className="w-4 h-4 mr-2" />
        Try Again
      </Button>
    </div>
  );
}

export function WorkspaceErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white rounded-lg border border-gray-200">
      <AlertTriangle className="w-16 h-16 text-red-500 mb-6" />
      <h2 className="text-xl font-semibold text-gray-900 mb-3">Workspace Error</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        There was an error loading the workspace. This might be due to a data loading issue or a component error.
      </p>
      <div className="space-y-2">
        <Button onClick={resetError} variant="primary">
          <RefreshCw className="w-4 h-4 mr-2" />
          Reload Workspace
        </Button>
        <Button onClick={() => window.location.reload()} variant="outline">
          Refresh Page
        </Button>
      </div>
      {error && (
        <details className="mt-6 text-left">
          <summary className="text-sm text-gray-500 cursor-pointer">Error Details</summary>
          <pre className="mt-2 text-xs text-gray-400 bg-gray-50 p-2 rounded overflow-auto max-w-md">
            {error.stack}
          </pre>
        </details>
      )}
    </div>
  );
}

export function ChatErrorFallback({ resetError }: Pick<ErrorFallbackProps, 'resetError'>) {
  return (
    <div className="flex flex-col items-center justify-center p-6 text-center">
      <AlertTriangle className="w-8 h-8 text-red-500 mb-3" />
      <h3 className="font-medium text-gray-900 mb-2">Chat Error</h3>
      <p className="text-sm text-gray-500 mb-4">
        Unable to load the chat interface.
      </p>
      <Button onClick={resetError} variant="outline" size="sm">
        <RefreshCw className="w-3 h-3 mr-1" />
        Retry
      </Button>
    </div>
  );
}