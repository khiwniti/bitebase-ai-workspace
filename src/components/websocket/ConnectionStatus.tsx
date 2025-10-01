import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Wifi,
  WifiOff,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Users,
  Clock
} from 'lucide-react';
import { useConnectionStatus, usePresence } from '@/lib/websocket/hooks';

interface ConnectionStatusProps {
  className?: string;
  showDetails?: boolean;
  showUsers?: boolean;
}

export function ConnectionStatus({
  className,
  showDetails = false,
  showUsers = false
}: ConnectionStatusProps) {
  const {
    connectionStatus,
    error,
    stats,
    reconnectAttempts,
    getStatusColor,
    getStatusText,
    isConnected,
    isReconnecting
  } = useConnectionStatus();

  const { users, userCount } = usePresence();

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <Wifi className="w-4 h-4" />;
      case 'connecting':
      case 'reconnecting':
        return <Loader2 className="w-4 h-4 animate-spin" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4" />;
      case 'disconnected':
      default:
        return <WifiOff className="w-4 h-4" />;
    }
  };

  const getStatusVariant = () => {
    switch (connectionStatus) {
      case 'connected': return 'default';
      case 'connecting': return 'secondary';
      case 'reconnecting': return 'outline';
      case 'error': return 'destructive';
      case 'disconnected': return 'secondary';
      default: return 'secondary';
    }
  };

  if (!showDetails) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Badge variant={getStatusVariant()} className="flex items-center gap-1">
          {getStatusIcon()}
          <span className="text-xs">{getStatusText()}</span>
        </Badge>

        {showUsers && isConnected && (
          <Badge variant="outline" className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            <span className="text-xs">{userCount}</span>
          </Badge>
        )}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Main Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-2 h-2 rounded-full",
            getStatusColor() === 'green' && "bg-green-500",
            getStatusColor() === 'yellow' && "bg-yellow-500",
            getStatusColor() === 'orange' && "bg-orange-500",
            getStatusColor() === 'red' && "bg-red-500",
            getStatusColor() === 'gray' && "bg-gray-400"
          )} />
          <span className="text-sm font-medium">{getStatusText()}</span>
        </div>

        {isReconnecting && (
          <Button variant="ghost" size="sm" className="h-6 px-2">
            <RefreshCw className="w-3 h-3" />
          </Button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Connection Details */}
      {stats && (
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Session: {stats.sessionId.split('_')[1]}</span>
          </div>

          {reconnectAttempts > 0 && (
            <div className="flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />
              <span>Attempts: {reconnectAttempts}</span>
            </div>
          )}

          {stats.optimisticUpdateCount > 0 && (
            <div className="flex items-center gap-1">
              <Loader2 className="w-3 h-3" />
              <span>Pending: {stats.optimisticUpdateCount}</span>
            </div>
          )}

          {isConnected && (
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>Users: {stats.presenceUserCount}</span>
            </div>
          )}
        </div>
      )}

      {/* Active Users */}
      {showUsers && isConnected && users.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Active Users</div>
          <div className="space-y-1">
            {users.slice(0, 5).map((user) => (
              <div key={user.userId} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span>{user.name}</span>
                {user.cursor && (
                  <Badge variant="outline" className="text-xs px-1 py-0">
                    {user.cursor.component || 'Active'}
                  </Badge>
                )}
              </div>
            ))}
            {users.length > 5 && (
              <div className="text-xs text-muted-foreground">
                +{users.length - 5} more
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Compact connection indicator for headers/toolbars
export function ConnectionIndicator({ className }: { className?: string }) {
  const { connectionStatus, isConnected } = useConnectionStatus();
  const { userCount } = usePresence();

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className={cn(
        "w-2 h-2 rounded-full transition-colors",
        isConnected ? "bg-green-500" : "bg-gray-400"
      )} />

      {isConnected && userCount > 0 && (
        <span className="text-xs text-muted-foreground">
          {userCount}
        </span>
      )}
    </div>
  );
}

// Connection status for mobile/compact views
export function MobileConnectionStatus({ className }: { className?: string }) {
  const { connectionStatus, getStatusText } = useConnectionStatus();
  const { userCount } = usePresence();

  return (
    <div className={cn("flex items-center gap-2 text-xs", className)}>
      <Badge variant="outline" className="flex items-center gap-1 px-2 py-1">
        <div className={cn(
          "w-1.5 h-1.5 rounded-full",
          connectionStatus === 'connected' ? "bg-green-500" : "bg-gray-400"
        )} />
        <span>{getStatusText()}</span>
      </Badge>

      {connectionStatus === 'connected' && userCount > 0 && (
        <Badge variant="secondary" className="flex items-center gap-1 px-2 py-1">
          <Users className="w-3 h-3" />
          <span>{userCount}</span>
        </Badge>
      )}
    </div>
  );
}