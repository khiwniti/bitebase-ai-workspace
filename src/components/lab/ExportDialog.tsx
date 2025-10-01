'use client';

import React, { useState } from 'react';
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
  Download,
  FileText,
  Database,
  Table,
  CheckCircle,
  Settings,
  Filter
} from 'lucide-react';
import {
  DataExporter,
  FileUtils,
  ExportOptions,
  ExportFormat
} from '@/lib/data/import-export';
import { DataColumn, DataRow } from '@/lib/state/types';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  columns: DataColumn[];
  rows: DataRow[];
  datasetName: string;
  selectedRows?: string[];
}

export function ExportDialog({ 
  isOpen, 
  onClose, 
  columns, 
  rows, 
  datasetName,
  selectedRows 
}: ExportDialogProps) {
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'csv',
    includeHeaders: true,
    delimiter: ',',
    selectedColumns: columns.map(c => c.id),
    selectedRows: selectedRows
  });
  const [filename, setFilename] = useState(`${datasetName}_export`);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      let content: string;
      let mimeType: string;
      let fileExtension: string;

      switch (exportOptions.format) {
        case 'csv':
          content = DataExporter.exportToCSV(columns, rows, exportOptions);
          mimeType = 'text/csv';
          fileExtension = 'csv';
          break;
        case 'json':
          content = DataExporter.exportToJSON(columns, rows, exportOptions);
          mimeType = 'application/json';
          fileExtension = 'json';
          break;
        default:
          throw new Error(`Unsupported format: ${exportOptions.format}`);
      }

      const finalFilename = `${filename}.${fileExtension}`;
      FileUtils.downloadFile(content, finalFilename, mimeType);
      
      onClose();
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleColumnToggle = (columnId: string) => {
    setExportOptions(prev => ({
      ...prev,
      selectedColumns: prev.selectedColumns?.includes(columnId)
        ? prev.selectedColumns.filter(id => id !== columnId)
        : [...(prev.selectedColumns || []), columnId]
    }));
  };

  const selectedColumnCount = exportOptions.selectedColumns?.length || 0;
  const selectedRowCount = exportOptions.selectedRows?.length || rows.length;
  const estimatedSize = estimateFileSize();

  function estimateFileSize(): string {
    const avgCellSize = 10; // Average characters per cell
    const headerSize = selectedColumnCount * 15; // Average header length
    const dataSize = selectedRowCount * selectedColumnCount * avgCellSize;
    const totalBytes = headerSize + dataSize;
    
    return FileUtils.formatFileSize(totalBytes);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Export Data</DialogTitle>
          <DialogDescription>
            Export {datasetName} data in your preferred format
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Export Summary */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{selectedRowCount.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Rows</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{selectedColumnCount}</div>
                <div className="text-sm text-muted-foreground">Columns</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{estimatedSize}</div>
                <div className="text-sm text-muted-foreground">Est. Size</div>
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Export Options
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Format</label>
                <select
                  value={exportOptions.format}
                  onChange={(e) => setExportOptions(prev => ({ 
                    ...prev, 
                    format: e.target.value as ExportFormat 
                  }))}
                  className="w-full mt-1 p-2 border rounded-md"
                >
                  <option value="csv">CSV (Comma Separated)</option>
                  <option value="json">JSON (JavaScript Object)</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Filename</label>
                <Input
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="mt-1"
                  placeholder="Enter filename..."
                />
              </div>
            </div>

            {exportOptions.format === 'csv' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Delimiter</label>
                  <select
                    value={exportOptions.delimiter}
                    onChange={(e) => setExportOptions(prev => ({ 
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
                
                <div className="flex items-center space-x-2 mt-6">
                  <input
                    type="checkbox"
                    id="include-headers"
                    checked={exportOptions.includeHeaders}
                    onChange={(e) => setExportOptions(prev => ({ 
                      ...prev, 
                      includeHeaders: e.target.checked 
                    }))}
                  />
                  <label htmlFor="include-headers" className="text-sm font-medium">
                    Include headers
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Column Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <Table className="w-4 h-4" />
                Columns ({selectedColumnCount}/{columns.length})
              </h3>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setExportOptions(prev => ({
                    ...prev,
                    selectedColumns: columns.map(c => c.id)
                  }))}
                >
                  Select All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setExportOptions(prev => ({
                    ...prev,
                    selectedColumns: []
                  }))}
                >
                  Select None
                </Button>
              </div>
            </div>
            
            <ScrollArea className="h-48 border rounded-md p-3">
              <div className="space-y-2">
                {columns.map((column) => {
                  const isSelected = exportOptions.selectedColumns?.includes(column.id);
                  
                  return (
                    <div
                      key={column.id}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors",
                        isSelected ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/50"
                      )}
                      onClick={() => handleColumnToggle(column.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleColumnToggle(column.id)}
                          className="rounded"
                        />
                        <div>
                          <div className="font-medium">{column.name}</div>
                          <div className="text-sm text-muted-foreground capitalize">
                            {column.type}
                            {!column.nullable && <span className="text-red-500 ml-1">*</span>}
                          </div>
                        </div>
                      </div>
                      
                      {isSelected && (
                        <CheckCircle className="w-4 h-4 text-primary" />
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Row Selection Info */}
          {selectedRows && selectedRows.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  Exporting {selectedRows.length.toLocaleString()} selected rows
                </span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting || selectedColumnCount === 0}
          >
            {isExporting ? (
              <>
                <Download className="w-4 h-4 mr-2 animate-pulse" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export {exportOptions.format.toUpperCase()}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}