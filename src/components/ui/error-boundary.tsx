'use client';

import React from 'react';
import { Button } from './button';
import { AlertTriangle, RefreshCw, Bug, Wifi, Shield } from 'lucide-react';

// Error logging service
class ErrorLogger {
  static log(error: Error, errorInfo: React.ErrorInfo, context?: string) {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      context,
      timestamp: new Date().toISOString(),
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'server',
      url: typeof window !== 'undefined' ? window.location.href : 'unknown',
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Context:', context);
      console.groupEnd();
    }

    // In production, send to error tracking service
    if (process.env.NODE_ENV === 'production' && typeof window !== 'undefined') {
      // This would integrate with services like Sentry, LogRocket, etc.
      try {
        fetch('/api/errors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(errorReport),
        }).catch(() => {
          // Silently fail if error reporting fails
        });
      } catch {
        // Silently fail if error reporting fails
      }
    }
  }
}

// Error classification
enum ErrorType {
  CHUNK_LOAD_ERROR = 'ChunkLoadError',
  NETWORK_ERROR = 'NetworkError',
  AUTHENTICATION_ERROR = 'AuthenticationError',
  PERMISSION_ERROR = 'PermissionError',
  UNKNOWN_ERROR = 'UnknownError',
}

function classifyError(error: Error): ErrorType {
  if (error.message.includes('Loading chunk') || error.message.includes('ChunkLoadError')) {
    return ErrorType.CHUNK_LOAD_ERROR;
  }
  if (error.message.includes('fetch') || error.message.includes('Network')) {
    return ErrorType.NETWORK_ERROR;
  }
  if (error.message.includes('401') || error.message.includes('Unauthorized')) {
    return ErrorType.AUTHENTICATION_ERROR;
  }
  if (error.message.includes('403') || error.message.includes('Forbidden')) {
    return ErrorType.PERMISSION_ERROR;
  }
  return ErrorType.UNKNOWN_ERROR;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorType?: ErrorType;
  errorId?: string;
  retryCount: number;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{
    error?: Error;
    errorType?: ErrorType;
    resetError: () => void;
    retryCount: number;
  }>;
  context?: string;
  maxRetries?: number;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimeouts: NodeJS.Timeout[] = [];

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    const errorType = classifyError(error);
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      hasError: true,
      error,
      errorType,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    ErrorLogger.log(error, errorInfo, this.props.context);

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // Auto-retry for certain error types
    if (this.shouldAutoRetry(error)) {
      this.scheduleRetry();
    }
  }

  componentWillUnmount() {
    // Clean up retry timeouts
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  shouldAutoRetry(error: Error): boolean {
    const errorType = classifyError(error);
    const maxRetries = this.props.maxRetries || 3;

    return (
      this.state.retryCount < maxRetries &&
      (errorType === ErrorType.CHUNK_LOAD_ERROR || errorType === ErrorType.NETWORK_ERROR)
    );
  }

  scheduleRetry = () => {
    const retryDelay = Math.min(1000 * Math.pow(2, this.state.retryCount), 10000); // Exponential backoff, max 10s

    const timeout = setTimeout(() => {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorType: undefined,
        retryCount: prevState.retryCount + 1,
      }));
    }, retryDelay);

    this.retryTimeouts.push(timeout);
  };

  resetError = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorType: undefined,
      retryCount: 0,
    });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent
          error={this.state.error}
          errorType={this.state.errorType}
          resetError={this.resetError}
          retryCount={this.state.retryCount}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error?: Error;
  errorType?: ErrorType;
  resetError: () => void;
  retryCount: number;
}

function getErrorIcon(errorType?: ErrorType) {
  switch (errorType) {
    case ErrorType.NETWORK_ERROR:
      return <Wifi className="w-12 h-12 text-red-500 mb-4" />;
    case ErrorType.AUTHENTICATION_ERROR:
    case ErrorType.PERMISSION_ERROR:
      return <Shield className="w-12 h-12 text-red-500 mb-4" />;
    case ErrorType.CHUNK_LOAD_ERROR:
      return <Bug className="w-12 h-12 text-red-500 mb-4" />;
    default:
      return <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />;
  }
}

function getErrorMessage(errorType?: ErrorType, error?: Error) {
  switch (errorType) {
    case ErrorType.CHUNK_LOAD_ERROR:
      return 'Failed to load application resources. This might be due to a network issue or an app update.';
    case ErrorType.NETWORK_ERROR:
      return 'Network connection issue. Please check your internet connection and try again.';
    case ErrorType.AUTHENTICATION_ERROR:
      return 'Authentication failed. Please log in again to continue.';
    case ErrorType.PERMISSION_ERROR:
      return 'You don\'t have permission to access this resource.';
    default:
      return error?.message || 'An unexpected error occurred. Please try again.';
  }
}

