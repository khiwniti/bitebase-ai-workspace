import { DataColumn, DataRow, Dataset } from '@/lib/state/types';

// Supported file formats
export type ImportFormat = 'csv' | 'json' | 'xlsx';
export type ExportFormat = 'csv' | 'json' | 'xlsx';

// Import/Export interfaces
export interface ImportOptions {
  format: ImportFormat;
  hasHeaders?: boolean;
  delimiter?: string;
  encoding?: string;
  skipRows?: number;
  maxRows?: number;
}

export interface ExportOptions {
  format: ExportFormat;
  includeHeaders?: boolean;
  delimiter?: string;
  selectedColumns?: string[];
  selectedRows?: string[];
}

export interface ImportPreview {
  columns: DataColumn[];
  rows: DataRow[];
  totalRows: number;
  errors: ImportError[];
}

export interface ImportError {
  row: number;
  column?: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ColumnMapping {
  sourceColumn: string;
  targetColumn: string;
  dataType: DataColumn['type'];
  transform?: string;
}

// CSV parsing utilities
export class CSVParser {
  static parse(content: string, options: ImportOptions): ImportPreview {
    const lines = content.split('\n').filter(line => line.trim());
    const errors: ImportError[] = [];
    
    if (lines.length === 0) {
      return {
        columns: [],
        rows: [],
        totalRows: 0,
        errors: [{ row: 0, message: 'File is empty', severity: 'error' }]
      };
    }

    const delimiter = options.delimiter || ',';
    const hasHeaders = options.hasHeaders !== false;
    const skipRows = options.skipRows || 0;
    const maxRows = options.maxRows;

    // Skip initial rows if specified
    const dataLines = lines.slice(skipRows);
    
    if (dataLines.length === 0) {
      return {
        columns: [],
        rows: [],
        totalRows: 0,
        errors: [{ row: 0, message: 'No data rows found', severity: 'error' }]
      };
    }

    // Parse header row
    const headerLine = dataLines[0];
    const headers = this.parseLine(headerLine, delimiter);
    
    // Generate columns
    const columns: DataColumn[] = headers.map((header, index) => ({
      id: `col_${index}`,
      name: hasHeaders ? header.trim() : `Column ${index + 1}`,
      type: 'string', // Will be inferred later
      nullable: true,
      unique: false
    }));

    // Parse data rows
    const dataStartIndex = hasHeaders ? 1 : 0;
    const dataRows = dataLines.slice(dataStartIndex);
    const rowsToProcess = maxRows ? dataRows.slice(0, maxRows) : dataRows;

    const rows: DataRow[] = [];
    
    rowsToProcess.forEach((line, index) => {
      const actualRowIndex = skipRows + dataStartIndex + index;
      
      try {
        const values = this.parseLine(line, delimiter);
        
        if (values.length !== headers.length) {
          errors.push({
            row: actualRowIndex + 1,
            message: `Expected ${headers.length} columns, found ${values.length}`,
            severity: 'warning'
          });
        }

        const rowData: Record<string, any> = {};
        columns.forEach((column, colIndex) => {
          const value = values[colIndex] || '';
          rowData[column.id] = this.parseValue(value, column.type);
        });

        rows.push({
          id: `row_${actualRowIndex}`,
          values: rowData
        });
      } catch (error) {
        errors.push({
          row: actualRowIndex + 1,
          message: `Failed to parse row: ${error instanceof Error ? error.message : 'Unknown error'}`,
          severity: 'error'
        });
      }
    });

    // Infer column types
    this.inferColumnTypes(columns, rows);

    return {
      columns,
      rows,
      totalRows: dataRows.length,
      errors
    };
  }

  private static parseLine(line: string, delimiter: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // Escaped quote
          current += '"';
          i += 2;
        } else {
          // Toggle quote state
          inQuotes = !inQuotes;
          i++;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current);
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }
    
