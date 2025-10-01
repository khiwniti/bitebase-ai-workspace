'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus,
  FileText,
  Edit3,
  Eye,
  BarChart3,
  Grid,
  Type,
  Table,
  Activity,
  ArrowLeft,
  Save,
  Download,
  Share,
  Trash2
} from 'lucide-react';

interface Report {
  id: string;
  title: string;
  description: string;
  type: 'dashboard' | 'analysis' | 'comparison' | 'trend';
  sections: ReportSection[];
  createdAt: Date;
  lastModified: Date;
  isTemplate?: boolean;
}

interface ReportSection {
  id: string;
  type: 'text' | 'chart' | 'table' | 'metric' | 'image' | 'divider';
  title: string;
  content: any;
  position: { x: number; y: number; width: number; height: number };
  config?: {
    chartType?: 'bar' | 'line' | 'pie' | 'scatter' | 'area';
    dataSource?: string;
    formatting?: Record<string, any>;
  };
}

interface ComponentType {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  type: ReportSection['type'];
  description: string;
  defaultConfig?: any;
}

interface AdvancedReportEditorProps {
  report: Report;
  onReportChange: (report: Report) => void;
  onBack: () => void;
  componentTypes: ComponentType[];
}

export function AdvancedReportEditor({
  report,
  onReportChange,
  onBack,
  componentTypes
}: AdvancedReportEditorProps) {
  const [selectedSection, setSelectedSection] = useState<ReportSection | null>(null);
  const [draggedComponent, setDraggedComponent] = useState<ComponentType | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showComponentPalette, setShowComponentPalette] = useState(true);

  const addSection = useCallback((componentType: ComponentType, position?: { x: number; y: number }) => {
    const newSection: ReportSection = {
      id: `section_${Date.now()}`,
      type: componentType.type,
      title: `New ${componentType.name}`,
      content: getDefaultContent(componentType.type),
      position: position || {
        x: 0,
        y: report.sections.length * 200,
        width: 12,
        height: getDefaultHeight(componentType.type)
      },
      config: componentType.defaultConfig
    };

    const updatedReport = {
      ...report,
      sections: [...report.sections, newSection],
      lastModified: new Date()
    };

    onReportChange(updatedReport);
  }, [report, onReportChange]);

  const updateSection = useCallback((sectionId: string, updates: Partial<ReportSection>) => {
    const updatedSections = report.sections.map(section =>
      section.id === sectionId ? { ...section, ...updates } : section
    );

    onReportChange({
      ...report,
      sections: updatedSections,
      lastModified: new Date()
    });
  }, [report, onReportChange]);

  const deleteSection = useCallback((sectionId: string) => {
    const updatedSections = report.sections.filter(section => section.id !== sectionId);
    onReportChange({
      ...report,
      sections: updatedSections,
      lastModified: new Date()
    });
  }, [report, onReportChange]);

  const getDefaultContent = (type: ReportSection['type']) => {
    switch (type) {
      case 'text':
        return { text: 'Enter your text content here...' };
      case 'metric':
        return {
          metrics: [
            { label: 'Sample Metric', value: '0', change: '+0%' }
          ]
        };
      case 'table':
        return {
          headers: ['Column 1', 'Column 2', 'Column 3'],
          rows: [
            ['Data 1', 'Data 2', 'Data 3'],
            ['Data 4', 'Data 5', 'Data 6']
          ]
        };
      case 'chart':
        return {};
      default:
        return {};
    }
  };

  const getDefaultHeight = (type: ReportSection['type']): number => {
    switch (type) {
      case 'text': return 2;
      case 'divider': return 1;
      case 'metric': return 3;
      case 'table': return 4;
      case 'chart': return 5;
      default: return 3;
    }
  };

  const handleDragStart = (componentType: ComponentType) => {
    setDraggedComponent(componentType);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedComponent) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      addSection(draggedComponent, { x, y });
      setDraggedComponent(null);
    }
  };

  const renderSectionEditor = (section: ReportSection) => {
    return (
      <Card key={section.id} className="mb-4 group hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                {componentTypes.find(ct => ct.type === section.type)?.icon}
              </div>
              <div>
                <Input
                  value={section.title}
                  onChange={(e) => updateSection(section.id, { title: e.target.value })}
                  className="text-sm font-medium border-0 p-0 h-auto focus-visible:ring-0"
                />
                <Badge variant="outline" className="text-xs mt-1">
                  {section.type}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSection(section)}
              >
                <Edit3 className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteSection(section.id)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {section.type === 'text' && (
            <Textarea
              value={section.content.text || ''}
              onChange={(e) => updateSection(section.id, {
                content: { ...section.content, text: e.target.value }
              })}
              placeholder="Enter your text content..."
              className="min-h-[100px]"
            />
          )}

          {section.type === 'metric' && (
            <div className="space-y-2">
              {section.content.metrics?.map((metric: any, index: number) => (
                <div key={index} className="grid grid-cols-3 gap-2">
                  <Input
                    value={metric.label}
                    onChange={(e) => {
                      const newMetrics = [...section.content.metrics];
                      newMetrics[index] = { ...metric, label: e.target.value };
                      updateSection(section.id, {
                        content: { ...section.content, metrics: newMetrics }
                      });
                    }}
                    placeholder="Metric label"
                  />
                  <Input
                    value={metric.value}
                    onChange={(e) => {
                      const newMetrics = [...section.content.metrics];
                      newMetrics[index] = { ...metric, value: e.target.value };
                      updateSection(section.id, {
                        content: { ...section.content, metrics: newMetrics }
                      });
                    }}
                    placeholder="Value"
                  />
                  <Input
                    value={metric.change || ''}
                    onChange={(e) => {
                      const newMetrics = [...section.content.metrics];
                      newMetrics[index] = { ...metric, change: e.target.value };
                      updateSection(section.id, {
                        content: { ...section.content, metrics: newMetrics }
                      });
                    }}
                    placeholder="Change %"
                  />
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newMetrics = [
                    ...(section.content.metrics || []),
                    { label: 'New Metric', value: '0', change: '+0%' }
                  ];
                  updateSection(section.id, {
                    content: { ...section.content, metrics: newMetrics }
                  });
                }}
              >
                <Plus className="w-3 h-3 mr-1" />
                Add Metric
              </Button>
            </div>
          )}

          {section.type === 'chart' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium">Chart Type</label>
                  <select
                    value={section.config?.chartType || 'bar'}
                    onChange={(e) => updateSection(section.id, {
                      config: { ...section.config, chartType: e.target.value }
                    })}
                    className="w-full mt-1 p-2 border rounded text-sm"
                  >
                    <option value="bar">Bar Chart</option>
                    <option value="line">Line Chart</option>
                    <option value="pie">Pie Chart</option>
                    <option value="area">Area Chart</option>
                    <option value="scatter">Scatter Plot</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium">Data Source</label>
                  <Input
                    value={section.config?.dataSource || ''}
                    onChange={(e) => updateSection(section.id, {
                      config: { ...section.config, dataSource: e.target.value }
                    })}
                    placeholder="e.g., cuisine_distribution"
                    className="text-sm"
                  />
                </div>
              </div>
              <div className="bg-muted/30 rounded-lg p-6 text-center">
                <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  Chart preview will appear here
                </p>
              </div>
            </div>
          )}

          {section.type === 'table' && (
            <div className="space-y-2">
              <div className="text-xs font-medium">Table Headers</div>
              <div className="grid grid-cols-3 gap-2">
                {section.content.headers?.map((header: string, index: number) => (
                  <Input
                    key={index}
                    value={header}
                    onChange={(e) => {
                      const newHeaders = [...section.content.headers];
                      newHeaders[index] = e.target.value;
                      updateSection(section.id, {
                        content: { ...section.content, headers: newHeaders }
                      });
                    }}
                    placeholder={`Header ${index + 1}`}
                    className="text-sm"
                  />
                ))}
              </div>
              <div className="text-xs font-medium mt-3">Table Data</div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {section.content.rows?.map((row: string[], rowIndex: number) => (
                  <div key={rowIndex} className="grid grid-cols-3 gap-2">
                    {row.map((cell: string, cellIndex: number) => (
                      <Input
                        key={cellIndex}
                        value={cell}
                        onChange={(e) => {
                          const newRows = [...section.content.rows];
                          newRows[rowIndex][cellIndex] = e.target.value;
                          updateSection(section.id, {
                            content: { ...section.content, rows: newRows }
                          });
                        }}
                        placeholder={`Cell ${rowIndex + 1}-${cellIndex + 1}`}
                        className="text-sm"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section.type === 'divider' && (
            <div className="py-4">
              <Separator />
              <p className="text-xs text-muted-foreground text-center mt-2">
                Section divider
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Reports
          </Button>
          <div>
            <h2 className="text-xl font-bold">{report.title}</h2>
            <p className="text-sm text-muted-foreground">{report.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
          >
            <Eye className="w-4 h-4 mr-2" />
            {isPreviewMode ? 'Edit' : 'Preview'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowComponentPalette(!showComponentPalette)}
          >
            <Grid className="w-4 h-4 mr-2" />
            Components
          </Button>
          <Button size="sm">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Component Palette */}
        {showComponentPalette && (
          <div className="w-64 border-r bg-muted/20 p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Components
            </h3>
            <ScrollArea className="h-full">
              <div className="space-y-2">
                {componentTypes.map((componentType) => (
                  <Card
                    key={componentType.id}
                    className="cursor-move hover:shadow-md transition-shadow p-3"
                    draggable
                    onDragStart={() => handleDragStart(componentType)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                        {componentType.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{componentType.name}</div>
                        <div className="text-xs text-muted-foreground leading-tight">
                          {componentType.description}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Report Editor Area */}
        <div className="flex-1 flex flex-col">
          {isPreviewMode ? (
            /* Preview Mode */
            <div className="flex-1 p-6 bg-white overflow-y-auto">
              <div className="max-w-4xl mx-auto space-y-6">
                <div className="text-center border-b pb-6">
                  <h1 className="text-3xl font-bold">{report.title}</h1>
                  <p className="text-muted-foreground mt-2">{report.description}</p>
                  <div className="flex justify-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span>Created: {report.createdAt.toLocaleDateString()}</span>
                    <span>•</span>
                    <span>Last modified: {report.lastModified.toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{report.sections.length} sections</span>
                  </div>
                </div>

                {report.sections.map((section) => (
                  <div key={section.id} className="space-y-4">
                    {section.type === 'text' && (
                      <div>
                        <h3 className="text-xl font-semibold mb-3">{section.title}</h3>
                        <div className="prose max-w-none">
                          <p>{section.content.text}</p>
                        </div>
                      </div>
                    )}

                    {section.type === 'metric' && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">{section.title}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {section.content.metrics?.map((metric: any, index: number) => (
                            <Card key={index}>
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold">{metric.value}</div>
                                <div className="text-sm text-muted-foreground">{metric.label}</div>
                                {metric.change && (
                                  <div className={cn(
                                    "text-xs font-medium",
                                    metric.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                                  )}>
                                    {metric.change}
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}

                    {section.type === 'table' && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">{section.title}</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-gray-200">
                            <thead>
                              <tr className="bg-gray-50">
                                {section.content.headers?.map((header: string, index: number) => (
                                  <th key={index} className="border border-gray-200 p-3 text-left font-medium">
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {section.content.rows?.map((row: string[], rowIndex: number) => (
                                <tr key={rowIndex}>
                                  {row.map((cell: string, cellIndex: number) => (
                                    <td key={cellIndex} className="border border-gray-200 p-3">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {section.type === 'chart' && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">{section.title}</h3>
                        <div className="bg-muted/30 rounded-lg p-12 text-center">
                          <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">
                            {section.config?.chartType || 'Chart'} visualization would appear here
                          </p>
                        </div>
                      </div>
                    )}

                    {section.type === 'divider' && (
                      <Separator className="my-8" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Edit Mode */
            <div className="flex-1 p-6 overflow-y-auto">
              <div
                className="min-h-full"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {report.sections.length === 0 ? (
                  <div className="h-96 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">Start Building Your Report</h3>
                      <p className="text-muted-foreground mb-4">
                        Drag components from the left panel to start building your report
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {componentTypes.slice(0, 3).map((type) => (
                          <Button
                            key={type.id}
                            variant="outline"
                            size="sm"
                            onClick={() => addSection(type)}
                          >
                            {type.icon}
                            <span className="ml-2">{type.name}</span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {report.sections.map(renderSectionEditor)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}