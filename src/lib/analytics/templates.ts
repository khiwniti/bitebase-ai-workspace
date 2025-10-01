/**
 * Report templates for common Bangkok F&B metrics and analytics
 */

import { AnalyticsCalculator, BangkokFBCalculator } from './calculations';
import { DataFilter, BangkokFBFilter } from './filtering';

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: 'revenue' | 'menu' | 'customer' | 'location' | 'competition' | 'operations';
  sections: ReportSection[];
  defaultFilters: any[];
  requiredFields: string[];
  tags: string[];
}

export interface ReportSection {
  id: string;
  title: string;
  type: 'metric' | 'chart' | 'table' | 'text';
  calculation?: string;
  chartType?: 'bar' | 'line' | 'pie' | 'scatter';
  description?: string;
  config?: any;
}

export interface GeneratedReport {
  template: ReportTemplate;
  data: any[];
  results: ReportSectionResult[];
  metadata: {
    generatedAt: Date;
    dataCount: number;
    executionTime: number;
  };
}

export interface ReportSectionResult {
  section: ReportSection;
  data: any;
  chartData?: any[];
  error?: string;
}

/**
 * Bangkok F&B Report Templates
 */
export const BANGKOK_FB_TEMPLATES: ReportTemplate[] = [
  {
    id: 'revenue-analysis',
    name: 'Revenue Analysis Dashboard',
    description: 'Comprehensive revenue analysis with trends, comparisons, and forecasting',
    category: 'revenue',
    sections: [
      {
        id: 'total-revenue',
        title: 'Total Revenue',
        type: 'metric',
        calculation: 'sum',
        description: 'Total revenue across all restaurants'
      },
      {
        id: 'average-revenue',
        title: 'Average Revenue per Restaurant',
        type: 'metric',
        calculation: 'average',
        description: 'Average revenue per restaurant'
      },
      {
        id: 'revenue-by-district',
        title: 'Revenue by District',
        type: 'chart',
        chartType: 'bar',
        description: 'Revenue distribution across Bangkok districts'
      },
      {
        id: 'revenue-trend',
        title: 'Revenue Trend Over Time',
        type: 'chart',
        chartType: 'line',
        description: 'Monthly revenue trends'
      },
      {
        id: 'top-performers',
        title: 'Top Performing Restaurants',
        type: 'table',
        description: 'Highest revenue generating restaurants'
      }
    ],
    defaultFilters: [],
    requiredFields: ['revenue', 'district', 'date', 'restaurantName'],
    tags: ['revenue', 'performance', 'trends']
  },
  {
    id: 'menu-performance',
    name: 'Menu Performance Analysis',
    description: 'Analysis of menu items, pricing, and customer preferences',
    category: 'menu',
    sections: [
      {
        id: 'popular-dishes',
        title: 'Most Popular Dishes',
        type: 'chart',
        chartType: 'bar',
        description: 'Top selling menu items'
      },
      {
        id: 'price-distribution',
        title: 'Price Distribution',
        type: 'chart',
        chartType: 'pie',
        description: 'Distribution of menu item prices'
      },
      {
        id: 'cuisine-performance',
        title: 'Cuisine Type Performance',
        type: 'chart',
        chartType: 'bar',
        description: 'Revenue by cuisine type'
      },
      {
        id: 'menu-profitability',
        title: 'Menu Item Profitability',
        type: 'table',
        description: 'Profit margins by menu item'
      }
    ],
    defaultFilters: [],
    requiredFields: ['menuItem', 'price', 'cuisine', 'orderCount', 'profit'],
    tags: ['menu', 'pricing', 'popularity']
  },
  {
    id: 'customer-insights',
    name: 'Customer Insights Dashboard',
    description: 'Customer behavior, preferences, and lifetime value analysis',
    category: 'customer',
    sections: [
      {
        id: 'customer-count',
        title: 'Total Customers',
        type: 'metric',
        calculation: 'count',
        description: 'Total number of unique customers'
      },
      {
        id: 'average-order-value',
        title: 'Average Order Value',
        type: 'metric',
        calculation: 'average',
        description: 'Average amount spent per order'
      },
      {
        id: 'customer-segments',
        title: 'Customer Segments',
        type: 'chart',
        chartType: 'pie',
        description: 'Customer segmentation by spending'
      },
      {
        id: 'repeat-customers',
        title: 'Customer Retention',
        type: 'chart',
        chartType: 'line',
        description: 'Repeat customer trends over time'
      }
    ],
    defaultFilters: [],
    requiredFields: ['customerId', 'orderValue', 'orderDate', 'customerSegment'],
    tags: ['customers', 'retention', 'value']
  },
  {
    id: 'location-analysis',
    name: 'Location Performance Analysis',
    description: 'Geographic analysis of restaurant performance across Bangkok',
    category: 'location',
    sections: [
      {
        id: 'district-performance',
        title: 'Performance by District',
        type: 'chart',
        chartType: 'bar',
        description: 'Revenue and customer metrics by district'
      },
      {
        id: 'location-density',
        title: 'Restaurant Density',
        type: 'metric',
        calculation: 'count',
        description: 'Number of restaurants per district'
      },
      {
        id: 'foot-traffic',
        title: 'Foot Traffic Analysis',
        type: 'chart',
        chartType: 'line',
        description: 'Customer traffic patterns by location'
      },
      {
        id: 'rent-vs-revenue',
        title: 'Rent vs Revenue Correlation',
        type: 'chart',
        chartType: 'scatter',
        description: 'Relationship between rent costs and revenue'
      }
    ],
    defaultFilters: [],
    requiredFields: ['district', 'revenue', 'customerCount', 'rentCost'],
    tags: ['location', 'geography', 'performance']
  },
  {
    id: 'competition-analysis',
    name: 'Competitive Analysis',
    description: 'Market positioning and competitive landscape analysis',
    category: 'competition',
    sections: [
      {
        id: 'market-share',
        title: 'Market Share by Cuisine',
        type: 'chart',
        chartType: 'pie',
        description: 'Market share distribution by cuisine type'
      },
      {
        id: 'price-comparison',
        title: 'Price Positioning',
        type: 'chart',
        chartType: 'scatter',
        description: 'Price vs rating comparison with competitors'
      },
      {
        id: 'rating-analysis',
        title: 'Rating Distribution',
        type: 'chart',
        chartType: 'bar',
        description: 'Customer rating distribution'
      },
      {
        id: 'competitive-gaps',
        title: 'Market Opportunities',
        type: 'table',
        description: 'Underserved market segments and opportunities'
      }
    ],
    defaultFilters: [],
    requiredFields: ['cuisine', 'price', 'rating', 'marketShare'],
    tags: ['competition', 'market', 'positioning']
  },
  {
    id: 'operations-efficiency',
    name: 'Operations Efficiency Report',
    description: 'Operational metrics including turnover, costs, and efficiency',
    category: 'operations',
    sections: [
      {
        id: 'table-turnover',
        title: 'Table Turnover Rate',
        type: 'metric',
        calculation: 'average',
        description: 'Average table turnover per hour'
      },
      {
        id: 'food-cost-percentage',
        title: 'Food Cost Percentage',
        type: 'metric',
        calculation: 'percentage',
        description: 'Food costs as percentage of revenue'
      },
      {
        id: 'peak-hours',
        title: 'Peak Hours Analysis',
        type: 'chart',
        chartType: 'line',
        description: 'Revenue and customer traffic by hour'
      },
      {
        id: 'staff-efficiency',
        title: 'Staff Efficiency Metrics',
        type: 'table',
        description: 'Revenue per staff member and productivity metrics'
      }
    ],
    defaultFilters: [],
    requiredFields: ['tableTurnover', 'foodCost', 'revenue', 'hour', 'staffCount'],
    tags: ['operations', 'efficiency', 'costs']
  },
  {
    id: 'bangkok-district-heatmap',
    name: 'Bangkok District Heat Map Analysis',
    description: 'Real-time performance visualization across all Bangkok districts',
    category: 'location',
    sections: [
      {
        id: 'district-heatmap-revenue',
        title: 'Revenue Heat Map',
        type: 'chart',
        chartType: 'bar',
        description: 'Revenue distribution heat map across Bangkok districts'
      },
      {
        id: 'district-heatmap-customers',
        title: 'Customer Density Heat Map',
        type: 'chart',
        chartType: 'bar',
        description: 'Customer density across Bangkok districts'
      },
      {
        id: 'zone-performance',
        title: 'Zone Performance Comparison',
        type: 'chart',
        chartType: 'bar',
        description: 'Performance comparison across Bangkok zones (Central, North, South, East, West)'
      },
      {
        id: 'top-districts',
        title: 'Top Performing Districts',
        type: 'table',
        description: 'Highest performing districts by revenue and customer metrics'
      }
    ],
    defaultFilters: [],
    requiredFields: ['district', 'revenue', 'customerCount', 'zone'],
    tags: ['location', 'geography', 'heatmap', 'bangkok']
  },
  {
    id: 'peak-hours-by-district',
    name: 'Peak Hours Analysis by District',
    description: 'Detailed analysis of peak operating hours across Bangkok districts',
    category: 'operations',
    sections: [
      {
        id: 'overall-peak-hours',
        title: 'Overall Peak Hours',
        type: 'chart',
        chartType: 'line',
        description: 'Peak hours across all districts'
      },
      {
        id: 'district-specific-peaks',
        title: 'District-Specific Peak Hours',
        type: 'chart',
        chartType: 'bar',
        description: 'Peak hours breakdown by district'
      },
      {
        id: 'hourly-revenue-trend',
        title: 'Hourly Revenue Trends',
        type: 'chart',
        chartType: 'line',
        description: 'Revenue trends throughout the day'
      },
      {
        id: 'peak-hour-recommendations',
        title: 'Staffing Recommendations',
        type: 'table',
        description: 'Recommended staffing levels based on peak hours'
      }
    ],
    defaultFilters: [],
    requiredFields: ['district', 'hour', 'revenue', 'orders', 'customerCount'],
    tags: ['operations', 'peak-hours', 'district', 'bangkok']
  },
  {
    id: 'thai-menu-performance',
    name: 'Thai Menu Item Performance Analysis',
    description: 'Comprehensive analysis of Thai cuisine menu items and dishes',
    category: 'menu',
    sections: [
      {
        id: 'top-thai-dishes',
        title: 'Top Thai Dishes',
        type: 'chart',
        chartType: 'bar',
        description: 'Best performing Thai dishes by revenue'
      },
      {
        id: 'dish-category-breakdown',
        title: 'Dish Category Performance',
        type: 'chart',
        chartType: 'pie',
        description: 'Performance by dish category (appetizers, mains, desserts, beverages)'
      },
      {
        id: 'price-vs-popularity',
        title: 'Price vs Popularity Analysis',
        type: 'chart',
        chartType: 'scatter',
        description: 'Relationship between menu item price and order frequency'
      },
      {
        id: 'seasonal-menu-trends',
        title: 'Seasonal Menu Trends',
        type: 'chart',
        chartType: 'line',
        description: 'Menu item popularity trends across seasons'
      },
      {
        id: 'menu-profitability-matrix',
        title: 'Menu Profitability Matrix',
        type: 'table',
        description: 'Profitability analysis for each menu item'
      }
    ],
    defaultFilters: [],
    requiredFields: ['menuItem', 'menuItemThai', 'category', 'revenue', 'orders', 'avgPrice', 'rating'],
    tags: ['menu', 'thai-cuisine', 'performance', 'profitability']
  }
];

