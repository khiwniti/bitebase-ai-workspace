'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  Filter,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Download,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import { DataColumn, DataRow, Filter as FilterType } from '@/lib/state/types';

interface DataTableViewProps {
  showFilters: boolean;
  onToggleFilters: (show: boolean) => void;
}

export function DataTableView({ showFilters, onToggleFilters }: DataTableViewProps) {
  const {
    datasets,
    activeDataset,
    tables,
    selectedRows,
    selectRows,
    filters,
    addFilter,
    removeFilter,
    sortConfig,
    setSort
  } = useLabState();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  // Get active dataset and table
  const activeDatasetInfo = datasets.find(d => d.id === activeDataset);
  const activeTable = tables.find(t => t.datasetId === activeDataset);

  // Sample data for demonstration (in real app, this would come from the API)
  const sampleColumns: DataColumn[] = activeDatasetInfo ? [
    { id: 'id', name: 'ID', type: 'string', nullable: false, unique: true },
    { id: 'name', name: 'Restaurant Name', type: 'string', nullable: false, unique: false },
    { id: 'cuisine', name: 'Cuisine Type', type: 'string', nullable: false, unique: false },
    { id: 'district', name: 'District', type: 'string', nullable: false, unique: false },
    { id: 'rating', name: 'Rating', type: 'number', nullable: true, unique: false, format: '0.0' },
    { id: 'price_range', name: 'Price Range', type: 'string', nullable: false, unique: false },
    { id: 'delivery_fee', name: 'Delivery Fee', type: 'currency', nullable: true, unique: false, format: 'THB' }
  ] : [];

  const sampleRows: DataRow[] = activeDatasetInfo ? Array.from({ length: 100 }, (_, i) => ({
    id: `row-${i + 1}`,
    values: {
      id: `rest-${i + 1}`,
      name: `Restaurant ${i + 1}`,
      cuisine: ['Thai', 'Japanese', 'Italian', 'Chinese', 'Korean'][i % 5],
      district: ['Sukhumvit', 'Siam', 'Silom', 'Chatuchak', 'Thonglor'][i % 5],
      rating: (3.5 + Math.random() * 1.5).toFixed(1),
      price_range: ['$', '$$', '$$$'][i % 3],
      delivery_fee: Math.floor(Math.random() * 50) + 10
    }
  })) : [];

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

  // Pagination
  const totalRows = filteredAndSortedRows.length;
  const totalPages = Math.ceil(totalRows / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalRows);
  const paginatedRows = filteredAndSortedRows.slice(startIndex, endIndex);

  const handleSort = (columnId: string) => {
    if (sortConfig?.column === columnId) {
      // Toggle direction or clear sort
      if (sortConfig.direction === 'asc') {
        setSort({ column: columnId, direction: 'desc' });
      } else {
        setSort(null);
      }
    } else {
      setSort({ column: columnId, direction: 'asc' });
    }
  };

  const handleRowSelect = (rowId: string, selected: boolean) => {
    if (selected) {
      selectRows([...selectedRows, rowId]);
    } else {
      selectRows(selectedRows.filter(id => id !== rowId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      selectRows(paginatedRows.map(row => row.id));
    } else {
      selectRows([]);
    }
  };

  const addQuickFilter = (column: string, value: any) => {
    const filterId = `filter-${Date.now()}`;
    addFilter({
      id: filterId,
      column,
      operator: 'equals',
      value,
      enabled: true
    });
  };

  if (!activeDatasetInfo) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Dataset Selected</h3>
          <p className="text-muted-foreground mb-4">
            Select a dataset from the dropdown above to start exploring data.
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
    <div className="flex flex-col h-full">
      {/* Filters Panel */}
      {showFilters && (
        <div className="border-b bg-muted/30 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Filters</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleFilters(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <Badge
                key={filter.id}
                variant="secondary"
                className="flex items-center gap-1"
              >
                {filter.column} {filter.operator} {String(filter.value)}
                <button
                  onClick={() => removeFilter(filter.id)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}

            {filters.length === 0 && (
              <span className="text-sm text-muted-foreground">
                No filters applied. Click on column values to add filters.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Search and Controls */}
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
            {totalRows.toLocaleString()} rows
            {searchQuery && ` (filtered from ${sampleRows.length.toLocaleString()})`}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="text-sm border rounded px-2 py-1"
          >
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="min-w-full">
            {/* Table Header */}
            <div className="sticky top-0 bg-background border-b z-10">
              <div className="flex">
                {/* Select All Checkbox */}
                <div className="w-12 p-3 border-r flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={selectedRows.length === paginatedRows.length && paginatedRows.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded"
                  />
                </div>

                {/* Column Headers */}
                {sampleColumns.map((column) => (
                  <div
                    key={column.id}
                    className="min-w-[150px] p-3 border-r bg-muted/50 font-medium text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span>{column.name}</span>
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
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                        >
                          <MoreHorizontal className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {column.type}
                      {!column.nullable && <span className="text-red-500 ml-1">*</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Table Body */}
            <div>
              {paginatedRows.map((row, index) => (
                <div
                  key={row.id}
                  className={cn(
                    "flex hover:bg-muted/50 transition-colors",
                    selectedRows.includes(row.id) && "bg-primary/10"
                  )}
                >
                  {/* Row Checkbox */}
                  <div className="w-12 p-3 border-r border-b flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(row.id)}
                      onChange={(e) => handleRowSelect(row.id, e.target.checked)}
                      className="rounded"
                    />
                  </div>

                  {/* Row Data */}
                  {sampleColumns.map((column) => (
                    <div
                      key={column.id}
                      className="min-w-[150px] p-3 border-r border-b text-sm"
                    >
                      <button
                        onClick={() => addQuickFilter(column.id, row.values[column.id])}
                        className="text-left hover:bg-muted/50 rounded px-1 py-0.5 transition-colors w-full"
                      >
                        {column.type === 'currency' ? (
                          `฿${row.values[column.id]}`
                        ) : column.type === 'number' && column.format ? (
                          Number(row.values[column.id]).toFixed(1)
                        ) : (
                          String(row.values[column.id])
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between p-4 border-t">
        <div className="text-sm text-muted-foreground">
          Showing {startIndex + 1} to {endIndex} of {totalRows.toLocaleString()} rows
          {selectedRows.length > 0 && (
            <span className="ml-2">
              ({selectedRows.length} selected)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <span className="text-sm px-2">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            <ChevronsRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}