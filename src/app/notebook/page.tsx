import { AppLayout } from '@/components/layout/AppLayout';
import { ErrorBoundary } from '@/components/ui/error-boundary';

export default function NotebookPage() {
  return (
    <ErrorBoundary>
      <AppLayout />
    </ErrorBoundary>
  );
}