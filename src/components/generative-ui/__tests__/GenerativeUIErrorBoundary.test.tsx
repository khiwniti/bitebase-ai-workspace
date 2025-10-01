import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ErrorInfo } from 'react';
import {
  GenerativeUIErrorBoundary,
  createGenerativeUIError,
  useGenerativeUIErrorHandler,
  GenerativeUIError
} from '../GenerativeUIErrorBoundary';

// Mock child component that can throw errors
const ErrorThrowingComponent: React.FC<{ shouldThrow?: boolean; errorType?: string }> = ({
  shouldThrow = false,
  errorType = 'generic'
}) => {
  if (shouldThrow) {
    switch (errorType) {
      case 'parsing':
        throw createGenerativeUIError('Failed to parse query', {
          phase: 'parsing',
          query: 'test query',
          suggestions: ['Use simpler language', 'Check for typos']
        });
      case 'generation':
        throw createGenerativeUIError('Chart generation failed', {
          phase: 'generation',
          query: 'show revenue trends',
          canRetry: true
        });
      case 'rendering':
        throw createGenerativeUIError('Rendering failed', {
          phase: 'rendering',
          canRetry: false,
          suggestions: ['Refresh the page', 'Try a different chart type']
        });
      default:
        throw new Error('Generic error');
    }
  }
  return <div data-testid="child-component">Child Component</div>;
};

describe('GenerativeUIErrorBoundary', () => {
  let consoleSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  describe('Error-free rendering', () => {
    it('should render children when no error occurs', () => {
      render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={false} />
        </GenerativeUIErrorBoundary>
      );

      expect(screen.getByTestId('child-component')).toBeInTheDocument();
      expect(screen.queryByText('Visualization Error')).not.toBeInTheDocument();
    });
  });

  describe('Error handling by phase', () => {
    it('should display parsing error with appropriate message', () => {
      render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={true} errorType="parsing" />
        </GenerativeUIErrorBoundary>
      );

      expect(screen.getByText('Visualization Error')).toBeInTheDocument();
      expect(screen.getByText('Failed to understand your query. Please try rephrasing it.')).toBeInTheDocument();
      expect(screen.getByText('Use simpler language')).toBeInTheDocument();
      expect(screen.getByText('Check for typos')).toBeInTheDocument();
    });

    it('should display generation error with retry option', () => {
      render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={true} errorType="generation" />
        </GenerativeUIErrorBoundary>
      );

      expect(screen.getByText('Visualization Error')).toBeInTheDocument();
      expect(screen.getByText('Failed to generate visualization. The requested chart type may not be supported.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('should display rendering error without retry when canRetry is false', () => {
      render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={true} errorType="rendering" />
        </GenerativeUIErrorBoundary>
      );

      expect(screen.getByText('Visualization Error')).toBeInTheDocument();
      expect(screen.getByText('Failed to render the visualization. There may be an issue with the data format.')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
      expect(screen.getByText('Refresh the page')).toBeInTheDocument();
    });
  });

  describe('Recovery mechanisms', () => {
    it('should handle retry functionality', async () => {
      const { rerender } = render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={true} errorType="generation" />
        </GenerativeUIErrorBoundary>
      );

      // Error should be displayed
      expect(screen.getByText('Visualization Error')).toBeInTheDocument();

      const retryButton = screen.getByRole('button', { name: /retry/i });
      expect(retryButton).toBeInTheDocument();

      // Click retry
      fireEvent.click(retryButton);

      // Re-render with non-throwing component to simulate successful retry
      rerender(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={false} />
        </GenerativeUIErrorBoundary>
      );

      await waitFor(() => {
        expect(screen.getByTestId('child-component')).toBeInTheDocument();
        expect(screen.queryByText('Visualization Error')).not.toBeInTheDocument();
      });
    });

    it('should handle reset functionality', () => {
      render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={true} errorType="generation" />
        </GenerativeUIErrorBoundary>
      );

      // Error should be displayed
      expect(screen.getByText('Visualization Error')).toBeInTheDocument();

      const resetButton = screen.getByRole('button', { name: /reset/i });
      fireEvent.click(resetButton);

      // Error boundary should be reset (though component still throws, so error reappears)
      expect(screen.getByText('Visualization Error')).toBeInTheDocument();
    });

    it('should limit retry attempts to maximum', () => {
      render(
        <GenerativeUIErrorBoundary>
          <ErrorThrowingComponent shouldThrow={true} errorType="generation" />
        </GenerativeUIErrorBoundary>
      );

      const retryButton = screen.getByRole('button', { name: /retry/i });

      // Should show "3 left" initially
      expect(retryButton).toHaveTextContent('Retry (3 left)');

      // Click retry multiple times
      fireEvent.click(retryButton);
      expect(retryButton).toHaveTextContent('Retry (2 left)');

      fireEvent.click(retryButton);
      expect(retryButton).toHaveTextContent('Retry (1 left)');

      fireEvent.click(retryButton);

      // After 3 retries, button should be disabled/hidden
      expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
    });
  });

  describe('Details toggle', () => {
    it('should show/hide technical details when showDetails is enabled', () => {
      render(
        <GenerativeUIErrorBoundary showDetails={true}>
          <ErrorThrowingComponent shouldThrow={true} errorType="parsing" />
        </GenerativeUIErrorBoundary>
      );

      const detailsButton = screen.getByRole('button', { name: /show details/i });
      expect(detailsButton).toBeInTheDocument();

      // Click to show details
      fireEvent.click(detailsButton);

      expect(screen.getByText('Technical Details')).toBeInTheDocument();
      expect(screen.getByText('Error:')).toBeInTheDocument();
      expect(screen.getByText('Phase:')).toBeInTheDocument();
      expect(screen.getByText('Query:')).toBeInTheDocument();

      // Click to hide details
      fireEvent.click(screen.getByRole('button', { name: /hide details/i }));

      expect(screen.queryByText('Technical Details')).not.toBeInTheDocument();
    });
  });

  describe('Custom fallback', () => {
    it('should render custom fallback when provided', () => {
      const customFallback = <div data-testid="custom-fallback">Custom Error UI</div>;

      render(
        <GenerativeUIErrorBoundary fallback={customFallback}>
          <ErrorThrowingComponent shouldThrow={true} />
        </GenerativeUIErrorBoundary>
      );

      expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
      expect(screen.queryByText('Visualization Error')).not.toBeInTheDocument();
    });
  });

  describe('Error callback', () => {
    it('should call onError callback when error occurs', () => {
      const onError = jest.fn();

      render(
        <GenerativeUIErrorBoundary onError={onError}>
          <ErrorThrowingComponent shouldThrow={true} errorType="generation" />
        </GenerativeUIErrorBoundary>
      );

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Chart generation failed',
          phase: 'generation',
          query: 'show revenue trends'
        }),
        expect.objectContaining({
          componentStack: expect.any(String)
        })
      );
    });
  });

  describe('Recovery disabled', () => {
    it('should not show retry button when enableRecovery is false', () => {
      render(
        <GenerativeUIErrorBoundary enableRecovery={false}>
          <ErrorThrowingComponent shouldThrow={true} errorType="generation" />
        </GenerativeUIErrorBoundary>
      );

      expect(screen.getByText('Visualization Error')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument();
    });
  });
});

