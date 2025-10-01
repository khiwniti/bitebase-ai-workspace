/**
 * Data filtering and grouping utilities for Bangkok F&B analytics
 */

export interface FilterCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 
           'greater_than' | 'greater_than_equal' | 'less_than' | 'less_than_equal' | 
           'between' | 'in' | 'not_in' | 'is_null' | 'is_not_null' | 'regex';
  value: any;
  caseSensitive?: boolean;
}

export interface FilterGroup {
  conditions: FilterCondition[];
  operator: 'AND' | 'OR';
}

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

export interface GroupConfig {
  field: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  limit?: number;
}

export interface FilterResult<T = any> {
  data: T[];
  totalCount: number;
  filteredCount: number;
  metadata: {
    appliedFilters: FilterCondition[];
    executionTime: number;
  };
}

/**
 * Advanced data filtering engine
 */
export class DataFilter {
  /**
   * Apply single filter condition
   */
  static applyCondition<T extends Record<string, any>>(
    data: T[],
    condition: FilterCondition
  ): T[] {
    return data.filter(item => {
      const fieldValue = this.getNestedValue(item, condition.field);
      return this.evaluateCondition(fieldValue, condition);
    });
  }

  /**
   * Apply multiple filter conditions with AND/OR logic
   */
  static applyFilters<T extends Record<string, any>>(
    data: T[],
    filterGroup: FilterGroup
  ): FilterResult<T> {
    const startTime = performance.now();
    const originalCount = data.length;

    let filteredData = data;

    if (filterGroup.conditions.length > 0) {
      if (filterGroup.operator === 'AND') {
        // Apply all conditions (all must be true)
        filteredData = filterGroup.conditions.reduce((acc, condition) => {
          return this.applyCondition(acc, condition);
        }, data);
      } else {
        // Apply OR logic (at least one must be true)
        filteredData = data.filter(item => {
          return filterGroup.conditions.some(condition => {
            const fieldValue = this.getNestedValue(item, condition.field);
            return this.evaluateCondition(fieldValue, condition);
          });
        });
      }
    }

    const executionTime = performance.now() - startTime;

    return {
      data: filteredData,
      totalCount: originalCount,
      filteredCount: filteredData.length,
      metadata: {
        appliedFilters: filterGroup.conditions,
        executionTime
      }
    };
  }

  /**
   * Apply multiple filter groups with complex logic
   */
  static applyComplexFilters<T extends Record<string, any>>(
    data: T[],
    filterGroups: FilterGroup[],
    groupOperator: 'AND' | 'OR' = 'AND'
  ): FilterResult<T> {
    const startTime = performance.now();
    const originalCount = data.length;

    let filteredData = data;

    if (filterGroups.length > 0) {
      if (groupOperator === 'AND') {
        // All filter groups must pass
        filteredData = filterGroups.reduce((acc, group) => {
          return this.applyFilters(acc, group).data;
        }, data);
      } else {
        // At least one filter group must pass
        filteredData = data.filter(item => {
          return filterGroups.some(group => {
            const result = this.applyFilters([item], group);
            return result.filteredCount > 0;
          });
        });
      }
    }

    const executionTime = performance.now() - startTime;
    const allConditions = filterGroups.flatMap(group => group.conditions);

    return {
      data: filteredData,
      totalCount: originalCount,
      filteredCount: filteredData.length,
      metadata: {
        appliedFilters: allConditions,
        executionTime
      }
    };
  }

  /**
   * Sort data by field
   */
  static sort<T extends Record<string, any>>(
    data: T[],
    sortConfig: SortConfig
  ): T[] {
    return [...data].sort((a, b) => {
      const aValue = this.getNestedValue(a, sortConfig.field);
      const bValue = this.getNestedValue(b, sortConfig.field);

      let comparison = 0;

      if (aValue < bValue) {
        comparison = -1;
      } else if (aValue > bValue) {
        comparison = 1;
      }

      return sortConfig.direction === 'desc' ? -comparison : comparison;
    });
  }

