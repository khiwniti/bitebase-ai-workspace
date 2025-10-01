/**
 * Advanced Performance Optimization System for Generative UI
 *
 * Features:
 * - Memory leak detection and prevention
 * - Bundle size optimization
 * - Render optimization strategies
 * - Performance metrics collection
 * - Production monitoring integration
 */

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  bundleSize?: number;
  queryComplexity: number;
  cacheHitRate: number;
  errorRate: number;
  componentCount: number;
  rerenderCount: number;
  timestamp: number;
}

interface MemoryMetrics {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
  timestamp: number;
}

interface RenderMetrics {
  componentName: string;
  renderCount: number;
  totalRenderTime: number;
  averageRenderTime: number;
  lastRenderTime: number;
  propsChanges: number;
  timestamp: number;
}

class PerformanceOptimizer {
  private static instance: PerformanceOptimizer;
  private metrics: PerformanceMetrics[] = [];
  private memoryMetrics: MemoryMetrics[] = [];
  private renderMetrics: Map<string, RenderMetrics> = new Map();
  private readonly maxMetricsHistory = 1000;
  private readonly memoryCheckInterval = 30000; // 30 seconds
  private memoryTimer?: NodeJS.Timeout;

  private constructor() {
    this.initializeMonitoring();
  }

  static getInstance(): PerformanceOptimizer {
    if (!PerformanceOptimizer.instance) {
      PerformanceOptimizer.instance = new PerformanceOptimizer();
    }
    return PerformanceOptimizer.instance;
  }

