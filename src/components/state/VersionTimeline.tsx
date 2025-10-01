/**
 * Version Timeline Visualization
 * Visual timeline of state version history
 */

'use client';

import React from 'react';
import { StateVersion } from '@/lib/state/versioning';
import { Badge } from '@/components/ui/badge';
import { GitCommit, GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface VersionTimelineProps {
  versions: StateVersion[];
  onVersionClick: (versionId: string) => void;
  selectedVersions: string[];
}

export function VersionTimeline({
  versions,
  onVersionClick,
  selectedVersions
}: VersionTimelineProps) {
  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

      <div className="space-y-6">
        {versions.map((version, index) => (
          <TimelineEntry
            key={version.id}
            version={version}
            isFirst={index === 0}
            isLast={index === versions.length - 1}
            isSelected={selectedVersions.includes(version.id)}
            onClick={() => onVersionClick(version.id)}
          />
        ))}
      </div>
    </div>
  );
}

function TimelineEntry({
  version,
  isFirst,
  isLast,
  isSelected,
  onClick
}: {
  version: StateVersion;
  isFirst: boolean;
  isLast: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const hasBranch = version.parentVersionId !== undefined;

  return (
    <div className="relative pl-12">
      {/* Timeline node */}
      <div
        className={cn(
          "absolute left-4 top-2 w-5 h-5 rounded-full border-4 transition-all cursor-pointer",
          isSelected
            ? "bg-primary border-primary"
            : "bg-background border-border hover:border-primary"
        )}
        onClick={onClick}
      >
        {hasBranch && (
          <GitBranch className="absolute -right-1 -bottom-1 w-3 h-3 text-primary" />
        )}
      </div>

      {/* Content */}
      <div
        className={cn(
          "border rounded-lg p-4 cursor-pointer transition-all",
          isSelected ? "border-primary bg-primary/5" : "hover:border-primary/50"
        )}
        onClick={onClick}
      >
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{version.action.type}</span>
              {isFirst && <Badge variant="secondary">Latest</Badge>}
              {version.tags.map(tag => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            {version.description && (
              <p className="text-sm text-muted-foreground">{version.description}</p>
            )}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{new Date(version.timestamp).toLocaleString()}</span>
              <span>•</span>
              <span>{version.userId}</span>
              <span>•</span>
              <span className="font-mono">{version.version}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
