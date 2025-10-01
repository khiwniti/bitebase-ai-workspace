/**
 * Data Downsampling Utilities for Chart Performance
 * Optimizes large datasets for efficient chart rendering
 */

export interface DownsamplingConfig {
  maxPoints: number;
  algorithm: 'lttb' | 'average' | 'min-max' | 'nth-point';
  preserveOutliers?: boolean;
}

export interface DataPoint {
  [key: string]: any;
  timestamp?: Date | string | number;
}

/**
 * Largest Triangle Three Buckets (LTTB) Algorithm
 * Preserves visual characteristics while reducing points
 */
export function lttbDownsample(
  data: DataPoint[],
  targetPoints: number,
  xField: string = 'timestamp',
  yField: string = 'value'
): DataPoint[] {
  if (data.length <= targetPoints) {
    return data;
  }

  const sampled: DataPoint[] = [];
  const bucketSize = (data.length - 2) / (targetPoints - 2);

  // Always include first point
  sampled.push(data[0]);

  let a = 0;

  for (let i = 0; i < targetPoints - 2; i++) {
    // Calculate point average for next bucket
    const avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    const avgRangeEnd = Math.floor((i + 2) * bucketSize) + 1;
    const avgRangeLength = avgRangeEnd - avgRangeStart;

    let avgX = 0;
    let avgY = 0;

    for (let j = avgRangeStart; j < avgRangeEnd && j < data.length; j++) {
      avgX += getNumericValue(data[j][xField]);
      avgY += getNumericValue(data[j][yField]);
    }
    avgX /= avgRangeLength;
    avgY /= avgRangeLength;

    // Get the range for this bucket
    const rangeStart = Math.floor(i * bucketSize) + 1;
    const rangeEnd = Math.floor((i + 1) * bucketSize) + 1;

    const pointAX = getNumericValue(data[a][xField]);
    const pointAY = getNumericValue(data[a][yField]);

    let maxArea = -1;
    let maxAreaPoint = 0;

    for (let j = rangeStart; j < rangeEnd && j < data.length; j++) {
      const pointX = getNumericValue(data[j][xField]);
      const pointY = getNumericValue(data[j][yField]);

      // Calculate triangle area
      const area = Math.abs(
        (pointAX - avgX) * (pointY - pointAY) -
        (pointAX - pointX) * (avgY - pointAY)
      ) * 0.5;

      if (area > maxArea) {
        maxArea = area;
        maxAreaPoint = j;
      }
    }

    sampled.push(data[maxAreaPoint]);
    a = maxAreaPoint;
  }

  // Always include last point
  sampled.push(data[data.length - 1]);

  return sampled;
}

/**
 * Average Downsampling
 * Groups data into buckets and computes averages
 */
export function averageDownsample(
  data: DataPoint[],
  targetPoints: number,
  fields: string[] = ['value']
): DataPoint[] {
  if (data.length <= targetPoints) {
    return data;
  }

  const sampled: DataPoint[] = [];
  const bucketSize = Math.ceil(data.length / targetPoints);

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    const avgPoint: DataPoint = {};

    // Copy non-numeric fields from first item
    Object.keys(bucket[0]).forEach(key => {
      if (!fields.includes(key) && typeof bucket[0][key] !== 'number') {
        avgPoint[key] = bucket[0][key];
      }
    });

    // Calculate averages for numeric fields
    fields.forEach(field => {
      const sum = bucket.reduce((acc, item) => acc + getNumericValue(item[field]), 0);
      avgPoint[field] = sum / bucket.length;
    });

    sampled.push(avgPoint);
  }

  return sampled;
}

/**
 * Min-Max Downsampling
 * Preserves min and max values in each bucket
 */
export function minMaxDownsample(
  data: DataPoint[],
  targetPoints: number,
  valueField: string = 'value'
): DataPoint[] {
  if (data.length <= targetPoints) {
    return data;
  }

  const sampled: DataPoint[] = [];
  const bucketSize = Math.ceil(data.length / (targetPoints / 2)); // Divide by 2 because we add min and max

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    
    let minPoint = bucket[0];
    let maxPoint = bucket[0];
    let minValue = getNumericValue(bucket[0][valueField]);
    let maxValue = getNumericValue(bucket[0][valueField]);

    bucket.forEach(point => {
      const value = getNumericValue(point[valueField]);
      if (value < minValue) {
        minValue = value;
        minPoint = point;
      }
      if (value > maxValue) {
        maxValue = value;
        maxPoint = point;
      }
    });

    // Add min first, then max to preserve visual characteristics
    if (minPoint !== maxPoint) {
      sampled.push(minPoint);
      sampled.push(maxPoint);
    } else {
      sampled.push(minPoint);
    }
  }

  return sampled;
}

