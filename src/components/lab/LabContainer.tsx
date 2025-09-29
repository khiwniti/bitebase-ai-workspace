'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Database, 
  Upload,
  Download,
  Plus,
  Settings
} from 'lucide-react';
import { ImportDialog } from './ImportDialog';
import { ExportDialog } from './ExportDialog';
import { ImportPreview } from '@/lib/data/import-export';

export function LabContainer() {
  const { datasets, addDataset } = useLabState();
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  const handleImport = (preview: ImportPreview, name: string) => {
    // Create new dataset from import
    const newDataset = {
      id: `dataset_${Date.now()}`,
      name,
      description: `Imported dataset with ${preview.totalRows} rows`,
      source: 'upload' as const,
      rowCount: preview.totalRows,
      columnCount: preview.columns.length,
      lastUpdated: new Date(),
      schema: {
        columns: preview.columns,
        primaryKey: undefined,
        indexes: [],
        relationships: []
      },
      metadata: {
        import_date: new Date().toISOString(),
        import_errors: preview.errors.length
      }
    };

    addDataset(newDataset);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          <h1 className="text-lg font-semibold">BiteBase Lab</h1>
          <Badge variant="secondary" className="text-xs">
            Clay-style Research
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowImportDialog(true)}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowExportDialog(true)}
            disabled={datasets.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-1" />
            New
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-8">
        {datasets.length === 0 ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Database className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Welcome to BiteBase Lab</h2>
            <p className="text-muted-foreground mb-6">
              Your Clay-style research workspace for Bangkok F&B data analysis.
              Import datasets, create workflows, and conduct research.
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => setShowImportDialog(true)}>
                <Upload className="w-4 h-4 mr-2" />
                Import Dataset
              </Button>
              <Button variant="outline">
                Create Workflow
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Datasets ({datasets.length})</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {datasets.map((dataset) => (
                <div key={dataset.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium">{dataset.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {dataset.source}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {dataset.description}
                  </p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{dataset.rowCount.toLocaleString()} rows</span>
                    <span>{dataset.columnCount} columns</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Updated {dataset.lastUpdated.toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Import Dialog */}
      <ImportDialog
        isOpen={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        onImport={handleImport}
      />

      {/* Export Dialog */}
      {datasets.length > 0 && (
        <ExportDialog
          isOpen={showExportDialog}
          onClose={() => setShowExportDialog(false)}
          columns={datasets[0]?.schema.columns || []}
          rows={[]} // Would be populated from actual data
          datasetName={datasets[0]?.name || 'dataset'}
        />
      )}
    </div>
  );
}