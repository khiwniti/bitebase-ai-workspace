/**
 * Analytics calculation utilities for Bangkok F&B data
 */

export interface AnalyticsData {
  [key: string]: any;
}

export interface CalculationResult {
  value: number;
  count: number;
  field: string;
  metadata?: {
    min?: number;
    max?: number;
    median?: number;
    standardDeviation?: number;
  };
}

export interface GroupedResult {
  group: string;
  results: CalculationResult[];
  count: number;
}

/**
 * Basic statistical calculations
 */
export class AnalyticsCalculator {
  /**
   * Calculate sum of numeric values
   */
  static sum(data: AnalyticsData[], field: string): CalculationResult {
    const values = this.extractNumericValues(data, field);
    const sum = values.reduce((acc, val) => acc + val, 0);
    
    return {
      value: sum,
      count: values.length,
      field,
      metadata: {
        min: Math.min(...values),
        max: Math.max(...values)
      }
    };
  }

  /**
   * Calculate average of numeric values
   */
  static average(data: AnalyticsData[], field: string): CalculationResult {
    const values = this.extractNumericValues(data, field);
    const avg = values.length > 0 ? values.reduce((acc, val) => acc + val, 0) / values.length : 0;
    
    return {
      value: avg,
      count: values.length,
      field,
      metadata: {
        min: Math.min(...values),
        max: Math.max(...values),
        median: this.median(values),
        standardDeviation: this.standardDeviation(values)
      }
    };
  }

  /**
   * Count total records or unique values
   */
  static count(data: AnalyticsData[], field?: string, unique = false): CalculationResult {
    if (!field) {
      return {
        value: data.length,
        count: data.length,
        field: 'total'
      };
    }

    const values = data.map(item => item[field]).filter(val => val != null);
    const count = unique ? new Set(values).size : values.length;
    
    return {
      value: count,
      count: values.length,
      field
    };
  }

  /**
   * Calculate percentiles (25th, 50th, 75th, 90th, 95th, 99th)
   */
  static percentiles(data: AnalyticsData[], field: string): Record<string, number> {
    const values = this.extractNumericValues(data, field).sort((a, b) => a - b);
    
    if (values.length === 0) {
      return { p25: 0, p50: 0, p75: 0, p90: 0, p95: 0, p99: 0 };
    }

    return {
      p25: this.percentile(values, 0.25),
      p50: this.percentile(values, 0.5),
      p75: this.percentile(values, 0.75),
      p90: this.percentile(values, 0.9),
      p95: this.percentile(values, 0.95),
      p99: this.percentile(values, 0.99)
    };
  }

  /**
   * Calculate minimum value
   */
  static min(data: AnalyticsData[], field: string): CalculationResult {
    const values = this.extractNumericValues(data, field);
    const minValue = values.length > 0 ? Math.min(...values) : 0;
    
    return {
      value: minValue,
      count: values.length,
      field
    };
  }

  /**
   * Calculate maximum value
   */
  static max(data: AnalyticsData[], field: string): CalculationResult {
    const values = this.extractNumericValues(data, field);
    const maxValue = values.length > 0 ? Math.max(...values) : 0;
    
    return {
      value: maxValue,
      count: values.length,
      field
    };
  }

