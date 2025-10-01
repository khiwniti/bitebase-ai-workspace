'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChartType, ChartConfig, ChartBuilderState } from './types';
import { useLabState } from '@/lib/state';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  BarChart3,
  LineChart,
  PieChart,
  Activity,
  Zap,
  AreaChart,
  BarChart2,
  TrendingUp,
  Map,
  Clock,
  X,
  Plus,
  Eye,
  Settings2
} from 'lucide-react';

interface ChartBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateChart: (config: ChartConfig) => void;
  initialState?: Partial<ChartBuilderState>;
  className?: string;
}

export function ChartBuilder({
  isOpen,
  onClose,
  onCreateChart,
  initialState,
  className
}: ChartBuilderProps) {
  const { activeDataset, datasets } = useLabState();
  const [builderState, setBuilderState] = useState<ChartBuilderState>({
    selectedColumns: [],
    chartType: 'bar',
    groupBy: undefined,
    aggregation: 'count',
    filters: [],
    title: '',
    description: '',
    ...initialState
  });
  const [previewData, setPreviewData] = useState<any>(null);

  // Get active dataset info
  const activeDatasetInfo = datasets.find(d => d.id === activeDataset);

  // Sample column definitions based on Bangkok F&B data structure
  const availableColumns = [
    { name: 'district', type: 'string', label: 'District' },
    { name: 'name', type: 'string', label: 'Restaurant Name' },
    { name: 'cuisine', type: 'string', label: 'Cuisine Type' },
    { name: 'rating', type: 'number', label: 'Rating' },
    { name: 'priceRange', type: 'string', label: 'Price Range' },
    { name: 'avgPrice', type: 'number', label: 'Average Price (THB)' },
    { name: 'reviewCount', type: 'number', label: 'Review Count' },
    { name: 'openDate', type: 'date', label: 'Opening Date' },
    { name: 'tags', type: 'array', label: 'Tags' },
    { name: 'coordinates', type: 'geo', label: 'Location' }
  ];

  const chartTypes: { type: ChartType; label: string; icon: React.ReactNode; description: string }[] = [
    { type: 'bar', label: 'Bar Chart', icon: <BarChart3 className="w-5 h-5" />, description: 'Compare categories' },
    { type: 'line', label: 'Line Chart', icon: <LineChart className="w-5 h-5" />, description: 'Show trends over time' },
    { type: 'pie', label: 'Pie Chart', icon: <PieChart className="w-5 h-5" />, description: 'Show proportions' },
    { type: 'scatter', label: 'Scatter Plot', icon: <Zap className="w-5 h-5" />, description: 'Show correlations' },
    { type: 'area', label: 'Area Chart', icon: <AreaChart className="w-5 h-5" />, description: 'Show cumulative data' },
    { type: 'histogram', label: 'Histogram', icon: <BarChart2 className="w-5 h-5" />, description: 'Show distribution' },
    { type: 'timeline', label: 'Timeline', icon: <Clock className="w-5 h-5" />, description: 'Show events over time' },
    { type: 'geospatial', label: 'Map', icon: <Map className="w-5 h-5" />, description: 'Show geographic data' }
  ];

  const aggregationOptions = [
    { value: 'count', label: 'Count' },
    { value: 'sum', label: 'Sum' },
    { value: 'avg', label: 'Average' },
    { value: 'min', label: 'Minimum' },
    { value: 'max', label: 'Maximum' }
  ];

  useEffect(() => {
    if (builderState.selectedColumns.length > 0 && builderState.chartType) {
      generatePreview();
    }
  }, [builderState]);

  const generatePreview = () => {
    // Generate sample preview data based on selections
    const sampleData = generateSampleData();
    setPreviewData(sampleData);
  };

  const generateSampleData = () => {
    // This would normally query the actual dataset
    // For now, return sample Bangkok F&B data
    switch (builderState.chartType) {
      case 'bar':
        return {
          labels: ['Sukhumvit', 'Siam', 'Silom', 'Chatuchak', 'Thonglor'],
          datasets: [{
            label: 'Restaurant Count',
            data: [245, 189, 156, 134, 98],
            backgroundColor: 'rgba(59, 130, 246, 0.8)'
          }]
        };
      case 'pie':
        return {
          labels: ['Thai', 'Japanese', 'Italian', 'Chinese', 'Korean'],
          datasets: [{
            data: [412, 198, 156, 89, 57],
            backgroundColor: [
              'rgba(239, 68, 68, 0.8)',
              'rgba(34, 197, 94, 0.8)',
              'rgba(59, 130, 246, 0.8)',
              'rgba(245, 158, 11, 0.8)',
              'rgba(168, 85, 247, 0.8)'
            ]
          }]
        };
      default:
        return null;
    }
  };

  const handleColumnToggle = (columnName: string, checked: boolean) => {
    setBuilderState(prev => ({
      ...prev,
      selectedColumns: checked
        ? [...prev.selectedColumns, columnName]
        : prev.selectedColumns.filter(col => col !== columnName)
    }));
  };

  const handleCreateChart = () => {
    if (builderState.selectedColumns.length === 0 || !previewData) {
      return;
    }

    const chartConfig: ChartConfig = {
      type: builderState.chartType,
      data: previewData,
      options: {
        responsive: true,
        plugins: {
          title: {
            display: !!builderState.title,
            text: builderState.title
          },
          legend: {
            display: true,
            position: 'top'
          }
        },
        scales: builderState.chartType !== 'pie' ? {
          y: {
            beginAtZero: true
          }
        } : undefined
      }
    };

    onCreateChart(chartConfig);
    onClose();
  };

  const resetBuilder = () => {
    setBuilderState({
      selectedColumns: [],
      chartType: 'bar',
      groupBy: undefined,
      aggregation: 'count',
      filters: [],
      title: '',
      description: ''
    });
    setPreviewData(null);
  };

  if (!activeDatasetInfo) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Chart Builder</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <p className="text-muted-foreground">No dataset selected. Please select a dataset to create charts.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn("max-w-4xl max-h-[90vh] overflow-hidden", className)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="w-5 h-5" />
            Chart Builder
            <Badge variant="secondary">{activeDatasetInfo.name}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Configuration Panel */}
            <div className="space-y-6">
              {/* Chart Type Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Chart Type</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    {chartTypes.map((type) => (
                      <Button
                        key={type.type}
                        variant={builderState.chartType === type.type ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setBuilderState(prev => ({ ...prev, chartType: type.type }))}
                        className="justify-start h-auto p-3"
                      >
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex items-center gap-2">
                            {type.icon}
                            <span className="font-medium">{type.label}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{type.description}</span>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Column Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Data Columns</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {availableColumns.map((column) => (
                      <div key={column.name} className="flex items-center space-x-2">
                        <Checkbox
                          id={column.name}
                          checked={builderState.selectedColumns.includes(column.name)}
                          onCheckedChange={(checked) =>
                            handleColumnToggle(column.name, !!checked)
                          }
                        />
                        <Label htmlFor={column.name} className="flex-1 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <span>{column.label}</span>
                            <Badge variant="outline" className="text-xs">
                              {column.type}
                            </Badge>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Aggregation and Grouping */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Aggregation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="groupBy">Group By</Label>
                    <Select
                      value={builderState.groupBy || ''}
                      onValueChange={(value) =>
                        setBuilderState(prev => ({ ...prev, groupBy: value || undefined }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select grouping column" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No grouping</SelectItem>
                        {availableColumns
                          .filter(col => col.type === 'string')
                          .map(col => (
                            <SelectItem key={col.name} value={col.name}>
                              {col.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="aggregation">Aggregation Method</Label>
                    <Select
                      value={builderState.aggregation}
                      onValueChange={(value: any) =>
                        setBuilderState(prev => ({ ...prev, aggregation: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {aggregationOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Chart Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Chart Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={builderState.title}
                      onChange={(e) =>
                        setBuilderState(prev => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Enter chart title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={builderState.description}
                      onChange={(e) =>
                        setBuilderState(prev => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Enter chart description"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Preview Panel */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {previewData ? (
                    <div className="bg-muted/50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          {builderState.title || `${builderState.chartType.charAt(0).toUpperCase() + builderState.chartType.slice(1)} Chart`}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {builderState.selectedColumns.length} column{builderState.selectedColumns.length !== 1 ? 's' : ''} selected
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-muted/20 rounded-lg p-8 text-center">
                      <p className="text-muted-foreground">
                        Select columns and chart type to see preview
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Selected Configuration Summary */}
              {builderState.selectedColumns.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Configuration Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                        Chart Type
                      </Label>
                      <div className="flex items-center gap-2 mt-1">
                        {chartTypes.find(t => t.type === builderState.chartType)?.icon}
                        <span className="font-medium">
                          {chartTypes.find(t => t.type === builderState.chartType)?.label}
                        </span>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                        Selected Columns ({builderState.selectedColumns.length})
                      </Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {builderState.selectedColumns.map(col => (
                          <Badge key={col} variant="secondary" className="text-xs">
                            {availableColumns.find(c => c.name === col)?.label || col}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {builderState.groupBy && (
                      <>
                        <Separator />
                        <div>
                          <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                            Grouped By
                          </Label>
                          <Badge variant="outline" className="mt-1">
                            {availableColumns.find(c => c.name === builderState.groupBy)?.label}
                          </Badge>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={resetBuilder}>
            Reset
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleCreateChart}
            disabled={builderState.selectedColumns.length === 0 || !previewData}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Chart
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}