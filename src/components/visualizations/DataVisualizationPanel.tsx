'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { useLabState } from '@/lib/state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ChartContainer } from './ChartContainer';
import { StatisticsCard } from './StatisticsCard';
import { QuickInsights } from './QuickInsights';
import { ChartBuilder } from './ChartBuilder';
import {
  ChartType,
  ChartConfig,
  StatisticValue,
  QuickInsight
} from './types';
import {
  BarChart3,
  LineChart,
  PieChart,
  TrendingUp,
  Eye,
  Settings,
  Plus,
  Grid3X3,
  List,
  Maximize2
} from 'lucide-react';

interface DataVisualizationPanelProps {
  className?: string;
}

export function DataVisualizationPanel({ className }: DataVisualizationPanelProps) {
  const { datasets, activeDataset, selectedRows } = useLabState();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showChartBuilder, setShowChartBuilder] = useState(false);
  const [selectedChartType, setSelectedChartType] = useState<ChartType>('bar');

  // Get active dataset
  const activeDatasetInfo = datasets.find(d => d.id === activeDataset);

  // Sample data for Bangkok F&B analysis
  const sampleData = useMemo(() => {
    if (!activeDatasetInfo) return null;

    return {
      restaurants: [
        { district: 'Sukhumvit', count: 245, avgRating: 4.2, avgPrice: 450 },
        { district: 'Siam', count: 189, avgRating: 4.1, avgPrice: 520 },
        { district: 'Silom', count: 156, avgRating: 4.0, avgPrice: 380 },
        { district: 'Chatuchak', count: 134, avgRating: 3.9, avgPrice: 320 },
        { district: 'Thonglor', count: 98, avgRating: 4.3, avgPrice: 680 }
      ],
      cuisineTypes: [
        { type: 'Thai', count: 412, percentage: 45.2 },
        { type: 'Japanese', count: 198, percentage: 21.7 },
        { type: 'Italian', count: 156, percentage: 17.1 },
        { type: 'Chinese', count: 89, percentage: 9.8 },
        { type: 'Korean', count: 57, percentage: 6.2 }
      ],
      priceRanges: [
        { range: '$', count: 234, percentage: 25.7 },
        { range: '$$', count: 456, percentage: 50.1 },
        { range: '$$$', count: 189, percentage: 20.8 },
        { range: '$$$$', count: 33, percentage: 3.6 }
      ]
    };
  }, [activeDatasetInfo]);

  // Generate statistics
  const statistics: StatisticValue[] = useMemo(() => {
    if (!sampleData) return [];

    return [
      {
        label: 'Total Restaurants',
        value: sampleData.restaurants.reduce((sum, r) => sum + r.count, 0).toLocaleString(),
        change: 12.5,
        changeLabel: 'vs last month',
        trend: 'up'
      },
      {
        label: 'Average Rating',
        value: (sampleData.restaurants.reduce((sum, r) => sum + r.avgRating, 0) / sampleData.restaurants.length).toFixed(1),
        change: 0.2,
        changeLabel: 'vs last month',
        trend: 'up'
      },
      {
        label: 'Average Price',
        value: sampleData.restaurants.reduce((sum, r) => sum + r.avgPrice, 0) / sampleData.restaurants.length,
        format: 'currency',
        change: -5.3,
        changeLabel: 'vs last month',
        trend: 'down'
      },
      {
        label: 'Market Coverage',
        value: '85.2',
        format: 'percentage',
        change: 3.1,
        changeLabel: 'vs last month',
        trend: 'up'
      }
    ];
  }, [sampleData]);

  // Generate quick insights
  const insights: QuickInsight[] = useMemo(() => {
    if (!sampleData) return [];

    return [
      {
        id: 'district-leader',
        type: 'trend',
        title: 'Sukhumvit Leading Districts',
        description: 'Sukhumvit has the highest restaurant density with 245 establishments, 30% more than Siam district.',
        confidence: 0.92,
        value: '245 restaurants',
        chartType: 'bar'
      },
      {
        id: 'price-correlation',
        type: 'correlation',
        title: 'Price-Rating Correlation',
        description: 'Higher-priced restaurants show positive correlation with ratings. Thonglor shows premium positioning.',
        confidence: 0.87,
        value: '0.73 correlation',
        chartType: 'scatter'
      },
      {
        id: 'cuisine-dominance',
        type: 'pattern',
        title: 'Thai Cuisine Dominance',
        description: 'Thai restaurants represent 45.2% of the market, followed by Japanese at 21.7%.',
        confidence: 0.95,
        value: '45.2%',
        chartType: 'pie'
      },
      {
        id: 'growth-opportunity',
        type: 'summary',
        title: 'Mid-Range Growth Opportunity',
        description: 'The $$ price segment dominates with 50.1% market share, indicating strong middle-market positioning.',
        confidence: 0.89,
        value: '456 restaurants',
        chartType: 'histogram'
      }
    ];
  }, [sampleData]);

  // Generate chart configurations
  const chartConfigs: ChartConfig[] = useMemo(() => {
    if (!sampleData) return [];

    return [
      {
        type: 'bar',
        data: {
          labels: sampleData.restaurants.map(r => r.district),
          datasets: [{
            label: 'Restaurant Count',
            data: sampleData.restaurants.map(r => r.count),
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderColor: 'rgb(59, 130, 246)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: {
            title: {
              display: true,
              text: 'Restaurants by District'
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Number of Restaurants'
              }
            }
          }
        }
      },
      {
        type: 'pie',
        data: {
          labels: sampleData.cuisineTypes.map(c => c.type),
          datasets: [{
            data: sampleData.cuisineTypes.map(c => c.count),
            backgroundColor: [
              'rgba(239, 68, 68, 0.8)',
              'rgba(34, 197, 94, 0.8)',
              'rgba(59, 130, 246, 0.8)',
              'rgba(245, 158, 11, 0.8)',
              'rgba(168, 85, 247, 0.8)'
            ],
            borderWidth: 2,
            borderColor: 'white'
          }]
        },
        options: {
          responsive: true,
          plugins: {
            title: {
              display: true,
              text: 'Cuisine Distribution'
            },
            legend: {
              position: 'bottom'
            }
          }
        }
      },
      {
        type: 'scatter',
        data: {
          datasets: [{
            label: 'Rating vs Price',
            data: sampleData.restaurants.map(r => ({
              x: r.avgPrice,
              y: r.avgRating
            })),
            backgroundColor: 'rgba(99, 102, 241, 0.8)',
            borderColor: 'rgb(99, 102, 241)',
            pointRadius: 8,
            pointHoverRadius: 10
          }]
        },
        options: {
          responsive: true,
          plugins: {
            title: {
              display: true,
              text: 'Price vs Rating Analysis'
            }
          },
          scales: {
            x: {
              title: {
                display: true,
                text: 'Average Price (THB)'
              }
            },
            y: {
              title: {
                display: true,
                text: 'Average Rating'
              },
              min: 3.5,
              max: 4.5
            }
          }
        }
      },
      {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'New Restaurants',
            data: [23, 19, 27, 31, 28, 35],
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: {
            title: {
              display: true,
              text: 'Monthly Restaurant Openings'
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Number of Openings'
              }
            }
          }
        }
      }
    ];
  }, [sampleData]);

  if (!activeDatasetInfo) {
    return (
      <div className={cn("p-8 text-center", className)}>
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <BarChart3 className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Data Selected</h3>
        <p className="text-muted-foreground mb-4">
          Select a dataset to start visualizing your Bangkok F&B data.
        </p>
        <Button>
          <Eye className="w-4 h-4 mr-2" />
          Browse Datasets
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Data Visualization</h2>
          <Badge variant="secondary">
            {activeDatasetInfo.name}
          </Badge>
          {selectedRows.length > 0 && (
            <Badge variant="outline">
              {selectedRows.length} rows selected
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md overflow-hidden border">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="rounded-none"
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="rounded-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowChartBuilder(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Chart
          </Button>

          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto p-6 space-y-6">
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {statistics.map((stat, index) => (
              <StatisticsCard
                key={index}
                {...stat}
              />
            ))}
          </div>

          {/* Quick Insights */}
          <QuickInsights insights={insights} />

          {/* Charts Grid */}
          <div className={cn(
            "grid gap-6",
            viewMode === 'grid'
              ? "grid-cols-1 lg:grid-cols-2"
              : "grid-cols-1"
          )}>
            {chartConfigs.map((config, index) => (
              <ChartContainer
                key={index}
                config={config}
                options={{
                  height: viewMode === 'grid' ? 300 : 400,
                  interactive: true,
                  exportable: true
                }}
                onExport={() => console.log('Export chart', index)}
                onFullscreen={() => console.log('Fullscreen chart', index)}
                onRefresh={() => console.log('Refresh chart', index)}
                onSettings={() => console.log('Settings chart', index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Chart Builder Modal */}
      {showChartBuilder && (
        <ChartBuilder
          isOpen={showChartBuilder}
          onClose={() => setShowChartBuilder(false)}
          onCreateChart={(config) => {
            console.log('Create new chart:', config);
            setShowChartBuilder(false);
          }}
        />
      )}
    </div>
  );
}