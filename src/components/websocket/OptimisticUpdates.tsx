import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  CheckCircle,
  XCircle,
  RotateCcw,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { useOptimisticUpdates } from '@/lib/websocket/hooks';
import { StateAction } from '@/lib/state/types';

interface OptimisticUpdatesProps {
  className?: string;
  showDetails?: boolean;
}

export function OptimisticUpdates({
  className,
  showDetails = false
}: OptimisticUpdatesProps) {
  const {
    pendingUpdates,
    confirmedUpdates,
    rejectedUpdates,
    hasPendingUpdates,
    rollbackUpdate
  } = useOptimisticUpdates();

  const [recentConfirmed, setRecentConfirmed] = useState<string[]>([]);
  const [recentRejected, setRecentRejected] = useState<Array<[string, string]>>([]);

  // Track recent confirmations and rejections
  useEffect(() => {
    if (confirmedUpdates.length > 0) {
      const newConfirmed = confirmedUpdates.filter(id => !recentConfirmed.includes(id));
      if (newConfirmed.length > 0) {
        setRecentConfirmed(prev => [...newConfirmed, ...prev].slice(0, 5));

        // Clear after delay
        setTimeout(() => {
          setRecentConfirmed(prev => prev.filter(id => !newConfirmed.includes(id)));
        }, 3000);
      }
    }
  }, [confirmedUpdates, recentConfirmed]);

  useEffect(() => {
    if (rejectedUpdates.length > 0) {
      const newRejected = rejectedUpdates.filter(([id]) => !recentRejected.some(([rId]) => rId === id));
      if (newRejected.length > 0) {
        setRecentRejected(prev => [...newRejected, ...prev].slice(0, 5));

        // Clear after delay
        setTimeout(() => {
          setRecentRejected(prev => prev.filter(([id]) => !newRejected.some(([nId]) => nId === id)));
        }, 5000);
      }
    }
  }, [rejectedUpdates, recentRejected]);

  if (!showDetails && !hasPendingUpdates && recentConfirmed.length === 0 && recentRejected.length === 0) {
    return null;
  }

  if (!showDetails) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {hasPendingUpdates && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>{pendingUpdates.length}</span>
          </Badge>
        )}

        {recentConfirmed.length > 0 && (
          <Badge variant="default" className="flex items-center gap-1 bg-green-500">
            <CheckCircle className="w-3 h-3" />
            <span>{recentConfirmed.length}</span>
          </Badge>
        )}

        {recentRejected.length > 0 && (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            <span>{recentRejected.length}</span>
          </Badge>
        )}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Pending Updates */}
      {pendingUpdates.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm font-medium">Pending Updates</span>
            <Badge variant="secondary">{pendingUpdates.length}</Badge>
          </div>

          <div className="space-y-1">
            {pendingUpdates.map(([updateId, action]) => (
              <PendingUpdateItem
                key={updateId}
                updateId={updateId}
                action={action}
                onRollback={rollbackUpdate}
              />
            ))}
          </div>
        </div>
      )}

      {/* Recent Confirmations */}
      {recentConfirmed.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium">Recently Confirmed</span>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              {recentConfirmed.length}
            </Badge>
          </div>

          <div className="space-y-1">
            {recentConfirmed.map((updateId) => (
              <div key={updateId} className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded text-sm">
                <CheckCircle className="w-3 h-3 text-green-500" />
                <span className="font-mono text-xs">{updateId.split('_')[2]}</span>
                <span className="text-green-700">Confirmed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Rejections */}
      {recentRejected.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium">Recently Rejected</span>
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
              {recentRejected.length}
            </Badge>
          </div>

          <div className="space-y-1">
            {recentRejected.map(([updateId, reason]) => (
              <div key={updateId} className="p-2 bg-red-50 border border-red-200 rounded">
                <div className="flex items-center gap-2 text-sm">
                  <XCircle className="w-3 h-3 text-red-500" />
                  <span className="font-mono text-xs">{updateId.split('_')[2]}</span>
                  <span className="text-red-700">Rejected</span>
                </div>
                <div className="text-xs text-red-600 mt-1">{reason}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {pendingUpdates.length === 0 && recentConfirmed.length === 0 && recentRejected.length === 0 && (
        <div className="text-center py-4 text-sm text-muted-foreground">
          No optimistic updates
        </div>
      )}
    </div>
  );
}

// Individual pending update item
interface PendingUpdateItemProps {
  updateId: string;
  action: StateAction;
  onRollback: (updateId: string) => void;
}

function PendingUpdateItem({ updateId, action, onRollback }: PendingUpdateItemProps) {
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      setTimeElapsed(Date.now() - startTime);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const getActionDescription = (action: StateAction): string => {
    switch (action.type) {
      case 'CHAT_ADD_MESSAGE': return 'Adding chat message';
      case 'CHAT_UPDATE_MESSAGE': return 'Updating chat message';
      case 'CHAT_REMOVE_MESSAGE': return 'Removing chat message';
      case 'LAB_ADD_DATASET': return 'Adding dataset';
      case 'LAB_UPDATE_DATASET': return 'Updating dataset';
      case 'NOTEBOOK_ADD_REPORT': return 'Adding report';
      case 'NOTEBOOK_UPDATE_REPORT': return 'Updating report';
      case 'APP_SET_MODE': return 'Changing workspace mode';
      default: return `${action.type.toLowerCase().replace('_', ' ')}`;
    }
  };

  const formatTime = (ms: number): string => {
    if (ms < 1000) return `${Math.floor(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="flex items-center justify-between p-2 bg-yellow-50 border border-yellow-200 rounded">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Loader2 className="w-3 h-3 animate-spin text-yellow-600" />
        <div className="flex-1 min-w-0">
          <div className="text-sm truncate">{getActionDescription(action)}</div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{formatTime(timeElapsed)}</span>
            <span className="font-mono">{updateId.split('_')[2]}</span>
          </div>
        </div>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onRollback(updateId)}
        className="h-6 px-2 text-yellow-700 hover:text-yellow-800 hover:bg-yellow-100"
      >
        <RotateCcw className="w-3 h-3" />
      </Button>
    </div>
  );
}

// Optimistic update indicator for specific components
export function OptimisticIndicator({
  updateId,
  className
}: {
  updateId?: string;
  className?: string;
}) {
  const { pendingUpdates, confirmedUpdates, rejectedUpdates } = useOptimisticUpdates();

  if (!updateId) return null;

  const isPending = pendingUpdates.some(([id]) => id === updateId);
  const isConfirmed = confirmedUpdates.includes(updateId);
  const isRejected = rejectedUpdates.some(([id]) => id === updateId);

  if (!isPending && !isConfirmed && !isRejected) return null;

  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      {isPending && (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-yellow-500" />
          <span className="text-xs text-yellow-600">Syncing...</span>
        </>
      )}

      {isConfirmed && (
        <>
          <CheckCircle className="w-3 h-3 text-green-500" />
          <span className="text-xs text-green-600">Synced</span>
        </>
      )}

      {isRejected && (
        <>
          <AlertTriangle className="w-3 h-3 text-red-500" />
          <span className="text-xs text-red-600">Failed</span>
        </>
      )}
    </div>
  );
}

// Hook for component-level optimistic updates
export function useComponentOptimisticUpdate() {
  const { sendOptimisticUpdate, rollbackUpdate } = useOptimisticUpdates();
  const [updateId, setUpdateId] = useState<string | null>(null);

  const performOptimisticUpdate = (action: StateAction) => {
    try {
      const id = sendOptimisticUpdate(action);
      setUpdateId(id);
      return id;
    } catch (error) {
      console.error('Failed to send optimistic update:', error);
      return null;
    }
  };

  const rollback = () => {
    if (updateId) {
      rollbackUpdate(updateId);
      setUpdateId(null);
    }
  };

  return {
    performOptimisticUpdate,
    rollback,
    updateId,
    hasUpdate: updateId !== null
  };
}