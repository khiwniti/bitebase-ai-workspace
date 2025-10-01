import { BiteBaseState, ChatState, LabState, NotebookState, AppState } from './types';

// Create initial chat state
function createInitialChatState(): ChatState {
  return {
    messages: [],
    isLoading: false,
    error: null,
    currentModel: 'bitebase-ai',
    settings: {
      temperature: 0.7,
      maxTokens: 2000,
      streamingEnabled: true
    }
  };
}

// Create initial lab state
function createInitialLabState(): LabState {
  return {
    activeDataset: null,
    datasets: [],
    tables: [],
    workflows: [],
    activeView: 'data',
    selectedRows: [],
    filters: [],
    sortConfig: null
  };
}

// Create initial notebook state
function createInitialNotebookState(): NotebookState {
  return {
    reports: [],
    activeReport: null,
    charts: [],
    activeChart: null,
    analytics: {
      framework: '4ps',
      metrics: [],
      kpis: [],
      benchmarks: []
    },
    templates: [
      {
        id: 'revenue-analysis',
        name: 'Revenue Analysis',
        description: 'Comprehensive revenue analysis for Bangkok F&B businesses',
        category: 'revenue',
        sections: [
          {
            type: 'text',
            title: 'Executive Summary',
            content: '',
            position: { x: 0, y: 0, width: 12, height: 2 },
            config: {}
          },
          {
            type: 'chart',
            title: 'Monthly Revenue Trend',
            content: null,
            position: { x: 0, y: 2, width: 6, height: 4 },
            config: {
              chartType: 'line',
              dataSource: 'transactions',
              xAxis: 'date',
              yAxis: 'revenue'
            }
          },
          {
            type: 'metric',
            title: 'Key Metrics',
            content: null,
            position: { x: 6, y: 2, width: 6, height: 4 },
            config: {
              metrics: ['total_revenue', 'avg_order_value', 'order_count']
            }
          }
        ],
        defaultFilters: [
          {
            id: 'date-range',
            column: 'date',
            operator: 'between',
            value: ['2024-01-01', '2024-12-31'],
            enabled: true
          }
        ],
        tags: ['revenue', 'analysis', 'monthly']
      },
      {
        id: 'menu-performance',
        name: 'Menu Performance',
        description: 'Analysis of menu item performance and profitability',
        category: 'menu',
        sections: [
          {
            type: 'chart',
            title: 'Top Performing Items',
            content: null,
            position: { x: 0, y: 0, width: 8, height: 4 },
            config: {
              chartType: 'bar',
              dataSource: 'menu_items',
              xAxis: 'item_name',
              yAxis: 'total_sales'
            }
          },
          {
            type: 'table',
            title: 'Menu Item Details',
            content: null,
            position: { x: 8, y: 0, width: 4, height: 4 },
            config: {
              dataSource: 'menu_items',
              columns: ['name', 'price', 'cost', 'margin', 'orders']
            }
          }
        ],
        defaultFilters: [],
        tags: ['menu', 'performance', 'profitability']
      },
      {
        id: 'customer-analysis',
        name: 'Customer Analysis',
        description: 'Customer behavior and segmentation analysis',
        category: 'customer',
        sections: [
          {
            type: 'chart',
            title: 'Customer Segments',
            content: null,
            position: { x: 0, y: 0, width: 6, height: 4 },
            config: {
              chartType: 'pie',
              dataSource: 'customers',
              field: 'segment'
            }
          },
          {
            type: 'chart',
            title: 'Order Frequency',
            content: null,
            position: { x: 6, y: 0, width: 6, height: 4 },
            config: {
              chartType: 'bar',
              dataSource: 'customers',
              xAxis: 'frequency_bucket',
              yAxis: 'customer_count'
            }
          }
        ],
        defaultFilters: [],
        tags: ['customer', 'segmentation', 'behavior']
      },
      {
        id: 'location-analysis',
        name: 'Location Analysis',
        description: 'Geographic performance analysis across Bangkok districts',
        category: 'location',
        sections: [
          {
            type: 'chart',
            title: 'Revenue by District',
            content: null,
            position: { x: 0, y: 0, width: 8, height: 6 },
            config: {
              chartType: 'heatmap',
              dataSource: 'locations',
              xAxis: 'district',
              yAxis: 'revenue'
            }
          },
          {
            type: 'metric',
            title: 'Location KPIs',
            content: null,
            position: { x: 8, y: 0, width: 4, height: 6 },
            config: {
              metrics: ['top_district', 'avg_revenue_per_location', 'coverage_area']
            }
          }
        ],
        defaultFilters: [],
        tags: ['location', 'geographic', 'district']
      }
    ]
  };
}

// Create initial app state
function createInitialAppState(): AppState {
  return {
    user: null,
    ui: {
      mode: 'lab',
      chatSidebarOpen: true,
      sidebarCollapsed: false,
      activeWorkspace: null,
      loading: false,
      notifications: [],
      modals: []
    },
    settings: {
      apiEndpoint: '/api',
      wsEndpoint: '/ws',
      maxChatHistory: 100,
      autoSave: true,
      autoSaveInterval: 5000,
      dataRetention: 30, // days
      performance: {
        virtualScrolling: true,
        chartAnimations: true,
        realtimeUpdates: true
      }
    }
  };
}

// Create complete initial state
export function createInitialState(): BiteBaseState {
  const now = new Date();
  
  return {
    chat: createInitialChatState(),
    lab: createInitialLabState(),
    notebook: createInitialNotebookState(),
    app: createInitialAppState(),
    version: '1.0.0',
    lastUpdated: now,
    sessionId: `session_${now.getTime()}_${Math.random().toString(36).substr(2, 9)}`
  };
}