/**
 * Nth Point Downsampling
 * Simple downsampling by taking every nth point
 */
export function nthPointDownsample(
  data: DataPoint[],
  targetPoints: number
): DataPoint[] {
  if (data.length <= targetPoints) {
    return data;
  }

  const sampled: DataPoint[] = [];
  const step = Math.ceil(data.length / targetPoints);

  for (let i = 0; i < data.length; i += step) {
    sampled.push(data[i]);
  }

  // Always include last point
  if (sampled[sampled.length - 1] !== data[data.length - 1]) {
    sampled.push(data[data.length - 1]);
  }

  return sampled;
}

/**
 * Adaptive Downsampling
 * Chooses best algorithm based on data characteristics
 */
export function adaptiveDownsample(
  data: DataPoint[],
  config: DownsamplingConfig,
  xField?: string,
  yField?: string
): DataPoint[] {
  const { maxPoints, algorithm, preserveOutliers } = config;

  if (data.length <= maxPoints) {
    return data;
  }

  let sampled: DataPoint[];

  switch (algorithm) {
    case 'lttb':
      sampled = lttbDownsample(data, maxPoints, xField, yField);
      break;
    case 'average':
      sampled = averageDownsample(data, maxPoints, yField ? [yField] : undefined);
      break;
    case 'min-max':
      sampled = minMaxDownsample(data, maxPoints, yField);
      break;
    case 'nth-point':
      sampled = nthPointDownsample(data, maxPoints);
      break;
    default:
      sampled = lttbDownsample(data, maxPoints, xField, yField);
  }

  // Preserve outliers if requested
  if (preserveOutliers && yField) {
    sampled = preserveOutlierPoints(data, sampled, yField);
  }

  return sampled;
}

/**
 * Preserve Outlier Points
 * Adds back significant outliers that were removed during downsampling
 */
function preserveOutlierPoints(
  original: DataPoint[],
  sampled: DataPoint[],
  valueField: string
): DataPoint[] {
  const values = original.map(p => getNumericValue(p[valueField]));
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = Math.sqrt(
    values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length
  );

  const threshold = mean + 2 * stdDev; // 2 standard deviations

  const outliers = original.filter(point => {
    const value = getNumericValue(point[valueField]);
    return Math.abs(value - mean) > threshold &&
           !sampled.some(s => s === point);
  });

  return [...sampled, ...outliers].sort((a, b) => {
    const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    return aTime - bTime;
  });
}

/**
 * Get numeric value from various types
 */
function getNumericValue(value: any): number {
  if (typeof value === 'number') {
    return value;
  }
  if (value instanceof Date) {
    return value.getTime();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!isNaN(parsed)) {
      return parsed;
    }
    return parseFloat(value) || 0;
  }
  return 0;
}

/**
 * Auto-configure downsampling based on data size
 */
export function autoConfigureDownsampling(dataLength: number): DownsamplingConfig {
  if (dataLength < 1000) {
    return {
      maxPoints: dataLength,
      algorithm: 'lttb'
    };
  } else if (dataLength < 10000) {
    return {
      maxPoints: 1000,
      algorithm: 'lttb',
      preserveOutliers: true
    };
  } else if (dataLength < 50000) {
    return {
      maxPoints: 2000,
      algorithm: 'lttb',
      preserveOutliers: true
    };
  } else {
    return {
      maxPoints: 5000,
      algorithm: 'min-max',
      preserveOutliers: true
    };
  }
}

/**
 * Downsample multiple series
 */
export function downsampleMultipleSeries(
  data: DataPoint[],
  config: DownsamplingConfig,
  xField: string,
  yFields: string[]
): DataPoint[] {
  if (data.length <= config.maxPoints) {
    return data;
  }

  // Use LTTB on the first y-field to determine which points to keep
  const indices = new Set<number>();
  const reference = lttbDownsample(data, config.maxPoints, xField, yFields[0]);
  
  reference.forEach(point => {
    const idx = data.indexOf(point);
    if (idx !== -1) indices.add(idx);
  });

  // Return those points with all y-fields intact
  return Array.from(indices)
    .sort((a, b) => a - b)
    .map(idx => data[idx]);
}
