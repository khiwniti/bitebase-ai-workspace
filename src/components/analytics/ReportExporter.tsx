import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  Download, 
  Share2, 
  Mail, 
  Link, 
  FileText, 
  Image, 
  FileSpreadsheet,
  Loader2
} from 'lucide-react';
import { GeneratedReport } from '@/lib/analytics/templates';

interface ReportExporterProps {
  report: GeneratedReport;
  onExport?: (format: ExportFormat, options: ExportOptions) => Promise<void>;
  onShare?: (method: ShareMethod, options: ShareOptions) => Promise<void>;
  className?: string;
}

export type ExportFormat = 'pdf' | 'excel' | 'csv' | 'json' | 'png';
export type ShareMethod = 'email' | 'link' | 'embed';

export interface ExportOptions {
  includeCharts?: boolean;
  includeRawData?: boolean;
  filename?: string;
  quality?: 'low' | 'medium' | 'high';
}

export interface ShareOptions {
  recipients?: string[];
  message?: string;
  expiresIn?: number; // days
  allowDownload?: boolean;
  requireAuth?: boolean;
}

export function ReportExporter({
  report,
  onExport,
  onShare,
  className
}: ReportExporterProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');
  const [shareMethod, setShareMethod] = useState<ShareMethod>('link');

  const handleExport = async (format: ExportFormat) => {
    setIsExporting(true);
    setExportFormat(format);

    try {
      const options: ExportOptions = {
        includeCharts: true,
        includeRawData: format === 'excel' || format === 'csv',
        filename: `${report.template.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}`,
        quality: 'high'
      };

      if (onExport) {
        await onExport(format, options);
      } else {
        await defaultExport(report, format, options);
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async (method: ShareMethod) => {
    setIsSharing(true);
    setShareMethod(method);

    try {
      const options: ShareOptions = {
        expiresIn: 30,
        allowDownload: true,
        requireAuth: false
      };

      if (onShare) {
        await onShare(method, options);
      } else {
        await defaultShare(report, method, options);
      }
    } catch (error) {
      console.error('Share failed:', error);
      alert('Share failed. Please try again.');
    } finally {
      setIsSharing(false);
    }
  };

  const exportFormats = [
    {
      format: 'pdf' as ExportFormat,
      label: 'PDF Report',
      description: 'Complete report with charts and formatting',
      icon: FileText,
      color: 'text-red-600'
    },
    {
      format: 'excel' as ExportFormat,
      label: 'Excel Workbook',
      description: 'Data tables with charts in Excel format',
      icon: FileSpreadsheet,
      color: 'text-green-600'
    },
    {
      format: 'csv' as ExportFormat,
      label: 'CSV Data',
      description: 'Raw data in comma-separated format',
      icon: FileSpreadsheet,
      color: 'text-blue-600'
    },
    {
      format: 'png' as ExportFormat,
      label: 'PNG Image',
      description: 'High-quality image of the report',
      icon: Image,
      color: 'text-purple-600'
    },
    {
      format: 'json' as ExportFormat,
      label: 'JSON Data',
      description: 'Structured data in JSON format',
      icon: FileText,
      color: 'text-orange-600'
    }
  ];

  const shareOptions = [
    {
      method: 'link' as ShareMethod,
      label: 'Share Link',
      description: 'Generate a shareable link to the report',
      icon: Link,
      color: 'text-blue-600'
    },
    {
      method: 'email' as ShareMethod,
      label: 'Email Report',
      description: 'Send report via email',
      icon: Mail,
      color: 'text-green-600'
    },
    {
      method: 'embed' as ShareMethod,
      label: 'Embed Code',
      description: 'Get HTML embed code for websites',
      icon: Share2,
      color: 'text-purple-600'
    }
  ];

  return (
    <div className={cn("space-y-6", className)}>
      {/* Export Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Report
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {exportFormats.map((format) => (
            <Button
              key={format.format}
              variant="outline"
              className="h-auto p-4 flex flex-col items-start gap-2 hover:bg-muted/50"
              onClick={() => handleExport(format.format)}
              disabled={isExporting && exportFormat === format.format}
            >
              <div className="flex items-center gap-2 w-full">
                <format.icon className={cn("w-4 h-4", format.color)} />
                <span className="font-medium">{format.label}</span>
                {isExporting && exportFormat === format.format && (
                  <Loader2 className="w-4 h-4 animate-spin ml-auto" />
                )}
              </div>
              <p className="text-xs text-muted-foreground text-left">
                {format.description}
              </p>
            </Button>
          ))}
        </div>
      </div>

      {/* Share Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Share2 className="w-5 h-5" />
          Share Report
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {shareOptions.map((option) => (
            <Button
              key={option.method}
              variant="outline"
              className="h-auto p-4 flex flex-col items-start gap-2 hover:bg-muted/50"
              onClick={() => handleShare(option.method)}
              disabled={isSharing && shareMethod === option.method}
            >
              <div className="flex items-center gap-2 w-full">
                <option.icon className={cn("w-4 h-4", option.color)} />
                <span className="font-medium">{option.label}</span>
                {isSharing && shareMethod === option.method && (
                  <Loader2 className="w-4 h-4 animate-spin ml-auto" />
                )}
              </div>
              <p className="text-xs text-muted-foreground text-left">
                {option.description}
              </p>
            </Button>
          ))}
        </div>
      </div>

      {/* Report Info */}
      <div className="bg-muted/30 rounded-lg p-4">
        <h4 className="font-medium mb-2">Report Information</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Template:</span>
            <p className="font-medium">{report.template.name}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Generated:</span>
            <p className="font-medium">
              {report.metadata.generatedAt.toLocaleDateString()}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground">Data Points:</span>
            <p className="font-medium">{report.metadata.dataCount.toLocaleString()}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Sections:</span>
            <p className="font-medium">{report.results.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Default export implementations
async function defaultExport(
  report: GeneratedReport,
  format: ExportFormat,
  options: ExportOptions
): Promise<void> {
  switch (format) {
    case 'json':
      exportAsJSON(report, options);
      break;
    case 'csv':
      exportAsCSV(report, options);
      break;
    case 'pdf':
      alert('PDF export requires additional setup. This is a mock implementation.');
      break;
    case 'excel':
      alert('Excel export requires additional setup. This is a mock implementation.');
      break;
    case 'png':
      alert('PNG export requires additional setup. This is a mock implementation.');
      break;
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}

function exportAsJSON(report: GeneratedReport, options: ExportOptions): void {
  const exportData = {
    template: report.template,
    results: report.results,
    metadata: report.metadata,
    exportOptions: options,
    exportedAt: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], {
    type: 'application/json'
  });

  downloadBlob(blob, `${options.filename}.json`);
}

function exportAsCSV(report: GeneratedReport, options: ExportOptions): void {
  // Extract tabular data from report results
  const csvData: any[] = [];
  
  report.results.forEach(result => {
    if (result.section.type === 'table' && Array.isArray(result.data)) {
      csvData.push(...result.data);
    } else if (result.chartData && Array.isArray(result.chartData)) {
      csvData.push(...result.chartData);
    }
  });

  if (csvData.length === 0) {
    alert('No tabular data available for CSV export.');
    return;
  }

  // Convert to CSV
  const headers = Object.keys(csvData[0]);
  const csvContent = [
    headers.join(','),
    ...csvData.map(row =>
      headers.map(header => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',')
          ? `"${value.replace(/"/g, '""')}"`
          : value;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  downloadBlob(blob, `${options.filename}.csv`);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Default share implementations
async function defaultShare(
  report: GeneratedReport,
  method: ShareMethod,
  options: ShareOptions
): Promise<void> {
  switch (method) {
    case 'link':
      await shareAsLink(report, options);
      break;
    case 'email':
      await shareViaEmail(report, options);
      break;
    case 'embed':
      await generateEmbedCode(report, options);
      break;
    default:
      throw new Error(`Unsupported share method: ${method}`);
  }
}

async function shareAsLink(report: GeneratedReport, options: ShareOptions): Promise<void> {
  // In a real implementation, this would upload the report and return a shareable URL
  const mockUrl = `https://bitebase.app/reports/${report.template.id}/${Date.now()}`;
  
  if (navigator.share) {
    await navigator.share({
      title: report.template.name,
      text: report.template.description,
      url: mockUrl
    });
  } else {
    await navigator.clipboard.writeText(mockUrl);
    alert('Report link copied to clipboard!');
  }
}

async function shareViaEmail(report: GeneratedReport, options: ShareOptions): Promise<void> {
  const subject = encodeURIComponent(`Bangkok F&B Report: ${report.template.name}`);
  const body = encodeURIComponent(
    `I'm sharing a Bangkok F&B analytics report with you.\n\n` +
    `Report: ${report.template.name}\n` +
    `Description: ${report.template.description}\n` +
    `Generated: ${report.metadata.generatedAt.toLocaleDateString()}\n\n` +
    `View the full report at: [Report Link]\n\n` +
    `Best regards`
  );

  const mailtoUrl = `mailto:?subject=${subject}&body=${body}`;
  window.open(mailtoUrl);
}

async function generateEmbedCode(report: GeneratedReport, options: ShareOptions): Promise<void> {
  const embedCode = `<iframe 
  src="https://bitebase.app/embed/reports/${report.template.id}/${Date.now()}" 
  width="100%" 
  height="600" 
  frameborder="0">
</iframe>`;

  await navigator.clipboard.writeText(embedCode);
  alert('Embed code copied to clipboard!');
}