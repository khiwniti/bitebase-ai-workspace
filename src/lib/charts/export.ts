import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export interface ExportOptions {
  filename?: string;
  quality?: number;
  backgroundColor?: string;
  scale?: number;
  width?: number;
  height?: number;
}

export class ChartExporter {
  /**
   * Export chart as PNG image
   */
  static async exportToPNG(
    element: HTMLElement,
    options: ExportOptions = {}
  ): Promise<void> {
    const {
      filename = 'chart.png',
      quality = 1,
      backgroundColor = '#ffffff',
      scale = 2
    } = options;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor,
        scale,
        useCORS: true,
        allowTaint: true,
        logging: false
      });

      // Create download link
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png', quality);
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('PNG export failed:', error);
      throw new Error('Failed to export chart as PNG');
    }
  }

  /**
   * Export chart as PDF
   */
  static async exportToPDF(
    element: HTMLElement,
    options: ExportOptions = {}
  ): Promise<void> {
    const {
      filename = 'chart.pdf',
      backgroundColor = '#ffffff',
      scale = 2
    } = options;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor,
        scale,
        useCORS: true,
        allowTaint: true,
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(filename);
    } catch (error) {
      console.error('PDF export failed:', error);
      throw new Error('Failed to export chart as PDF');
    }
  }

  /**
   * Export chart as SVG
   */
  static async exportToSVG(
    element: HTMLElement,
    options: ExportOptions = {}
  ): Promise<void> {
    const {
      filename = 'chart.svg',
      width,
      height
    } = options;

    try {
      // Clone the element to avoid modifying the original
      const clonedElement = element.cloneNode(true) as HTMLElement;
      
      // Get computed styles
      const computedStyle = window.getComputedStyle(element);
      const elementWidth = width || parseInt(computedStyle.width);
      const elementHeight = height || parseInt(computedStyle.height);

      // Create SVG wrapper
      const svgWrapper = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svgWrapper.setAttribute('width', elementWidth.toString());
      svgWrapper.setAttribute('height', elementHeight.toString());
      svgWrapper.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

      // Create foreignObject to contain HTML content
      const foreignObject = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
      foreignObject.setAttribute('width', '100%');
      foreignObject.setAttribute('height', '100%');
      foreignObject.appendChild(clonedElement);
      svgWrapper.appendChild(foreignObject);

      // Serialize SVG
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgWrapper);

      // Create download link
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('SVG export failed:', error);
      throw new Error('Failed to export chart as SVG');
    }
  }

  /**
   * Export chart data as CSV
   */
  static exportDataToCSV(
    data: any[],
    options: ExportOptions = {}
  ): void {
    const { filename = 'chart-data.csv' } = options;

    if (!data || data.length === 0) {
      throw new Error('No data to export');
    }

    try {
      // Get headers from first object
      const headers = Object.keys(data[0]);
      
      // Create CSV content
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Escape commas and quotes in values
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          }).join(',')
        )
      ].join('\n');

      // Create download link
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('CSV export failed:', error);
      throw new Error('Failed to export data as CSV');
    }
  }

  /**
   * Export chart data as JSON
   */
  static exportDataToJSON(
    data: any[],
    options: ExportOptions = {}
  ): void {
    const { filename = 'chart-data.json' } = options;

    try {
      const jsonContent = JSON.stringify(data, null, 2);
      
      // Create download link
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('JSON export failed:', error);
      throw new Error('Failed to export data as JSON');
    }
  }

  /**
   * Get chart as base64 image data
   */
  static async getChartAsBase64(
    element: HTMLElement,
    format: 'png' | 'jpeg' = 'png',
    quality: number = 1
  ): Promise<string> {
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false
      });

      return canvas.toDataURL(`image/${format}`, quality);
    } catch (error) {
      console.error('Base64 conversion failed:', error);
      throw new Error('Failed to convert chart to base64');
    }
  }

  /**
   * Copy chart to clipboard
   */
  static async copyChartToClipboard(element: HTMLElement): Promise<void> {
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false
      });

      // Convert canvas to blob
      return new Promise((resolve, reject) => {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            reject(new Error('Failed to create blob from canvas'));
            return;
          }

          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            resolve();
          } catch (error) {
            reject(new Error('Failed to copy to clipboard'));
          }
        });
      });
    } catch (error) {
      console.error('Clipboard copy failed:', error);
      throw new Error('Failed to copy chart to clipboard');
    }
  }
}

// Utility function to check if export libraries are available
export function checkExportDependencies(): {
  html2canvas: boolean;
  jsPDF: boolean;
  clipboardAPI: boolean;
} {
  return {
    html2canvas: typeof html2canvas !== 'undefined',
    jsPDF: typeof jsPDF !== 'undefined',
    clipboardAPI: 'clipboard' in navigator && 'write' in navigator.clipboard
  };
}

// Mock implementations for development (when libraries aren't available)
export class MockChartExporter {
  static async exportToPNG(element: HTMLElement, options: ExportOptions = {}): Promise<void> {
    console.log('Mock PNG export:', { element, options });
    alert('PNG export would happen here (mock)');
  }

  static async exportToPDF(element: HTMLElement, options: ExportOptions = {}): Promise<void> {
    console.log('Mock PDF export:', { element, options });
    alert('PDF export would happen here (mock)');
  }

  static async exportToSVG(element: HTMLElement, options: ExportOptions = {}): Promise<void> {
    console.log('Mock SVG export:', { element, options });
    alert('SVG export would happen here (mock)');
  }

  static exportDataToCSV(data: any[], options: ExportOptions = {}): void {
    console.log('Mock CSV export:', { data, options });
    alert('CSV export would happen here (mock)');
  }

  static exportDataToJSON(data: any[], options: ExportOptions = {}): void {
    console.log('Mock JSON export:', { data, options });
    alert('JSON export would happen here (mock)');
  }
}

// Export the appropriate implementation based on availability
const dependencies = checkExportDependencies();
export const ChartExport = dependencies.html2canvas && dependencies.jsPDF 
  ? ChartExporter 
  : MockChartExporter;