// Create state with sample data for development
export function createSampleState(): BiteBaseState {
  const initialState = createInitialState();
  
  // Add sample datasets
  initialState.lab.datasets = [
    {
      id: 'bangkok-restaurants',
      name: 'Bangkok Restaurants',
      description: 'Comprehensive dataset of restaurants across Bangkok districts',
      source: 'api',
      rowCount: 1250,
      columnCount: 15,
      lastUpdated: new Date('2024-01-15'),
      schema: {
        columns: [
          { id: 'id', name: 'Restaurant ID', type: 'string', nullable: false, unique: true },
          { id: 'name', name: 'Restaurant Name', type: 'string', nullable: false, unique: false },
          { id: 'cuisine', name: 'Cuisine Type', type: 'string', nullable: false, unique: false },
          { id: 'district', name: 'District', type: 'string', nullable: false, unique: false },
          { id: 'rating', name: 'Rating', type: 'number', nullable: true, unique: false, format: '0.0' },
          { id: 'price_range', name: 'Price Range', type: 'string', nullable: false, unique: false },
          { id: 'delivery_fee', name: 'Delivery Fee', type: 'currency', nullable: true, unique: false, format: 'THB' }
        ],
        primaryKey: 'id',
        indexes: ['district', 'cuisine', 'rating'],
        relationships: []
      },
      metadata: {
        source_url: 'https://api.bitebase.com/restaurants',
        last_sync: '2024-01-15T10:30:00Z',
        quality_score: 0.95
      }
    },
    {
      id: 'menu-items',
      name: 'Menu Items',
      description: 'Menu items with pricing and performance data',
      source: 'scraping',
      rowCount: 8500,
      columnCount: 12,
      lastUpdated: new Date('2024-01-14'),
      schema: {
        columns: [
          { id: 'id', name: 'Item ID', type: 'string', nullable: false, unique: true },
          { id: 'restaurant_id', name: 'Restaurant ID', type: 'string', nullable: false, unique: false },
          { id: 'name', name: 'Item Name', type: 'string', nullable: false, unique: false },
          { id: 'price', name: 'Price', type: 'currency', nullable: false, unique: false, format: 'THB' },
          { id: 'category', name: 'Category', type: 'string', nullable: false, unique: false },
          { id: 'orders_count', name: 'Total Orders', type: 'number', nullable: false, unique: false }
        ],
        primaryKey: 'id',
        indexes: ['restaurant_id', 'category', 'price'],
        relationships: [
          {
            type: 'many-to-one',
            fromColumn: 'restaurant_id',
            toTable: 'bangkok-restaurants',
            toColumn: 'id'
          }
        ]
      },
      metadata: {
        scraping_source: 'multiple_platforms',
        confidence_score: 0.88
      }
    }
  ];
  
  // Add sample reports
  initialState.notebook.reports = [
    {
      id: 'monthly-revenue-report',
      name: 'January 2024 Revenue Report',
      description: 'Monthly revenue analysis for Bangkok F&B sector',
      sections: [],
      layout: {
        type: 'grid',
        columns: 12,
        gap: 16,
        padding: 24
      },
      filters: [
        {
          id: 'date-filter',
          column: 'date',
          operator: 'between',
          value: ['2024-01-01', '2024-01-31'],
          enabled: true
        }
      ],
      dateRange: {
        start: new Date('2024-01-01'),
        end: new Date('2024-01-31'),
        preset: 'thisMonth'
      },
      lastUpdated: new Date('2024-01-15'),
      isPublic: false,
      tags: ['revenue', 'monthly', 'analysis']
    }
  ];
  
  // Add sample charts
  initialState.notebook.charts = [
    {
      id: 'revenue-trend-chart',
      name: 'Revenue Trend',
      type: 'line',
      dataSource: 'transactions',
      config: {
        xAxis: {
          field: 'date',
          label: 'Date',
          type: 'time'
        },
        yAxis: {
          field: 'revenue',
          label: 'Revenue (THB)',
          type: 'value',
          format: 'currency'
        },
        series: [
          {
            field: 'revenue',
            name: 'Daily Revenue',
            color: '#3b82f6',
            aggregation: 'sum'
          }
        ],
        colors: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'],
        legend: {
          show: true,
          position: 'top'
        },
        tooltip: {
          show: true,
          format: 'currency'
        },
        responsive: true
      },
      data: [],
      lastUpdated: new Date('2024-01-15')
    }
  ];
  
  // Set active items
  initialState.lab.activeDataset = 'bangkok-restaurants';
  initialState.notebook.activeReport = 'monthly-revenue-report';
  
  return initialState;
}

// Create state for testing
export function createTestState(): BiteBaseState {
  const state = createInitialState();
  
  // Add test data that's minimal but valid
  state.chat.messages = [
    {
      id: 'test-message-1',
      content: 'Hello, this is a test message',
      role: 'user',
      timestamp: new Date(),
      user: {
        id: 'test-user',
        name: 'Test User'
      }
    }
  ];
  
  return state;
}

// Utility functions for state creation
export function createStateWithUser(user: any): BiteBaseState {
  const state = createInitialState();
  state.app.user = user;
  return state;
}

export function createStateWithMode(mode: 'lab' | 'notebook'): BiteBaseState {
  const state = createInitialState();
  state.app.ui.mode = mode;
  return state;
}

export function createStateWithChatSidebar(open: boolean): BiteBaseState {
  const state = createInitialState();
  state.app.ui.chatSidebarOpen = open;
  return state;
}