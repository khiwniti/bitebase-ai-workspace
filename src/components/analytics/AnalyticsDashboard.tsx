import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  MapPin, 
  Target,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Filter
} from 'lucide-react';
import { 
  ReportGenerator, 
  BANGKOK_FB_TEMPLATES, 
  GeneratedReport 
} from '@/lib/analytics/templates';
import { AnalyticsCalculator } from '@/lib/analytics/calculations';
import { DataFilter } from '@/lib/analytics/filtering';
import { ReportExporter } from './ReportExporter';
import { BarChart, LineChart, PieChart } from '@/components/charts';

interface AnalyticsDashboardProps {
  data: any[];
  onDataChange?: (data: any[]) => void;
  className?: string;
}

export function AnalyticsDashboard({
  data,
  onDataChange,
  className
}: AnalyticsDashboardProps) {
  const [activeTemplate, setActiveTemplate] = useState(BANGKOK_FB_TEMPLATES[0]);
  const [generatedReport, setGeneratedReport] = useState<GeneratedReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [filters, setFilters] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Generate initial report
  useEffect(() => {
    if (data.length > 0 && activeTemplate) {
      generateReport();
    }
  }, [data, activeTemplate]);

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      generateReport();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, activeTemplate, filters]);

  const generateReport = async () => {
    if (!activeTemplate || data.length === 0) return;

    setIsGenerating(true);
    try {
      const report = await ReportGenerator.generateReport(
        activeTemplate,
        data,
        filters
      );
      setGeneratedReport(report);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTemplateChange = (templateId: string) => {
    const template = BANGKOK_FB_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setActiveTemplate(template);
    }
  };

  const handleFilterChange = (newFilters: any[]) => {
    setFilters(newFilters);
    generateReport();
  };

  const filteredTemplates = BANGKOK_FB_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const templatesByCategory = {
    revenue: filteredTemplates.filter(t => t.category === 'revenue'),
    menu: filteredTemplates.filter(t => t.category === 'menu'),
    customer: filteredTemplates.filter(t => t.category === 'customer'),
    location: filteredTemplates.filter(t => t.category === 'location'),
    competition: filteredTemplates.filter(t => t.category === 'competition'),
    operations: filteredTemplates.filter(t => t.category === 'operations')
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Bangkok F&B insights and reporting
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={cn(
              "flex items-center gap-2",
              autoRefresh && "bg-green-50 border-green-200 text-green-700"
            )}
          >
            {autoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            Auto Refresh
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={generateReport}
            disabled={isGenerating}
          >
            <RefreshCw className={cn("w-4 h-4", isGenerating && "animate-spin")} />
            Refresh
          </Button>
          
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 border-r border-border bg-muted/30 overflow-y-auto">
          <div className="p-4">
            <div className="mb-4">
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>

            <Tabs defaultValue="revenue" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="revenue">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Revenue
                </TabsTrigger>
                <TabsTrigger value="customer">
                  <Users className="w-3 h-3 mr-1" />
                  Customer
                </TabsTrigger>
                <TabsTrigger value="location">
                  <MapPin className="w-3 h-3 mr-1" />
                  Location
                </TabsTrigger>
              </TabsList>

              <TabsContent value="revenue" className="space-y-2 mt-4">
                {templatesByCategory.revenue.map(template => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    isActive={activeTemplate.id === template.id}
                    onClick={() => handleTemplateChange(template.id)}
                  />
                ))}
              </TabsContent>

              <TabsContent value="customer" className="space-y-2 mt-4">
                {templatesByCategory.customer.map(template => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    isActive={activeTemplate.id === template.id}
                    onClick={() => handleTemplateChange(template.id)}
                  />
                ))}
              </TabsContent>

              <TabsContent value="location" className="space-y-2 mt-4">
                {templatesByCategory.location.map(template => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    isActive={activeTemplate.id === template.id}
                    onClick={() => handleTemplateChange(template.id)}
                  />
                ))}
              </TabsContent>
            </Tabs>

            {/* Additional Categories */}
            <div className="mt-6 space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">More Categories</h4>
              {templatesByCategory.menu.length > 0 && (
                <div>
                  <h5 className="font-medium text-sm mb-2">Menu Analysis</h5>
                  {templatesByCategory.menu.map(template => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      isActive={activeTemplate.id === template.id}
                      onClick={() => handleTemplateChange(template.id)}
                      compact
                    />
                  ))}
                </div>
              )}
              
              {templatesByCategory.operations.length > 0 && (
                <div>
                  <h5 className="font-medium text-sm mb-2">Operations</h5>
                  {templatesByCategory.operations.map(template => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      isActive={activeTemplate.id === template.id}
                      onClick={() => handleTemplateChange(template.id)}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {generatedReport ? (
            <ReportViewer 
              report={generatedReport}
              onExport={(format, options) => {
                console.log('Export:', format, options);
              }}
              onShare={(method, options) => {
                console.log('Share:', method, options);
              }}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Report Generated</h3>
                <p className="text-muted-foreground mb-4">
                  Select a template and add data to generate analytics
                </p>
                <Button onClick={generateReport} disabled={data.length === 0}>
                  Generate Report
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Template Card Component
function TemplateCard({ 
  template, 
  isActive, 
  onClick, 
  compact = false 
}: { 
  template: any; 
  isActive: boolean; 
  onClick: () => void; 
  compact?: boolean; 
}) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'revenue': return TrendingUp;
      case 'customer': return Users;
      case 'location': return MapPin;
      case 'menu': return BarChart3;
      case 'operations': return Target;
      default: return BarChart3;
    }
  };

  const Icon = getCategoryIcon(template.category);

  return (
    <div
      className={cn(
        "p-3 rounded-lg border cursor-pointer transition-colors",
        isActive 
          ? "bg-primary/10 border-primary text-primary" 
          : "bg-background border-border hover:bg-muted/50",
        compact && "p-2"
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <Icon className={cn("w-4 h-4 mt-0.5", compact && "w-3 h-3")} />
        <div className="flex-1 min-w-0">
          <h4 className={cn("font-medium text-sm", compact && "text-xs")}>
            {template.name}
          </h4>
          {!compact && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {template.description}
            </p>
          )}
          <div className="flex flex-wrap gap-1 mt-2">
            {template.tags.slice(0, compact ? 2 : 3).map((tag: string) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 bg-muted rounded text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Report Viewer Component
function ReportViewer({ 
  report, 
  onExport, 
  onShare 
}: { 
  report: GeneratedReport; 
  onExport: any; 
  onShare: any; 
}) {
  return (
    <div className="p-6 space-y-8">
      {/* Report Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-bold mb-2">{report.template.name}</h1>
        <p className="text-muted-foreground mb-4">{report.template.description}</p>
        
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <span>Generated: {report.metadata.generatedAt.toLocaleDateString()}</span>
          <span>Data Points: {report.metadata.dataCount.toLocaleString()}</span>
          <span>Execution Time: {report.metadata.executionTime.toFixed(2)}ms</span>
        </div>
      </div>

      {/* Report Sections */}
      <div className="space-y-8">
        {report.results.map((result, index) => (
          <ReportSection key={index} result={result} />
        ))}
      </div>

      {/* Export Section */}
      <div className="border-t border-border pt-6">
        <ReportExporter
          report={report}
          onExport={onExport}
          onShare={onShare}
        />
      </div>
    </div>
  );
}

// Report Section Component
function ReportSection({ result }: { result: any }) {
  const { section, data, chartData, error } = result;

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
        <h3 className="font-semibold text-destructive mb-2">{section.title}</h3>
        <p className="text-sm text-destructive/80">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-semibold">{section.title}</h3>
        {section.description && (
          <p className="text-muted-foreground">{section.description}</p>
        )}
      </div>

      <div className="bg-card rounded-lg border border-border p-6">
        {section.type === 'metric' && (
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">
              {typeof data.value === 'number' 
                ? data.value.toLocaleString() 
                : data.value
              }
            </div>
            <div className="text-sm text-muted-foreground">
              Based on {data.count} data points
            </div>
          </div>
        )}

        {section.type === 'chart' && chartData && (
          <div className="h-80">
            {section.chartType === 'bar' && (
              <BarChart
                data={chartData}
                config={{
                  title: section.title,
                  xAxis: { dataKey: 'name', label: 'Category' },
                  yAxis: { dataKey: 'value', label: 'Value' },
                  colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
                  showLegend: false,
                  showGrid: true,
                  showTooltip: true,
                  responsive: true,
                  animation: true
                }}
              />
            )}
            
            {section.chartType === 'line' && (
              <LineChart
                data={chartData}
                config={{
                  title: section.title,
                  xAxis: { dataKey: 'name', label: 'Time' },
                  yAxis: { dataKey: 'value', label: 'Value' },
                  colors: ['#3b82f6'],
                  showLegend: false,
                  showGrid: true,
                  showTooltip: true,
                  responsive: true,
                  animation: true
                }}
              />
            )}
            
            {section.chartType === 'pie' && (
              <PieChart
                data={chartData}
                config={{
                  title: section.title,
                  xAxis: { dataKey: 'name', label: 'Category' },
                  yAxis: { dataKey: 'value', label: 'Value' },
                  colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                  showLegend: true,
                  showGrid: false,
                  showTooltip: true,
                  responsive: true,
                  animation: true
                }}
              />
            )}
          </div>
        )}

        {section.type === 'table' && Array.isArray(data) && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {Object.keys(data[0] || {}).map(key => (
                    <th key={key} className="text-left p-2 font-medium">
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 10).map((row, index) => (
                  <tr key={index} className="border-b border-border/50">
                    {Object.values(row).map((value, cellIndex) => (
                      <td key={cellIndex} className="p-2">
                        {typeof value === 'number' 
                          ? value.toLocaleString() 
                          : String(value)
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {section.type === 'text' && (
          <div className="prose prose-sm max-w-none">
            <p>{data}</p>
          </div>
        )}
      </div>
    </div>
  );
}