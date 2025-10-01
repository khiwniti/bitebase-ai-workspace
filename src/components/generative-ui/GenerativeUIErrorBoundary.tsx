'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, MessageSquare } from 'lucide-react';

export interface GenerativeUIError extends Error {
  code?: string;
  context?: any;
  query?: string;
  phase?: 'parsing' | 'generation' | 'rendering' | 'data-fetching';
  recovery?: {
    canRetry: boolean;
    fallbackAvailable: boolean;
    suggestions: string[];
  };
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: GenerativeUIError, errorInfo: ErrorInfo) => void;
  enableRecovery?: boolean;
  showDetails?: boolean;
  className?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: GenerativeUIError | null;
  errorInfo: ErrorInfo | null;
  retryCount: number;
  showDetails: boolean;
}

export class GenerativeUIErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private maxRetries = 3;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
      showDetails: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    // Convert regular errors to GenerativeUIError format
    const generativeError: GenerativeUIError = error as GenerativeUIError;
    if (!generativeError.recovery) {
      generativeError.recovery = {
        canRetry: true,
        fallbackAvailable: false,
        suggestions: ['Try a simpler query', 'Check your input format']
      };
    }

    return {
      hasError: true,
      error: generativeError
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });

    // Enhanced error logging with context
    console.error('GenerativeUI Error:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      phase: (error as GenerativeUIError).phase,
      query: (error as GenerativeUIError).query,
      context: (error as GenerativeUIError).context
    });

    // Call onError prop if provided
    this.props.onError?.(error as GenerativeUIError, errorInfo);
  }

  handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: prevState.retryCount + 1,
        showDetails: false
      }));
    }
  };

  handleToggleDetails = () => {
    this.setState(prevState => ({
      showDetails: !prevState.showDetails
    }));
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
      showDetails: false
    });
  };

  getErrorMessage(): string {
    const { error } = this.state;
    if (!error) return 'An unexpected error occurred';

    switch (error.phase) {
      case 'parsing':
        return 'Failed to understand your query. Please try rephrasing it.';
      case 'generation':
        return 'Failed to generate visualization. The requested chart type may not be supported.';
      case 'rendering':
        return 'Failed to render the visualization. There may be an issue with the data format.';
      case 'data-fetching':
        return 'Failed to fetch data. Please check your query parameters.';
      default:
        return error.message || 'An error occurred while generating the visualization';
    }
  }

  getRecoverySuggestions(): string[] {
    const { error } = this.state;
    if (!error?.recovery?.suggestions) {
      return [
        'Try a simpler query',
        'Check if your data exists',
        'Refresh the page and try again'
      ];
    }
    return error.recovery.suggestions;
  }

  render() {
    if (this.state.hasError) {
      const { fallback, enableRecovery = true, showDetails = false, className = '' } = this.props;
      const { error, retryCount, showDetails: stateShowDetails } = this.state;

      // Use custom fallback if provided
      if (fallback) {
        return fallback;
      }

      const canRetry = enableRecovery &&
                      error?.recovery?.canRetry !== false &&
                      retryCount < this.maxRetries;

      return (
        <div className={`p-6 border border-red-200 rounded-lg bg-red-50 ${className}`}>
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                Visualization Error
              </h3>

              <p className="text-red-700 mb-4">
                {this.getErrorMessage()}
              </p>

              {/* Recovery suggestions */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-red-800 mb-2">
                  Suggestions:
                </h4>
                <ul className="text-sm text-red-700 list-disc list-inside space-y-1">
                  {this.getRecoverySuggestions().map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-2 mb-4">
                {canRetry && (
                  <button
                    onClick={this.handleRetry}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retry ({this.maxRetries - retryCount} left)
                  </button>
                )}

                <button
                  onClick={this.handleReset}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Reset
                </button>

                {(showDetails || error?.stack) && (
                  <button
                    onClick={this.handleToggleDetails}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-600 bg-white border border-red-300 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    {stateShowDetails ? 'Hide' : 'Show'} Details
                  </button>
                )}
              </div>

              {/* Error details */}
              {stateShowDetails && error && (
                <details className="text-xs text-red-600 bg-red-100 p-3 rounded border">
                  <summary className="font-medium cursor-pointer mb-2">
                    Technical Details
                  </summary>
                  <div className="space-y-2">
                    <div>
                      <strong>Error:</strong> {error.message}
                    </div>
                    {error.code && (
                      <div>
                        <strong>Code:</strong> {error.code}
                      </div>
                    )}
                    {error.phase && (
                      <div>
                        <strong>Phase:</strong> {error.phase}
                      </div>
                    )}
                    {error.query && (
                      <div>
                        <strong>Query:</strong> {error.query}
                      </div>
                    )}
                    {error.stack && (
                      <div>
                        <strong>Stack:</strong>
                        <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-xs">
                          {error.stack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Enhanced error creation utility
export function createGenerativeUIError(
  message: string,
  options: {
    code?: string;
    phase?: 'parsing' | 'generation' | 'rendering' | 'data-fetching';
    query?: string;
    context?: any;
    canRetry?: boolean;
    fallbackAvailable?: boolean;
    suggestions?: string[];
  } = {}
): GenerativeUIError {
  const error = new Error(message) as GenerativeUIError;

  error.code = options.code;
  error.phase = options.phase;
  error.query = options.query;
  error.context = options.context;
  error.recovery = {
    canRetry: options.canRetry ?? true,
    fallbackAvailable: options.fallbackAvailable ?? false,
    suggestions: options.suggestions ?? []
  };

  return error;
}

// Hook for error handling in generative UI components
export function useGenerativeUIErrorHandler() {
  const handleError = (
    error: unknown,
    context: {
      query?: string;
      phase?: 'parsing' | 'generation' | 'rendering' | 'data-fetching';
    } = {}
  ): GenerativeUIError => {
    if (error instanceof Error) {
      const generativeError = error as GenerativeUIError;

      // Enhance existing error with context
      if (!generativeError.phase) generativeError.phase = context.phase;
      if (!generativeError.query) generativeError.query = context.query;

      // Add recovery information if missing
      if (!generativeError.recovery) {
        generativeError.recovery = {
          canRetry: true,
          fallbackAvailable: false,
          suggestions: getSuggestionsForPhase(context.phase)
        };
      }

      return generativeError;
    }

    // Convert non-Error objects to GenerativeUIError
    return createGenerativeUIError(
      String(error),
      {
        phase: context.phase,
        query: context.query,
        suggestions: getSuggestionsForPhase(context.phase)
      }
    );
  };

  return { handleError };
}

function getSuggestionsForPhase(phase?: string): string[] {
  switch (phase) {
    case 'parsing':
      return [
        'Use simpler language in your query',
        'Check for typos in restaurant or district names',
        'Try breaking down complex requests into simpler parts'
      ];
    case 'generation':
      return [
        'Try a different chart type',
        'Simplify your data requirements',
        'Check if the requested visualization is supported'
      ];
    case 'rendering':
      return [
        'Refresh the page and try again',
        'Check if your data format is correct',
        'Try reducing the amount of data being visualized'
      ];
    case 'data-fetching':
      return [
        'Check your internet connection',
        'Verify the data source is available',
        'Try a simpler query with less filtering'
      ];
    default:
      return [
        'Try a simpler query',
        'Refresh the page and try again',
        'Contact support if the issue persists'
      ];
  }
}