import React from 'react';
import { cn } from '@/lib/utils';

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ScrollArea({ className, children, ...props }: ScrollAreaProps) {
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <div className="h-full w-full overflow-y-auto overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}

export interface ScrollBarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function ScrollBar({ className, ...props }: ScrollBarProps) {
  return (
    <div
      className={cn(
        "flex touch-none select-none transition-colors",
        className
      )}
      {...props}
    />
  );
}