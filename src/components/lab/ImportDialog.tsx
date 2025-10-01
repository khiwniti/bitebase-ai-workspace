'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  X,
  Eye,
  Settings,
  Download,
  RefreshCw
} from 'lucide-react';
import {
  CSVParser,
  JSONParser,
  DataTransformer,
  FileUtils,
  ImportOptions,
  ImportPreview,
  ColumnMapping
} from '@/lib/data/import-export';
import { DataColumn } from '@/lib/state/types';

interface ImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (preview: ImportPreview, name: string) => void;
}

type ImportStep = 'upload' | 'preview' | 'mapping' | 'transform';

export function ImportDialog({ isOpen, onClose, onImport }: ImportDialogProps) {
  const [currentStep, setCurrentStep] = useState<ImportStep>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importOptions, setImportOptions] = useState<ImportOptions>({
    format: 'csv',
    hasHeaders: true,
    delimiter: ',',
    encoding: 'utf-8'
  });
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [columnMappings, setColumnMappings] = useState<ColumnMapping[]>([]);
  const [datasetName, setDatasetName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = useCallback(async (file: File) => {
    setSelectedFile(file);
    setDatasetName(file.name.replace(/\.[^/.]+$/, ''));
    
    // Auto-detect format
    const extension = FileUtils.getFileExtension(file.name);
    if (['csv', 'json'].includes(extension)) {
      setImportOptions(prev => ({ ...prev, format: extension as any }));
    }

    // Auto-preview for small files
    if (file.size < 1024 * 1024) { // 1MB
      await processFile(file);
    }
  }, []);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    
    try {
      const content = await FileUtils.readFileAsText(file);
      let previewResult: ImportPreview;

      switch (importOptions.format) {
        case 'csv':
          previewResult = CSVParser.parse(content, importOptions);
          break;
        case 'json':
          previewResult = JSONParser.parse(content, importOptions);
          break;
        default:
          throw new Error(`Unsupported format: ${importOptions.format}`);
      }

      setPreview(previewResult);
      
      // Initialize column mappings
      const mappings: ColumnMapping[] = previewResult.columns.map(col => ({
        sourceColumn: col.name,
        targetColumn: col.name,
        dataType: col.type,
        transform: undefined
      }));
      setColumnMappings(mappings);
      
      setCurrentStep('preview');
    } catch (error) {
      console.error('Import error:', error);
      setPreview({
        columns: [],
        rows: [],
        totalRows: 0,
        errors: [{
          row: 0,
          message: error instanceof Error ? error.message : 'Unknown error',
          severity: 'error'
        }]
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = () => {
    if (!preview || !datasetName.trim()) return;

    // Apply transformations
    let transformedPreview = { ...preview };
    
    // Apply column mappings
    const mappedColumns = columnMappings.map(mapping => ({
      ...preview.columns.find(col => col.name === mapping.sourceColumn)!,
      name: mapping.targetColumn,
      type: mapping.dataType
    }));

    transformedPreview.columns = mappedColumns;

    onImport(transformedPreview, datasetName.trim());
    handleClose();
  };

  const handleClose = () => {
    setCurrentStep('upload');
    setSelectedFile(null);
    setPreview(null);
    setColumnMappings([]);
    setDatasetName('');
    setIsProcessing(false);
    onClose();
  };

  const renderUploadStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Import Dataset</h3>
        <p className="text-muted-foreground">
          Upload CSV or JSON files to import Bangkok F&B data
        </p>
      </div>

      <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8">
        <input
          type="file"
          accept=".csv,.json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
          }}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="cursor-pointer flex flex-col items-center space-y-2"
        >
          <FileText className="w-12 h-12 text-muted-foreground" />
          <div className="text-center">
            <p className="font-medium">Click to upload or drag and drop</p>
            <p className="text-sm text-muted-foreground">CSV, JSON files up to 10MB</p>
          </div>
        </label>
      </div>

      {selectedFile && (
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{selectedFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {FileUtils.formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedFile(null)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h4 className="font-medium">Import Options</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Format</label>
            <select
              value={importOptions.format}
              onChange={(e) => setImportOptions(prev => ({ 
                ...prev, 
                format: e.target.value as any 
              }))}
              className="w-full mt-1 p-2 border rounded-md"
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>
          
          {importOptions.format === 'csv' && (
            <>
              <div>
                <label className="text-sm font-medium">Delimiter</label>
                <select
                  value={importOptions.delimiter}
                  onChange={(e) => setImportOptions(prev => ({ 
                    ...prev, 
                    delimiter: e.target.value 
                  }))}
                  className="w-full mt-1 p-2 border rounded-md"
                >
                  <option value=",">Comma (,)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value="\t">Tab</option>
                  <option value="|">Pipe (|)</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="has-headers"
                  checked={importOptions.hasHeaders}
                  onChange={(e) => setImportOptions(prev => ({ 
                    ...prev, 
                    hasHeaders: e.target.checked 
                  }))}
                />
                <label htmlFor="has-headers" className="text-sm font-medium">
                  First row contains headers
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderPreviewStep = () => {
    if (!preview) return null;

    const hasErrors = preview.errors.some(e => e.severity === 'error');
    const hasWarnings = preview.errors.some(e => e.severity === 'warning');

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Data Preview</h3>
            <p className="text-muted-foreground">
              {preview.totalRows.toLocaleString()} rows, {preview.columns.length} columns
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            {hasErrors && (
              <Badge variant="destructive">
                <AlertCircle className="w-3 h-3 mr-1" />
                {preview.errors.filter(e => e.severity === 'error').length} errors
              </Badge>
            )}
            {hasWarnings && (
              <Badge variant="secondary">
                <AlertCircle className="w-3 h-3 mr-1" />
                {preview.errors.filter(e => e.severity === 'warning').length} warnings
              </Badge>
            )}
            {!hasErrors && !hasWarnings && (
              <Badge variant="secondary">
                <CheckCircle className="w-3 h-3 mr-1" />
                No issues
              </Badge>
            )}
          </div>
        </div>

        {/* Errors and Warnings */}
        {preview.errors.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Issues Found</h4>
            <ScrollArea className="h-32 border rounded-md p-3">
              {preview.errors.map((error, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-start space-x-2 py-1",
                    error.severity === 'error' ? "text-red-600" : "text-yellow-600"
                  )}
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <span className="font-medium">Row {error.row}:</span> {error.message}
                  </div>
                </div>
              ))}
            </ScrollArea>
          </div>
        )}

        {/* Data Preview Table */}
        <div className="space-y-2">
          <h4 className="font-medium">Data Sample</h4>
          <div className="border rounded-md overflow-hidden">
            <ScrollArea className="h-64">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {preview.columns.map((column) => (
                      <th key={column.id} className="p-2 text-left font-medium">
                        <div>
                          <div>{column.name}</div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {column.type}
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.slice(0, 10).map((row) => (
                    <tr key={row.id} className="border-t">
                      {preview.columns.map((column) => (
                        <td key={column.id} className="p-2">
                          {String(row.values[column.id] || '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Dataset Name</label>
          <Input
            value={datasetName}
            onChange={(e) => setDatasetName(e.target.value)}
            placeholder="Enter dataset name..."
            className="mt-1"
          />
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Import Data</DialogTitle>
          <DialogDescription>
            Import Bangkok F&B data from CSV or JSON files
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {currentStep === 'upload' && renderUploadStep()}
          {currentStep === 'preview' && renderPreviewStep()}
        </div>

        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2">
              {selectedFile && (
                <Button
                  variant="outline"
                  onClick={() => selectedFile && processFile(selectedFile)}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Eye className="w-4 h-4 mr-2" />
                  )}
                  {isProcessing ? 'Processing...' : 'Preview'}
                </Button>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              
              {currentStep === 'preview' && (
                <Button
                  onClick={handleImport}
                  disabled={!preview || !datasetName.trim() || preview.errors.some(e => e.severity === 'error')}
                >
                  Import Dataset
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}