  private initializeMonitoring(): void {
    // Memory monitoring
    this.startMemoryMonitoring();

    // Performance observer for render timing
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          this.processPerformanceEntries(entries);
        });

        observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
      } catch (error) {
        console.warn('Performance Observer not available:', error);
      }
    }

    // Clean up old metrics periodically
    setInterval(() => this.cleanupOldMetrics(), 60000); // Every minute
  }

  private startMemoryMonitoring(): void {
    if (typeof window !== 'undefined' && (performance as any).memory) {
      this.memoryTimer = setInterval(() => {
        this.recordMemoryMetrics();
      }, this.memoryCheckInterval);
    }
  }

  private recordMemoryMetrics(): void {
    if ((performance as any).memory) {
      const memory = (performance as any).memory;
      const metrics: MemoryMetrics = {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
        timestamp: Date.now()
      };

      this.memoryMetrics.push(metrics);

      // Keep only recent metrics
      if (this.memoryMetrics.length > this.maxMetricsHistory) {
        this.memoryMetrics = this.memoryMetrics.slice(-this.maxMetricsHistory);
      }

      // Check for memory leaks
      this.detectMemoryLeaks();
    }
  }

  private detectMemoryLeaks(): void {
    if (this.memoryMetrics.length < 10) return;

    const recentMetrics = this.memoryMetrics.slice(-10);
    const memoryGrowth = recentMetrics.map((metric, index) => {
      if (index === 0) return 0;
      return metric.usedJSHeapSize - recentMetrics[index - 1].usedJSHeapSize;
    });

    const averageGrowth = memoryGrowth.reduce((sum, growth) => sum + growth, 0) / memoryGrowth.length;
    const threshold = 1024 * 1024; // 1MB

    if (averageGrowth > threshold) {
      console.warn('Potential memory leak detected:', {
        averageGrowth: `${(averageGrowth / 1024 / 1024).toFixed(2)}MB`,
        currentUsage: `${(recentMetrics[recentMetrics.length - 1].usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`
      });

      // Trigger garbage collection if possible
      if ((window as any).gc) {
        (window as any).gc();
      }
    }
  }

  private processPerformanceEntries(entries: PerformanceEntry[]): void {
    entries.forEach(entry => {
      if (entry.entryType === 'measure' && entry.name.includes('generative-ui')) {
        // Process render timing measurements
        this.recordRenderMetric(entry.name, entry.duration);
      }
    });
  }

  private recordRenderMetric(componentName: string, duration: number): void {
    const existing = this.renderMetrics.get(componentName);

    if (existing) {
      existing.renderCount++;
      existing.totalRenderTime += duration;
      existing.averageRenderTime = existing.totalRenderTime / existing.renderCount;
      existing.lastRenderTime = duration;
      existing.timestamp = Date.now();
    } else {
      this.renderMetrics.set(componentName, {
        componentName,
        renderCount: 1,
        totalRenderTime: duration,
        averageRenderTime: duration,
        lastRenderTime: duration,
        propsChanges: 0,
        timestamp: Date.now()
      });
    }
  }

  private cleanupOldMetrics(): void {
    const cutoff = Date.now() - (60 * 60 * 1000); // 1 hour ago

    // Clean performance metrics
    this.metrics = this.metrics.filter(metric => metric.timestamp > cutoff);

    // Clean memory metrics
    this.memoryMetrics = this.memoryMetrics.filter(metric => metric.timestamp > cutoff);

    // Clean render metrics
    for (const [key, metric] of this.renderMetrics.entries()) {
      if (metric.timestamp < cutoff) {
        this.renderMetrics.delete(key);
      }
    }
  }

  // Public API
  recordPerformanceMetric(metric: Partial<PerformanceMetrics>): void {
    const fullMetric: PerformanceMetrics = {
      renderTime: 0,
      memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
      queryComplexity: 0,
      cacheHitRate: 0,
      errorRate: 0,
      componentCount: 0,
      rerenderCount: 0,
      timestamp: Date.now(),
      ...metric
    };

    this.metrics.push(fullMetric);

    // Keep only recent metrics
    if (this.metrics.length > this.maxMetricsHistory) {
      this.metrics = this.metrics.slice(-this.maxMetricsHistory);
    }
  }

  startRenderMeasurement(componentName: string): void {
    if (typeof window !== 'undefined' && performance.mark) {
      performance.mark(`${componentName}-start`);
    }
  }

  endRenderMeasurement(componentName: string): number {
    if (typeof window !== 'undefined' && performance.mark && performance.measure) {
      const endMark = `${componentName}-end`;
      const measureName = `${componentName}-render`;

      performance.mark(endMark);
      performance.measure(measureName, `${componentName}-start`, endMark);

      const measure = performance.getEntriesByName(measureName)[0];
      return measure?.duration || 0;
    }
    return 0;
  }

  getPerformanceReport(): {
    summary: {
      averageRenderTime: number;
      memoryUsage: number;
      cacheHitRate: number;
      errorRate: number;
      componentCount: number;
    };
    trends: {
      renderTimeTrend: number[];
      memoryTrend: number[];
    };
    components: RenderMetrics[];
    recommendations: string[];
  } {
    const recentMetrics = this.metrics.slice(-100);

    const summary = {
      averageRenderTime: recentMetrics.reduce((sum, m) => sum + m.renderTime, 0) / recentMetrics.length || 0,
      memoryUsage: this.memoryMetrics[this.memoryMetrics.length - 1]?.usedJSHeapSize || 0,
      cacheHitRate: recentMetrics.reduce((sum, m) => sum + m.cacheHitRate, 0) / recentMetrics.length || 0,
      errorRate: recentMetrics.reduce((sum, m) => sum + m.errorRate, 0) / recentMetrics.length || 0,
      componentCount: Array.from(this.renderMetrics.keys()).length
    };

    const trends = {
      renderTimeTrend: recentMetrics.map(m => m.renderTime),
      memoryTrend: this.memoryMetrics.slice(-20).map(m => m.usedJSHeapSize)
    };

    const components = Array.from(this.renderMetrics.values()).sort((a, b) =>
      b.averageRenderTime - a.averageRenderTime
    );

    const recommendations = this.generateRecommendations(summary, components);

    return { summary, trends, components, recommendations };
  }

  private generateRecommendations(summary: any, components: RenderMetrics[]): string[] {
    const recommendations: string[] = [];

    // Render time recommendations
    if (summary.averageRenderTime > 16) { // 60fps threshold
      recommendations.push('Render time exceeds 16ms. Consider optimizing heavy components or implementing virtualization.');
    }

    // Memory recommendations
    if (summary.memoryUsage > 100 * 1024 * 1024) { // 100MB
      recommendations.push('High memory usage detected. Review for memory leaks and optimize data structures.');
    }

    // Cache hit rate recommendations
    if (summary.cacheHitRate < 0.5) {
      recommendations.push('Low cache hit rate. Consider adjusting cache settings or query patterns.');
    }

    // Component-specific recommendations
    const slowComponents = components.filter(c => c.averageRenderTime > 10);
    if (slowComponents.length > 0) {
      recommendations.push(`Slow components detected: ${slowComponents.map(c => c.componentName).join(', ')}. Consider memoization or optimization.`);
    }

    // Error rate recommendations
    if (summary.errorRate > 0.05) {
      recommendations.push('High error rate detected. Review error handling and query validation.');
    }

    return recommendations;
  }

  optimizeBundle(): {
    suggestions: string[];
    potentialSavings: number;
  } {
    const suggestions: string[] = [];
    let potentialSavings = 0;

    // Check for unused components
    if (this.renderMetrics.size < 5) {
      suggestions.push('Consider lazy loading unused components');
      potentialSavings += 50; // KB estimate
    }

    // Check render frequency
    const highRenderComponents = Array.from(this.renderMetrics.values())
      .filter(m => m.renderCount > 100);

    if (highRenderComponents.length > 0) {
      suggestions.push('High-frequency components detected. Implement React.memo or useMemo');
      potentialSavings += highRenderComponents.length * 20;
    }

    return { suggestions, potentialSavings };
  }

  cleanup(): void {
    if (this.memoryTimer) {
      clearInterval(this.memoryTimer);
    }
    this.metrics = [];
    this.memoryMetrics = [];
    this.renderMetrics.clear();
  }
}

