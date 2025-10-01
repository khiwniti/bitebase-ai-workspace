import {
  CSVParser,
  JSONParser,
  DataExporter,
  DataTransformer,
  FileUtils
} from '../import-export';
import { DataColumn, DataRow } from '@/lib/state/types';

describe('CSVParser', () => {
  describe('parse', () => {
    it('should parse basic CSV with headers', () => {
      const csv = `name,age,city
John,25,Bangkok
Jane,30,Chiang Mai`;

      const result = CSVParser.parse(csv, { format: 'csv', hasHeaders: true });

      expect(result.columns).toHaveLength(3);
      expect(result.columns[0].name).toBe('name');
      expect(result.columns[1].name).toBe('age');
      expect(result.columns[2].name).toBe('city');
      
      expect(result.rows).toHaveLength(2);
      expect(result.rows[0].values.col_0).toBe('John');
      expect(result.rows[0].values.col_1).toBe('25');
      expect(result.rows[0].values.col_2).toBe('Bangkok');
      
      expect(result.errors).toHaveLength(0);
    });

    it('should parse CSV without headers', () => {
      const csv = `John,25,Bangkok
Jane,30,Chiang Mai`;

      const result = CSVParser.parse(csv, { format: 'csv', hasHeaders: false });

      expect(result.columns[0].name).toBe('Column 1');
      expect(result.columns[1].name).toBe('Column 2');
      expect(result.columns[2].name).toBe('Column 3');
      
      expect(result.rows).toHaveLength(2);
    });

    it('should handle quoted values with commas', () => {
      const csv = `name,description
"John Doe","A person from Bangkok, Thailand"
"Jane Smith","Lives in Chiang Mai, loves food"`;

      const result = CSVParser.parse(csv, { format: 'csv', hasHeaders: true });

      expect(result.rows[0].values.col_1).toBe('A person from Bangkok, Thailand');
      expect(result.rows[1].values.col_1).toBe('Lives in Chiang Mai, loves food');
    });

    it('should handle different delimiters', () => {
      const csv = `name;age;city
John;25;Bangkok
Jane;30;Chiang Mai`;

      const result = CSVParser.parse(csv, { 
        format: 'csv', 
        hasHeaders: true, 
        delimiter: ';' 
      });

      expect(result.columns).toHaveLength(3);
      expect(result.rows).toHaveLength(2);
      expect(result.rows[0].values.col_0).toBe('John');
    });

    it('should infer column types correctly', () => {
      const csv = `name,age,price,active,date
John,25,100.50,true,2024-01-15
Jane,30,200.75,false,2024-01-16`;

      const result = CSVParser.parse(csv, { format: 'csv', hasHeaders: true });

      expect(result.columns[0].type).toBe('string'); // name
      expect(result.columns[1].type).toBe('number'); // age
      expect(result.columns[2].type).toBe('number'); // price
      expect(result.columns[3].type).toBe('boolean'); // active
      expect(result.columns[4].type).toBe('date'); // date
    });

    it('should handle empty CSV', () => {
      const result = CSVParser.parse('', { format: 'csv' });

      expect(result.columns).toHaveLength(0);
      expect(result.rows).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].severity).toBe('error');
    });

    it('should detect mismatched column counts', () => {
      const csv = `name,age,city
John,25
Jane,30,Chiang Mai,Extra`;

      const result = CSVParser.parse(csv, { format: 'csv', hasHeaders: true });

      expect(result.errors).toHaveLength(2);
      expect(result.errors[0].message).toContain('Expected 3 columns, found 2');
      expect(result.errors[1].message).toContain('Expected 3 columns, found 4');
    });
  });
});

