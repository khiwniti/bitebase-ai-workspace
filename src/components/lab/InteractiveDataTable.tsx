'use client';

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search,
  Filter,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  Edit,
  Check,
  X,
  ChevronDown,
  Settings,
  Download,
  Upload,
  Plus,
  Trash2,
  Copy
} from 'lucide-react';
import { DataColumn, DataRow, Filter as FilterType } from '@/lib/state/types';

interface InteractiveDataTableProps {
  className?: string;
}

interface EditingCell {
  rowId: string;
  columnId: string;
  value: any;
}

interface ColumnGroup {
  id: string;
  name: string;
  columns: string[];
}

export function InteractiveDataTable({ className }: InteractiveDataTableProps) {
  const {
    datasets,
    activeDataset,
    selectedRows,
    selectRows,
    filters,
    addFilter,
    removeFilter,
    sortConfig,
    setSort
  } = useLabState();

  // Table state
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [columnGroups, setColumnGroups] = useState<ColumnGroup[]>([]);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  
  // Virtual scrolling state
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);
  const rowHeight = 40;
  const headerHeight = 60;
  const visibleRowCount = Math.ceil(containerHeight / rowHeight) + 5; // Buffer rows

  // Refs
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  // Sample data (in real app, this would come from the API)
  const sampleColumns: DataColumn[] = useMemo(() => [
    { id: 'id', name: 'ID', type: 'string', nullable: false, unique: true },
    { id: 'name', name: 'Restaurant Name', type: 'string', nullable: false, unique: false },
    { id: 'cuisine', name: 'Cuisine Type', type: 'string', nullable: false, unique: false },
    { id: 'district', name: 'District', type: 'string', nullable: false, unique: false },
    { id: 'rating', name: 'Rating', type: 'number', nullable: true, unique: false, format: '0.0' },
    { id: 'price_range', name: 'Price Range', type: 'string', nullable: false, unique: false },
    { id: 'delivery_fee', name: 'Delivery Fee', type: 'currency', nullable: true, unique: false, format: 'THB' },
    { id: 'opening_hours', name: 'Opening Hours', type: 'string', nullable: false, unique: false },
    { id: 'contact', name: 'Contact', type: 'string', nullable: true, unique: false },
    { id: 'capacity', name: 'Capacity', type: 'number', nullable: true, unique: false }
  ], []);

  const sampleRows: DataRow[] = useMemo(() =>
    Array.from({ length: 10000 }, (_, i) => ({
      id: `row-${i + 1}`,
      values: {
        id: `rest-${i + 1}`,
        name: `Restaurant ${i + 1}`,
        cuisine: ['Thai', 'Japanese', 'Italian', 'Chinese', 'Korean', 'Indian', 'French', 'Mexican'][i % 8],
        district: ['Sukhumvit', 'Siam', 'Silom', 'Chatuchak', 'Thonglor', 'Phrom Phong', 'Asoke', 'Sathorn'][i % 8],
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        price_range: ['$', '$$', '$$$', '$$$$'][i % 4],
        delivery_fee: Math.floor(Math.random() * 50) + 10,
        opening_hours: '09:00 - 22:00',
        contact: `+66 2 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        capacity: Math.floor(Math.random() * 100) + 20
      }
    })), []);

  // Initialize visible columns
  useEffect(() => {
    if (visibleColumns.length === 0 && sampleColumns.length > 0) {
      setVisibleColumns(sampleColumns.slice(0, 6).map(col => col.id));
    }
  }, [sampleColumns, visibleColumns.length]);

  // Filter and sort data
  const filteredAndSortedRows = useMemo(() => {
    let result = [...sampleRows];

    // Apply search filter
    if (searchQuery) {
      result = result.filter(row =>
        Object.values(row.values).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply filters
    filters.forEach(filter => {
      if (!filter.enabled) return;

      result = result.filter(row => {
        const value = row.values[filter.column];

        switch (filter.operator) {
          case 'equals':
            return value === filter.value;
          case 'contains':
            return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
          case 'startsWith':
            return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
          case 'greaterThan':
            return Number(value) > Number(filter.value);
          case 'lessThan':
            return Number(value) < Number(filter.value);
          default:
            return true;
        }
      });
    });

    // Apply sorting
    if (sortConfig) {
      result.sort((a, b) => {
        const aValue = a.values[sortConfig.column];
        const bValue = b.values[sortConfig.column];

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [sampleRows, searchQuery, filters, sortConfig]);

  // Virtual scrolling calculations
  const startIndex = Math.floor(scrollTop / rowHeight);
  const endIndex = Math.min(startIndex + visibleRowCount, filteredAndSortedRows.length);
  const visibleRows = filteredAndSortedRows.slice(startIndex, endIndex);
  const totalHeight = filteredAndSortedRows.length * rowHeight;
  const offsetY = startIndex * rowHeight;

  // Event handlers
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const handleSort = useCallback((columnId: string) => {
    if (sortConfig?.column === columnId) {
      if (sortConfig.direction === 'asc') {
        setSort({ column: columnId, direction: 'desc' });
      } else {
        setSort(null);
      }
    } else {
      setSort({ column: columnId, direction: 'asc' });
    }
  }, [sortConfig, setSort]);

  const handleCellEdit = useCallback((rowId: string, columnId: string, value: any) => {
    setEditingCell({ rowId, columnId, value });
  }, []);

  const handleCellSave = useCallback(() => {
    if (editingCell) {
      // In real app, this would save to the backend
      console.log('Saving cell:', editingCell);
      setEditingCell(null);
    }
  }, [editingCell]);

  const handleCellCancel = useCallback(() => {
    setEditingCell(null);
  }, []);

  const handleRowSelect = useCallback((rowId: string, selected: boolean) => {
    if (selected) {
      selectRows([...selectedRows, rowId]);
    } else {
      selectRows(selectedRows.filter(id => id !== rowId));
    }
  }, [selectedRows, selectRows]);

  const handleSelectAll = useCallback((selected: boolean) => {
    if (selected) {
      selectRows(visibleRows.map(row => row.id));
    } else {
      selectRows([]);
    }
  }, [visibleRows, selectRows]);

  const toggleColumnVisibility = useCallback((columnId: string) => {
    setVisibleColumns(prev =>
      prev.includes(columnId)
        ? prev.filter(id => id !== columnId)
        : [...prev, columnId]
    );
  }, []);

  const getColumnWidth = useCallback((columnId: string) => {
    return columnWidths[columnId] || 150;
  }, [columnWidths]);

  const setColumnWidth = useCallback((columnId: string, width: number) => {
    setColumnWidths(prev => ({ ...prev, [columnId]: width }));
  }, []);

  const formatCellValue = useCallback((column: DataColumn, value: any) => {
    if (value === null || value === undefined) return '';

    switch (column.type) {
      case 'currency':
        return `฿${value}`;
      case 'number':
        if (column.format) {
          return Number(value).toFixed(1);
        }
        return String(value);
      default:
        return String(value);
    }
  }, []);

  const visibleColumnsData = sampleColumns.filter(col => visibleColumns.includes(col.id));

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingCell && editInputRef.current) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleCellSave();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          handleCellCancel();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [editingCell, handleCellSave, handleCellCancel]);

  // Auto-focus edit input
  useEffect(() => {
    if (editingCell && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingCell]);

  if (!activeDataset) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Dataset Selected</h3>
          <p className="text-muted-foreground mb-4">
            Select a dataset to start exploring data with the interactive table.
          </p>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Import Dataset
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header Controls */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search data..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>

          <div className="text-sm text-muted-foreground">
            {filteredAndSortedRows.length.toLocaleString()} rows
            {searchQuery && ` (filtered from ${sampleRows.length.toLocaleString()})`}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4 mr-1" />
            Columns
          </Button>
          <Button variant="ghost" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
          <Button variant="ghost" size="sm">
            <Upload className="w-4 h-4 mr-1" />
            Import
          </Button>
        </div>
      </div>

      {/* Column Visibility Toggle */}
      <div className="flex items-center gap-2 p-2 border-b bg-muted/30">
        <span className="text-sm font-medium">Visible Columns:</span>
        <div className="flex flex-wrap gap-1">
          {sampleColumns.map((column) => (
            <Badge
              key={column.id}
              variant={visibleColumns.includes(column.id) ? "default" : "secondary"}
              className="cursor-pointer text-xs"
              onClick={() => toggleColumnVisibility(column.id)}
            >
              {column.name}
            </Badge>
          ))}
        </div>
      </div>

      {/* Virtual Table Container */}
      <div
        ref={tableContainerRef}
        className="flex-1 overflow-auto"
        onScroll={handleScroll}
        style={{ height: containerHeight }}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          {/* Header */}
          <div
            className="sticky top-0 bg-background border-b z-10 flex"
            style={{ height: headerHeight }}
          >
            {/* Select All Column */}
            <div className="w-12 p-3 border-r flex items-center justify-center bg-muted/50">
              <input
                type="checkbox"
                checked={selectedRows.length === visibleRows.length && visibleRows.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="rounded"
              />
            </div>

            {/* Data Columns */}
            {visibleColumnsData.map((column) => (
              <div
                key={column.id}
                className="p-3 border-r bg-muted/50 font-medium text-sm flex items-center justify-between"
                style={{ width: getColumnWidth(column.id), minWidth: getColumnWidth(column.id) }}
              >
                <span className="truncate">{column.name}</span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort(column.id)}
                    className="h-6 w-6 p-0"
                  >
                    {sortConfig?.column === column.id ? (
                      sortConfig.direction === 'asc' ? (
                        <SortAsc className="w-3 h-3" />
                      ) : (
                        <SortDesc className="w-3 h-3" />
                      )
                    ) : (
                      <SortAsc className="w-3 h-3 opacity-50" />
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreHorizontal className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Virtual Rows */}
          <div
            style={{
              transform: `translateY(${offsetY}px)`,
              position: 'absolute',
              top: headerHeight,
              left: 0,
              right: 0
            }}
          >
            {visibleRows.map((row, index) => (
              <div
                key={row.id}
                className={cn(
                  "flex hover:bg-muted/50 transition-colors",
                  selectedRows.includes(row.id) && "bg-primary/10"
                )}
                style={{ height: rowHeight }}
              >
                {/* Select Checkbox */}
                <div className="w-12 p-3 border-r border-b flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={selectedRows.includes(row.id)}
                    onChange={(e) => handleRowSelect(row.id, e.target.checked)}
                    className="rounded"
                  />
                </div>

                {/* Data Cells */}
                {visibleColumnsData.map((column) => (
                  <div
                    key={column.id}
                    className="p-3 border-r border-b text-sm flex items-center"
                    style={{ width: getColumnWidth(column.id), minWidth: getColumnWidth(column.id) }}
                  >
                    {editingCell?.rowId === row.id && editingCell?.columnId === column.id ? (
                      <div className="flex items-center gap-1 w-full">
                        <Input
                          ref={editInputRef}
                          value={editingCell.value}
                          onChange={(e) => setEditingCell(prev => prev ? { ...prev, value: e.target.value } : null)}
                          className="h-6 text-xs"
                        />
                        <Button variant="ghost" size="sm" onClick={handleCellSave} className="h-6 w-6 p-0">
                          <Check className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleCellCancel} className="h-6 w-6 p-0">
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        className="cursor-pointer hover:bg-muted/50 rounded px-1 py-0.5 transition-colors w-full truncate"
                        onClick={() => handleCellEdit(row.id, column.id, row.values[column.id])}
                      >
                        {formatCellValue(column, row.values[column.id])}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-4 border-t">
        <div className="text-sm text-muted-foreground">
          Showing {startIndex + 1} to {Math.min(endIndex, filteredAndSortedRows.length)} of {filteredAndSortedRows.length.toLocaleString()} rows
          {selectedRows.length > 0 && (
            <span className="ml-2">
              ({selectedRows.length} selected)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Copy className="w-4 h-4 mr-1" />
            Copy Selected
          </Button>
          <Button variant="ghost" size="sm">
            <Trash2 className="w-4 h-4 mr-1" />
            Delete Selected
          </Button>
        </div>
      </div>
    </div>
  );
}