// React hook for component-level performance monitoring
export function usePerformanceMonitoring(componentName: string) {
  const optimizer = PerformanceOptimizer.getInstance();

  return {
    startMeasurement: () => optimizer.startRenderMeasurement(componentName),
    endMeasurement: () => optimizer.endRenderMeasurement(componentName),
    recordMetric: (metric: Partial<PerformanceMetrics>) => optimizer.recordPerformanceMetric(metric)
  };
}

// Production monitoring integration
export class ProductionMonitor {
  private static isProduction = process.env.NODE_ENV === 'production';
  private static performanceOptimizer = PerformanceOptimizer.getInstance();

  static reportError(error: Error, context: any = {}): void {
    if (!this.isProduction) return;

    // In production, you would send this to your monitoring service
    // Example: Sentry, LogRocket, DataDog, etc.
    const errorReport = {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      performance: this.performanceOptimizer.getPerformanceReport().summary
    };

    // Placeholder for actual monitoring service integration
    console.error('Production Error:', errorReport);

    // Example integrations:
    // Sentry.captureException(error, { extra: errorReport });
    // LogRocket.captureException(error);
    // window.dataLayer?.push({ event: 'error', error: errorReport });
  }

  static reportPerformance(metrics: PerformanceMetrics): void {
    if (!this.isProduction) return;

    // Report to analytics/monitoring service
    const performanceReport = {
      ...metrics,
      sessionId: this.getSessionId(),
      userId: this.getUserId()
    };

    // Placeholder for actual analytics integration
    console.log('Performance Report:', performanceReport);

    // Example integrations:
    // analytics.track('performance_metric', performanceReport);
    // window.gtag?.('event', 'performance', performanceReport);
  }

  private static getSessionId(): string {
    // Implementation depends on your session management
    return sessionStorage.getItem('sessionId') || 'anonymous';
  }

  private static getUserId(): string {
    // Implementation depends on your user management
    return localStorage.getItem('userId') || 'anonymous';
  }
}

export default PerformanceOptimizer;