function getRetryButtonText(errorType?: ErrorType, retryCount: number) {
  if (retryCount > 0) {
    return `Try Again (${retryCount} attempts)`;
  }

  switch (errorType) {
    case ErrorType.CHUNK_LOAD_ERROR:
      return 'Reload App';
    case ErrorType.NETWORK_ERROR:
      return 'Retry Connection';
    case ErrorType.AUTHENTICATION_ERROR:
      return 'Sign In Again';
    default:
      return 'Try Again';
  }
}

function DefaultErrorFallback({ error, errorType, resetError, retryCount }: ErrorFallbackProps) {
  const handleRetry = () => {
    if (errorType === ErrorType.CHUNK_LOAD_ERROR) {
      window.location.reload();
    } else if (errorType === ErrorType.AUTHENTICATION_ERROR) {
      window.location.href = '/auth';
    } else {
      resetError();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center min-h-[400px]">
      {getErrorIcon(errorType)}
      <h2 className="text-lg font-semibold text-gray-900 mb-2">Something went wrong</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        {getErrorMessage(errorType, error)}
      </p>

      <div className="space-y-3">
        <Button onClick={handleRetry} variant="primary">
          <RefreshCw className="w-4 h-4 mr-2" />
          {getRetryButtonText(errorType, retryCount)}
        </Button>

        {errorType === ErrorType.CHUNK_LOAD_ERROR && (
          <p className="text-xs text-gray-400">
            If the problem persists, try clearing your browser cache
          </p>
        )}
      </div>

      {process.env.NODE_ENV === 'development' && error && (
        <details className="mt-6 text-left">
          <summary className="text-sm text-gray-500 cursor-pointer">Developer Details</summary>
          <pre className="mt-2 text-xs text-gray-400 bg-gray-50 p-3 rounded overflow-auto max-w-2xl">
            <strong>Error Type:</strong> {errorType || 'Unknown'}
            {'\n\n'}
            <strong>Message:</strong> {error.message}
            {'\n\n'}
            <strong>Stack:</strong> {error.stack}
          </pre>
        </details>
      )}
    </div>
  );
}

export function WorkspaceErrorFallback({ error, errorType, resetError, retryCount }: ErrorFallbackProps) {
  const handleRetry = () => {
    if (errorType === ErrorType.AUTHENTICATION_ERROR) {
      window.location.href = '/auth';
    } else {
      resetError();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white rounded-lg border border-gray-200">
      {getErrorIcon(errorType)}
      <h2 className="text-xl font-semibold text-gray-900 mb-3">Workspace Error</h2>
      <p className="text-gray-500 mb-6 max-w-md">
        {getErrorMessage(errorType, error)}
      </p>

      <div className="space-y-2">
        <Button onClick={handleRetry} variant="primary">
          <RefreshCw className="w-4 h-4 mr-2" />
          {getRetryButtonText(errorType, retryCount)}
        </Button>

        {errorType !== ErrorType.AUTHENTICATION_ERROR && (
          <Button onClick={() => window.location.reload()} variant="outline">
            Refresh Page
          </Button>
        )}
      </div>

      {retryCount > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          Auto-retry attempts: {retryCount}
        </div>
      )}

      {process.env.NODE_ENV === 'development' && error && (
        <details className="mt-6 text-left">
          <summary className="text-sm text-gray-500 cursor-pointer">Developer Details</summary>
          <pre className="mt-2 text-xs text-gray-400 bg-gray-50 p-2 rounded overflow-auto max-w-md">
            <strong>Error Type:</strong> {errorType || 'Unknown'}
            {'\n\n'}
            {error.stack}
          </pre>
        </details>
      )}
    </div>
  );
}

export function ChatErrorFallback({
  resetError,
  errorType,
  retryCount
}: Pick<ErrorFallbackProps, 'resetError' | 'errorType' | 'retryCount'>) {
  return (
    <div className="flex flex-col items-center justify-center p-6 text-center">
      {getErrorIcon(errorType)}
      <h3 className="font-medium text-gray-900 mb-2">Chat Error</h3>
      <p className="text-sm text-gray-500 mb-4">
        {getErrorMessage(errorType) || 'Unable to load the chat interface.'}
      </p>

      <Button onClick={resetError} variant="outline" size="sm">
        <RefreshCw className="w-3 h-3 mr-1" />
        {getRetryButtonText(errorType, retryCount)}
      </Button>

      {retryCount > 0 && (
        <div className="mt-2 text-xs text-gray-400">
          Retry {retryCount}/3
        </div>
      )}
    </div>
  );
}

// Async error boundary for handling promise rejections
export function AsyncErrorBoundary({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);

      // Log the error
      if (typeof event.reason === 'object' && event.reason?.message) {
        ErrorLogger.log(
          new Error(event.reason.message),
          { componentStack: 'Promise rejection' } as React.ErrorInfo,
          'Async Error Boundary'
        );
      }
    };

    const handleError = (event: ErrorEvent) => {
      console.error('Global error:', event.error);

      // Log the error
      if (event.error) {
        ErrorLogger.log(
          event.error,
          { componentStack: 'Global error handler' } as React.ErrorInfo,
          'Global Error Handler'
        );
      }
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  return <>{children}</>;
}