describe('JSONParser', () => {
  describe('parse', () => {
    it('should parse basic JSON array', () => {
      const json = `[
        {"name": "John", "age": 25, "city": "Bangkok"},
        {"name": "Jane", "age": 30, "city": "Chiang Mai"}
      ]`;

      const result = JSONParser.parse(json, { format: 'json' });

      expect(result.columns).toHaveLength(3);
      expect(result.columns.map(c => c.name)).toEqual(
        expect.arrayContaining(['name', 'age', 'city'])
      );
      
      expect(result.rows).toHaveLength(2);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle objects with different keys', () => {
      const json = `[
        {"name": "John", "age": 25},
        {"name": "Jane", "city": "Chiang Mai", "country": "Thailand"}
      ]`;

      const result = JSONParser.parse(json, { format: 'json' });

      expect(result.columns).toHaveLength(4);
      expect(result.columns.map(c => c.name)).toEqual(
        expect.arrayContaining(['name', 'age', 'city', 'country'])
      );
    });

    it('should handle invalid JSON', () => {
      const result = JSONParser.parse('invalid json', { format: 'json' });

      expect(result.columns).toHaveLength(0);
      expect(result.rows).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].severity).toBe('error');
    });

    it('should handle non-array JSON', () => {
      const result = JSONParser.parse('{"name": "John"}', { format: 'json' });

      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].message).toContain('must be an array');
    });

    it('should handle empty array', () => {
      const result = JSONParser.parse('[]', { format: 'json' });

      expect(result.columns).toHaveLength(0);
      expect(result.rows).toHaveLength(0);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].message).toContain('empty');
    });
  });
});

describe('DataExporter', () => {
  const sampleColumns: DataColumn[] = [
    { id: 'col1', name: 'Name', type: 'string', nullable: false, unique: false },
    { id: 'col2', name: 'Age', type: 'number', nullable: false, unique: false },
    { id: 'col3', name: 'City', type: 'string', nullable: false, unique: false }
  ];

  const sampleRows: DataRow[] = [
    { id: 'row1', values: { col1: 'John', col2: 25, col3: 'Bangkok' } },
    { id: 'row2', values: { col1: 'Jane', col2: 30, col3: 'Chiang Mai' } }
  ];

  describe('exportToCSV', () => {
    it('should export basic CSV with headers', () => {
      const result = DataExporter.exportToCSV(sampleColumns, sampleRows);

      const lines = result.split('\n');
      expect(lines[0]).toBe('Name,Age,City');
      expect(lines[1]).toBe('John,25,Bangkok');
      expect(lines[2]).toBe('Jane,30,Chiang Mai');
    });

    it('should export CSV without headers', () => {
      const result = DataExporter.exportToCSV(sampleColumns, sampleRows, {
        format: 'csv',
        includeHeaders: false
      });

      const lines = result.split('\n');
      expect(lines[0]).toBe('John,25,Bangkok');
      expect(lines[1]).toBe('Jane,30,Chiang Mai');
    });

    it('should handle different delimiters', () => {
      const result = DataExporter.exportToCSV(sampleColumns, sampleRows, {
        format: 'csv',
        delimiter: ';'
      });

      const lines = result.split('\n');
      expect(lines[0]).toBe('Name;Age;City');
      expect(lines[1]).toBe('John;25;Bangkok');
    });

    it('should export selected columns only', () => {
      const result = DataExporter.exportToCSV(sampleColumns, sampleRows, {
        format: 'csv',
        selectedColumns: ['col1', 'col3']
      });

      const lines = result.split('\n');
      expect(lines[0]).toBe('Name,City');
      expect(lines[1]).toBe('John,Bangkok');
      expect(lines[2]).toBe('Jane,Chiang Mai');
    });

    it('should export selected rows only', () => {
      const result = DataExporter.exportToCSV(sampleColumns, sampleRows, {
        format: 'csv',
        selectedRows: ['row1']
      });

      const lines = result.split('\n');
      expect(lines).toHaveLength(2); // header + 1 row
      expect(lines[1]).toBe('John,25,Bangkok');
    });

    it('should escape values with commas', () => {
      const rowsWithCommas: DataRow[] = [
        { id: 'row1', values: { col1: 'John, Jr.', col2: 25, col3: 'Bangkok, Thailand' } }
      ];

      const result = DataExporter.exportToCSV(sampleColumns, rowsWithCommas);

      const lines = result.split('\n');
      expect(lines[1]).toBe('"John, Jr.",25,"Bangkok, Thailand"');
    });
  });

  describe('exportToJSON', () => {
    it('should export basic JSON', () => {
      const result = DataExporter.exportToJSON(sampleColumns, sampleRows);
      const parsed = JSON.parse(result);

      expect(parsed).toHaveLength(2);
      expect(parsed[0]).toEqual({ Name: 'John', Age: 25, City: 'Bangkok' });
      expect(parsed[1]).toEqual({ Name: 'Jane', Age: 30, City: 'Chiang Mai' });
    });

    it('should export selected columns only', () => {
      const result = DataExporter.exportToJSON(sampleColumns, sampleRows, {
        format: 'json',
        selectedColumns: ['col1', 'col3']
      });
      const parsed = JSON.parse(result);

      expect(parsed[0]).toEqual({ Name: 'John', City: 'Bangkok' });
      expect(parsed[1]).toEqual({ Name: 'Jane', City: 'Chiang Mai' });
    });

    it('should export selected rows only', () => {
      const result = DataExporter.exportToJSON(sampleColumns, sampleRows, {
        format: 'json',
        selectedRows: ['row1']
      });
      const parsed = JSON.parse(result);

      expect(parsed).toHaveLength(1);
      expect(parsed[0]).toEqual({ Name: 'John', Age: 25, City: 'Bangkok' });
    });
  });
});

