import React, { useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChartContainer } from '@/components/visualizations/ChartContainer';
import { AdvancedReportEditor } from './AdvancedReportEditor';
import {
  Plus,
  FileText,
  Copy,
  Trash2,
  Edit3,
  Eye,
  BarChart3,
  PieChart,
  TrendingUp,
  Map,
  Calendar,
  DollarSign,
  Grid,
  Type,
  Table,
  Activity,
  Target,
  Users,
  ArrowLeft,
  Save,
  Download,
  Share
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

interface ReportTemplate {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  type: 'dashboard' | 'analysis' | 'comparison' | 'trend';
  sections: Omit<ReportSection, 'id' | 'position'>[];
  preview?: {
    thumbnail: string;
    description: string;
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

interface ReportBuilderProps {
  reports: Report[];
  currentReport?: Report;
  onReportChange: (report: Report) => void;
  onCreateReport: (template?: Partial<Report>) => void;
  onDeleteReport: (reportId: string) => void;
  onDuplicateReport: (reportId: string) => void;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'market-analysis',
    title: 'Bangkok F&B Market Analysis',
    description: '4Ps comprehensive analysis: Product, Place, Price, and Promotion',
    icon: BarChart3,
    color: 'bg-blue-500',
    type: 'analysis',
    sections: [
      {
        type: 'text',
        title: 'Executive Summary',
        content: {
          text: 'Bangkok F&B market analysis covering 1,500+ restaurants across 15 districts with focus on cuisine trends, pricing strategies, and customer preferences.'
        },
        config: { formatting: { fontSize: 'large', fontWeight: 'bold' } }
      },
      {
        type: 'metric',
        title: 'Key Performance Indicators',
        content: {
          metrics: [
            { label: 'Total Restaurants', value: '1,547', change: '+12%' },
            { label: 'Avg Rating', value: '4.2', change: '+0.3' },
            { label: 'Avg Price (THB)', value: '₿450', change: '+8%' },
            { label: 'Growth Rate', value: '15.2%', change: '+2.1%' }
          ]
        }
      },
      {
        type: 'chart',
        title: 'Product Mix Analysis',
        content: {},
        config: {
          chartType: 'pie',
          dataSource: 'cuisine_distribution',
          formatting: { showPercentages: true, colorScheme: 'modern' }
        }
      },
      {
        type: 'chart',
        title: 'Geographic Distribution (Place)',
        content: {},
        config: {
          chartType: 'bar',
          dataSource: 'district_performance',
          formatting: { orientation: 'horizontal', showValues: true }
        }
      },
      {
        type: 'table',
        title: 'Price Analysis by District',
        content: {
          headers: ['District', 'Avg Price (THB)', 'Price Range', 'Market Position'],
          rows: [
            ['Sukhumvit', '₿650', '₿300-1,200', 'Premium'],
            ['Siam', '₿580', '₿250-1,000', 'Mid-Premium'],
            ['Silom', '₿520', '₿200-900', 'Mid-Market'],
            ['Chatuchak', '₿380', '₿150-600', 'Mass Market'],
            ['Thonglor', '₿720', '₿400-1,500', 'Luxury']
          ]
        }
      },
      {
        type: 'chart',
        title: 'Promotion Effectiveness',
        content: {},
        config: {
          chartType: 'line',
          dataSource: 'social_media_impact',
          formatting: { showTrend: true, annotations: true }
        }
      }
    ]
  },
  {
    id: 'district-performance',
    title: 'Bangkok District Performance Dashboard',
    description: 'Real-time dashboard for restaurant performance across Bangkok districts',
    icon: Map,
    color: 'bg-green-500',
    type: 'dashboard',
    sections: [
      {
        type: 'metric',
        title: 'Top Performing Districts',
        content: {
          metrics: [
            { label: 'Highest Revenue', value: 'Thonglor', subtext: '₿2.3M monthly' },
            { label: 'Best Growth', value: 'Sukhumvit', subtext: '+18% YoY' },
            { label: 'Most Restaurants', value: 'Siam', subtext: '247 venues' }
          ]
        }
      },
      {
        type: 'chart',
        title: 'Revenue by District (THB)',
        content: {},
        config: {
          chartType: 'bar',
          dataSource: 'district_revenue',
          formatting: { currency: 'THB', showTargets: true }
        }
      },
      {
        type: 'chart',
        title: 'Customer Density Heatmap',
        content: {},
        config: {
          chartType: 'area',
          dataSource: 'customer_density',
          formatting: { heatmap: true, geographic: true }
        }
      },
      {
        type: 'table',
        title: 'District Performance Metrics',
        content: {
          headers: ['District', 'Restaurants', 'Avg Rating', 'Revenue', 'Growth'],
          rows: [
            ['Thonglor', '89', '4.5', '₿2.3M', '+22%'],
            ['Sukhumvit', '156', '4.3', '₿1.8M', '+18%'],
            ['Siam', '247', '4.2', '₿1.6M', '+15%'],
            ['Silom', '134', '4.1', '₿1.4M', '+12%'],
            ['Chatuchak', '203', '3.9', '₿980K', '+8%']
          ]
        }
      }
    ]
  },
  {
    id: 'revenue-trends',
    title: 'Revenue Trends & Forecasting',
    description: 'Time-series analysis with predictive modeling for revenue optimization',
    icon: TrendingUp,
    color: 'bg-purple-500',
    type: 'trend',
    sections: [
      {
        type: 'chart',
        title: 'Monthly Revenue Trends',
        content: {},
        config: {
          chartType: 'line',
          dataSource: 'monthly_revenue',
          formatting: { showForecast: true, confidenceInterval: true }
        }
      },
      {
        type: 'chart',
        title: 'Seasonal Pattern Analysis',
        content: {},
        config: {
          chartType: 'area',
          dataSource: 'seasonal_patterns',
          formatting: { stackedAreas: true, highlightPeaks: true }
        }
      },
      {
        type: 'metric',
        title: 'Revenue Growth Metrics',
        content: {
          metrics: [
            { label: 'YoY Growth', value: '15.2%', change: '+2.1%' },
            { label: 'QoQ Growth', value: '8.7%', change: '+1.3%' },
            { label: 'Monthly Growth', value: '2.3%', change: '+0.5%' },
            { label: 'Forecast Accuracy', value: '92.4%', change: '+1.8%' }
          ]
        }
      },
      {
        type: 'chart',
        title: '12-Month Revenue Forecast',
        content: {},
        config: {
          chartType: 'line',
          dataSource: 'revenue_forecast',
          formatting: { predictiveModel: 'ARIMA', showConfidence: true }
        }
      }
    ]
  },
  {
    id: 'competitive-analysis',
    title: 'Competitive Landscape Analysis',
    description: 'Market positioning and competitive intelligence dashboard',
    icon: Target,
    color: 'bg-orange-500',
    type: 'comparison',
    sections: [
      {
        type: 'chart',
        title: 'Market Share by Cuisine',
        content: {},
        config: {
          chartType: 'pie',
          dataSource: 'market_share',
          formatting: { showCompetitors: true, highlightTop5: true }
        }
      },
      {
        type: 'chart',
        title: 'Price vs Quality Positioning',
        content: {},
        config: {
          chartType: 'scatter',
          dataSource: 'price_quality_matrix',
          formatting: { quadrants: true, competitorLabels: true }
        }
      },
      {
        type: 'table',
        title: 'Top Competitor Analysis',
        content: {
          headers: ['Restaurant', 'Cuisine', 'Rating', 'Price Range', 'Market Share'],
          rows: [
            ['Gaggan Anand', 'Modern Indian', '4.8', '₿4,000-6,000', '2.1%'],
            ['Le Du', 'Modern Thai', '4.7', '₿3,500-5,000', '1.8%'],
            ['Blue Elephant', 'Traditional Thai', '4.5', '₿800-1,500', '3.2%'],
            ['Sirocco', 'International', '4.6', '₿2,000-3,500', '1.5%']
          ]
        }
      },
      {
        type: 'metric',
        title: 'Competitive Metrics',
        content: {
          metrics: [
            { label: 'Market Leaders', value: '12', subtext: 'Premium segment' },
            { label: 'Avg Competitor Rating', value: '4.3', change: '+0.2' },
            { label: 'Price Premium', value: '23%', subtext: 'vs market avg' },
            { label: 'Market Concentration', value: '35%', subtext: 'Top 20 players' }
          ]
        }
      }
    ]
  }
];

const COMPONENT_TYPES: ComponentType[] = [
  {
    id: 'text',
    name: 'Text Block',
    icon: Type,
    type: 'text',
    description: 'Add formatted text, headings, and descriptions',
    defaultConfig: { fontSize: 'medium', alignment: 'left' }
  },
  {
    id: 'chart',
    name: 'Chart',
    icon: BarChart3,
    type: 'chart',
    description: 'Data visualization charts and graphs',
    defaultConfig: { chartType: 'bar', responsive: true }
  },
  {
    id: 'metric',
    name: 'Metrics',
    icon: Activity,
    type: 'metric',
    description: 'Key performance indicators and statistics',
    defaultConfig: { layout: 'grid', showChange: true }
  },
  {
    id: 'table',
    name: 'Data Table',
    icon: Table,
    type: 'table',
    description: 'Structured data in table format',
    defaultConfig: { sortable: true, filterable: false }
  },
  {
    id: 'divider',
    name: 'Section Divider',
    icon: Grid,
    type: 'divider',
    description: 'Visual separator between sections',
    defaultConfig: { style: 'line', thickness: 'medium' }
  }
];

export function ReportBuilder({
  reports,
  currentReport,
  onReportChange,
  onCreateReport,
  onDeleteReport,
  onDuplicateReport
}: ReportBuilderProps) {
  const [view, setView] = useState<'gallery' | 'builder'>('gallery');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter(report =>
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [reports, searchTerm]);

  const handleCreateFromTemplate = useCallback((template: ReportTemplate) => {
    const newReport: Partial<Report> = {
      title: template.title,
      description: template.description,
      type: template.type,
      sections: template.sections.map((section, index) => ({
        id: `section-${Date.now()}-${index}`,
        type: section.type,
        title: section.title,
        content: section.content || {},
        position: {
          x: 0,
          y: index * 250,
          width: 12,
          height: section.type === 'text' ? 2 : section.type === 'metric' ? 3 : 4
        },
        config: section.config
      }))
    };
    onCreateReport(newReport);
    setView('builder');
  }, [onCreateReport]);

  const handleCreateBlank = useCallback(() => {
    onCreateReport();
    setView('builder');
  }, [onCreateReport]);

  if (view === 'builder' && currentReport) {
    return (
      <AdvancedReportEditor
        report={currentReport}
        onReportChange={onReportChange}
        onBack={() => setView('gallery')}
        componentTypes={COMPONENT_TYPES}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Report Builder</h2>
          <p className="text-muted-foreground">
            Create professional Bangkok F&B market reports with drag-and-drop components
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search reports..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
          <Button onClick={handleCreateBlank}>
            <Plus className="w-4 h-4 mr-2" />
            Blank Report
          </Button>
        </div>
      </div>

      {/* Templates Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Professional Templates</h3>
          <Badge variant="secondary">{REPORT_TEMPLATES.length} templates</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {REPORT_TEMPLATES.map((template) => (
            <Card
              key={template.id}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 group"
              onClick={() => handleCreateFromTemplate(template)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={cn(
                    "w-12 h-12 rounded-lg flex items-center justify-center mb-3",
                    template.color
                  )}>
                    <template.icon className="w-6 h-6 text-white" />
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {template.type}
                  </Badge>
                </div>
                <CardTitle className="group-hover:text-primary transition-colors">
                  {template.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {template.description}
                </p>
                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">
                    Includes {template.sections.length} sections:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {template.sections.slice(0, 3).map((section, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {section.type === 'chart' ? 'Chart' :
                         section.type === 'metric' ? 'KPIs' :
                         section.type === 'table' ? 'Table' :
                         section.type === 'text' ? 'Text' : section.type}
                      </Badge>
                    ))}
                    {template.sections.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{template.sections.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  className="w-full mt-4 opacity-0 group-hover:opacity-100 transition-opacity"
                  variant="default"
                >
                  Use This Template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Existing Reports */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Your Reports</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="w-16 h-16 text-muted-foreground mb-4" />
              <h4 className="text-lg font-medium mb-2">
                {searchTerm ? 'No reports match your search' : 'No reports yet'}
              </h4>
              <p className="text-muted-foreground text-center mb-6">
                {searchTerm
                  ? 'Try adjusting your search terms or create a new report.'
                  : 'Get started by creating your first report from a template or building from scratch.'
                }
              </p>
              {!searchTerm && (
                <div className="flex gap-2">
                  <Button onClick={handleCreateBlank} variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Blank Report
                  </Button>
                  <Button onClick={() => handleCreateFromTemplate(REPORT_TEMPLATES[0])}>
                    Use Template
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReports.map((report) => (
              <Card key={report.id} className="group hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base mb-1">{report.title}</CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {report.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onReportChange(report);
                          setView('builder');
                        }}
                      >
                        <Edit3 className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDuplicateReport(report.id)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteReport(report.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                    <Badge variant="outline" className="capitalize text-xs">
                      {report.type}
                    </Badge>
                    <span>{report.lastModified.toLocaleDateString()}</span>
                  </div>
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">
                      {report.sections.length} section{report.sections.length !== 1 ? 's' : ''}
                    </div>
                    <div className="flex gap-1">
                      {report.sections.slice(0, 3).map((section) => (
                        <div
                          key={section.id}
                          className="w-2 h-2 rounded-full bg-primary/20"
                        />
                      ))}
                      {report.sections.length > 3 && (
                        <div className="text-xs text-muted-foreground">
                          +{report.sections.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      onReportChange(report);
                      setView('builder');
                    }}
                  >
                    <Eye className="w-3 h-3 mr-2" />
                    Open Report
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Simple Report Editor Component
function ReportEditor({
  report,
  onReportChange,
  onBack
}: {
  report: Report;
  onReportChange: (report: Report) => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            ← Back to Reports
          </Button>
          <div>
            <h2 className="text-xl font-bold">{report.title}</h2>
            <p className="text-sm text-muted-foreground">{report.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">Preview</Button>
          <Button>Save Changes</Button>
        </div>
      </div>

      <div className="flex-1 bg-muted/20 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Report Builder</h3>
          <p className="text-muted-foreground mb-4">
            Drag and drop components to build your report
          </p>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Component
          </Button>
        </div>
      </div>
    </div>
  );
}