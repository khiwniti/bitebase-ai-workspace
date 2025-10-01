'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Database,
  Filter,
  Search,
  X,
  Plus,
  Minus,
  RotateCcw,
  Save,
  Upload,
  Download,
  Settings,
  SortAsc,
  SortDesc,
  Calendar,
  Hash,
  Type,
  BarChart3,
  Eye,
  EyeOff
} from 'lucide-react';

interface FilterCondition {
  id: string;
  column: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in' | 'is_null' | 'is_not_null';
  value: any;
  dataType: 'string' | 'number' | 'date' | 'boolean';
}

interface SortCondition {
  column: string;
  direction: 'asc' | 'desc';
}

interface DatasetFilter {
  id: string;
  name: string;
  conditions: FilterCondition[];
  sort: SortCondition[];
  active: boolean;
}

interface DatasetManagementProps {
  className?: string;
}

export function DatasetManagement({ className }: DatasetManagementProps) {
  const { datasets, activeDataset, setActiveDataset, selectedRows, setSelectedRows } = useLabState();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<DatasetFilter[]>([]);
  const [currentFilter, setCurrentFilter] = useState<FilterCondition[]>([]);
  const [sortConditions, setSortConditions] = useState<SortCondition[]>([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  // Get active dataset
  const activeDatasetInfo = datasets.find(d => d.id === activeDataset);

  // Sample column definitions for Bangkok F&B data
  const columns = [
    { name: 'id', label: 'ID', type: 'number', filterable: false },
    { name: 'name', label: 'Restaurant Name', type: 'string', filterable: true },
    { name: 'district', label: 'District', type: 'string', filterable: true },
    { name: 'cuisine', label: 'Cuisine Type', type: 'string', filterable: true },
    { name: 'rating', label: 'Rating', type: 'number', filterable: true },
    { name: 'priceRange', label: 'Price Range', type: 'string', filterable: true },
    { name: 'avgPrice', label: 'Average Price (THB)', type: 'number', filterable: true },
    { name: 'reviewCount', label: 'Review Count', type: 'number', filterable: true },
    { name: 'openDate', label: 'Opening Date', type: 'date', filterable: true },
    { name: 'isActive', label: 'Active', type: 'boolean', filterable: true }
  ];

  const filterableColumns = columns.filter(col => col.filterable);

  // Sample data for demonstration
  const sampleData = useMemo(() => [
    {
      id: 1,
      name: 'Sukhumvit Sushi',
      district: 'Sukhumvit',
      cuisine: 'Japanese',
      rating: 4.2,
      priceRange: '$$$',
      avgPrice: 850,
      reviewCount: 234,
      openDate: '2020-03-15',
      isActive: true
    },
    {
      id: 2,
      name: 'Siam Thai Kitchen',
      district: 'Siam',
      cuisine: 'Thai',
      rating: 4.0,
      priceRange: '$$',
      avgPrice: 420,
      reviewCount: 456,
      openDate: '2018-11-22',
      isActive: true
    },
    {
      id: 3,
      name: 'Silom Italian Bistro',
      district: 'Silom',
      cuisine: 'Italian',
      rating: 4.5,
      priceRange: '$$$',
      avgPrice: 720,
      reviewCount: 189,
      openDate: '2019-07-08',
      isActive: false
    }
  ], []);

  const operators = {
    string: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'contains', label: 'Contains' },
      { value: 'not_contains', label: 'Does Not Contain' },
      { value: 'is_null', label: 'Is Empty' },
      { value: 'is_not_null', label: 'Is Not Empty' }
    ],
    number: [
      { value: 'equals', label: 'Equals' },
      { value: 'not_equals', label: 'Not Equals' },
      { value: 'greater_than', label: 'Greater Than' },
      { value: 'less_than', label: 'Less Than' },
      { value: 'between', label: 'Between' }
    ],
    date: [
      { value: 'equals', label: 'Equals' },
      { value: 'greater_than', label: 'After' },
      { value: 'less_than', label: 'Before' },
      { value: 'between', label: 'Between' }
    ],
    boolean: [
      { value: 'equals', label: 'Is' }
    ]
  };

  const addFilterCondition = useCallback(() => {
    const newCondition: FilterCondition = {
      id: Date.now().toString(),
      column: filterableColumns[0].name,
      operator: 'equals',
      value: '',
      dataType: filterableColumns[0].type as any
    };
    setCurrentFilter(prev => [...prev, newCondition]);
  }, [filterableColumns]);

  const updateFilterCondition = useCallback((id: string, updates: Partial<FilterCondition>) => {
    setCurrentFilter(prev =>
      prev.map(condition =>
        condition.id === id ? { ...condition, ...updates } : condition
      )
    );
  }, []);

  const removeFilterCondition = useCallback((id: string) => {
    setCurrentFilter(prev => prev.filter(condition => condition.id !== id));
  }, []);

  const applyFilters = useCallback(() => {
    // In a real implementation, this would filter the actual dataset
    console.log('Applying filters:', currentFilter);
    console.log('Applying sorts:', sortConditions);
  }, [currentFilter, sortConditions]);

  const saveFilter = useCallback(() => {
    if (currentFilter.length === 0) return;

    const newFilter: DatasetFilter = {
      id: Date.now().toString(),
      name: `Filter ${filters.length + 1}`,
      conditions: [...currentFilter],
      sort: [...sortConditions],
      active: true
    };

    setFilters(prev => [...prev, newFilter]);
  }, [currentFilter, sortConditions, filters.length]);

  const loadFilter = useCallback((filter: DatasetFilter) => {
    setCurrentFilter([...filter.conditions]);
    setSortConditions([...filter.sort]);
    applyFilters();
  }, [applyFilters]);

  const clearFilters = useCallback(() => {
    setCurrentFilter([]);
    setSortConditions([]);
    setSearchQuery('');
  }, []);

  const addSortCondition = useCallback((column: string, direction: 'asc' | 'desc') => {
    setSortConditions(prev => {
      const existing = prev.find(sort => sort.column === column);
      if (existing) {
        return prev.map(sort =>
          sort.column === column ? { ...sort, direction } : sort
        );
      }
      return [...prev, { column, direction }];
    });
  }, []);

  const removeSortCondition = useCallback((column: string) => {
    setSortConditions(prev => prev.filter(sort => sort.column !== column));
  }, []);

  const toggleColumnVisibility = useCallback((columnName: string) => {
    setSelectedColumns(prev =>
      prev.includes(columnName)
        ? prev.filter(col => col !== columnName)
        : [...prev, columnName]
    );
  }, []);

  const getColumnIcon = (type: string) => {
    switch (type) {
      case 'string': return <Type className="w-4 h-4" />;
      case 'number': return <Hash className="w-4 h-4" />;
      case 'date': return <Calendar className="w-4 h-4" />;
      case 'boolean': return <Checkbox className="w-4 h-4" />;
      default: return <Type className="w-4 h-4" />;
    }
  };

  if (!activeDatasetInfo) {
    return (
      <div className={cn("p-8 text-center", className)}>
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <Database className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Dataset Selected</h3>
        <p className="text-muted-foreground mb-4">
          Select a dataset to begin data management and filtering.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Dataset Management</h2>
          <Badge variant="secondary">{activeDatasetInfo.name}</Badge>
          <Badge variant="outline">
            {sampleData.length} rows, {columns.length} columns
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Filter Panel */}
        <div className="w-80 border-r flex flex-col">
          {/* Search */}
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search data..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Quick Filters</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <Filter className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2">
              {/* District Filter */}
              <div>
                <Label className="text-xs">District</Label>
                <Select>
                  <SelectTrigger className="h-8">
                    <SelectValue placeholder="All districts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Districts</SelectItem>
                    <SelectItem value="sukhumvit">Sukhumvit</SelectItem>
                    <SelectItem value="siam">Siam</SelectItem>
                    <SelectItem value="silom">Silom</SelectItem>
                    <SelectItem value="chatuchak">Chatuchak</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Cuisine Filter */}
              <div>
                <Label className="text-xs">Cuisine</Label>
                <Select>
                  <SelectTrigger className="h-8">
                    <SelectValue placeholder="All cuisines" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cuisines</SelectItem>
                    <SelectItem value="thai">Thai</SelectItem>
                    <SelectItem value="japanese">Japanese</SelectItem>
                    <SelectItem value="italian">Italian</SelectItem>
                    <SelectItem value="chinese">Chinese</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Rating Filter */}
              <div>
                <Label className="text-xs">Minimum Rating</Label>
                <div className="px-2">
                  <Slider
                    defaultValue={[3.0]}
                    max={5.0}
                    min={1.0}
                    step={0.1}
                    className="mt-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>1.0</span>
                    <span>5.0</span>
                  </div>
                </div>
              </div>

              {/* Price Range Filter */}
              <div>
                <Label className="text-xs">Price Range</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {['$', '$$', '$$$', '$$$$'].map(range => (
                    <Button
                      key={range}
                      variant="outline"
                      size="sm"
                      className="h-6 px-2 text-xs"
                    >
                      {range}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="p-4 border-b">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Advanced Filters</h3>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={addFilterCondition}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <ScrollArea className="h-64">
                <div className="space-y-3">
                  {currentFilter.map((condition) => {
                    const column = columns.find(col => col.name === condition.column);
                    const availableOperators = operators[condition.dataType] || [];

                    return (
                      <Card key={condition.id} className="p-3">
                        <div className="space-y-2">
                          {/* Column Selection */}
                          <Select
                            value={condition.column}
                            onValueChange={(value) => {
                              const selectedColumn = columns.find(col => col.name === value);
                              updateFilterCondition(condition.id, {
                                column: value,
                                dataType: selectedColumn?.type as any,
                                operator: 'equals',
                                value: ''
                              });
                            }}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {filterableColumns.map(col => (
                                <SelectItem key={col.name} value={col.name}>
                                  <div className="flex items-center gap-2">
                                    {getColumnIcon(col.type)}
                                    {col.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Operator Selection */}
                          <Select
                            value={condition.operator}
                            onValueChange={(value: any) =>
                              updateFilterCondition(condition.id, { operator: value })
                            }
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {availableOperators.map(op => (
                                <SelectItem key={op.value} value={op.value}>
                                  {op.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Value Input */}
                          {!['is_null', 'is_not_null'].includes(condition.operator) && (
                            <Input
                              placeholder="Value"
                              value={condition.value}
                              onChange={(e) =>
                                updateFilterCondition(condition.id, { value: e.target.value })
                              }
                              className="h-8"
                              type={condition.dataType === 'number' ? 'number' : 'text'}
                            />
                          )}

                          {/* Remove Button */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFilterCondition(condition.id)}
                            className="h-6 w-full"
                          >
                            <Minus className="w-4 h-4 mr-1" />
                            Remove
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>

              <div className="flex gap-2 mt-3">
                <Button
                  onClick={applyFilters}
                  size="sm"
                  className="flex-1"
                  disabled={currentFilter.length === 0}
                >
                  Apply Filters
                </Button>
                <Button
                  variant="outline"
                  onClick={saveFilter}
                  size="sm"
                  disabled={currentFilter.length === 0}
                >
                  <Save className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Saved Filters */}
          {filters.length > 0 && (
            <div className="p-4 border-b">
              <h3 className="font-semibold text-sm mb-3">Saved Filters</h3>
              <div className="space-y-2">
                {filters.map((filter) => (
                  <div
                    key={filter.id}
                    className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted/50"
                    onClick={() => loadFilter(filter)}
                  >
                    <div>
                      <div className="font-medium text-sm">{filter.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {filter.conditions.length} condition{filter.conditions.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant={filter.active ? 'default' : 'secondary'} className="text-xs">
                        {filter.active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Column Visibility */}
          <div className="p-4 flex-1">
            <h3 className="font-semibold text-sm mb-3">Column Visibility</h3>
            <ScrollArea className="h-32">
              <div className="space-y-2">
                {columns.map((column) => (
                  <div key={column.name} className="flex items-center space-x-2">
                    <Checkbox
                      id={column.name}
                      checked={!selectedColumns.includes(column.name)}
                      onCheckedChange={() => toggleColumnVisibility(column.name)}
                    />
                    <Label htmlFor={column.name} className="flex items-center gap-2 cursor-pointer text-sm">
                      {getColumnIcon(column.type)}
                      {column.label}
                    </Label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Sorting Controls */}
          <div className="p-4 border-b bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Sort by:</span>
                {sortConditions.length === 0 ? (
                  <span className="text-sm text-muted-foreground">No sorting applied</span>
                ) : (
                  <div className="flex gap-2">
                    {sortConditions.map((sort) => {
                      const column = columns.find(col => col.name === sort.column);
                      return (
                        <Badge
                          key={sort.column}
                          variant="outline"
                          className="flex items-center gap-1"
                        >
                          {sort.direction === 'asc' ? (
                            <SortAsc className="w-3 h-3" />
                          ) : (
                            <SortDesc className="w-3 h-3" />
                          )}
                          {column?.label}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto p-0 ml-1"
                            onClick={() => removeSortCondition(sort.column)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Select onValueChange={(column) => addSortCondition(column, 'asc')}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Add sort..." />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map(col => (
                      <SelectItem key={col.name} value={col.name}>
                        {col.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Data Table Preview */}
          <div className="flex-1 p-4">
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-muted/50 p-4 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    <span className="font-medium">Data Preview</span>
                    <Badge variant="secondary">
                      {sampleData.length} rows shown
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View Full Data
                    </Button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30">
                    <tr>
                      {columns
                        .filter(col => !selectedColumns.includes(col.name))
                        .map(column => (
                          <th
                            key={column.name}
                            className="text-left p-3 font-medium text-sm cursor-pointer hover:bg-muted/50"
                            onClick={() => {
                              const existing = sortConditions.find(s => s.column === column.name);
                              if (existing) {
                                addSortCondition(column.name, existing.direction === 'asc' ? 'desc' : 'asc');
                              } else {
                                addSortCondition(column.name, 'asc');
                              }
                            }}
                          >
                            <div className="flex items-center gap-2">
                              {getColumnIcon(column.type)}
                              {column.label}
                              {sortConditions.find(s => s.column === column.name) && (
                                sortConditions.find(s => s.column === column.name)?.direction === 'asc' ?
                                  <SortAsc className="w-4 h-4" /> :
                                  <SortDesc className="w-4 h-4" />
                              )}
                            </div>
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sampleData.map((row, index) => (
                      <tr key={row.id} className="border-t hover:bg-muted/30">
                        {columns
                          .filter(col => !selectedColumns.includes(col.name))
                          .map(column => (
                            <td key={column.name} className="p-3 text-sm">
                              {column.type === 'boolean' ? (
                                <Badge variant={row[column.name as keyof typeof row] ? 'default' : 'secondary'}>
                                  {row[column.name as keyof typeof row] ? 'Active' : 'Inactive'}
                                </Badge>
                              ) : column.type === 'number' && column.name === 'avgPrice' ? (
                                new Intl.NumberFormat('th-TH', {
                                  style: 'currency',
                                  currency: 'THB',
                                  minimumFractionDigits: 0
                                }).format(row[column.name as keyof typeof row] as number)
                              ) : (
                                String(row[column.name as keyof typeof row])
                              )}
                            </td>
                          ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}