describe('DataTransformer', () => {
  describe('cleanColumnNames', () => {
    it('should clean column names', () => {
      const columns: DataColumn[] = [
        { id: 'col1', name: 'First Name!', type: 'string', nullable: false, unique: false },
        { id: 'col2', name: 'Age (years)', type: 'number', nullable: false, unique: false },
        { id: 'col3', name: '  City  ', type: 'string', nullable: false, unique: false }
      ];

      const result = DataTransformer.cleanColumnNames(columns);

      expect(result[0].name).toBe('first_name');
      expect(result[1].name).toBe('age_years');
      expect(result[2].name).toBe('city');
    });
  });

  describe('removeEmptyRows', () => {
    it('should remove rows with all empty values', () => {
      const rows: DataRow[] = [
        { id: 'row1', values: { col1: 'John', col2: 25 } },
        { id: 'row2', values: { col1: '', col2: null } },
        { id: 'row3', values: { col1: 'Jane', col2: 30 } },
        { id: 'row4', values: { col1: null, col2: undefined } }
      ];

      const result = DataTransformer.removeEmptyRows(rows);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('row1');
      expect(result[1].id).toBe('row3');
    });
  });

  describe('removeDuplicateRows', () => {
    it('should remove duplicate rows based on key columns', () => {
      const rows: DataRow[] = [
        { id: 'row1', values: { name: 'John', age: 25, city: 'Bangkok' } },
        { id: 'row2', values: { name: 'John', age: 25, city: 'Phuket' } },
        { id: 'row3', values: { name: 'Jane', age: 30, city: 'Bangkok' } },
        { id: 'row4', values: { name: 'John', age: 25, city: 'Chiang Mai' } }
      ];

      const result = DataTransformer.removeDuplicateRows(rows, ['name', 'age']);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('row1'); // First John, 25
      expect(result[1].id).toBe('row3'); // Jane, 30
    });
  });
});

describe('FileUtils', () => {
  describe('getFileExtension', () => {
    it('should extract file extension', () => {
      expect(FileUtils.getFileExtension('data.csv')).toBe('csv');
      expect(FileUtils.getFileExtension('report.json')).toBe('json');
      expect(FileUtils.getFileExtension('file.name.xlsx')).toBe('xlsx');
      expect(FileUtils.getFileExtension('noextension')).toBe('');
    });
  });

  describe('validateFileType', () => {
    it('should validate file types', () => {
      const csvFile = new File([''], 'data.csv', { type: 'text/csv' });
      const jsonFile = new File([''], 'data.json', { type: 'application/json' });
      const txtFile = new File([''], 'data.txt', { type: 'text/plain' });

      expect(FileUtils.validateFileType(csvFile, ['csv', 'json'])).toBe(true);
      expect(FileUtils.validateFileType(jsonFile, ['csv', 'json'])).toBe(true);
      expect(FileUtils.validateFileType(txtFile, ['csv', 'json'])).toBe(false);
    });
  });

  describe('formatFileSize', () => {
    it('should format file sizes correctly', () => {
      expect(FileUtils.formatFileSize(0)).toBe('0 Bytes');
      expect(FileUtils.formatFileSize(1024)).toBe('1 KB');
      expect(FileUtils.formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(FileUtils.formatFileSize(1536)).toBe('1.5 KB');
    });
  });
});