    result.push(current);
    return result;
  }

  private static parseValue(value: string, type: DataColumn['type']): any {
    const trimmed = value.trim();
    
    if (trimmed === '') return null;
    
    switch (type) {
      case 'number':
        const num = parseFloat(trimmed);
        return isNaN(num) ? trimmed : num;
      case 'boolean':
        const lower = trimmed.toLowerCase();
        if (['true', '1', 'yes', 'y'].includes(lower)) return true;
        if (['false', '0', 'no', 'n'].includes(lower)) return false;
        return trimmed;
      case 'date':
        const date = new Date(trimmed);
        return isNaN(date.getTime()) ? trimmed : date;
      case 'currency':
        const currencyMatch = trimmed.match(/[\d,]+\.?\d*/);
        if (currencyMatch) {
          const num = parseFloat(currencyMatch[0].replace(/,/g, ''));
          return isNaN(num) ? trimmed : num;
        }
        return trimmed;
      default:
        return trimmed;
    }
  }

  private static inferColumnTypes(columns: DataColumn[], rows: DataRow[]): void {
    columns.forEach(column => {
      const values = rows.map(row => row.values[column.id]).filter(v => v !== null && v !== '');
      
      if (values.length === 0) {
        column.type = 'string';
        return;
      }

      // Check if all values are numbers
      const numericValues = values.filter(v => !isNaN(parseFloat(String(v))));
      if (numericValues.length === values.length) {
        column.type = 'number';
        return;
      }

      // Check if all values are dates
      const dateValues = values.filter(v => !isNaN(new Date(String(v)).getTime()));
      if (dateValues.length === values.length) {
        column.type = 'date';
        return;
      }

      // Check if all values are booleans
      const booleanValues = values.filter(v => {
        const str = String(v).toLowerCase();
        return ['true', 'false', '1', '0', 'yes', 'no', 'y', 'n'].includes(str);
      });
      if (booleanValues.length === values.length) {
        column.type = 'boolean';
        return;
      }

      // Check if values look like currency
      const currencyValues = values.filter(v => {
        const str = String(v);
        return /^[\$฿€£¥]?[\d,]+\.?\d*$/.test(str) || /^\d+\.?\d*\s*(THB|USD|EUR|GBP|JPY)$/i.test(str);
      });
      if (currencyValues.length > values.length * 0.8) {
        column.type = 'currency';
        return;
      }

      // Default to string
      column.type = 'string';
    });
  }
}

// JSON parsing utilities
export class JSONParser {
  static parse(content: string, options: ImportOptions): ImportPreview {
    const errors: ImportError[] = [];
    
    try {
      const data = JSON.parse(content);
      
      if (!Array.isArray(data)) {
        return {
          columns: [],
          rows: [],
          totalRows: 0,
          errors: [{ row: 0, message: 'JSON must be an array of objects', severity: 'error' }]
        };
      }

      if (data.length === 0) {
        return {
          columns: [],
          rows: [],
          totalRows: 0,
          errors: [{ row: 0, message: 'JSON array is empty', severity: 'error' }]
        };
      }

      // Extract all unique keys from objects
      const allKeys = new Set<string>();
      data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach(key => allKeys.add(key));
        }
      });

      // Generate columns
      const columns: DataColumn[] = Array.from(allKeys).map((key, index) => ({
        id: `col_${index}`,
        name: key,
        type: 'string', // Will be inferred
        nullable: true,
        unique: false
      }));

      // Convert objects to rows
      const maxRows = options.maxRows;
      const dataToProcess = maxRows ? data.slice(0, maxRows) : data;
      
      const rows: DataRow[] = dataToProcess.map((item, index) => {
        const rowData: Record<string, any> = {};
        
        columns.forEach(column => {
          const value = item && typeof item === 'object' ? item[column.name] : null;
          rowData[column.id] = value;
        });

        return {
          id: `row_${index}`,
          values: rowData
        };
      });

      // Infer column types
      CSVParser['inferColumnTypes'](columns, rows);

      return {
        columns,
        rows,
        totalRows: data.length,
        errors
      };
    } catch (error) {
      return {
        columns: [],
        rows: [],
        totalRows: 0,
        errors: [{ 
          row: 0, 
          message: `Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`, 
          severity: 'error' 
        }]
      };
    }
  }
}