  /**
   * Calculate median value
   */
  static median(values: number[]): number {
    if (values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  /**
   * Calculate standard deviation
   */
  static standardDeviation(values: number[]): number {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((acc, val) => acc + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
    
    return Math.sqrt(avgSquaredDiff);
  }

  /**
   * Calculate variance
   */
  static variance(values: number[]): number {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((acc, val) => acc + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    
    return squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
  }

  /**
   * Group data by field and calculate metrics for each group
   */
  static groupBy(
    data: AnalyticsData[],
    groupField: string,
    calculations: Array<{
      field: string;
      operation: 'sum' | 'average' | 'count' | 'min' | 'max';
    }>
  ): GroupedResult[] {
    // Group data by field
    const groups = data.reduce((acc, item) => {
      const groupValue = String(item[groupField] || 'Unknown');
      if (!acc[groupValue]) {
        acc[groupValue] = [];
      }
      acc[groupValue].push(item);
      return acc;
    }, {} as Record<string, AnalyticsData[]>);

    // Calculate metrics for each group
    return Object.entries(groups).map(([groupValue, groupData]) => {
      const results = calculations.map(calc => {
        switch (calc.operation) {
          case 'sum':
            return this.sum(groupData, calc.field);
          case 'average':
            return this.average(groupData, calc.field);
          case 'count':
            return this.count(groupData, calc.field);
          case 'min':
            return this.min(groupData, calc.field);
          case 'max':
            return this.max(groupData, calc.field);
          default:
            return this.count(groupData);
        }
      });

      return {
        group: groupValue,
        results,
        count: groupData.length
      };
    });
  }

  /**
   * Calculate growth rate between two periods
   */
  static growthRate(currentValue: number, previousValue: number): number {
    if (previousValue === 0) return currentValue > 0 ? 100 : 0;
    return ((currentValue - previousValue) / previousValue) * 100;
  }

  /**
   * Calculate moving average
   */
  static movingAverage(values: number[], windowSize: number): number[] {
    if (windowSize <= 0 || windowSize > values.length) {
      return values;
    }

    const result: number[] = [];
    for (let i = windowSize - 1; i < values.length; i++) {
      const window = values.slice(i - windowSize + 1, i + 1);
      const avg = window.reduce((sum, val) => sum + val, 0) / windowSize;
      result.push(avg);
    }

    return result;
  }

  /**
   * Calculate correlation coefficient between two fields
   */
  static correlation(data: AnalyticsData[], fieldX: string, fieldY: string): number {
    const xValues = this.extractNumericValues(data, fieldX);
    const yValues = this.extractNumericValues(data, fieldY);
    
    if (xValues.length !== yValues.length || xValues.length === 0) {
      return 0;
    }

    const n = xValues.length;
    const sumX = xValues.reduce((sum, val) => sum + val, 0);
    const sumY = yValues.reduce((sum, val) => sum + val, 0);
    const sumXY = xValues.reduce((sum, val, i) => sum + val * yValues[i], 0);
    const sumXX = xValues.reduce((sum, val) => sum + val * val, 0);
    const sumYY = yValues.reduce((sum, val) => sum + val * val, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  }

  /**
   * Helper method to extract numeric values from data
   */
  private static extractNumericValues(data: AnalyticsData[], field: string): number[] {
    return data
      .map(item => {
        const value = item[field];
        return typeof value === 'number' ? value : parseFloat(value);
      })
      .filter(val => !isNaN(val));
  }

  /**
   * Helper method to calculate percentile
   */
  private static percentile(sortedValues: number[], percentile: number): number {
    if (sortedValues.length === 0) return 0;
    
    const index = percentile * (sortedValues.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    
    if (lower === upper) {
      return sortedValues[lower];
    }
    
    const weight = index - lower;
    return sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight;
  }
}

/**
 * Bangkok F&B specific calculations
 */
export class BangkokFBCalculator extends AnalyticsCalculator {
  /**
   * Calculate average order value (AOV)
   */
  static averageOrderValue(data: AnalyticsData[]): CalculationResult {
    return this.average(data, 'orderValue');
  }

  /**
   * Calculate customer lifetime value (CLV)
   */
  static customerLifetimeValue(data: AnalyticsData[]): CalculationResult {
    const avgOrderValue = this.averageOrderValue(data).value;
    const avgOrderFrequency = this.average(data, 'orderFrequency').value;
    const avgCustomerLifespan = this.average(data, 'customerLifespan').value;
    
    return {
      value: avgOrderValue * avgOrderFrequency * avgCustomerLifespan,
      count: data.length,
      field: 'customerLifetimeValue'
    };
  }

  /**
   * Calculate revenue per square meter
   */
  static revenuePerSqm(data: AnalyticsData[]): CalculationResult {
    const totalRevenue = this.sum(data, 'revenue').value;
    const totalArea = this.sum(data, 'areaSize').value;
    
    return {
      value: totalArea > 0 ? totalRevenue / totalArea : 0,
      count: data.length,
      field: 'revenuePerSqm'
    };
  }

  /**
   * Calculate table turnover rate
   */
  static tableTurnoverRate(data: AnalyticsData[]): CalculationResult {
    const totalCovers = this.sum(data, 'covers').value;
    const totalSeats = this.sum(data, 'seats').value;
    const operatingHours = this.average(data, 'operatingHours').value;
    
    return {
      value: totalSeats > 0 && operatingHours > 0 ? totalCovers / (totalSeats * operatingHours) : 0,
      count: data.length,
      field: 'tableTurnoverRate'
    };
  }

  /**
   * Calculate food cost percentage
   */
  static foodCostPercentage(data: AnalyticsData[]): CalculationResult {
    const totalFoodCost = this.sum(data, 'foodCost').value;
    const totalRevenue = this.sum(data, 'revenue').value;
    
    return {
      value: totalRevenue > 0 ? (totalFoodCost / totalRevenue) * 100 : 0,
      count: data.length,
      field: 'foodCostPercentage'
    };
  }

  /**
   * Calculate peak hour performance
   */
  static peakHourAnalysis(data: AnalyticsData[]): Record<string, CalculationResult> {
    const hourlyData = this.groupBy(data, 'hour', [
      { field: 'revenue', operation: 'sum' },
      { field: 'covers', operation: 'sum' }
    ]);

    const peakHour = hourlyData.reduce((peak, current) => {
      const currentRevenue = current.results.find(r => r.field === 'revenue')?.value || 0;
      const peakRevenue = peak.results.find(r => r.field === 'revenue')?.value || 0;
      return currentRevenue > peakRevenue ? current : peak;
    });

    return {
      peakHour: {
        value: parseInt(peakHour.group),
        count: peakHour.count,
        field: 'peakHour'
      },
      peakRevenue: peakHour.results.find(r => r.field === 'revenue') || {
        value: 0,
        count: 0,
        field: 'peakRevenue'
      }
    };
  }
}