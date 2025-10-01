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
   * Export chart as PNG image (simplified version)
   */
  static async exportToPNG(
    element: HTMLElement,
    options: ExportOptions = {}
  ): Promise<void> {
    const { filename = 'chart.png' } = options;
    
    // For now, show a placeholder message
    console.log('PNG export requested for:', element);
    alert(`PNG export would save as ${filename} (feature coming soon)`);
  }

  /**
   * Export chart as PDF (simplified version)
   */
  static async exportToPDF(
    element: HTMLElement,
    options: ExportOptions = {}
  ): Promise<void> {
    const { filename = 'chart.pdf' } = options;
    
    // For now, show a placeholder message
    console.log('PDF export requested for:', element);
    alert(`PDF export would save as ${filename} (feature coming soon)`);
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
   * Get chart as base64 image data (simplified)
   */
  static async getChartAsBase64(
    element: HTMLElement,
    format: 'png' | 'jpeg' = 'png',
    quality: number = 1
  ): Promise<string> {
    // For now, return a placeholder
    console.log('Base64 conversion requested for:', element);
    return 'data:image/png;base64,placeholder';
  }

  /**
   * Copy chart to clipboard (simplified)
   */
  static async copyChartToClipboard(element: HTMLElement): Promise<void> {
    console.log('Clipboard copy requested for:', element);
    alert('Copy to clipboard feature coming soon');
  }
}

// Simplified export function
export const ChartExport = ChartExporter;