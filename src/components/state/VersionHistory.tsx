/**
 * Version History Component
 * Displays state version history with timeline and actions
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  History, 
  GitBranch, 
  RefreshCw, 
  Tag, 
  Clock,
  User,
  Search,
  Filter
} from 'lucide-react';
import { StateVersion, VersionBranch } from '@/lib/state/versioning';
import { VersionTimeline } from './VersionTimeline';
import { VersionComparison } from './VersionComparison';

export interface VersionHistoryProps {
  versions: StateVersion[];
  branches: VersionBranch[];
  currentBranchId: string;
  onRestore: (versionId: string) => void;
  onCreateBranch: (versionId: string, name: string) => void;
  onSwitchBranch: (branchId: string) => void;
  onCompare: (versionIdA: string, versionIdB: string) => void;
  onTagVersion: (versionId: string, tag: string) => void;
}

export function VersionHistory({
  versions,
  branches,
  currentBranchId,
  onRestore,
  onCreateBranch,
  onSwitchBranch,
  onCompare,
  onTagVersion
}: VersionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list');
  const [filterTag, setFilterTag] = useState<string>('');

  // Filter versions
  const filteredVersions = versions.filter(version => {
    const matchesSearch = !searchQuery ||
      version.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      version.action.type.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTag = !filterTag || version.tags.includes(filterTag);
    const matchesBranch = version.branchId === currentBranchId;

    return matchesSearch && matchesTag && matchesBranch;
  });

  const allTags = Array.from(new Set(versions.flatMap(v => v.tags)));
  const currentBranch = branches.find(b => b.id === currentBranchId);

  const handleVersionSelect = (versionId: string) => {
    if (selectedVersions.includes(versionId)) {
      setSelectedVersions(selectedVersions.filter(id => id !== versionId));
    } else {
      setSelectedVersions([...selectedVersions, versionId].slice(-2)); // Max 2 selections
    }
  };

  const handleCompare = () => {
    if (selectedVersions.length === 2) {
      onCompare(selectedVersions[0], selectedVersions[1]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5" />
          <h2 className="text-xl font-semibold">Version History</h2>
          <Badge variant="outline">{filteredVersions.length} versions</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            List
          </Button>
          <Button
            variant={viewMode === 'timeline' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('timeline')}
          >
            Timeline
          </Button>
        </div>
      </div>

      {/* Branch Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            <span className="text-sm font-medium">Current Branch:</span>
            <select
              value={currentBranchId}
              onChange={(e) => onSwitchBranch(e.target.value)}
              className="text-sm border rounded px-2 py-1"
            >
              {branches.map(branch => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <Badge variant="secondary" className="text-xs">
              {currentBranch?.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search versions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {allTags.length > 0 && (
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="text-sm border rounded px-3 py-2"
          >
            <option value="">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        )}
      </div>

      {/* Comparison Actions */}
      {selectedVersions.length === 2 && (
        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">2 versions selected for comparison</span>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleCompare}>
                  Compare Versions
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedVersions([])}
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Version List or Timeline */}
      {viewMode === 'list' ? (
        <div className="space-y-2">
          {filteredVersions.map((version, index) => (
            <VersionCard
              key={version.id}
              version={version}
              isSelected={selectedVersions.includes(version.id)}
              isLatest={index === 0}
              onSelect={() => handleVersionSelect(version.id)}
              onRestore={() => onRestore(version.id)}
              onCreateBranch={(name) => onCreateBranch(version.id, name)}
              onTag={(tag) => onTagVersion(version.id, tag)}
            />
          ))}
        </div>
      ) : (
        <VersionTimeline
          versions={filteredVersions}
          onVersionClick={handleVersionSelect}
          selectedVersions={selectedVersions}
        />
      )}
    </div>
  );
}

function VersionCard({
  version,
  isSelected,
  isLatest,
  onSelect,
  onRestore,
  onCreateBranch,
  onTag
}: {
  version: StateVersion;
  isSelected: boolean;
  isLatest: boolean;
  onSelect: () => void;
  onRestore: () => void;
  onCreateBranch: (name: string) => void;
  onTag: (tag: string) => void;
}) {
  const [showBranchInput, setShowBranchInput] = useState(false);
  const [branchName, setBranchName] = useState('');

  const handleCreateBranch = () => {
    if (branchName.trim()) {
      onCreateBranch(branchName.trim());
      setBranchName('');
      setShowBranchInput(false);
    }
  };

  return (
    <Card className={isSelected ? 'border-primary' : ''}>
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onSelect}
            className="mt-1"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-sm text-muted-foreground">
                {version.id.substring(0, 12)}
              </span>
              {isLatest && <Badge>Latest</Badge>}
              {version.tags.map(tag => (
                <Badge key={tag} variant="outline">{tag}</Badge>
              ))}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">{version.action.type}</p>
              {version.description && (
                <p className="text-sm text-muted-foreground">{version.description}</p>
              )}
            </div>

            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(version.timestamp).toLocaleString()}
              </span>
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {version.userId}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {!isLatest && (
              <Button size="sm" variant="outline" onClick={onRestore}>
                <RefreshCw className="w-3 h-3 mr-1" />
                Restore
              </Button>
            )}
            {showBranchInput ? (
              <div className="flex gap-1">
                <Input
                  placeholder="Branch name"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCreateBranch()}
                  className="h-8 text-xs"
                />
                <Button size="sm" onClick={handleCreateBranch}>
                  Create
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setShowBranchInput(true)}>
                <GitBranch className="w-3 h-3 mr-1" />
                Branch
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
