import { AppLayout } from '@/components/layout/AppLayout';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { AuthGuard } from '@/lib/auth/context';

export default function LabPage() {
  return (
    <ErrorBoundary>
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    </ErrorBoundary>
  );
}