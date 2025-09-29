import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DollarSign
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
  type: 'text' | 'chart' | 'table' | 'metric';
  title: string;
  content: any;
  position: { x: number; y: number; width: number; height: number };
}

interface ReportBuilderProps {
  reports: Report[];
  currentReport?: Report;
  onReportChange: (report: Report) => void;
  onCreateReport: (template?: Partial<Report>) => void;
  onDeleteReport: (reportId: string) => void;
  onDuplicateReport: (reportId: string) => void;
}

const REPORT_TEMPLATES = [
  {
    id: 'market-analysis',
    title: '4Ps Market Analysis',
    description: 'Comprehensive analysis across Product, Place, Price, and Promotion',
    icon: BarChart3,
    color: 'bg-blue-500',
    type: 'analysis' as const,
    sections: [
      { type: 'text', title: 'Executive Summary' },
      { type: 'chart', title: 'Product Performance' },
      { type: 'chart', title: 'Geographic Distribution' },
      { type: 'table', title: 'Price Analysis' },
      { type: 'chart', title: 'Promotion Effectiveness' }
    ]
  },
  {
    id: 'district-performance',
    title: 'Bangkok District Performance',
    description: 'Geographic analysis of restaurant performance by district',
    icon: Map,
    color: 'bg-green-500',
    type: 'dashboard' as const,
    sections: [
      { type: 'metric', title: 'Top Performing Districts' },
      { type: 'chart', title: 'Revenue by District' },
      { type: 'chart', title: 'Customer Density Map' },
      { type: 'table', title: 'District Comparison' }
    ]
  },
  {
    id: 'revenue-trends',
    title: 'Revenue Trends Analysis',
    description: 'Time-series analysis of revenue patterns and forecasting',
    icon: TrendingUp,
    color: 'bg-purple-500',
    type: 'trend' as const,
    sections: [
      { type: 'chart', title: 'Revenue Over Time' },
      { type: 'chart', title: 'Seasonal Patterns' },
      { type: 'metric', title: 'Growth Metrics' },
      { type: 'chart', title: 'Forecast' }
    ]
  },
  {
    id: 'financial-dashboard',
    title: 'Financial Dashboard',
    description: 'Real-time financial metrics and KPIs for restaurant performance',
    icon: DollarSign,
    color: 'bg-orange-500',
    type: 'dashboard' as const,
    sections: [
      { type: 'metric', title: 'Key Metrics' },
      { type: 'chart', title: 'Daily Revenue' },
      { type: 'chart', title: 'Cost Analysis' },
      { type: 'table', title: 'Profit Margins' }
    ]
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
  const [searchTerm, setSearchTerm] = useState('');\n\n  const filteredReports = reports.filter(report =>\n    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||\n    report.description.toLowerCase().includes(searchTerm.toLowerCase())\n  );\n\n  const handleCreateFromTemplate = useCallback((template: typeof REPORT_TEMPLATES[0]) => {\n    const newReport: Partial<Report> = {\n      title: template.title,\n      description: template.description,\n      type: template.type,\n      sections: template.sections.map((section, index) => ({\n        id: `section-${index}`,\n        type: section.type as any,\n        title: section.title,\n        content: {},\n        position: { x: 0, y: index * 200, width: 12, height: 4 }\n      }))\n    };\n    onCreateReport(newReport);\n    setView('builder');\n  }, [onCreateReport]);\n\n  const handleCreateBlank = useCallback(() => {\n    onCreateReport();\n    setView('builder');\n  }, [onCreateReport]);\n\n  if (view === 'builder' && currentReport) {\n    return (\n      <ReportEditor\n        report={currentReport}\n        onReportChange={onReportChange}\n        onBack={() => setView('gallery')}\n      />\n    );\n  }\n\n  return (\n    <div className=\"flex flex-col h-full\">\n      {/* Header */}\n      <div className=\"flex items-center justify-between mb-6\">\n        <div>\n          <h2 className=\"text-2xl font-bold\">Reports</h2>\n          <p className=\"text-muted-foreground\">\n            Create comprehensive reports and dashboards for Bangkok F&B analytics\n          </p>\n        </div>\n        <div className=\"flex items-center gap-2\">\n          <Input\n            placeholder=\"Search reports...\"\n            value={searchTerm}\n            onChange={(e) => setSearchTerm(e.target.value)}\n            className=\"w-64\"\n          />\n          <Button onClick={handleCreateBlank}>\n            <Plus className=\"w-4 h-4 mr-2\" />\n            New Report\n          </Button>\n        </div>\n      </div>\n\n      {/* Templates Section */}\n      <div className=\"mb-8\">\n        <h3 className=\"text-lg font-semibold mb-4\">Report Templates</h3>\n        <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4\">\n          {REPORT_TEMPLATES.map((template) => (\n            <div\n              key={template.id}\n              className=\"bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow cursor-pointer group\"\n              onClick={() => handleCreateFromTemplate(template)}\n            >\n              <div className={cn(\n                \"w-12 h-12 rounded-lg flex items-center justify-center mb-3\",\n                template.color\n              )}>\n                <template.icon className=\"w-6 h-6 text-white\" />\n              </div>\n              <h4 className=\"font-semibold mb-2 group-hover:text-primary transition-colors\">\n                {template.title}\n              </h4>\n              <p className=\"text-sm text-muted-foreground mb-3\">\n                {template.description}\n              </p>\n              <div className=\"flex items-center justify-between\">\n                <span className=\"text-xs bg-muted px-2 py-1 rounded capitalize\">\n                  {template.type}\n                </span>\n                <Button variant=\"ghost\" size=\"sm\" className=\"opacity-0 group-hover:opacity-100 transition-opacity\">\n                  Use Template\n                </Button>\n              </div>\n            </div>\n          ))}\n        </div>\n      </div>\n\n      {/* Existing Reports */}\n      <div className=\"flex-1\">\n        <div className=\"flex items-center justify-between mb-4\">\n          <h3 className=\"text-lg font-semibold\">Your Reports</h3>\n          <span className=\"text-sm text-muted-foreground\">\n            {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}\n          </span>\n        </div>\n\n        {filteredReports.length === 0 ? (\n          <div className=\"flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-lg\">\n            <FileText className=\"w-12 h-12 text-muted-foreground mb-4\" />\n            <h4 className=\"text-lg font-medium mb-2\">No reports found</h4>\n            <p className=\"text-muted-foreground text-center mb-4\">\n              {searchTerm ? 'No reports match your search.' : 'Create your first report to get started.'}\n            </p>\n            {!searchTerm && (\n              <Button onClick={handleCreateBlank}>\n                <Plus className=\"w-4 h-4 mr-2\" />\n                Create Report\n              </Button>\n            )}\n          </div>\n        ) : (\n          <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4\">\n            {filteredReports.map((report) => (\n              <div\n                key={report.id}\n                className=\"bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow group\"\n              >\n                <div className=\"flex items-start justify-between mb-3\">\n                  <div className=\"flex-1\">\n                    <h4 className=\"font-semibold mb-1\">{report.title}</h4>\n                    <p className=\"text-sm text-muted-foreground line-clamp-2\">\n                      {report.description}\n                    </p>\n                  </div>\n                  <div className=\"flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity\">\n                    <Button\n                      variant=\"ghost\"\n                      size=\"sm\"\n                      onClick={() => {\n                        onReportChange(report);\n                        setView('builder');\n                      }}\n                    >\n                      <Edit3 className=\"w-3 h-3\" />\n                    </Button>\n                    <Button\n                      variant=\"ghost\"\n                      size=\"sm\"\n                      onClick={() => onDuplicateReport(report.id)}\n                    >\n                      <Copy className=\"w-3 h-3\" />\n                    </Button>\n                    <Button\n                      variant=\"ghost\"\n                      size=\"sm\"\n                      onClick={() => onDeleteReport(report.id)}\n                    >\n                      <Trash2 className=\"w-3 h-3\" />\n                    </Button>\n                  </div>\n                </div>\n\n                <div className=\"flex items-center justify-between text-xs text-muted-foreground\">\n                  <span className=\"bg-muted px-2 py-1 rounded capitalize\">\n                    {report.type}\n                  </span>\n                  <span>\n                    {report.lastModified.toLocaleDateString()}\n                  </span>\n                </div>\n\n                <div className=\"mt-3 pt-3 border-t border-border\">\n                  <Button\n                    variant=\"outline\"\n                    size=\"sm\"\n                    className=\"w-full\"\n                    onClick={() => {\n                      onReportChange(report);\n                      setView('builder');\n                    }}\n                  >\n                    <Eye className=\"w-3 h-3 mr-2\" />\n                    Open Report\n                  </Button>\n                </div>\n              </div>\n            ))}\n          </div>\n        )}\n      </div>\n    </div>\n  );\n}\n\n// Simple Report Editor Component\nfunction ReportEditor({ \n  report, \n  onReportChange, \n  onBack \n}: { \n  report: Report; \n  onReportChange: (report: Report) => void; \n  onBack: () => void; \n}) {\n  return (\n    <div className=\"flex flex-col h-full\">\n      <div className=\"flex items-center justify-between mb-6\">\n        <div className=\"flex items-center gap-4\">\n          <Button variant=\"ghost\" onClick={onBack}>\n            ← Back to Reports\n          </Button>\n          <div>\n            <h2 className=\"text-xl font-bold\">{report.title}</h2>\n            <p className=\"text-sm text-muted-foreground\">{report.description}</p>\n          </div>\n        </div>\n        <div className=\"flex items-center gap-2\">\n          <Button variant=\"outline\">Preview</Button>\n          <Button>Save Changes</Button>\n        </div>\n      </div>\n\n      <div className=\"flex-1 bg-muted/20 rounded-lg border-2 border-dashed border-border flex items-center justify-center\">\n        <div className=\"text-center\">\n          <FileText className=\"w-16 h-16 text-muted-foreground mx-auto mb-4\" />\n          <h3 className=\"text-lg font-medium mb-2\">Report Builder</h3>\n          <p className=\"text-muted-foreground mb-4\">\n            Drag and drop components to build your report\n          </p>\n          <Button>\n            <Plus className=\"w-4 h-4 mr-2\" />\n            Add Component\n          </Button>\n        </div>\n      </div>\n    </div>\n  );\n}