/**
 * Report Generator Class
 */
export class ReportGenerator {
  /**
   * Generate report from template
   */
  static async generateReport(
    template: ReportTemplate,
    data: any[],
    filters: any[] = []
  ): Promise<GeneratedReport> {
    const startTime = performance.now();

    // Apply filters if provided
    let filteredData = data;
    if (filters.length > 0) {
      const filterResult = DataFilter.applyFilters(data, {
        conditions: filters,
        operator: 'AND'
      });
      filteredData = filterResult.data;
    }

    // Generate results for each section
    const results: ReportSectionResult[] = [];

    for (const section of template.sections) {
      try {
        const sectionResult = await this.generateSectionResult(section, filteredData);
        results.push(sectionResult);
      } catch (error) {
        results.push({
          section,
          data: null,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const executionTime = performance.now() - startTime;

    return {
      template,
      data: filteredData,
      results,
      metadata: {
        generatedAt: new Date(),
        dataCount: filteredData.length,
        executionTime
      }
    };
  }

  /**
   * Generate result for a single section
   */
  private static async generateSectionResult(
    section: ReportSection,
    data: any[]
  ): Promise<ReportSectionResult> {
    switch (section.type) {
      case 'metric':
        return this.generateMetricResult(section, data);
      
      case 'chart':
        return this.generateChartResult(section, data);
      
      case 'table':
        return this.generateTableResult(section, data);
      
      case 'text':
        return this.generateTextResult(section, data);
      
      default:
        throw new Error(`Unknown section type: ${section.type}`);
    }
  }

  /**
   * Generate metric result
   */
  private static generateMetricResult(
    section: ReportSection,
    data: any[]
  ): ReportSectionResult {
    let result;

    switch (section.calculation) {
      case 'sum':
        result = AnalyticsCalculator.sum(data, this.inferField(section, data));
        break;
      case 'average':
        result = AnalyticsCalculator.average(data, this.inferField(section, data));
        break;
      case 'count':
        result = AnalyticsCalculator.count(data);
        break;
      case 'percentage':
        // Custom percentage calculation based on section context
        result = this.calculatePercentage(section, data);
        break;
      default:
        result = AnalyticsCalculator.count(data);
    }

    return {
      section,
      data: result
    };
  }

  /**
   * Generate chart result
   */
  private static generateChartResult(
    section: ReportSection,
    data: any[]
  ): ReportSectionResult {
    let chartData: any[] = [];

    switch (section.chartType) {
      case 'bar':
        chartData = this.generateBarChartData(section, data);
        break;
      case 'line':
        chartData = this.generateLineChartData(section, data);
        break;
      case 'pie':
        chartData = this.generatePieChartData(section, data);
        break;
      case 'scatter':
        chartData = this.generateScatterChartData(section, data);
        break;
      default:
        chartData = this.generateBarChartData(section, data);
    }

    return {
      section,
      data: chartData,
      chartData
    };
  }

  /**
   * Generate table result
   */
  private static generateTableResult(
    section: ReportSection,
    data: any[]
  ): ReportSectionResult {
    // Sort and limit data for table display
    const sortedData = data
      .sort((a, b) => (b.revenue || 0) - (a.revenue || 0))
      .slice(0, 10);

    return {
      section,
      data: sortedData
    };
  }

  /**
   * Generate text result
   */
  private static generateTextResult(
    section: ReportSection,
    data: any[]
  ): ReportSectionResult {
    const insights = this.generateInsights(section, data);

    return {
      section,
      data: insights
    };
  }

  /**
   * Helper methods for chart data generation
   */
  private static generateBarChartData(section: ReportSection, data: any[]): any[] {
    if (section.id === 'revenue-by-district') {
      return AnalyticsCalculator.groupBy(data, 'district', [
        { field: 'revenue', operation: 'sum' }
      ]).map(group => ({
        name: group.group,
        value: group.results[0].value
      }));
    }

    if (section.id === 'popular-dishes') {
      return AnalyticsCalculator.groupBy(data, 'menuItem', [
        { field: 'orderCount', operation: 'sum' }
      ]).map(group => ({
        name: group.group,
        value: group.results[0].value
      })).sort((a, b) => b.value - a.value).slice(0, 10);
    }

    // Default bar chart data
    return AnalyticsCalculator.groupBy(data, 'category', [
      { field: 'value', operation: 'sum' }
    ]).map(group => ({
      name: group.group,
      value: group.results[0].value
    }));
  }

  private static generateLineChartData(section: ReportSection, data: any[]): any[] {
    if (section.id === 'revenue-trend') {
      return AnalyticsCalculator.groupBy(data, 'month', [
        { field: 'revenue', operation: 'sum' }
      ]).map(group => ({
        name: group.group,
        value: group.results[0].value
      }));
    }

    // Default line chart data
    return data.map((item, index) => ({
      name: item.date || `Point ${index + 1}`,
      value: item.value || 0
    }));
  }

  private static generatePieChartData(section: ReportSection, data: any[]): any[] {
    if (section.id === 'customer-segments') {
      return AnalyticsCalculator.groupBy(data, 'customerSegment', [
        { field: 'customerId', operation: 'count' }
      ]).map(group => ({
        name: group.group,
        value: group.results[0].value
      }));
    }

    // Default pie chart data
    return AnalyticsCalculator.groupBy(data, 'category', [
      { field: 'value', operation: 'sum' }
    ]).map(group => ({
      name: group.group,
      value: group.results[0].value
    }));
  }

  private static generateScatterChartData(section: ReportSection, data: any[]): any[] {
    return data.map(item => ({
      x: item.price || 0,
      y: item.rating || 0,
      name: item.name || 'Unknown'
    }));
  }

  /**
   * Helper methods
   */
  private static inferField(section: ReportSection, data: any[]): string {
    // Infer field based on section ID and available data
    if (section.id.includes('revenue')) return 'revenue';
    if (section.id.includes('customer')) return 'customerCount';
    if (section.id.includes('order')) return 'orderValue';
    
    // Default to first numeric field
    const sampleItem = data[0] || {};
    const numericFields = Object.keys(sampleItem).filter(key => 
      typeof sampleItem[key] === 'number'
    );
    
    return numericFields[0] || 'value';
  }

  private static calculatePercentage(section: ReportSection, data: any[]): any {
    if (section.id === 'food-cost-percentage') {
      return BangkokFBCalculator.foodCostPercentage(data);
    }

    // Default percentage calculation
    return { value: 0, count: data.length, field: 'percentage' };
  }

  private static generateInsights(section: ReportSection, data: any[]): string {
    const totalRevenue = AnalyticsCalculator.sum(data, 'revenue').value;
    const avgRevenue = AnalyticsCalculator.average(data, 'revenue').value;
    const restaurantCount = data.length;

    return `Analysis of ${restaurantCount} restaurants shows total revenue of ฿${totalRevenue.toLocaleString()} with an average of ฿${avgRevenue.toLocaleString()} per restaurant.`;
  }

  /**
   * Get available templates by category
   */
  static getTemplatesByCategory(category: string): ReportTemplate[] {
    return BANGKOK_FB_TEMPLATES.filter(template => template.category === category);
  }

  /**
   * Get template by ID
   */
  static getTemplateById(id: string): ReportTemplate | undefined {
    return BANGKOK_FB_TEMPLATES.find(template => template.id === id);
  }

  /**
   * Search templates by tags
   */
  static searchTemplates(tags: string[]): ReportTemplate[] {
    return BANGKOK_FB_TEMPLATES.filter(template =>
      tags.some(tag => template.tags.includes(tag))
    );
  }
}