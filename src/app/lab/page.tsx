import { AppLayout } from '@/components/layout/AppLayout';
import { ErrorBoundary } from '@/components/ui/error-boundary';

export default function LabPage() {
  return (
    <ErrorBoundary>
      <AppLayout />
    </ErrorBoundary>
  );
}