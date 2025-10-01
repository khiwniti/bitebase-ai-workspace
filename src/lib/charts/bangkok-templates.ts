/**
 * Bangkok F&B Industry-Specific Chart Templates
 * Professional chart templates tailored for Bangkok's café and restaurant industry
 */

import { ChartConfig } from 'recharts';
import { BangkokLocalizer } from '@/lib/localization/bangkok';
import { BangkokDistrict, CuisineType } from '@/lib/data/models';

export interface BangkokChartTemplate {
  id: string;
  name: string;
  description: string;
  category: 'revenue' | 'customers' | 'menu' | 'location' | 'time-series' | 'comparison';
  chartType: 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'heatmap' | 'map';
  config: ChartConfig;
  colorScheme: BangkokColorScheme;
  dataFormat: Record<string, any>;
  recommended: {
    datasets: string[];
    useCases: string[];
    districts?: BangkokDistrict[];
    timeFrames?: string[];
  };
}

export interface BangkokColorScheme {
  id: string;
  name: string;
  primary: string[];
  secondary: string[];
  gradients: string[];
  semantic: {
    success: string;
    warning: string;
    error: string;
    info: string;
    neutral: string;
  };
}

/**
 * Bangkok F&B Industry Color Schemes
 */
export const BANGKOK_COLOR_SCHEMES: Record<string, BangkokColorScheme> = {
  thai_traditional: {
    id: 'thai_traditional',
    name: 'Thai Traditional',
    primary: ['#D4AF37', '#8B4513', '#CD853F', '#DEB887', '#F4A460'],
    secondary: ['#FFE4B5', '#FFEFD5', '#FFF8DC', '#F5DEB3', '#D2B48C'],
    gradients: [
      'linear-gradient(135deg, #D4AF37 0%, #8B4513 100%)',
      'linear-gradient(135deg, #CD853F 0%, #DEB887 100%)',
      'linear-gradient(135deg, #F4A460 0%, #D2B48C 100%)'
    ],
    semantic: {
      success: '#228B22',
      warning: '#FF8C00',
      error: '#DC143C',
      info: '#4169E1',
      neutral: '#708090'
    }
  },
  modern_bangkok: {
    id: 'modern_bangkok',
    name: 'Modern Bangkok',
    primary: ['#1F2937', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
    secondary: ['#F3F4F6', '#DBEAFE', '#D1FAE5', '#FEF3C7', '#FEE2E2'],
    gradients: [
      'linear-gradient(135deg, #1F2937 0%, #3B82F6 100%)',
      'linear-gradient(135deg, #10B981 0%, #F59E0B 100%)',
      'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)'
    ],
    semantic: {
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      neutral: '#6B7280'
    }
  },
  street_food: {
    id: 'street_food',
    name: 'Street Food Vibes',
    primary: ['#FF6B35', '#F7931E', '#FFD23F', '#06FFA5', '#4ECDC4'],
    secondary: ['#FFE5DB', '#FEF0E0', '#FFF9E0', '#E0FFF4', '#E0F9F7'],
    gradients: [
      'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
      'linear-gradient(135deg, #FFD23F 0%, #06FFA5 100%)',
      'linear-gradient(135deg, #4ECDC4 0%, #FF6B35 100%)'
    ],
    semantic: {
      success: '#06FFA5',
      warning: '#FFD23F',
      error: '#FF6B35',
      info: '#4ECDC4',
      neutral: '#95A5A6'
    }
  },
  fine_dining: {
    id: 'fine_dining',
    name: 'Fine Dining Elegance',
    primary: ['#2C3E50', '#8E44AD', '#2980B9', '#27AE60', '#E74C3C'],
    secondary: ['#ECF0F1', '#F4F1F8', '#EBF3FD', '#E8F6F3', '#FADBD8'],
    gradients: [
      'linear-gradient(135deg, #2C3E50 0%, #8E44AD 100%)',
      'linear-gradient(135deg, #2980B9 0%, #27AE60 100%)',
      'linear-gradient(135deg, #8E44AD 0%, #E74C3C 100%)'
    ],
    semantic: {
      success: '#27AE60',
      warning: '#F39C12',
      error: '#E74C3C',
      info: '#2980B9',
      neutral: '#7F8C8D'
    }
  }
};

/**
 * Bangkok F&B Chart Templates
 */
export const BANGKOK_CHART_TEMPLATES: BangkokChartTemplate[] = [
  // Revenue Templates
  {
    id: 'revenue_by_district',
    name: 'Revenue by Bangkok District',
    description: 'Compare revenue performance across different Bangkok districts',
    category: 'revenue',
    chartType: 'bar',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      responsive: true,
      maintainAspectRatio: false
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.modern_bangkok,
    dataFormat: {
      district: 'BangkokDistrict',
      revenue: 'number',
      percentage: 'number',
      growth: 'number'
    },
    recommended: {
      datasets: ['restaurant_revenue', 'transaction_data'],
      useCases: ['Market Analysis', 'Location Planning', 'Performance Review'],
      districts: ['Sukhumvit', 'Silom', 'Siam', 'Thonglor', 'Ekkamai'],
      timeFrames: ['monthly', 'quarterly', 'yearly']
    }
  },
  {
    id: 'revenue_trends_seasonal',
    name: 'Bangkok Seasonal Revenue Trends',
    description: 'Track revenue patterns during Bangkok\'s seasons and festivals',
    category: 'time-series',
    chartType: 'area',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      stackOffset: 'none',
      connectNulls: false
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.thai_traditional,
    dataFormat: {
      date: 'Date',
      revenue: 'number',
      weather: 'string',
      festival: 'boolean',
      tourist_season: 'boolean'
    },
    recommended: {
      datasets: ['seasonal_data', 'weather_data', 'festival_calendar'],
      useCases: ['Seasonal Planning', 'Festival Marketing', 'Tourist Season Analysis'],
      timeFrames: ['daily', 'weekly', 'monthly']
    }
  },
  
  // Customer Analysis Templates
  {
    id: 'customer_heatmap',
    name: 'Customer Density Heatmap',
    description: 'Visualize customer concentration across Bangkok districts',
    category: 'customers',
    chartType: 'heatmap',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      responsive: true
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.modern_bangkok,
    dataFormat: {
      district: 'BangkokDistrict',
      hour: 'number',
      density: 'number',
      day_of_week: 'string'
    },
    recommended: {
      datasets: ['customer_visits', 'foot_traffic', 'delivery_data'],
      useCases: ['Peak Hour Analysis', 'Staff Scheduling', 'Location Analysis'],
      timeFrames: ['hourly', 'daily', 'weekly']
    }
  },
  {
    id: 'cuisine_preference_by_district',
    name: 'Cuisine Preferences by District',
    description: 'Popular cuisine types in different Bangkok areas',
    category: 'menu',
    chartType: 'pie',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      innerRadius: 60,
      outerRadius: 120
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.street_food,
    dataFormat: {
      cuisine: 'CuisineType',
      orders: 'number',
      district: 'BangkokDistrict',
      percentage: 'number'
    },
    recommended: {
      datasets: ['menu_orders', 'cuisine_data'],
      useCases: ['Menu Planning', 'Market Research', 'Competition Analysis'],
      districts: ['Sukhumvit', 'Chinatown', 'Khao San', 'Thonglor']
    }
  },
  
  // Menu Performance Templates
  {
    id: 'menu_item_profitability',
    name: 'Menu Item Profitability Analysis',
    description: 'Analyze profit margins and popularity of menu items',
    category: 'menu',
    chartType: 'scatter',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      responsive: true
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.fine_dining,
    dataFormat: {
      item_name: 'string',
      profit_margin: 'number',
      popularity_score: 'number',
      price: 'number',
      cost: 'number',
      category: 'string'
    },
    recommended: {
      datasets: ['menu_analytics', 'cost_analysis'],
      useCases: ['Menu Optimization', 'Pricing Strategy', 'Cost Control'],
      timeFrames: ['weekly', 'monthly', 'quarterly']
    }
  },
  {
    id: 'peak_hours_analysis',
    name: 'Bangkok Peak Hours Analysis',
    description: 'Analyze busy hours considering Bangkok traffic and work patterns',
    category: 'time-series',
    chartType: 'line',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      strokeWidth: 3,
      dot: { r: 4 }
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.modern_bangkok,
    dataFormat: {
      hour: 'number',
      orders: 'number',
      delivery: 'number',
      dine_in: 'number',
      traffic_level: 'string'
    },
    recommended: {
      datasets: ['order_timing', 'traffic_data'],
      useCases: ['Staff Scheduling', 'Delivery Planning', 'Kitchen Management'],
      timeFrames: ['hourly', 'daily']
    }
  },
  
  // Location Analysis Templates
  {
    id: 'delivery_radius_optimization',
    name: 'Delivery Radius Optimization',
    description: 'Optimize delivery areas based on Bangkok traffic patterns',
    category: 'location',
    chartType: 'map',
    config: {
      center: { lat: 13.7563, lng: 100.5018 }, // Bangkok center
      zoom: 12,
      responsive: true
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.street_food,
    dataFormat: {
      lat: 'number',
      lng: 'number',
      delivery_time: 'number',
      order_frequency: 'number',
      success_rate: 'number'
    },
    recommended: {
      datasets: ['delivery_performance', 'location_data'],
      useCases: ['Delivery Optimization', 'Service Area Planning', 'Performance Analysis'],
      timeFrames: ['real-time', 'daily', 'weekly']
    }
  },
  {
    id: 'competitor_analysis_map',
    name: 'Competitor Density Map',
    description: 'Map competitor locations and market saturation',
    category: 'location',
    chartType: 'map',
    config: {
      center: { lat: 13.7563, lng: 100.5018 },
      zoom: 13,
      clustering: true
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.fine_dining,
    dataFormat: {
      lat: 'number',
      lng: 'number',
      competitor_type: 'string',
      rating: 'number',
      price_range: 'string',
      market_share: 'number'
    },
    recommended: {
      datasets: ['competitor_data', 'market_research'],
      useCases: ['Market Analysis', 'Location Planning', 'Competition Monitoring'],
      timeFrames: ['monthly', 'quarterly']
    }
  },
  
  // Comparison Templates
  {
    id: 'multi_branch_comparison',
    name: 'Multi-Branch Performance Comparison',
    description: 'Compare performance across multiple restaurant locations',
    category: 'comparison',
    chartType: 'bar',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      layout: 'horizontal',
      stackOffset: 'none'
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.modern_bangkok,
    dataFormat: {
      branch_name: 'string',
      district: 'BangkokDistrict',
      revenue: 'number',
      customers: 'number',
      rating: 'number',
      growth: 'number'
    },
    recommended: {
      datasets: ['branch_performance', 'multi_location_data'],
      useCases: ['Branch Comparison', 'Performance Review', 'Expansion Planning'],
      timeFrames: ['monthly', 'quarterly', 'yearly']
    }
  },
  {
    id: 'cuisine_trend_analysis',
    name: 'Bangkok Cuisine Trend Analysis',
    description: 'Track changing food preferences and emerging trends',
    category: 'time-series',
    chartType: 'line',
    config: {
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
      strokeWidth: 2,
      connectNulls: true
    },
    colorScheme: BANGKOK_COLOR_SCHEMES.thai_traditional,
    dataFormat: {
      date: 'Date',
      cuisine: 'CuisineType',
      popularity_score: 'number',
      growth_rate: 'number',
      social_mentions: 'number'
    },
    recommended: {
      datasets: ['trend_data', 'social_media_data', 'search_trends'],
      useCases: ['Menu Innovation', 'Market Trends', 'Social Media Strategy'],
      timeFrames: ['daily', 'weekly', 'monthly']
    }
  }
];

/**
 * Bangkok Chart Template Utilities
 */
export class BangkokChartTemplates {
  /**
   * Get templates by category
   */
  static getTemplatesByCategory(category: BangkokChartTemplate['category']): BangkokChartTemplate[] {
    return BANGKOK_CHART_TEMPLATES.filter(template => template.category === category);
  }

  /**
   * Get templates by chart type
   */
  static getTemplatesByChartType(chartType: BangkokChartTemplate['chartType']): BangkokChartTemplate[] {
    return BANGKOK_CHART_TEMPLATES.filter(template => template.chartType === chartType);
  }

  /**
   * Get template by ID
   */
  static getTemplate(id: string): BangkokChartTemplate | undefined {
    return BANGKOK_CHART_TEMPLATES.find(template => template.id === id);
  }

  /**
   * Get recommended templates for specific use case
   */
  static getRecommendedTemplates(useCase: string): BangkokChartTemplate[] {
    return BANGKOK_CHART_TEMPLATES.filter(template => 
      template.recommended.useCases.some(uc => 
        uc.toLowerCase().includes(useCase.toLowerCase())
      )
    );
  }

  /**
   * Get templates suitable for specific districts
   */
  static getTemplatesForDistrict(district: BangkokDistrict): BangkokChartTemplate[] {
    return BANGKOK_CHART_TEMPLATES.filter(template => 
      !template.recommended.districts || 
      template.recommended.districts.includes(district)
    );
  }

  /**
   * Create chart config with Bangkok-specific formatting
   */
  static createBangkokChartConfig(
    template: BangkokChartTemplate,
    options: {
      showThai?: boolean;
      currencyFormat?: boolean;
      timeFormat?: 'thai' | 'english';
      theme?: 'light' | 'dark';
    } = {}
  ): ChartConfig & { formatters: Record<string, (value: any) => string> } {
    const {
      showThai = false,
      currencyFormat = true,
      timeFormat = 'english',
      theme = 'light'
    } = options;

    const formatters: Record<string, (value: any) => string> = {};

    // Currency formatter
    if (currencyFormat) {
      formatters.currency = (value: number) => 
        BangkokLocalizer.formatCurrency(value, { 
          locale: showThai ? 'th' : 'en',
          decimals: value >= 1000 ? 0 : 2
        });
    }

    // Time formatter
    formatters.time = (value: Date | string) => {
      const date = typeof value === 'string' ? new Date(value) : value;
      return BangkokLocalizer.formatTime(date, {
        locale: timeFormat === 'thai' ? 'th' : 'en',
        format: 'short'
      });
    };

    // Date formatter
    formatters.date = (value: Date | string) => {
      const date = typeof value === 'string' ? new Date(value) : value;
      return BangkokLocalizer.formatDate(date, {
        locale: timeFormat === 'thai' ? 'th' : 'en',
        format: 'short'
      });
    };

    // District formatter
    formatters.district = (value: BangkokDistrict) =>
      BangkokLocalizer.formatDistrictName(value, {
        format: showThai ? 'both' : 'english'
      });

    // Cuisine formatter
    formatters.cuisine = (value: CuisineType) =>
      BangkokLocalizer.formatCuisineName(value, {
        format: showThai ? 'both' : 'english'
      });

    // Number formatter with Thai locale support
    formatters.number = (value: number) => {
      return new Intl.NumberFormat(showThai ? 'th-TH' : 'en-US', {
        maximumFractionDigits: 2
      }).format(value);
    };

    // Percentage formatter
    formatters.percentage = (value: number) => {
      return new Intl.NumberFormat(showThai ? 'th-TH' : 'en-US', {
        style: 'percent',
        maximumFractionDigits: 1
      }).format(value / 100);
    };

    return {
      ...template.config,
      formatters,
      theme: {
        mode: theme,
        colorScheme: template.colorScheme
      }
    };
  }

  /**
   * Generate color palette for charts
   */
  static generateColorPalette(
    schemeId: string,
    count: number,
    type: 'primary' | 'secondary' | 'gradient' = 'primary'
  ): string[] {
    const scheme = BANGKOK_COLOR_SCHEMES[schemeId];
    if (!scheme) return BANGKOK_COLOR_SCHEMES.modern_bangkok.primary.slice(0, count);

    const colors = scheme[type];
    if (colors.length >= count) {
      return colors.slice(0, count);
    }

    // If we need more colors than available, generate variations
    const result: string[] = [...colors];
    while (result.length < count) {
      // Add lighter/darker variations
      const baseColor = colors[result.length % colors.length];
      result.push(this.adjustColorBrightness(baseColor, 0.3));
    }

    return result.slice(0, count);
  }

  /**
   * Adjust color brightness
   */
  private static adjustColorBrightness(color: string, amount: number): string {
    const usePound = color[0] === "#";
    const col = usePound ? color.slice(1) : color;
    const num = parseInt(col, 16);
    let r = (num >> 16) + amount * 255;
    let g = (num >> 8 & 0x00FF) + amount * 255;
    let b = (num & 0x0000FF) + amount * 255;
    r = r > 255 ? 255 : r < 0 ? 0 : r;
    g = g > 255 ? 255 : g < 0 ? 0 : g;
    b = b > 255 ? 255 : b < 0 ? 0 : b;
    return (usePound ? "#" : "") + (r << 16 | g << 8 | b).toString(16).padStart(6, '0');
  }

  /**
   * Get Bangkok-specific chart annotations
   */
  static getBangkokAnnotations(templateId: string, data: any[]): Array<{
    type: 'line' | 'area' | 'point';
    value: any;
    label: string;
    color: string;
  }> {
    const annotations: any[] = [];

    // Add business hour indicators for time-based charts
    if (templateId.includes('peak_hours') || templateId.includes('time')) {
      annotations.push(
        {
          type: 'area',
          value: [11, 14], // Lunch hours
          label: 'Lunch Rush',
          color: 'rgba(255, 193, 7, 0.2)'
        },
        {
          type: 'area',
          value: [18, 21], // Dinner hours
          label: 'Dinner Rush',
          color: 'rgba(220, 53, 69, 0.2)'
        }
      );
    }

    // Add seasonal markers for Bangkok weather
    if (templateId.includes('seasonal') || templateId.includes('trend')) {
      const currentYear = new Date().getFullYear();
      annotations.push(
        {
          type: 'line',
          value: new Date(currentYear, 10, 1), // Cool season start
          label: 'Cool Season',
          color: '#17a2b8'
        },
        {
          type: 'line',
          value: new Date(currentYear, 2, 1), // Hot season start
          label: 'Hot Season',
          color: '#dc3545'
        },
        {
          type: 'line',
          value: new Date(currentYear, 5, 1), // Rainy season start
          label: 'Rainy Season',
          color: '#6c757d'
        }
      );
    }

    return annotations;
  }
}

export default BangkokChartTemplates;