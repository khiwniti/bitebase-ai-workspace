'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Database,
  Upload,
  Download,
  Plus,
  Settings,
  Table,
  BarChart3,
  Brain,
  Workflow
} from 'lucide-react';
import { ImportDialog } from './ImportDialog';
import { ExportDialog } from './ExportDialog';
import { DataTableView } from './DataTableView';
import { DataVisualizationPanel } from '../visualizations/DataVisualizationPanel';
import { DataExplorationInterface } from './DataExplorationInterface';
import { DatasetManagement } from './DatasetManagement';
import { WorkflowAutomation } from './WorkflowAutomation';
import { ImportPreview } from '@/lib/data/import-export';

export function LabContainer() {
  // Temporary simple state management
  const [datasets, setDatasets] = useState<any[]>([]);
  const [activeDataset, setActiveDataset] = useState<string | null>(null);
  
  const addDataset = (dataset: any) => {
    const newDataset = { id: Date.now().toString(), ...dataset };
    setDatasets(prev => [...prev, newDataset]);
  };

  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('data');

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

    // Set as active dataset if it's the first one
    if (datasets.length === 0) {
      setActiveDataset(newDataset.id);
    }
  };

  const handleDatasetSelect = (datasetId: string) => {
    setActiveDataset(datasetId);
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
      <div className="flex-1 overflow-hidden">
        {datasets.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md">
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
                  <Workflow className="w-4 h-4 mr-2" />
                  Create Workflow
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
            <div className="px-6 pt-4 border-b">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="data" className="flex items-center gap-2">
                  <Table className="w-4 h-4" />
                  Data
                </TabsTrigger>
                <TabsTrigger value="manage" className="flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Manage
                </TabsTrigger>
                <TabsTrigger value="visualize" className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Visualize
                </TabsTrigger>
                <TabsTrigger value="ai" className="flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  AI Explore
                </TabsTrigger>
                <TabsTrigger value="workflows" className="flex items-center gap-2">
                  <Workflow className="w-4 h-4" />
                  Workflows
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-hidden">
              <TabsContent value="data" className="h-full m-0">
                <DataTableView />
              </TabsContent>

              <TabsContent value="manage" className="h-full m-0">
                <DatasetManagement />
              </TabsContent>

              <TabsContent value="visualize" className="h-full m-0">
                <DataVisualizationPanel />
              </TabsContent>

              <TabsContent value="ai" className="h-full m-0">
                <DataExplorationInterface />
              </TabsContent>

              <TabsContent value="workflows" className="h-full m-0">
                <WorkflowAutomation />
              </TabsContent>
            </div>
          </Tabs>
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