import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Users,
  MousePointer2,
  Eye,
  Edit3,
  MessageCircle,
  Clock
} from 'lucide-react';
import { usePresence } from '@/lib/websocket/hooks';
import { UserPresence as UserPresenceType } from '@/lib/websocket/client';

interface UserPresenceProps {
  className?: string;
  showCursors?: boolean;
  maxUsers?: number;
}

export function UserPresence({
  className,
  showCursors = true,
  maxUsers = 5
}: UserPresenceProps) {
  const { users, currentUser, userCount } = usePresence();
  const [visibleUsers, setVisibleUsers] = useState<UserPresenceType[]>([]);
  const [hiddenCount, setHiddenCount] = useState(0);

  useEffect(() => {
    const visible = users.slice(0, maxUsers);
    const hidden = Math.max(0, users.length - maxUsers);

    setVisibleUsers(visible);
    setHiddenCount(hidden);
  }, [users, maxUsers]);

  if (userCount === 0) {
    return null;
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* User Avatars */}
      <div className="flex items-center -space-x-2">
        {visibleUsers.map((user) => (
          <UserAvatar key={user.userId} user={user} />
        ))}

        {hiddenCount > 0 && (
          <div className="flex items-center justify-center w-8 h-8 bg-muted border-2 border-background rounded-full text-xs font-medium">
            +{hiddenCount}
          </div>
        )}
      </div>

      {/* User Count Badge */}
      <Badge variant="secondary" className="flex items-center gap-1">
        <Users className="w-3 h-3" />
        <span>{userCount}</span>
      </Badge>

      {/* Cursors */}
      {showCursors && (
        <UserCursors users={users} />
      )}
    </div>
  );
}

// Individual user avatar with presence info
interface UserAvatarProps {
  user: UserPresenceType;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
}

export function UserAvatar({
  user,
  size = 'md',
  showStatus = true
}: UserAvatarProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  const getActivityIcon = () => {
    if (user.cursor?.component) {
      switch (user.cursor.component) {
        case 'chat': return <MessageCircle className="w-2 h-2" />;
        case 'lab': return <Edit3 className="w-2 h-2" />;
        case 'notebook': return <Eye className="w-2 h-2" />;
        default: return <MousePointer2 className="w-2 h-2" />;
      }
    }
    return null;
  };

  const getLastSeenText = () => {
    const now = new Date();
    const lastSeen = new Date(user.lastSeen);
    const diffMs = now.getTime() - lastSeen.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="relative group">
      <Avatar className={cn(sizeClasses[size], "border-2 border-background")}>
        <AvatarImage src={user.avatar} alt={user.name} />
        <AvatarFallback className="text-xs">
          {user.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      {showStatus && (
        <>
          {/* Online Status */}
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />

          {/* Activity Indicator */}
          {getActivityIcon() && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 border border-background rounded-full flex items-center justify-center text-white">
              {getActivityIcon()}
            </div>
          )}
        </>
      )}

      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        <div className="font-medium">{user.name}</div>
        <div className="text-xs opacity-75">{getLastSeenText()}</div>
        {user.cursor?.component && (
          <div className="text-xs opacity-75">In {user.cursor.component}</div>
        )}
      </div>
    </div>
  );
}

// User cursors overlay
interface UserCursorsProps {
  users: UserPresenceType[];
}

export function UserCursors({ users }: UserCursorsProps) {
  const activeCursors = users.filter(user => user.cursor && user.cursor.x !== undefined && user.cursor.y !== undefined);

  if (activeCursors.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {activeCursors.map((user) => (
        <UserCursor key={user.userId} user={user} />
      ))}
    </div>
  );
}

// Individual user cursor
interface UserCursorProps {
  user: UserPresenceType;
}

export function UserCursor({ user }: UserCursorProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (user.cursor && user.cursor.x !== undefined && user.cursor.y !== undefined) {
      setPosition({ x: user.cursor.x, y: user.cursor.y });
      setVisible(true);

      // Hide cursor after inactivity
      const timer = setTimeout(() => {
        setVisible(false);
      }, 5000);

      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [user.cursor]);

  if (!visible || !user.cursor) {
    return null;
  }

  return (
    <div
      className="absolute transition-all duration-200 ease-out"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-2px, -2px)'
      }}
    >
      {/* Cursor */}
      <div className="relative">
        <MousePointer2
          className="w-5 h-5 text-blue-500 drop-shadow-lg"
          style={{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.3))' }}
        />

        {/* User Label */}
        <div className="absolute top-6 left-2 px-2 py-1 bg-blue-500 text-white text-xs rounded whitespace-nowrap shadow-lg">
          {user.name}
          {user.cursor.component && (
            <span className="ml-1 opacity-75">• {user.cursor.component}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// Presence panel for detailed view
export function PresencePanel({ className }: { className?: string }) {
  const { users, currentUser, userCount } = usePresence();

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Active Users</h3>
        <Badge variant="secondary">{userCount}</Badge>
      </div>

      {currentUser && (
        <div className="p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <UserAvatar user={currentUser} size="sm" showStatus={false} />
            <div>
              <div className="text-sm font-medium">{currentUser.name}</div>
              <div className="text-xs text-muted-foreground">You</div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.userId} className="flex items-center gap-2 p-2 rounded hover:bg-muted/50">
            <UserAvatar user={user} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(user.lastSeen).toLocaleTimeString()}
                {user.cursor?.component && (
                  <>
                    <span>•</span>
                    <span>In {user.cursor.component}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && (
        <div className="text-center py-4 text-sm text-muted-foreground">
          No other users online
        </div>
      )}
    </div>
  );
}