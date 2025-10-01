/**
 * Version Comparison Component
 * Side-by-side diff view for state versions
 */

'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VersionComparison as VersionComparisonType, VersionDifference } from '@/lib/state/versioning';
import { Plus, Minus, Edit, ArrowRight } from 'lucide-react';

export interface VersionComparisonProps {
  comparison: VersionComparisonType;
}

export function VersionComparison({ comparison }: VersionComparisonProps) {
  const { versionA, versionB, differences, similarity } = comparison;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Version Comparison</h2>
        <Badge variant={similarity > 0.8 ? 'default' : 'secondary'}>
          {Math.round(similarity * 100)}% Similar
        </Badge>
      </div>

      {/* Version Info */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Version A</CardTitle>
          </CardHeader>
          <CardContent>
            <VersionInfo version={versionA} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Version B</CardTitle>
          </CardHeader>
          <CardContent>
            <VersionInfo version={versionB} />
          </CardContent>
        </Card>
      </div>

      {/* Differences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            Differences
            <Badge variant="outline">{differences.length} changes</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {differences.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No differences found
            </p>
          ) : (
            <div className="space-y-2">
              {differences.map((diff, index) => (
                <DifferenceRow key={index} difference={diff} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function VersionInfo({ version }: { version: any }) {
  return (
    <div className="space-y-2 text-sm">
      <div>
        <span className="text-muted-foreground">ID:</span>
        <span className="ml-2 font-mono">{version.id.substring(0, 12)}</span>
      </div>
      <div>
        <span className="text-muted-foreground">Action:</span>
        <span className="ml-2">{version.action.type}</span>
      </div>
      <div>
        <span className="text-muted-foreground">Time:</span>
        <span className="ml-2">{new Date(version.timestamp).toLocaleString()}</span>
      </div>
      <div>
        <span className="text-muted-foreground">User:</span>
        <span className="ml-2">{version.userId}</span>
      </div>
    </div>
  );
}

function DifferenceRow({ difference }: { difference: VersionDifference }) {
  const getIcon = () => {
    switch (difference.type) {
      case 'added':
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'removed':
        return <Minus className="w-4 h-4 text-red-600" />;
      case 'modified':
        return <Edit className="w-4 h-4 text-blue-600" />;
    }
  };

  const getColor = () => {
    switch (difference.type) {
      case 'added':
        return 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800';
      case 'removed':
        return 'bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800';
      case 'modified':
        return 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800';
    }
  };

  return (
    <div className={`border rounded-lg p-3 ${getColor()}`}>
      <div className="flex items-start gap-2">
        {getIcon()}
        <div className="flex-1">
          <div className="font-mono text-xs text-muted-foreground mb-1">
            {difference.path}
          </div>
          {difference.type === 'modified' && (
            <div className="flex items-center gap-2 text-sm">
              <code className="bg-background px-2 py-1 rounded">
                {JSON.stringify(difference.oldValue)}
              </code>
              <ArrowRight className="w-4 h-4" />
              <code className="bg-background px-2 py-1 rounded">
                {JSON.stringify(difference.newValue)}
              </code>
            </div>
          )}
          {difference.type === 'added' && (
            <code className="text-sm bg-background px-2 py-1 rounded">
              {JSON.stringify(difference.newValue)}
            </code>
          )}
          {difference.type === 'removed' && (
            <code className="text-sm bg-background px-2 py-1 rounded line-through">
              {JSON.stringify(difference.oldValue)}
            </code>
          )}
        </div>
      </div>
    </div>
  );
}
