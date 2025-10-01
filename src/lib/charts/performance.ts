/**
 * Chart Performance Utilities
 * Optimizations for rendering large datasets efficiently
 */

import React from 'react';
import { adaptiveDownsample, autoConfigureDownsampling } from './downsampling';

export interface PerformanceConfig {
  enableDownsampling: boolean;
  enableProgressiveLoading: boolean;
  enableVirtualization: boolean;
  chunkSize: number;
  renderDelay: number;
}

export const defaultPerformanceConfig: PerformanceConfig = {
  enableDownsampling: true,
  enableProgressiveLoading: true,
  enableVirtualization: false,
  chunkSize: 1000,
  renderDelay: 16 // ~60fps
};

/**
 * Optimize chart data for rendering
 */
export function optimizeChartData<T extends Record<string, any>>(
  data: T[],
  xField?: string,
  yField?: string,
  config: Partial<PerformanceConfig> = {}
): T[] {
  const fullConfig = { ...defaultPerformanceConfig, ...config };

  if (!fullConfig.enableDownsampling || data.length < 1000) {
    return data;
  }

  const downsamplingConfig = autoConfigureDownsampling(data.length);
  return adaptiveDownsample(data, downsamplingConfig, xField, yField) as T[];
}

/**
 * Progressive data loader for large datasets
 */
export class ProgressiveDataLoader<T> {
  private data: T[];
  private chunkSize: number;
  private currentIndex: number = 0;
  private callbacks: Set<(chunk: T[], isComplete: boolean) => void> = new Set();

  constructor(data: T[], chunkSize: number = 1000) {
    this.data = data;
    this.chunkSize = chunkSize;
  }

  /**
   * Subscribe to data chunks
   */
  subscribe(callback: (chunk: T[], isComplete: boolean) => void): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  /**
   * Start loading data progressively
   */
  start(delayMs: number = 16): void {
    this.currentIndex = 0;
    this.loadNextChunk(delayMs);
  }

  /**
   * Stop loading
   */
  stop(): void {
    this.currentIndex = this.data.length;
  }

  /**
   * Reset and restart
   */
  reset(): void {
    this.currentIndex = 0;
  }

  private loadNextChunk(delayMs: number): void {
    if (this.currentIndex >= this.data.length) {
      return;
    }

    const chunk = this.data.slice(
      this.currentIndex,
      this.currentIndex + this.chunkSize
    );

    this.currentIndex += this.chunkSize;
    const isComplete = this.currentIndex >= this.data.length;

    this.callbacks.forEach(callback => {
      callback(chunk, isComplete);
    });

    if (!isComplete) {
      setTimeout(() => this.loadNextChunk(delayMs), delayMs);
    }
  }
}

/**
 * Debounce function for chart updates
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for high-frequency updates
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Calculate chart performance metrics
 */
export interface PerformanceMetrics {
  dataPoints: number;
  renderTime: number;
  memoryUsage: number;
  downsamplingRatio: number;
  fps: number;
}

export function measureChartPerformance(
  originalDataLength: number,
  optimizedDataLength: number,
  startTime: number,
  endTime: number
): PerformanceMetrics {
  const renderTime = endTime - startTime;
  const downsamplingRatio = optimizedDataLength / originalDataLength;
  const fps = Math.round(1000 / renderTime);

  // Estimate memory usage (rough approximation)
  const memoryUsage = optimizedDataLength * 100; // ~100 bytes per point

  return {
    dataPoints: optimizedDataLength,
    renderTime,
    memoryUsage,
    downsamplingRatio,
    fps
  };
}

/**
 * Check if browser supports WebGL for hardware acceleration
 */
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch (e) {
    return false;
  }
}

/**
 * Lazy load chart component
 */
export function createLazyChart<T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(importFn);
}

/**
 * Request idle callback for non-critical updates
 */
export function requestIdleUpdate(
  callback: IdleRequestCallback,
  options?: IdleRequestOptions
): number {
  if ('requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options);
  }
  // Fallback for browsers that don't support requestIdleCallback
  return window.setTimeout(() => callback({ didTimeout: false, timeRemaining: () => 50 }), 1) as any;
}

/**
 * Cancel idle callback
 */
export function cancelIdleUpdate(handle: number): void {
  if ('cancelIdleCallback' in window) {
    window.cancelIdleCallback(handle);
  } else {
    clearTimeout(handle);
  }
}

/**
 * Batch chart updates
 */
export class ChartUpdateBatcher {
  private pending: Map<string, any> = new Map();
  private timeout: NodeJS.Timeout | null = null;
  private callback: (updates: Map<string, any>) => void;
  private delay: number;

  constructor(callback: (updates: Map<string, any>) => void, delay: number = 100) {
    this.callback = callback;
    this.delay = delay;
  }

  /**
   * Schedule an update
   */
  schedule(key: string, value: any): void {
    this.pending.set(key, value);

    if (this.timeout) {
      clearTimeout(this.timeout);
    }

    this.timeout = setTimeout(() => {
      this.flush();
    }, this.delay);
  }

  /**
   * Flush all pending updates immediately
   */
  flush(): void {
    if (this.pending.size > 0) {
      this.callback(new Map(this.pending));
      this.pending.clear();
    }

    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
  }

  /**
   * Clear all pending updates
   */
  clear(): void {
    this.pending.clear();
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
  }
}