describe('createGenerativeUIError', () => {
  it('should create error with default recovery options', () => {
    const error = createGenerativeUIError('Test error');

    expect(error.message).toBe('Test error');
    expect(error.recovery).toEqual({
      canRetry: true,
      fallbackAvailable: false,
      suggestions: []
    });
  });

  it('should create error with custom options', () => {
    const error = createGenerativeUIError('Test error', {
      code: 'TEST_ERR',
      phase: 'parsing',
      query: 'test query',
      canRetry: false,
      suggestions: ['Try again', 'Check input']
    });

    expect(error.message).toBe('Test error');
    expect(error.code).toBe('TEST_ERR');
    expect(error.phase).toBe('parsing');
    expect(error.query).toBe('test query');
    expect(error.recovery).toEqual({
      canRetry: false,
      fallbackAvailable: false,
      suggestions: ['Try again', 'Check input']
    });
  });
});

describe('useGenerativeUIErrorHandler', () => {
  it('should handle Error objects correctly', () => {
    const TestComponent = () => {
      const { handleError } = useGenerativeUIErrorHandler();

      const testError = () => {
        const error = new Error('Test error');
        const result = handleError(error, { phase: 'generation', query: 'test' });
        return result;
      };

      const error = testError();

      return (
        <div>
          <div data-testid="error-message">{error.message}</div>
          <div data-testid="error-phase">{error.phase}</div>
          <div data-testid="error-query">{error.query}</div>
        </div>
      );
    };

    render(<TestComponent />);

    expect(screen.getByTestId('error-message')).toHaveTextContent('Test error');
    expect(screen.getByTestId('error-phase')).toHaveTextContent('generation');
    expect(screen.getByTestId('error-query')).toHaveTextContent('test');
  });

  it('should handle non-Error objects', () => {
    const TestComponent = () => {
      const { handleError } = useGenerativeUIErrorHandler();

      const testError = () => {
        const result = handleError('String error', { phase: 'parsing' });
        return result;
      };

      const error = testError();

      return (
        <div>
          <div data-testid="error-message">{error.message}</div>
          <div data-testid="error-phase">{error.phase}</div>
        </div>
      );
    };

    render(<TestComponent />);

    expect(screen.getByTestId('error-message')).toHaveTextContent('String error');
    expect(screen.getByTestId('error-phase')).toHaveTextContent('parsing');
  });
});