// Export utilities
export class DataExporter {
  static exportToCSV(columns: DataColumn[], rows: DataRow[], options: ExportOptions = {}): string {
    const delimiter = options.delimiter || ',';
    const includeHeaders = options.includeHeaders !== false;
    const selectedColumns = options.selectedColumns || columns.map(c => c.id);
    const selectedRows = options.selectedRows;

    // Filter columns
    const exportColumns = columns.filter(col => selectedColumns.includes(col.id));
    
    // Filter rows
    const exportRows = selectedRows 
      ? rows.filter(row => selectedRows.includes(row.id))
      : rows;

    const lines: string[] = [];

    // Add headers
    if (includeHeaders) {
      const headers = exportColumns.map(col => this.escapeCSVValue(col.name, delimiter));
      lines.push(headers.join(delimiter));
    }

    // Add data rows
    exportRows.forEach(row => {
      const values = exportColumns.map(col => {
        const value = row.values[col.id];
        return this.escapeCSVValue(this.formatValue(value, col.type), delimiter);
      });
      lines.push(values.join(delimiter));
    });

    return lines.join('\n');
  }

  static exportToJSON(columns: DataColumn[], rows: DataRow[], options: ExportOptions = {}): string {
    const selectedColumns = options.selectedColumns || columns.map(c => c.id);
    const selectedRows = options.selectedRows;

    // Filter columns
    const exportColumns = columns.filter(col => selectedColumns.includes(col.id));
    
    // Filter rows
    const exportRows = selectedRows 
      ? rows.filter(row => selectedRows.includes(row.id))
      : rows;

    const data = exportRows.map(row => {
      const obj: Record<string, any> = {};
      exportColumns.forEach(col => {
        obj[col.name] = row.values[col.id];
      });
      return obj;
    });

    return JSON.stringify(data, null, 2);
  }

  private static escapeCSVValue(value: string, delimiter: string): string {
    if (value.includes(delimiter) || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private static formatValue(value: any, type: DataColumn['type']): string {
    if (value === null || value === undefined) return '';
    
    switch (type) {
      case 'date':
        return value instanceof Date ? value.toISOString() : String(value);
      case 'currency':
        return typeof value === 'number' ? value.toFixed(2) : String(value);
      case 'number':
        return typeof value === 'number' ? value.toString() : String(value);
      case 'boolean':
        return typeof value === 'boolean' ? value.toString() : String(value);
      default:
        return String(value);
    }
  }
}

// Data transformation utilities
export class DataTransformer {
  static cleanColumnNames(columns: DataColumn[]): DataColumn[] {
    return columns.map(col => ({
      ...col,
      name: col.name
        .trim()
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .replace(/\s+/g, '_')
        .toLowerCase()
    }));
  }

  static removeEmptyRows(rows: DataRow[]): DataRow[] {
    return rows.filter(row => {
      const values = Object.values(row.values);
      return values.some(value => value !== null && value !== undefined && value !== '');
    });
  }

  static removeDuplicateRows(rows: DataRow[], keyColumns: string[]): DataRow[] {
    const seen = new Set<string>();
    return rows.filter(row => {
      const key = keyColumns.map(col => String(row.values[col] || '')).join('|');
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  static normalizeValues(rows: DataRow[], column: string, type: DataColumn['type']): DataRow[] {
    return rows.map(row => ({
      ...row,
      values: {
        ...row.values,
        [column]: this.normalizeValue(row.values[column], type)
      }
    }));
  }

  private static normalizeValue(value: any, type: DataColumn['type']): any {
    if (value === null || value === undefined || value === '') return null;

    switch (type) {
      case 'string':
        return String(value).trim();
      case 'number':
        const num = parseFloat(String(value));
        return isNaN(num) ? null : num;
      case 'boolean':
        const str = String(value).toLowerCase();
        if (['true', '1', 'yes', 'y'].includes(str)) return true;
        if (['false', '0', 'no', 'n'].includes(str)) return false;
        return null;
      case 'date':
        const date = new Date(String(value));
        return isNaN(date.getTime()) ? null : date;
      case 'currency':
        const currencyStr = String(value).replace(/[^\d.-]/g, '');
        const currencyNum = parseFloat(currencyStr);
        return isNaN(currencyNum) ? null : currencyNum;
      default:
        return value;
    }
  }
}

// File utilities
export class FileUtils {
  static async readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  static downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
  }

  static getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || '';
  }

  static validateFileType(file: File, allowedTypes: string[]): boolean {
    const extension = this.getFileExtension(file.name);
    return allowedTypes.includes(extension);
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}