  /**
   * Group data by field
   */
  static groupBy<T extends Record<string, any>>(
    data: T[],
    groupConfig: GroupConfig
  ): Record<string, T[]> {
    const groups = data.reduce((acc, item) => {
      const groupValue = String(this.getNestedValue(item, groupConfig.field) || 'Unknown');
      
      if (!acc[groupValue]) {
        acc[groupValue] = [];
      }
      
      acc[groupValue].push(item);
      return acc;
    }, {} as Record<string, T[]>);

    // Sort groups if specified
    if (groupConfig.sortBy) {
      Object.keys(groups).forEach(key => {
        groups[key] = this.sort(groups[key], {
          field: groupConfig.sortBy!,
          direction: groupConfig.sortDirection || 'asc'
        });
      });
    }

    // Limit group size if specified
    if (groupConfig.limit) {
      Object.keys(groups).forEach(key => {
        groups[key] = groups[key].slice(0, groupConfig.limit);
      });
    }

    return groups;
  }

  /**
   * Paginate data
   */
  static paginate<T>(
    data: T[],
    page: number,
    pageSize: number
  ): {
    data: T[];
    pagination: {
      page: number;
      pageSize: number;
      totalPages: number;
      totalItems: number;
      hasNext: boolean;
      hasPrevious: boolean;
    };
  } {
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    return {
      data: data.slice(startIndex, endIndex),
      pagination: {
        page,
        pageSize,
        totalPages,
        totalItems,
        hasNext: page < totalPages,
        hasPrevious: page > 1
      }
    };
  }

  /**
   * Search data with text matching
   */
  static search<T extends Record<string, any>>(
    data: T[],
    searchTerm: string,
    searchFields: string[],
    caseSensitive = false
  ): T[] {
    if (!searchTerm.trim()) {
      return data;
    }

    const term = caseSensitive ? searchTerm : searchTerm.toLowerCase();

    return data.filter(item => {
      return searchFields.some(field => {
        const fieldValue = this.getNestedValue(item, field);
        if (fieldValue == null) return false;

        const stringValue = caseSensitive 
          ? String(fieldValue) 
          : String(fieldValue).toLowerCase();

        return stringValue.includes(term);
      });
    });
  }

  /**
   * Get unique values for a field
   */
  static getUniqueValues<T extends Record<string, any>>(
    data: T[],
    field: string
  ): any[] {
    const values = data.map(item => this.getNestedValue(item, field));
    return [...new Set(values)].filter(val => val != null);
  }

  /**
   * Get field statistics
   */
  static getFieldStats<T extends Record<string, any>>(
    data: T[],
    field: string
  ): {
    totalCount: number;
    uniqueCount: number;
    nullCount: number;
    dataType: 'string' | 'number' | 'boolean' | 'date' | 'mixed';
    sampleValues: any[];
  } {
    const values = data.map(item => this.getNestedValue(item, field));
    const nonNullValues = values.filter(val => val != null);
    const uniqueValues = [...new Set(nonNullValues)];

    // Determine data type
    let dataType: 'string' | 'number' | 'boolean' | 'date' | 'mixed' = 'string';
    if (nonNullValues.length > 0) {
      const types = new Set(nonNullValues.map(val => {
        if (typeof val === 'number') return 'number';
        if (typeof val === 'boolean') return 'boolean';
        if (val instanceof Date) return 'date';
        if (typeof val === 'string' && !isNaN(Date.parse(val))) return 'date';
        if (typeof val === 'string' && !isNaN(Number(val))) return 'number';
        return 'string';
      }));

      if (types.size === 1) {
        dataType = types.values().next().value;
      } else {
        dataType = 'mixed';
      }
    }

    return {
      totalCount: values.length,
      uniqueCount: uniqueValues.length,
      nullCount: values.length - nonNullValues.length,
      dataType,
      sampleValues: uniqueValues.slice(0, 10)
    };
  }

  /**
   * Evaluate a single condition
   */
  private static evaluateCondition(fieldValue: any, condition: FilterCondition): boolean {
    const { operator, value, caseSensitive = false } = condition;

    // Handle null checks first
    if (operator === 'is_null') {
      return fieldValue == null;
    }
    if (operator === 'is_not_null') {
      return fieldValue != null;
    }

    // If field value is null and we're not checking for null, return false
    if (fieldValue == null) {
      return false;
    }

    // Convert to strings for string operations
    const fieldStr = caseSensitive ? String(fieldValue) : String(fieldValue).toLowerCase();
    const valueStr = caseSensitive ? String(value) : String(value).toLowerCase();

    switch (operator) {
      case 'equals':
        return fieldValue === value;
      
      case 'not_equals':
        return fieldValue !== value;
      
      case 'contains':
        return fieldStr.includes(valueStr);
      
      case 'not_contains':
        return !fieldStr.includes(valueStr);
      
      case 'starts_with':
        return fieldStr.startsWith(valueStr);
      
      case 'ends_with':
        return fieldStr.endsWith(valueStr);
      
      case 'greater_than':
        return Number(fieldValue) > Number(value);
      
      case 'greater_than_equal':
        return Number(fieldValue) >= Number(value);
      
      case 'less_than':
        return Number(fieldValue) < Number(value);
      
      case 'less_than_equal':
        return Number(fieldValue) <= Number(value);
      
      case 'between':
        if (Array.isArray(value) && value.length === 2) {
          const numValue = Number(fieldValue);
          return numValue >= Number(value[0]) && numValue <= Number(value[1]);
        }
        return false;
      
      case 'in':
        return Array.isArray(value) && value.includes(fieldValue);
      
      case 'not_in':
        return Array.isArray(value) && !value.includes(fieldValue);
      
      case 'regex':
        try {
          const regex = new RegExp(value, caseSensitive ? 'g' : 'gi');
          return regex.test(fieldStr);
        } catch {
          return false;
        }
      
      default:
        return false;
    }
  }

  /**
   * Get nested value from object using dot notation
   */
  private static getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }
}

/**
 * Bangkok F&B specific filters
 */
export class BangkokFBFilter extends DataFilter {
  /**
   * Filter by district
   */
  static filterByDistrict<T extends Record<string, any>>(
    data: T[],
    districts: string[]
  ): T[] {
    return this.applyCondition(data, {
      field: 'district',
      operator: 'in',
      value: districts
    });
  }

  /**
   * Filter by cuisine type
   */
  static filterByCuisine<T extends Record<string, any>>(
    data: T[],
    cuisines: string[]
  ): T[] {
    return this.applyCondition(data, {
      field: 'cuisine',
      operator: 'in',
      value: cuisines
    });
  }

  /**
   * Filter by price range
   */
  static filterByPriceRange<T extends Record<string, any>>(
    data: T[],
    minPrice: number,
    maxPrice: number
  ): T[] {
    return this.applyCondition(data, {
      field: 'averagePrice',
      operator: 'between',
      value: [minPrice, maxPrice]
    });
  }

  /**
   * Filter by rating
   */
  static filterByRating<T extends Record<string, any>>(
    data: T[],
    minRating: number
  ): T[] {
    return this.applyCondition(data, {
      field: 'rating',
      operator: 'greater_than_equal',
      value: minRating
    });
  }

  /**
   * Filter by date range
   */
  static filterByDateRange<T extends Record<string, any>>(
    data: T[],
    startDate: Date,
    endDate: Date,
    dateField = 'date'
  ): T[] {
    return data.filter(item => {
      const itemDate = new Date(this.getNestedValue(item, dateField));
      return itemDate >= startDate && itemDate <= endDate;
    });
  }

  /**
   * Filter by business hours
   */
  static filterByBusinessHours<T extends Record<string, any>>(
    data: T[],
    isOpen24Hours?: boolean,
    hasDelivery?: boolean
  ): T[] {
    const conditions: FilterCondition[] = [];

    if (isOpen24Hours !== undefined) {
      conditions.push({
        field: 'isOpen24Hours',
        operator: 'equals',
        value: isOpen24Hours
      });
    }

    if (hasDelivery !== undefined) {
      conditions.push({
        field: 'hasDelivery',
        operator: 'equals',
        value: hasDelivery
      });
    }

    return this.applyFilters(data, {
      conditions,
      operator: 'AND'
    }).data;
  }
}